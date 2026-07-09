// checkout service — orchestrates cart validation, stock decrement, order
// creation, and payment initiation. Runs inside a Mongo transaction on
// deployments backed by a replica set (MongoDB Atlas always is); falls back
// to a best-effort sequential run on a standalone dev database, which does
// not support multi-document transactions.
import mongoose from 'mongoose';
import { cartRepository } from '../cart/cart.repository';
import { addressesRepository } from '../addresses/addresses.repository';
import { checkoutRepository } from './checkout.repository';
import { couponsService } from '../coupons/coupons.service';
import { settingsService } from '../settings/settings.service';
import { paymentsService, type PaymentMethod } from '../payments/payments.service';
import { quoteShippingCost } from '../shipping/shipping.service';
import { quoteTax } from '../tax/tax.service';
import { giftCardsService } from '../gift-cards/gift-cards.service';
import { AppError } from '../../utils/appError';
import { logger } from '../../utils/logger';
import { env } from '../../config/env';
import { sendMail } from '../../config/mailer';
import { orderConfirmationEmailTemplate } from '../../emails/templates';
import { User, Coupon, type IOrder } from '../../models';
import type { PlaceOrderInput } from './checkout.validation';

interface PricedLine {
  variantId: string;
  quantity: number;
  price: number;
  name: string;
  size: string;
}

async function resolveAddress(userId: string, input: PlaceOrderInput) {
  if (input.addressId) {
    const address = await addressesRepository.findByIdForUser(input.addressId, userId);
    if (!address) throw new AppError('Address not found', 404, 'ADDRESS_NOT_FOUND');
    return address;
  }
  // newAddress is guaranteed by the Zod refine() when addressId is absent.
  return addressesRepository.create({ ...input.newAddress, user: userId } as never);
}

async function priceCartLines(userId: string): Promise<PricedLine[]> {
  const cart = await cartRepository.findByOwner({ userId });
  if (!cart || cart.items.length === 0) throw new AppError('Your cart is empty', 400, 'CART_EMPTY');

  await cartRepository.populate(cart);

  const lines: PricedLine[] = [];
  for (const item of cart.items) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const variant = item.variant as any;
    if (!variant || variant.status !== 'active') {
      throw new AppError('One or more items in your cart are no longer available', 409, 'VARIANT_UNAVAILABLE');
    }
    lines.push({
      variantId: String(variant._id),
      quantity: item.quantity,
      price: variant.price,
      name: variant.product?.name ?? 'Product',
      size: variant.size,
    });
  }
  return lines;
}

export const checkoutService = {
  async placeOrder(userId: string, input: PlaceOrderInput) {
    const lines = await priceCartLines(userId);
    const address = await resolveAddress(userId, input);
    const subtotal = Math.round(lines.reduce((sum, line) => sum + line.price * line.quantity, 0) * 100) / 100;

    let discount = 0;
    let coupon: { _id: unknown } | null = null;
    if (input.couponCode) {
      const result = await couponsService.validate(input.couponCode, subtotal);
      discount = result.discount;
      coupon = await Coupon.findOne({ code: result.code });
    }

    const settings = await settingsService.get();
    const taxableAmount = subtotal - discount;

    // Region-aware tax/shipping lookups (Tax Rules / Shipping Zones admin
    // modules) take priority; when the admin hasn't configured a matching
    // rule/zone for this address's country, fall back to the original flat
    // global settings so checkout keeps working out of the box.
    const region = address.country;
    const taxQuote = await quoteTax(region, taxableAmount);
    const tax = taxQuote.ruleId
      ? taxQuote.amount
      : Math.round(((taxableAmount * (settings?.defaultTaxPercentage ?? 0)) / 100) * 100) / 100;

    const shippingQuote = await quoteShippingCost(region, taxableAmount);
    let shipping = shippingQuote.zoneId ? shippingQuote.rate : env.checkout.flatShippingRate;
    if (taxableAmount >= env.checkout.freeShippingThreshold) shipping = 0;

    let total = Math.round((taxableAmount + tax + shipping) * 100) / 100;

    // Optional gift card redemption, applied up-front (before the order is
    // created) so an invalid/expired code fails the request cleanly with
    // nothing persisted yet. Known limitation, consistent with the
    // coupon-usage-race and payment-init-after-commit gaps already disclosed
    // elsewhere in this module: if the order-creation transaction below fails
    // after this point (e.g. a stock race), the gift card balance has already
    // been debited with no order to show for it. Acceptable for this build's
    // scope; flagged for a future reconciliation/rollback pass.
    let giftCardApplied: { code: string; amount: number } | undefined;
    if (input.giftCardCode) {
      const giftCard = await giftCardsService.checkBalance(input.giftCardCode);
      const amountToRedeem = Math.round(Math.min(total, giftCard.currentBalance) * 100) / 100;
      if (amountToRedeem > 0) {
        await giftCardsService.redeemAmount(input.giftCardCode, amountToRedeem);
        giftCardApplied = { code: giftCard.code, amount: amountToRedeem };
        total = Math.round((total - amountToRedeem) * 100) / 100;
      }
    }

    const session = await mongoose.startSession();
    let order: IOrder | undefined;
    let usedTransaction = true;

    const run = async (activeSession: mongoose.ClientSession | undefined) => {
      for (const line of lines) {
        // eslint-disable-next-line no-await-in-loop
        const updated = await checkoutRepository.decrementInventory(line.variantId, line.quantity, activeSession);
        if (!updated) {
          throw new AppError(`"${line.name}" is out of stock in the requested quantity`, 409, 'OUT_OF_STOCK');
        }
      }

      const orderNumber = await checkoutRepository.nextOrderNumber(activeSession);
      order = await checkoutRepository.createOrder(
        {
          orderNumber,
          user: userId as never,
          items: lines.map((line) => ({ variant: line.variantId, quantity: line.quantity, priceAtPurchase: line.price })),
          shippingAddress: address._id as never,
          coupon: coupon?._id as never,
          giftCard: giftCardApplied,
          total,
          status: input.paymentMethod === 'cod' ? 'confirmed' : 'pending',
        },
        activeSession,
      );

      if (coupon) {
        await checkoutRepository.incrementCouponUsage(String(coupon._id), activeSession);
      }
    };

    try {
      await session.withTransaction(() => run(session));
    } catch (error) {
      // Standalone MongoDB (no replica set) rejects startTransaction — fall
      // back to a non-atomic sequential run so local development still works.
      if (error instanceof Error && /Transaction numbers are only allowed|replica set/i.test(error.message)) {
        usedTransaction = false;
        logger.warn('MongoDB transactions unavailable (standalone instance) — running checkout non-atomically.');
        await run(undefined);
      } else {
        await session.endSession();
        throw error;
      }
    }
    await session.endSession();

    if (!order) throw new AppError('Order could not be created', 500, 'ORDER_CREATE_FAILED');

    const paymentResult = await paymentsService.initiateAndRecord(String(order._id), input.paymentMethod as PaymentMethod, total);

    await cartRepository.deleteByOwner({ userId });

    const user = await User.findById(userId);
    if (user) {
      await sendMail(
        user.email,
        `Order confirmed — ${order.orderNumber}`,
        orderConfirmationEmailTemplate(user.name, order.orderNumber, total, lines),
      ).catch((error) => logger.error(`Failed to send order confirmation email: ${(error as Error).message}`));
    }

    return {
      order,
      pricing: { subtotal, discount, tax, shipping, giftCardApplied: giftCardApplied?.amount ?? 0, total },
      payment: {
        provider: input.paymentMethod,
        status: paymentResult.payment.status,
        clientSecret: paymentResult.clientSecret,
        redirectUrl: paymentResult.redirectUrl,
      },
      atomic: usedTransaction,
    };
  },
};
