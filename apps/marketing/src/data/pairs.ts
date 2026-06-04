// ========================================
// SPECIALIST + DELIVERABLE PAIRS
// ========================================
// Source of truth for the pair-grid surfaces on solutions pages and the
// Workforce catalog. Aligned with How We Sell Cyrenza v1.1 §4 (atomic unit)
// and the Workforce Catalog v1.0.
//
// Gradient strategy: pairs that conceptually map to an existing entry in
// industryAgents.ts reuse that gradient image (legacyAgentId). New specialists
// without a matching legacy entry get a deterministic CSS gradient generated
// from the vertical's canonical color, so the visual stays on-brand without
// new image assets.

import { industryAgents } from './industryAgents';

export type Vertical =
  | 'finance'
  | 'legal'
  | 'insurance'
  | 'commercial-real-estate'
  | 'residential-real-estate'
  | 'consulting'
  | 'marketing'
  | 'business-operations';

export interface SpecialistPair {
  /** Stable kebab-case id. */
  id: string;
  vertical: Vertical;
  /** Job-title-style name. Always paired with `deliverable`. */
  specialist: string;
  /** Named deliverable this specialist produces. */
  deliverable: string;
  /** Sample of what's in the output (one sentence). */
  whatsInIt: string;
  /** Tools the specialist uses. Names buyers recognise. */
  tools: string[];
  /** Reviewer agent_id that audits this output. */
  reviewer: string;
  /** Optional id from industryAgents.ts to reuse an existing gradient image. */
  legacyAgentId?: number;
}

// Canonical industry color palette — matches IndustryAgentsSection.
export const VERTICAL_COLORS: Record<Vertical, string> = {
  finance: '#059669',
  legal: '#1d4ed8',
  insurance: '#0891b2',
  'commercial-real-estate': '#dc2626',
  'residential-real-estate': '#ea580c',
  consulting: '#8b5cf6',
  marketing: '#db2777',
  'business-operations': '#f59e0b',
};

export const VERTICAL_LABELS: Record<Vertical, string> = {
  finance: 'Finance',
  legal: 'Legal',
  insurance: 'Insurance',
  'commercial-real-estate': 'Commercial Real Estate',
  'residential-real-estate': 'Residential Real Estate',
  consulting: 'Consulting',
  marketing: 'Marketing',
  'business-operations': 'Business Operations',
};

// Maps to the legacy industry label used by industryAgents.ts.
export const VERTICAL_LEGACY_LABELS: Record<Vertical, string> = {
  finance: 'Finance',
  legal: 'Legal',
  insurance: 'Insurance',
  'commercial-real-estate': 'Commercial Real Estate',
  'residential-real-estate': 'Residential Real Estate',
  consulting: 'Consulting',
  marketing: 'Marketing',
  'business-operations': 'Business',
};

/** Deterministic 32-bit hash for gradient seeding. */
function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Returns the gradient for a pair. Either an image path (string starting with
 * '/') reused from the existing /gradients/ asset library, or a generated
 * CSS gradient string keyed off the vertical's canonical color.
 */
export function gradientForPair(pair: SpecialistPair): string {
  if (pair.legacyAgentId !== undefined) {
    const a = industryAgents.find((x) => x.id === pair.legacyAgentId);
    if (a) return a.gradient;
  }
  const color = VERTICAL_COLORS[pair.vertical];
  const seed = hashCode(pair.id);
  // Three-stop diagonal gradient — base, mid (darker), tail (lighter).
  const angle = 30 + (seed % 120);
  const mid = `${color}cc`;
  const tail = `${color}55`;
  return `linear-gradient(${angle}deg, ${color} 0%, ${mid} 50%, ${tail} 100%)`;
}

/** True when `gradientForPair()` returned a CSS gradient (vs an image path). */
export function isCssGradient(value: string): boolean {
  return !value.startsWith('/');
}

// ============================================================
// PAIRS
// ============================================================
export const PAIRS: SpecialistPair[] = [
  // ---------- FINANCE ----------
  {
    id: 'credit-analyst',
    vertical: 'finance',
    specialist: 'Credit Analyst',
    deliverable: 'Credit Memo',
    whatsInIt: 'DSCR, covenant pack, Capital IQ comp set, SEC-filed leverage history, IC-ready summary.',
    tools: ['Capital IQ', 'SEC EDGAR', 'Vault', 'Web Search'],
    reviewer: 'reviewer_finance_credit',
    legacyAgentId: 25,
  },
  {
    id: 'lbo-modeler',
    vertical: 'finance',
    specialist: 'LBO Modeler',
    deliverable: 'LBO Model',
    whatsInIt: 'Sources/uses, debt schedule, sensitivity tables, returns waterfall, IC-memo narrative.',
    tools: ['Capital IQ', 'SEC EDGAR', 'Vault', 'Web Search'],
    reviewer: 'reviewer_finance_ma',
    legacyAgentId: 21,
  },
  {
    id: 'qofe-analyst',
    vertical: 'finance',
    specialist: 'Quality of Earnings Analyst',
    deliverable: 'QofE Memo',
    whatsInIt: 'EBITDA bridge, working-capital normalisation, run-rate adjustments, addback support.',
    tools: ['Capital IQ', 'SEC EDGAR', 'Vault'],
    reviewer: 'reviewer_finance_ma',
    legacyAgentId: 24,
  },
  {
    id: 'valuation-analyst',
    vertical: 'finance',
    specialist: 'Valuation Analyst',
    deliverable: 'DCF + Comparable Company Analysis',
    whatsInIt: 'WACC build, terminal value, sensitivity grid, trading comps, precedent transactions.',
    tools: ['Capital IQ', 'SEC EDGAR', 'Vault'],
    reviewer: 'reviewer_finance_ma',
    legacyAgentId: 21,
  },
  {
    id: 'fpa-analyst',
    vertical: 'finance',
    specialist: 'FP&A Analyst',
    deliverable: 'Variance Decomposition',
    whatsInIt: 'Volume/price/mix variance, driver-based forecasts, flash reports, board package narrative.',
    tools: ['Vault', 'QuickBooks', 'Web Search'],
    reviewer: 'reviewer_finance_research',
    legacyAgentId: 22,
  },
  {
    id: 'audit-support',
    vertical: 'finance',
    specialist: 'Audit Support Specialist',
    deliverable: 'Audit Walkthrough + PBC Pack',
    whatsInIt: 'PCAOB AS 2201, PBC list preparation, controls evidence packaging, SOC 1/2 mapping.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_finance',
    legacyAgentId: 27,
  },

  // ---------- LEGAL ----------
  {
    id: 'contract-reviewer',
    vertical: 'legal',
    specialist: 'Contract Reviewer',
    deliverable: 'Clause-Level Redline',
    whatsInIt: 'Playbook deviation flags, Shepardize-verified citations, 9-dimension risk classification.',
    tools: ['Westlaw', 'Clio', 'Vault', 'Web Search'],
    reviewer: 'reviewer_legal_transactional',
    legacyAgentId: 61,
  },
  {
    id: 'discovery-specialist',
    vertical: 'legal',
    specialist: 'Discovery Specialist',
    deliverable: 'Privilege Log + Relevance Review',
    whatsInIt: 'ESI custodian map, privilege framework, RFP responses, deposition outline.',
    tools: ['Westlaw', 'Vault', 'Web Search'],
    reviewer: 'reviewer_legal_litigation',
    legacyAgentId: 62,
  },
  {
    id: 'case-law-researcher',
    vertical: 'legal',
    specialist: 'Case Law Researcher',
    deliverable: 'Shepardised Case Memo',
    whatsInIt: 'Controlling authority, persuasive cases, adverse-authority disclosure, Bluebook citations.',
    tools: ['Westlaw', 'PACER', 'Vault'],
    reviewer: 'reviewer_legal_litigation',
    legacyAgentId: 63,
  },
  {
    id: 'compliance-advisor',
    vertical: 'legal',
    specialist: 'Compliance Advisor',
    deliverable: 'Multi-Framework Gap Analysis',
    whatsInIt: 'SOX, Dodd-Frank, FCPA, GDPR/CCPA, sector-specific compliance posture and remediation plan.',
    tools: ['Westlaw', 'Federal Register', 'Vault'],
    reviewer: 'reviewer_legal_regulatory',
    legacyAgentId: 64,
  },
  {
    id: 'litigation-strategist',
    vertical: 'legal',
    specialist: 'Litigation Strategist',
    deliverable: 'Motion Draft + Trial Prep',
    whatsInIt: 'Theory of the case, key legal issues, motions in limine, jury instructions, witness outlines.',
    tools: ['Westlaw', 'PACER', 'Vault'],
    reviewer: 'reviewer_legal_litigation',
    legacyAgentId: 70,
  },

  // ---------- INSURANCE ----------
  {
    id: 'underwriter',
    vertical: 'insurance',
    specialist: 'Underwriter',
    deliverable: 'Submission Package',
    whatsInIt: '5-component risk analysis, ISO/NCCI classification, experience modification, 4-tier triage.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_insurance_p_c',
    legacyAgentId: 32,
  },
  {
    id: 'claims-reviewer',
    vertical: 'insurance',
    specialist: 'Claims Reviewer',
    deliverable: 'Coverage Determination',
    whatsInIt: '7-step coverage analysis, jurisdiction-aware comparative fault, reserve methodology.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_insurance_claims',
    legacyAgentId: 31,
  },
  {
    id: 'fraud-investigator',
    vertical: 'insurance',
    specialist: 'Fraud Investigator',
    deliverable: 'Fraud Investigation Report',
    whatsInIt: 'Contextual fraud scoring, ring analysis, provider peer benchmarking, SIU referral.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_insurance_claims',
    legacyAgentId: 34,
  },
  {
    id: 'actuarial-analyst',
    vertical: 'insurance',
    specialist: 'Actuarial Analyst',
    deliverable: 'Reserve Analysis',
    whatsInIt: 'Chain Ladder, Bornhuetter-Ferguson, Cape Cod, ASOP compliance, reserve confidence intervals.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_insurance_p_c',
    legacyAgentId: 35,
  },
  {
    id: 'reinsurance-researcher',
    vertical: 'insurance',
    specialist: 'Reinsurance Researcher',
    deliverable: 'Treaty Memo',
    whatsInIt: 'Treaty + facultative + quota share, XOL per-risk/cat, Bermuda form, retrocession structure.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_insurance_reinsurance',
    legacyAgentId: 39,
  },

  // ---------- COMMERCIAL REAL ESTATE ----------
  {
    id: 'cre-underwriter',
    vertical: 'commercial-real-estate',
    specialist: 'CRE Underwriter',
    deliverable: 'Underwriting + Waterfall',
    whatsInIt: 'Argus DCF, sensitivity, cap-rate analysis, tenant credit, market-rent build, IRR/equity.',
    tools: ['CoStar', 'Vault', 'Web Search'],
    reviewer: 'reviewer_commercial_real_estate_underwriting',
    legacyAgentId: 53,
  },
  {
    id: 'lease-abstractor',
    vertical: 'commercial-real-estate',
    specialist: 'Lease Abstractor',
    deliverable: 'Lease Abstract',
    whatsInIt: 'WALT/WALE, base rent + escalations, additional rent + expenses, estoppel review.',
    tools: ['CoStar', 'Vault'],
    reviewer: 'reviewer_commercial_real_estate_asset_mgmt',
    legacyAgentId: 51,
  },
  {
    id: 'uspap-valuer',
    vertical: 'commercial-real-estate',
    specialist: 'USPAP Valuer',
    deliverable: 'Three-Approach Valuation',
    whatsInIt: 'Income/Sales Comparison/Cost approaches, DCF, NAV, mark-to-market reconciliation.',
    tools: ['CoStar', 'Vault', 'Web Search'],
    reviewer: 'reviewer_commercial_real_estate_underwriting',
    legacyAgentId: 56,
  },
  {
    id: 'capital-markets-advisor',
    vertical: 'commercial-real-estate',
    specialist: 'Capital Markets Advisor',
    deliverable: 'Debt Placement Memo',
    whatsInIt: 'CMBS/Agency/mezzanine structuring, term sheet analysis, defeasance/yield maintenance.',
    tools: ['CoStar', 'Vault', 'Web Search'],
    reviewer: 'reviewer_commercial_real_estate_debt',
    legacyAgentId: 54,
  },
  {
    id: 'investment-memo-specialist',
    vertical: 'commercial-real-estate',
    specialist: 'Investment Memo Specialist',
    deliverable: 'CRE IC Pack',
    whatsInIt: 'Asset overview, market and submarket, tenancy and rent roll, financial underwriting.',
    tools: ['CoStar', 'Vault'],
    reviewer: 'reviewer_commercial_real_estate_underwriting',
    legacyAgentId: 57,
  },

  // ---------- RESIDENTIAL REAL ESTATE ----------
  {
    id: 'cma-specialist',
    vertical: 'residential-real-estate',
    specialist: 'CMA Specialist',
    deliverable: 'Comparative Market Analysis',
    whatsInIt: 'Adjustment grid, sea-view premium, R/sqm comparables, list-to-sale ratio, pricing confidence.',
    tools: ['MLS', 'Vault', 'Web Search'],
    reviewer: 'reviewer_residential_real_estate_listing',
    legacyAgentId: 41,
  },
  {
    id: 'property-valuer',
    vertical: 'residential-real-estate',
    specialist: 'Property Valuer',
    deliverable: 'Three-Approach Valuation',
    whatsInIt: 'Comp set selection, paired-sales analysis, USPAP-compliant appraisal narrative, tax appeal.',
    tools: ['MLS', 'Vault', 'Web Search'],
    reviewer: 'reviewer_residential_real_estate',
    legacyAgentId: 47,
  },
  {
    id: 'rental-yield-analyst',
    vertical: 'residential-real-estate',
    specialist: 'Rental Yield Analyst',
    deliverable: 'Rental Yield Report',
    whatsInIt: 'Market rent validation, GRM/cash-on-cash, expense ratio benchmarking, 1031 exchange feasibility.',
    tools: ['MLS', 'Vault', 'Web Search'],
    reviewer: 'reviewer_residential_real_estate',
    legacyAgentId: 45,
  },
  {
    id: 'buyer-side-agent',
    vertical: 'residential-real-estate',
    specialist: 'Buyer-Side Agent',
    deliverable: 'Buyer Counselling Memo',
    whatsInIt: 'Affordability, preference matching, market timing, offer strategy, PMI threshold analysis.',
    tools: ['MLS', 'Vault'],
    reviewer: 'reviewer_residential_real_estate_buyer_side',
    legacyAgentId: 44,
  },
  {
    id: 'listing-agent',
    vertical: 'residential-real-estate',
    specialist: 'Listing Agent',
    deliverable: 'Listing Presentation',
    whatsInIt: 'Pricing strategy, listing presentation, photo/description optimization, DOM reduction strategies.',
    tools: ['MLS', 'Vault', 'Web Search'],
    reviewer: 'reviewer_residential_real_estate_listing',
    legacyAgentId: 48,
  },

  // ---------- CONSULTING ----------
  {
    id: 'strategy-consultant',
    vertical: 'consulting',
    specialist: 'Strategy Consultant',
    deliverable: 'Issue Tree + Roadmap',
    whatsInIt: 'Where-to-Play/How-to-Win, Ansoff Matrix, MECE decomposition, McKinsey 7-S, strategy cascades.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_consulting_strategy',
    legacyAgentId: 19,
  },
  {
    id: 'market-research',
    vertical: 'consulting',
    specialist: 'Market Research Specialist',
    deliverable: 'TAM/SAM/SOM Analysis',
    whatsInIt: 'Top-down + bottom-up triangulation (±15%), PESTEL, Five Forces, base/bull/bear scenarios.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_consulting_strategy',
    legacyAgentId: 11,
  },
  {
    id: 'competitive-intelligence',
    vertical: 'consulting',
    specialist: 'Competitive Intelligence Analyst',
    deliverable: 'Competitive Battlecard',
    whatsInIt: '360° profiles, 4-tier source hierarchy, win/loss analysis, market share trending.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_consulting_strategy',
    legacyAgentId: 12,
  },
  {
    id: 'benchmark-analyst',
    vertical: 'consulting',
    specialist: 'Benchmark Analyst',
    deliverable: 'Peer Benchmark Study',
    whatsInIt: '20+ peer groups, value-at-stake estimation, gap quantification with confidence intervals.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_consulting_ops',
    legacyAgentId: 15,
  },
  {
    id: 'client-proposal-specialist',
    vertical: 'consulting',
    specialist: 'Client Proposal Specialist',
    deliverable: 'Engagement Proposal',
    whatsInIt: '5 pricing models (fixed-fee/T&M/retainer/success/hybrid), >40% win-rate target, RFP response.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_consulting_strategy',
    legacyAgentId: 20,
  },

  // ---------- MARKETING ----------
  {
    id: 'brand-strategist',
    vertical: 'marketing',
    specialist: 'Brand Strategist',
    deliverable: 'Brand Strategy Document',
    whatsInIt: "Kapferer's Prism, Aaker's Model, Keller's CBBE pyramid, perceptual mapping, white-space analysis.",
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_marketing_brand',
    legacyAgentId: 71,
  },
  {
    id: 'media-spend-analyst',
    vertical: 'marketing',
    specialist: 'Media Spend Analyst',
    deliverable: 'Media-Mix Model',
    whatsInIt: 'MMM, ROAS by campaign/channel/creative, incrementality testing, saturation curves, marginal ROAS.',
    tools: ['Google Analytics', 'HubSpot', 'Vault'],
    reviewer: 'reviewer_marketing_performance',
    legacyAgentId: 79,
  },
  {
    id: 'growth-intelligence',
    vertical: 'marketing',
    specialist: 'Growth Intelligence Specialist',
    deliverable: 'Growth Model',
    whatsInIt: 'AARRR pirate metrics, cohort retention curves, LTV:CAC + payback, NRR decomposition.',
    tools: ['Google Analytics', 'HubSpot', 'Vault'],
    reviewer: 'reviewer_marketing_performance',
    legacyAgentId: 73,
  },
  {
    id: 'campaign-planner',
    vertical: 'marketing',
    specialist: 'Campaign Planner',
    deliverable: 'Campaign Plan',
    whatsInIt: 'SMART objectives, channel-mix optimization, A/B testing (95% confidence), performance forecasting.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_marketing',
    legacyAgentId: 78,
  },
  {
    id: 'performance-reporter',
    vertical: 'marketing',
    specialist: 'Performance Reporter',
    deliverable: 'Performance Report',
    whatsInIt: 'Cross-channel dashboards, KPI tracking, trend analysis, attribution model comparison.',
    tools: ['Google Analytics', 'HubSpot', 'Vault'],
    reviewer: 'reviewer_marketing_performance',
    legacyAgentId: 75,
  },

  // ---------- BUSINESS OPERATIONS ----------
  {
    id: 'process-improvement',
    vertical: 'business-operations',
    specialist: 'Process Improvement Specialist',
    deliverable: 'Value-Stream Map',
    whatsInIt: 'Theory of Constraints, TIMWOODS seven-waste analysis, capacity planning (70–85% optimal).',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_business_ops',
    legacyAgentId: 2,
  },
  {
    id: 'vendor-risk-analyst',
    vertical: 'business-operations',
    specialist: 'Vendor Risk Analyst',
    deliverable: 'Vendor Risk Score',
    whatsInIt: '6-domain weighted risk scoring, OCC/FFIEC alignment, fourth-party risk, exit planning.',
    tools: ['BambooHR', 'Vault', 'Web Search'],
    reviewer: 'reviewer_business_ops',
    legacyAgentId: 5,
  },
  {
    id: 'compliance-intelligence',
    vertical: 'business-operations',
    specialist: 'Compliance Intelligence Officer',
    deliverable: 'Compliance Gap Analysis',
    whatsInIt: 'Multi-jurisdiction monitoring, 5-point maturity assessment, filing calendar, control testing.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_business_ops',
    legacyAgentId: 4,
  },
  {
    id: 'procurement-researcher',
    vertical: 'business-operations',
    specialist: 'Procurement Researcher',
    deliverable: 'Procurement Analysis',
    whatsInIt: 'Kraljic portfolio, should-cost modeling, supplier qualification (6 dimensions), >10% savings.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_business_ops',
    legacyAgentId: 9,
  },
  {
    id: 'business-intelligence',
    vertical: 'business-operations',
    specialist: 'Business Intelligence Analyst',
    deliverable: 'KPI Scorecard Memo',
    whatsInIt: 'Revenue decomposition, RFM segmentation, churn prediction (AUC), leading/lagging indicators.',
    tools: ['Vault', 'Web Search'],
    reviewer: 'reviewer_business',
    legacyAgentId: 1,
  },
];

// ============================================================
// HELPERS
// ============================================================

export function getPairsByVertical(vertical: Vertical): SpecialistPair[] {
  return PAIRS.filter((p) => p.vertical === vertical);
}

export function getAllPairs(): SpecialistPair[] {
  return PAIRS;
}

/** Maps the legacy IndustryAgent.industry string to a Vertical id. */
export function verticalFromLegacyLabel(label: string): Vertical | null {
  const entry = (Object.entries(VERTICAL_LEGACY_LABELS) as Array<[Vertical, string]>).find(
    ([, l]) => l === label,
  );
  return entry ? entry[0] : null;
}
