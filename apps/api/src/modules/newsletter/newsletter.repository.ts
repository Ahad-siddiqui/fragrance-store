// newsletter repository — Mongoose queries for the Newsletter module.
import { NewsletterSubscriber } from '../../models';

export const newsletterRepository = {
  upsertSubscribed(email: string) {
    return NewsletterSubscriber.findOneAndUpdate(
      { email },
      { status: 'subscribed' },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  },
};
