# Cyrenza Frontend Product Boundary

> **Superseded for visible product composition on 31 August 2026.** Implement
> the current product from
> [`CYRENZA_PRODUCT_UI_CONSTITUTION.md`](./CYRENZA_PRODUCT_UI_CONSTITUTION.md).
> This document remains historical context only.

**Status:** Superseded product-boundary record. The authoritative application
definition is [`CYRENZA_PRODUCT_EXPERIENCE_DEFINITION.md`](./CYRENZA_PRODUCT_EXPERIENCE_DEFINITION.md).
This document remains for audit history and does not specify visual design.

## Product boundary

Cyrenza has four customer-facing cores:

1. Home
2. Deals
3. Vault
4. Firm Intelligence

Do not add a Property, Portfolio, Workflow, Agent, Artifact, Surveillance, or
Knowledge core. Persistent backend state does not justify additional
navigation. Cyrenza is transaction-first until another scope is deliberately
researched and authorized.

The frontend presents durable backend state. It does not expose internal
agents, tools, extraction jobs, evaluators, or orchestration.

## Home

Home is the primary Cyrenza conversation. It starts or continues work and can
reference a Deal, Vault evidence, or Firm Intelligence. Durable work appears in
the core that owns it.

## Deals

Deals is the firm's live CRE transaction book and the environment in which
transaction-bound professional work is produced.

### Deal list

The list answers only:

- what the Deal is;
- the property or transaction subject;
- its current position;
- owner and critical date;
- material attention; and
- recent activity.

Do not turn the list into a portfolio dashboard or expose every available CRE
metric.

### Open Deal

The old fixed `Brief / Deal Room / Analysis / Decision` shell is not the
authoritative product model. It reflected a backend sequence and must not be
expanded or visually polished as though every Deal follows it.

An open Deal consists of four simple concepts:

1. **Live Deal position** — the shortest accurate statement of facts, economics,
   material risk, evidence readiness, recommendation, and next action.
2. **Professional work** — the named CRE work actually being produced.
3. **Decision gates** — only the gates and human authority required by the
   firm's effective policy.
4. **Deal Room** — the controlled evidence room for this transaction.

The backend returns actual `professional_work` and source-specific
`next_actions` in the Deal Brief contract. The frontend must not recreate the
old universal sequence by automatically telling every Deal to run Analysis,
prepare one package, and complete one committee approval.

### Professional work

Users resume the actual work, for example:

- Lease Review — Current Effective Terms
- Rent Roll Reconciliation
- T-12 and NOI Normalisation
- Acquisition Underwriting
- Lender Comparison
- Technical Diligence Review
- Preliminary IC Memo
- Final IC Memo

Opening work opens its natural surface: Tabular, deterministic model,
comparison, issue review, memo, report, or acceptance review. Analysis and
Decision remain real backend capabilities; they are not mandatory permanent
environments for every Deal.

### Deal Room

Deal Room retains its normal CRE meaning:

- folders and files;
- source status and missing evidence;
- versions and primary documents;
- access;
- preview; and
- links to the professional work using the evidence.

Do not use `Deal Room` as the umbrella name for every review, table, model,
diligence issue, and approval workflow.

### Tabular

Tabular is a saved professional work product attached to a Deal. A Deal can
have zero, one, or many Tabular Reviews. Each Review has a purpose, source set,
row subject, typed columns, cell evidence, review state, and activity history.

Tabular uses Deal Room evidence but is not a Vault folder or a single table for
the entire Deal. Native CRE schedules may provide authoritative reviewed inputs
to deterministic calculations. Flexible Tabular results remain work products
until deliberately approved and promoted.

### Decision authority

The frontend must fetch `GET /v1/deals/{deal_id}/decision-authority` before
collecting approval assignments. It renders the resolved policy requirements;
it never invents a committee or presumes self-approval.

The backend can resolve authorized principal, delegated individual,
independent approver, multi-stage, or committee authority. If no rule applies,
the UI shows Decision Authority as unconfigured. Package-specific capabilities,
not Deal-level workspace role, determine who may vote or record a decision.

A Decision gate is not synonymous with Analysis. `underwriting_run_id` is
optional on `DecisionPackageCreate`. Screening, diligence authorization,
re-trade, exception, consent, or closing gates may instead identify exact
`supporting_deal_document_ids` and `supporting_deliverable_ids`. If Analysis is
selected, it must be completed and professionally approved. The effective Firm
Policy determines which evidence, analysis, scenarios, and authority are
required for the particular gate.

The frontend must therefore present the supporting work actually selected for
the gate. It must not require users to manufacture an Analysis run merely to
reach a human Decision.

## Vault

Vault is canonical evidence:

- folders and preserved imported hierarchy;
- files, preview, versions, and access;
- CRE metadata and search;
- processing state;
- Deal and work links; and
- Trash and restore.

Vault does not become a generic analysis product. Durable transaction work is
saved against the Deal that owns it.

## Firm Intelligence

Firm Intelligence has three truthful domains:

1. **Firm Standards** — deliberately authored, versioned, approved and
   effective-dated criteria, policy, authority, required evidence, scenarios,
   thresholds, and exceptions.
2. **Deal Precedent** — what the firm considered, assumed, approved, declined,
   conditioned, and accepted in prior Deals.
3. **Performance Learning** — what actually happened compared with approved
   underwriting or business plans.

A completed Deal may create precedent. It must never silently create Firm
Standards. Risks and relationships are context within precedent, not standalone
top-level product families.

Persistent Property or loan state in the backend does not authorize a fifth
core, a portfolio dashboard, or an asset-management interface. That is a
separate product-scope decision. The transaction-first frontend remains inside
the four cores above.

## Frontend implementation hold

Until UI/UX design is authorized, frontend work is limited to:

- current generated backend types;
- typed API clients;
- durable routes;
- loading, empty, error, denied, stale and retry states;
- contract adapters needed to keep the current workspace compiling; and
- removal of product language that contradicts this boundary.

Do not redesign or visually expand the Deal workspace during this hold.
