import { describe, expect, it } from 'vitest';
import {
  approvalStatusLabel,
  dealPreparationActivity,
  dealStageLabel,
  dealTypeLabel,
  documentKindLabel,
  formatFinancialValue,
  formatPercentage,
  formatProductDate,
  tableReviewStatusLabel,
  transactionValueLabel,
} from '@/lib/product-language';

describe('product language', () => {
  it('translates backend enums into approved CRE language', () => {
    expect(dealTypeLabel('debt_placement')).toBe('Debt placement');
    expect(documentKindLabel('rent_roll')).toBe('Rent roll');
    expect(documentKindLabel('appraisal')).toBe('Valuation / appraisal');
    expect(approvalStatusLabel('not_started')).toBe('Not started');
    expect(tableReviewStatusLabel('unreviewed')).toBe('Not reviewed');
    expect(dealStageLabel('loi')).toBe('LOI');
    expect(dealStageLabel('hold_sell')).toBe('Hold / Sell');
    expect(dealStageLabel('authorized_action')).toBe('Authorised action');
  });

  it('uses contextual transaction-value labels', () => {
    expect(transactionValueLabel('acquisition')).toBe('Purchase price');
    expect(transactionValueLabel('refinance')).toBe('Loan amount');
    expect(transactionValueLabel('development')).toBe('Development cost');
  });

  it('uses international date, financial-value, and percentage formats', () => {
    expect(formatProductDate('2026-08-14T00:00:00Z')).toBe('14 Aug 2026');
    expect(formatFinancialValue(1250000, 'ZAR')).toBe('R\u00a01\u202f250\u202f000');
    expect(formatFinancialValue(1250000, 'USD')).toBe('US$\u00a01\u202f250\u202f000');
    expect(formatPercentage(0.0875)).toBe('8.75%');
  });

  it('does not expose raw Deal-preparation activity', () => {
    expect(dealPreparationActivity('classifier_agent_running')).toBe('Reading documents');
    expect(dealPreparationActivity('unknown_internal_stage')).toBe('Understanding the Deal');
  });
});
