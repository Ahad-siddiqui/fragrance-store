// faqs service — generic admin CRUD plus a grouped-by-category public read.
import { faqsRepository, listActiveFaqsGrouped } from './faqs.repository';
import { createCrudService } from '../../utils/crud.service';
import type { IFaq } from '../../models';

export const faqsService = createCrudService<IFaq>(faqsRepository, {
  resourceName: 'FAQ',
});

export async function getPublicFaqs() {
  const faqs = await listActiveFaqsGrouped();
  const groups = new Map<string, { question: string; answer: string }[]>();
  for (const faq of faqs) {
    const key = faq.category?.trim() || 'General';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({ question: faq.question, answer: faq.answer });
  }
  return Array.from(groups.entries()).map(([category, items]) => ({ category, items }));
}
