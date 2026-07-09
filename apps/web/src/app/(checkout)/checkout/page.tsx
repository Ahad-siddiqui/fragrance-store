'use client';

// Multi-part (single-page) checkout — client component tree. Order creation
// goes through usePlaceOrder (POST /checkout), which re-prices the cart and
// re-validates stock/coupon server-side regardless of what's previewed here.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, type UseFormRegisterReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { RequireAuth } from '@/features/auth/components';
import { useCart } from '@/features/cart/hooks';
import { useAddresses } from '@/features/addresses/hooks';
import { useValidateCoupon } from '@/features/coupons/hooks';
import { usePlaceOrder } from '@/features/checkout/hooks';
import { checkoutSchema, type CheckoutFormValues } from '@/features/checkout/schemas';
import { TextField } from '@/components/shared/FormField';
import { StripePaymentStep } from '@/components/storefront/StripePaymentStep';
import { getApiError } from '@/lib/api-error';
import { formatCurrency, cn } from '@/lib/utils';
import type { PlaceOrderInput, PlaceOrderResult } from '@/features/checkout/types';
import type { Cart } from '@/features/cart/types';

const PAYMENT_METHODS: { value: PlaceOrderInput['paymentMethod']; label: string; hint: string }[] = [
  { value: 'cod', label: 'Cash on Delivery', hint: 'Pay when your order arrives' },
  { value: 'stripe', label: 'Credit / Debit Card', hint: 'Visa, Mastercard, Amex via Stripe' },
  { value: 'paypal', label: 'PayPal', hint: "You'll be redirected to PayPal" },
  { value: 'easypaisa', label: 'EasyPaisa', hint: "You'll be redirected to EasyPaisa" },
  { value: 'jazzcash', label: 'JazzCash', hint: "You'll be redirected to JazzCash" },
];

function CheckoutForm() {
  const router = useRouter();
  const { data: cart, isLoading: isCartLoading } = useCart();
  const { data: addresses, isLoading: isAddressesLoading } = useAddresses();
  const validateCoupon = useValidateCoupon();
  const placeOrder = usePlaceOrder();

  const [couponPreview, setCouponPreview] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingStripe, setPendingStripe] = useState<{ clientSecret: string; orderId: string } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { addressMode: 'existing', addressId: '', couponCode: '', paymentMethod: 'cod' },
  });

  const addressMode = watch('addressMode');
  const couponCode = watch('couponCode');

  // A discriminated-union resolver makes react-hook-form's FieldErrors type
  // very hard to narrow cleanly at the call site; read messages through a
  // loose shape instead since all we need here is `.message` lookups.
  const fieldErrors = errors as unknown as Record<string, { message?: string } | undefined>;

  useEffect(() => {
    if (!isAddressesLoading && addresses && addresses.length === 0) {
      setValue('addressMode', 'new');
    }
  }, [isAddressesLoading, addresses, setValue]);

  useEffect(() => {
    if (!isCartLoading && cart && cart.items.length === 0 && !pendingStripe) {
      router.replace('/cart');
    }
  }, [isCartLoading, cart, pendingStripe, router]);

  async function handleApplyCoupon() {
    if (!couponCode || !cart) return;
    setCouponError(null);
    validateCoupon.mutate(
      { code: couponCode, subtotal: cart.subtotal },
      {
        onSuccess: (result) => setCouponPreview({ code: result.code, discount: result.discount }),
        onError: (error) => {
          setCouponPreview(null);
          setCouponError(getApiError(error).message);
        },
      },
    );
  }

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    const payload: PlaceOrderInput =
      values.addressMode === 'existing'
        ? { addressId: values.addressId, couponCode: values.couponCode || undefined, paymentMethod: values.paymentMethod }
        : {
            newAddress: {
              fullName: values.fullName,
              phone: values.phone,
              line1: values.line1,
              line2: values.line2,
              city: values.city,
              state: values.state,
              postalCode: values.postalCode,
              country: values.country,
            },
            couponCode: values.couponCode || undefined,
            paymentMethod: values.paymentMethod,
          };

    placeOrder.mutate(payload, {
      onSuccess: (result: PlaceOrderResult) => {
        if (result.payment.clientSecret) {
          setPendingStripe({ clientSecret: result.payment.clientSecret, orderId: result.order._id });
        } else if (result.payment.redirectUrl) {
          window.location.assign(result.payment.redirectUrl);
        } else {
          router.push(`/checkout/confirmation/${result.order._id}`);
        }
      },
      onError: (error) => setServerError(getApiError(error).message),
    });
  });

  if (isCartLoading || isAddressesLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (pendingStripe) {
    return (
      <div className="container grid gap-10 py-10 lg:grid-cols-[1fr_360px]">
        <StripePaymentStep clientSecret={pendingStripe.clientSecret} orderId={pendingStripe.orderId} />
        <OrderSummary cart={cart} couponPreview={couponPreview} />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="container grid gap-10 py-10 lg:grid-cols-[1fr_360px]">
      <div className="space-y-10">
        <section>
          <h2 className="mb-4 font-serif text-xl">Shipping Address</h2>

          {!!addresses?.length && (
            <div className="mb-4 space-y-2">
              {addresses.map((address) => (
                <label
                  key={address._id}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-md border p-4 text-sm',
                    addressMode === 'existing' && watch('addressId') === address._id ? 'border-primary' : 'border-border',
                  )}
                >
                  <input
                    type="radio"
                    className="mt-1 accent-accent"
                    value={address._id}
                    checked={addressMode === 'existing' && watch('addressId') === address._id}
                    onChange={() => {
                      setValue('addressMode', 'existing');
                      setValue('addressId', address._id);
                    }}
                  />
                  <span>
                    <span className="block font-medium">{address.fullName}</span>
                    <span className="block text-muted-foreground">
                      {address.line1}
                      {address.line2 ? `, ${address.line2}` : ''}, {address.city}
                      {address.state ? `, ${address.state}` : ''} {address.postalCode}, {address.country}
                    </span>
                    <span className="block text-muted-foreground">{address.phone}</span>
                  </span>
                </label>
              ))}
              <button
                type="button"
                onClick={() => setValue('addressMode', 'new')}
                className={cn('text-sm underline', addressMode === 'new' ? 'text-accent' : 'text-muted-foreground')}
              >
                + Use a new address
              </button>
            </div>
          )}
          {addressMode === 'existing' && fieldErrors.addressId && (
            <p className="text-sm text-red-600">{fieldErrors.addressId.message}</p>
          )}

          {addressMode === 'new' && (
            <div className="space-y-4 rounded-md border border-border p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Full name" registration={register('fullName')} error={fieldErrors.fullName as never} />
                <TextField label="Phone" registration={register('phone')} type="tel" error={fieldErrors.phone as never} />
              </div>
              <TextField label="Address line 1" registration={register('line1')} error={fieldErrors.line1 as never} />
              <TextField label="Address line 2 (optional)" registration={register('line2')} error={fieldErrors.line2 as never} />
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField label="City" registration={register('city')} error={fieldErrors.city as never} />
                <TextField label="State / Province" registration={register('state')} error={fieldErrors.state as never} />
                <TextField label="Postal code" registration={register('postalCode')} error={fieldErrors.postalCode as never} />
              </div>
              <TextField label="Country" registration={register('country')} error={fieldErrors.country as never} />
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 font-serif text-xl">Payment Method</h2>
          <div className="space-y-2">
            {PAYMENT_METHODS.map((method) => (
              <label
                key={method.value}
                className={cn(
                  'flex cursor-pointer items-center justify-between rounded-md border p-4 text-sm',
                  watch('paymentMethod') === method.value ? 'border-primary' : 'border-border',
                )}
              >
                <span>
                  <span className="block font-medium">{method.label}</span>
                  <span className="block text-muted-foreground">{method.hint}</span>
                </span>
                <input type="radio" className="accent-accent" value={method.value} {...register('paymentMethod')} />
              </label>
            ))}
          </div>
        </section>

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <button
          type="submit"
          disabled={placeOrder.isPending}
          className="h-12 w-full rounded-md bg-primary text-sm font-medium uppercase tracking-wide text-primary-foreground disabled:opacity-60 lg:hidden"
        >
          {placeOrder.isPending ? 'Placing Order…' : 'Place Order'}
        </button>
      </div>

      <OrderSummary
        cart={cart}
        couponCodeField={register('couponCode')}
        onApplyCoupon={handleApplyCoupon}
        isCouponPending={validateCoupon.isPending}
        couponPreview={couponPreview}
        couponError={couponError}
        submitButton={
          <button
            type="submit"
            disabled={placeOrder.isPending}
            className="hidden h-12 w-full rounded-md bg-primary text-sm font-medium uppercase tracking-wide text-primary-foreground disabled:opacity-60 lg:block"
          >
            {placeOrder.isPending ? 'Placing Order…' : 'Place Order'}
          </button>
        }
      />
    </form>
  );
}

interface OrderSummaryProps {
  cart?: Cart;
  couponCodeField?: UseFormRegisterReturn;
  onApplyCoupon?: () => void;
  isCouponPending?: boolean;
  couponPreview?: { code: string; discount: number } | null;
  couponError?: string | null;
  submitButton?: React.ReactNode;
}

function OrderSummary({ cart, couponCodeField, onApplyCoupon, isCouponPending, couponPreview, couponError, submitButton }: OrderSummaryProps) {
  if (!cart) return null;
  const estimatedTotal = cart.subtotal - (couponPreview?.discount ?? 0);

  return (
    <aside className="h-fit space-y-6 rounded-md border border-border p-6">
      <div>
        <h2 className="mb-4 font-serif text-xl">Order Summary</h2>
        <ul className="space-y-3">
          {cart.items.map((item) => (
            <li key={item.variantId} className="flex gap-3">
              <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded bg-secondary">
                {item.product?.image && (
                  <Image src={item.product.image} alt={item.product.name} fill sizes="48px" className="object-cover" />
                )}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium">{item.product?.name}</p>
                <p className="text-muted-foreground">
                  {item.size} × {item.quantity}
                </p>
              </div>
              <span className="text-sm">{formatCurrency(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
      </div>

      {couponCodeField && (
        <div>
          <label className="mb-1.5 block text-sm font-medium">Coupon code</label>
          <div className="flex gap-2">
            <input
              {...couponCodeField}
              placeholder="Enter code"
              className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="button"
              onClick={onApplyCoupon}
              disabled={isCouponPending}
              className="h-10 shrink-0 rounded-md border border-border px-4 text-sm hover:bg-muted disabled:opacity-60"
            >
              Apply
            </button>
          </div>
          {couponPreview && <p className="mt-1 text-sm text-accent">Coupon &ldquo;{couponPreview.code}&rdquo; applied</p>}
          {couponError && <p className="mt-1 text-sm text-red-600">{couponError}</p>}
        </div>
      )}

      <div className="space-y-1 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatCurrency(cart.subtotal)}</span>
        </div>
        {couponPreview && (
          <div className="flex justify-between text-accent">
            <span>Discount</span>
            <span>-{formatCurrency(couponPreview.discount)}</span>
          </div>
        )}
        <p className="pt-1 text-xs text-muted-foreground">Tax and shipping calculated on the next step.</p>
        <div className="flex justify-between pt-2 text-base font-medium">
          <span>Estimated Total</span>
          <span>{formatCurrency(estimatedTotal)}</span>
        </div>
      </div>

      {submitButton}
    </aside>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <CheckoutForm />
      <p className="container pb-10 text-center text-xs text-muted-foreground">
        <Link href="/cart" className="underline">
          Back to bag
        </Link>
      </p>
    </RequireAuth>
  );
}
