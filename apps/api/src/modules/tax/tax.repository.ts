// tax repository — Mongoose queries for the Tax module.
import { TaxRule, type ITaxRule } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const taxRulesRepository = createCrudRepository<ITaxRule>(TaxRule, ['region']);

// Prefers an exact region+category match, then falls back to a region-only
// rule (no category set), else null.
export async function findApplicableRule(region: string, categoryId?: string) {
  if (categoryId) {
    const exact = await TaxRule.findOne({ region, category: categoryId, status: 'active' });
    if (exact) return exact;
  }
  return TaxRule.findOne({ region, category: { $exists: false }, status: 'active' });
}
