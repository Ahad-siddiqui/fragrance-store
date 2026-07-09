// gift-cards service — balance/redemption logic for the Gift Cards module.
import { randomBytes } from 'crypto';
import { giftCardsRepository } from './gift-cards.repository';
import { createCrudService } from '../../utils/crud.service';
import { AppError } from '../../utils/appError';
import type { IGiftCard } from '../../models';
import type { IssueGiftCardInput } from './gift-cards.validation';

// Excludes visually ambiguous characters (0/O, 1/I) so codes are easy to
// read aloud or copy from a printed/emailed gift card.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomSegment(length: number): string {
  const bytes = randomBytes(length);
  let segment = '';
  for (let i = 0; i < length; i += 1) {
    segment += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return segment;
}

async function generateCode(): Promise<string> {
  let code = '';
  let existing = true;

  // eslint-disable-next-line no-await-in-loop
  while (existing) {
    code = `GIFT-${randomSegment(4)}-${randomSegment(4)}-${randomSegment(4)}`;
    // eslint-disable-next-line no-await-in-loop
    existing = Boolean(await giftCardsRepository.findByCode(code));
  }

  return code;
}

async function issue(input: IssueGiftCardInput): Promise<IGiftCard> {
  const code = await generateCode();
  return giftCardsRepository.create({
    code,
    initialBalance: input.initialBalance,
    currentBalance: input.initialBalance,
    expiresAt: input.expiresAt,
    status: 'active',
  });
}

interface PublicGiftCardBalance {
  code: string;
  currentBalance: number;
  status: IGiftCard['status'];
  expiresAt?: Date;
}

async function checkBalance(code: string): Promise<PublicGiftCardBalance> {
  const normalized = code.trim().toUpperCase();
  const giftCard = await giftCardsRepository.findByCode(normalized);
  if (!giftCard) throw new AppError('Gift card not found', 404, 'GIFT_CARD_NOT_FOUND');

  if (giftCard.status === 'active' && giftCard.expiresAt && giftCard.expiresAt.getTime() < Date.now()) {
    giftCard.status = 'expired';
    await giftCard.save();
  }

  return {
    code: giftCard.code,
    currentBalance: giftCard.currentBalance,
    status: giftCard.status,
    expiresAt: giftCard.expiresAt,
  };
}

// Decrements a gift card's balance by `amount`. Intended to be called from
// checkout.service.ts in a future integration pass once gift cards can be
// applied to an order — not wired into checkout yet.
async function redeemAmount(code: string, amount: number): Promise<{ code: string; currentBalance: number; status: IGiftCard['status'] }> {
  const normalized = code.trim().toUpperCase();
  const giftCard = await giftCardsRepository.findByCode(normalized);
  if (!giftCard) throw new AppError('Gift card not found', 404, 'GIFT_CARD_NOT_FOUND');

  const isExpired = Boolean(giftCard.expiresAt && giftCard.expiresAt.getTime() < Date.now());
  if (giftCard.status !== 'active' || isExpired) {
    throw new AppError('This gift card is not active', 400, 'GIFT_CARD_INACTIVE');
  }
  if (giftCard.currentBalance < amount) {
    throw new AppError('Gift card balance is insufficient', 400, 'GIFT_CARD_INSUFFICIENT_BALANCE');
  }

  giftCard.currentBalance -= amount;
  if (giftCard.currentBalance === 0) {
    giftCard.status = 'redeemed';
  }
  await giftCard.save();

  return { code: giftCard.code, currentBalance: giftCard.currentBalance, status: giftCard.status };
}

// Admins can deactivate an active gift card so it can no longer be redeemed.
// Reuses the 'expired' status as the terminal "no longer usable" state
// rather than introducing a new enum value on the model.
async function deactivate(id: string): Promise<IGiftCard> {
  const giftCard = await giftCardsRepository.findById(id);
  if (!giftCard) throw new AppError('Gift card not found', 404, 'NOT_FOUND');
  giftCard.status = 'expired';
  await giftCard.save();
  return giftCard;
}

export const giftCardsService = {
  issue,
  checkBalance,
  redeemAmount,
  deactivate,
  ...createCrudService<IGiftCard>(giftCardsRepository, {
    resourceName: 'Gift card',
  }),
};
