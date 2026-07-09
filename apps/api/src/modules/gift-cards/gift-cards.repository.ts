// gift-cards repository — Mongoose queries for the Gift Cards module.
import { GiftCard, type IGiftCard } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const giftCardsRepository = {
  ...createCrudRepository<IGiftCard>(GiftCard, ['code']),

  findByCode(code: string) {
    return GiftCard.findOne({ code });
  },
};
