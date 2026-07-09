// newsletter service — subscribe/unsubscribe logic for the Newsletter module.
import { newsletterRepository } from './newsletter.repository';

export const newsletterService = {
  subscribe(email: string) {
    return newsletterRepository.upsertSubscribed(email);
  },
};
