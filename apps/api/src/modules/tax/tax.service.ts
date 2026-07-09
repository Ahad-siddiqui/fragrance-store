// tax service — tax-rate resolution by region/category for the Tax module.
import { taxRulesRepository, findApplicableRule } from './tax.repository';
import { createCrudService } from '../../utils/crud.service';
import type { ITaxRule } from '../../models';

export const taxRulesService = createCrudService<ITaxRule>(taxRulesRepository, {
  resourceName: 'Tax rule',
});

export interface TaxQuote {
  ruleId: string | null;
  percentage: number;
  amount: number;
}

/**
 * Resolves the applicable tax rate/amount for a region (and optionally a
 * product category) given an order subtotal.
 *
 * Intended to be imported by `checkout.service.ts` in a later integration
 * pass to replace the current flat global tax percentage — this module does
 * not import checkout or the settings module itself, per the current scope
 * boundary.
 *
 * If no rule matches, falls back to a 0% rate. That fallback should
 * eventually read `Settings.defaultTaxPercentage` instead of hardcoded 0.
 */
export async function quoteTax(region: string, subtotal: number, categoryId?: string): Promise<TaxQuote> {
  const rule = await findApplicableRule(region, categoryId);
  if (!rule) {
    return { ruleId: null, percentage: 0, amount: 0 };
  }

  const amount = Math.round(subtotal * (rule.percentage / 100) * 100) / 100;
  return { ruleId: String(rule._id), percentage: rule.percentage, amount };
}
