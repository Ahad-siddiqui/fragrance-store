// contact repository — Mongoose queries for the Contact module.
import { ContactMessage, type IContactMessage } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const contactRepository = createCrudRepository<IContactMessage>(ContactMessage, [
  'name',
  'email',
  'subject',
  'message',
]);
