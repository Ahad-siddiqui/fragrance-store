// contact service — contact-form submission handling (email notification via config/mailer.ts).
import { contactRepository } from './contact.repository';
import { createCrudService } from '../../utils/crud.service';
import { sendMail } from '../../config/mailer';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import type { IContactMessage } from '../../models';
import type { CreateContactMessageInput } from './contact.validation';

export const contactService = createCrudService<IContactMessage>(contactRepository, {
  resourceName: 'Contact message',
});

export async function submitContactMessage(input: CreateContactMessageInput) {
  const created = await contactRepository.create({ ...input, status: 'new' });

  const notifyAddress = env.smtp.user;
  if (notifyAddress) {
    sendMail(
      notifyAddress,
      `New contact message: ${input.subject}`,
      `<p><strong>From:</strong> ${input.name} (${input.email})</p><p>${input.message}</p>`,
    ).catch((error) => logger.error('Failed to send contact notification email', { error: String(error) }));
  }

  return created;
}
