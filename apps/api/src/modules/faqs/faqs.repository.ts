// faqs repository — Mongoose queries for the FAQs module.
import { Faq, type IFaq } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const faqsRepository = createCrudRepository<IFaq>(Faq, ['question', 'answer', 'category']);

export function listActiveFaqsGrouped() {
  return Faq.find({ status: 'active' }).sort('category question').lean();
}
