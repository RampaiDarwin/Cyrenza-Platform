// =============================================================================
// THE DELIVERABLES CATALOGUE (spec Addendum 2, 2026-06-11)
// =============================================================================
// Deliverables are the merchandising unit, not agents. Ring 1 is the
// proof-backed wedge trio (hero treatment on the homepage); Ring 2 is the
// supporting catalogue — verified 2026-06-11: every item is backed by a live
// agent and a synthesis template (34/34 types). Listed plainly, no proof
// framing, no agent counts.
//
// Surfaces: the homepage "What Cyrenza produces" card renders the trio + a
// one-line summary; the Deal Workflows page renders the full grouped
// catalogue (#catalogue).

export const wedgeTrio = [
  {
    title: 'Investment Committee memo',
    description: 'Footnoted to your deal documents — every figure traced to its page.',
  },
  {
    title: 'Credit memo (lender-side)',
    description: 'Sizing table, covenant package, stress matrix — built from the borrower file.',
  },
  {
    title: 'Rent-roll normalization',
    description: 'A standardized schedule plus a variance register — every place the roll disagrees with the leases behind it.',
  },
];

export const catalogueGroups = [
  {
    label: 'Underwriting & valuation',
    items: ['underwriting memo', 'valuation report', 'ARGUS cash-flow summary', 'due-diligence summary'],
  },
  {
    label: 'Leases & tenancy',
    items: ['lease abstract / review', 'estoppel certificate review', 'CAM reconciliation', 'tenant credit review', 'net-lease memo'],
  },
  {
    label: 'Debt & capital',
    items: ['capital markets memo', 'debt placement package', 'private credit memo', 'waterfall & promote analysis'],
  },
  {
    label: 'Development & compliance',
    items: ['development feasibility', 'condo conversion analysis', 'zoning & entitlements memo', 'entitlement risk memo', 'compliance memo', 'construction draw analysis', 'tax abatement analysis'],
  },
  {
    label: 'Asset & portfolio operations',
    items: ['asset business plan', 'asset management report', 'property management report', 'acquisition pipeline summary', 'property tour memo', 'broker proposal', 'workout / receivership memo', 'disposition memo'],
  },
];

export const catalogueCount = catalogueGroups.reduce((n, g) => n + g.items.length, 0);
