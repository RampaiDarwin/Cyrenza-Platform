# Cyrenza CRE Frontend Product Directive

**Status:** Superseded — do not expand or visually polish the fixed
`Brief / Deal Room / Analysis / Decision` Deal shell. The evidence-backed
product correction is documented in
`/Users/tumelorampai/Cyrenza-Backend-v4/docs/research/cyrenza_product_truth_audit_2026-08-21.md`.
**Audience:** Product, design, frontend, and backend teams
**Scope:** Authenticated Cyrenza application

## 1. Product Rule

Cyrenza is a modern, minimal work platform for commercial real estate firms and
professionals.

The product has four areas:

1. **Home**
2. **Deals**
3. **Vault**
4. **Firm Intelligence**

There is one assistant across the entire platform: **Cyrenza**.

Do not add more top-level product areas. Do not expose internal agents, skills,
workflows, extraction systems, artifact systems, or provenance systems as
separate products.

The platform can be technically sophisticated underneath. It must remain
simple to understand and use.

## 1A. Live Workspace Findings

This directive was checked against the authenticated workspace running locally,
not inferred only from component names.

The application contract is now reduced to Home, Deals, Vault, and Firm
Intelligence. The next visual phase must make those four areas feel like one
coherent platform rather than reintroducing the structures of the removed
History, Workflows, Firm Knowledge, and Artifacts products.

The inconsistency is also present in the implementation:

- `src/styles/tokens.css` and `src/index.css` both define semantic colors with
  different values. Background, card, border, input, panel, and sidebar tokens
  can therefore change meaning through cascade order.
- Global button sizing and radius rules are layered over local button variants.
- Search inputs receive global styling based on placeholder text.
- Multiple dialog implementations and extensive call-site overrides coexist.
- Shared primitives exist, but workspace screens frequently construct their own
  spacing, sizing, hierarchy, and state presentation.
- Lucide is used across most of the workspace, with isolated Phosphor usage,
  but icon choice and optical treatment are decided component by component.

The CRE rebuild must begin by consolidating this foundation. New Home and Deals
screens must not be built on top of competing token and primitive systems.

## 2. The Product Model

Each area has one job:

| Area | Job |
|---|---|
| Home | Ask Cyrenza and start or continue work |
| Deals | Hold governed CRE transaction state and produce the professional work |
| Vault | Hold source files and documents |
| Firm Intelligence | Hold reusable firm knowledge and precedents |

The boundaries are strict:

- Home is the command point.
- Deals are the authoritative transaction workspaces.
- Vault is the canonical evidence system.
- Firm Intelligence is institutional memory.
- Cyrenza connects all four.

## 3. Cyrenza, the Assistant

The customer-facing name of the assistant should be **Cyrenza**.

Use language such as:

- Ask Cyrenza
- Cyrenza is reviewing this deal
- Continue with Cyrenza
- Open Cyrenza

Do not introduce a separate human name, mascot, personality system, or visible
agent selector.

### What Cyrenza does

Cyrenza can:

- Answer general CRE questions.
- Find a deal, document, prior decision, or output.
- Start a deal.
- Upload or attach documents.
- Explain the current screen.
- Work with selected files, rows, or cells.
- Start an analysis.
- Suggest and perform general actions.
- Take the user to the resulting work.

Cyrenza is available in two places:

1. As the main experience on Home.
2. As one collapsible assistant panel everywhere else.

There is only one Cyrenza experience. Home and the side panel use the same
conversation, context, and backend assistant.

## 4. Home

Home is the first touchpoint and should remain extremely simple.

The main visual element is the `Ask Cyrenza` composer.

Users can reference or attach:

- A deal
- Vault files or folders
- Firm Intelligence

Examples:

- `Review the rent roll for Sandton Square.`
- `Find the latest valuation in Vault.`
- `How have we treated office vacancy above 20% before?`
- `Start a new deal from these documents.`

Home may show two compact lists below the composer:

- Continue working
- Needs your attention

Do not turn Home into a dashboard. No chart wall, KPI card grid, news feed,
daily brief, or separate workflow launcher.

Home initiates and navigates work. The durable work itself lives in Deals,
Vault, or Firm Intelligence.

## 5. Deals

Deals hold all active CRE work.

### Deals list

The Deals screen is one clean table with search and basic filters.

Initial columns:

- Deal/property
- Location
- Asset type
- Stage
- Owner
- Headline metric
- Open items
- Last updated

The primary action is `New deal`.

Do not use a card gallery. Do not show every available metric by default.

### Deal workspace

A Deal has exactly four environments:

1. **Brief**
2. **Deal Room**
3. **Analysis**
4. **Decision**

These names are authoritative. Do not rename them to Overview, Documents,
Underwriting, or Outputs. The content adapts to Deal type and asset class; the
four-environment shell does not.

#### Brief

Brief shows the current CRE position:

- Key property and transaction facts
- Deal-type-specific headline metrics
- The investment, credit, development, leasing, workout, sale, or asset case
- Material risks
- Evidence readiness
- Current recommendation and approval position
- The next required action
- Professional work, Firm Policy, Property performance, and surveillance state

Keep this concise. It is an automatically maintained professional summary, not
a second dashboard and not a long editable form.

#### Deal Room

Deal Room is the evidence-driven CRE work environment. It contains only the
work areas relevant to the current Deal:

- Sources linked from Vault
- Native CRE schedules, such as the rent roll, operating statement, lease
  schedule, lender comparison, development budget, draw schedule, bid
  comparison, or another Deal/asset-specific review
- Saved Tabular Reviews
- Reconciliation
- Diligence

The files remain canonical in Vault. The reviewed, corrected, reconciled and
source-linked transaction state belongs to the Deal.

#### Analysis

Analysis contains deterministic CRE underwriting and scenarios. It renders the
Deal-type-specific input and output contract returned by the backend. It does
not contain document extraction or generic Tabular Review, and the browser does
not perform CRE calculations.

#### Decision

Decision contains the governed professional decision record:

- The recommendation and decision package
- Approved Analysis
- Material risks, mitigants and conditions
- Ordered, independently assigned approval checkpoints
- Firm Policy results and approved exceptions
- The final human decision
- Accepted professional deliverables and their responsibility boundary
- Deal-type-specific actual outcomes, once a final decision exists

## 6. Where the Tabular Product Sits

The Tabular product sits inside **Deals > Deal Room > Tabular**.

This is the final placement.

It does not sit in Vault because Vault stores source documents. It does not sit
on Home because Home starts and directs work. It does not sit in Firm
Intelligence because that area stores reusable precedents.

Users can still start tabular work from anywhere:

- On Home, ask Cyrenza to review a deal or set of documents.
- In Vault, select files and choose `Analyze in deal`.
- In a Deal, open Deal Room and then Tabular.

Regardless of where it starts, a substantive review table opens and persists in
the relevant Deal under Deal Room.

If Vault files are not linked to a deal, Cyrenza asks the user to select an
existing deal or create a new one. Do not create a separate generic project or
matrix product.

## 7. The Tabular Experience

The product pattern is a **document-backed review table**: a spreadsheet-like
working view in which extracted values remain connected to their sources.

One Deal may contain multiple saved Tabular Reviews. Each Review has one
professional purpose, source set, row subject and column definition. Rows may
represent a document, grouped documents, lease, tenant, unit, financial line,
period, lender, bid, draw, report, or another defined CRE subject. A base lease
and its amendments may therefore form one row supported by several sources.

The shared table component must provide:

- Fast scrolling for large datasets
- Sticky headers and key columns
- Sort, filter, search, resize, and reorder
- Typed values such as currency, percentage, date, and status
- Inline correction
- Row and range selection
- Bulk actions
- Machine-derived versus human-reviewed and verified state
- Cell correction, verification, locking, comments and activity history
- Exact, potentially multi-document evidence for every material cell
- Durable column execution with progress, retry and safe reruns
- Firm templates and source-preserving export
- Ask Cyrenza about the current selection

Selecting a sourced cell opens one evidence panel with:

- The current value
- Source document and page
- Highlighted source text or table region
- Any conflicting source
- Accept, correct, or flag actions

Do not build a complete Excel clone. Do not begin with macros, arbitrary
formatting, charts, or a generic schema builder. Build extraction, review,
evidence, correction, comparison, and approval well.

Native CRE schedules remain authoritative for Analysis. Flexible Tabular Review
results remain professional work products until a permitted user deliberately
promotes an approved value into governed Deal state. Underwriting remains a
purpose-built deterministic CRE engine, not an unrestricted spreadsheet.

## 8. Vault

Vault is a modern, minimal file and document system.

It provides:

- Upload
- Folders
- Search
- Preview
- Versions
- Access controls
- Processing status
- Deal linkage

Vault does not become a data-analysis product.

Users may select files and ask Cyrenza a quick question. If the task creates
structured, durable work, Cyrenza moves it into a Deal.

The boundary is:

> Vault stores evidence. Deals turn evidence into structured work.

## 9. Firm Intelligence

Firm Intelligence is the firm's reusable CRE memory.

It provides one search and browse experience over:

- Prior deals
- Investment decisions
- Comparable transactions
- Accepted assumptions
- Return thresholds
- Approval conditions
- Rejection reasons
- Risks and mitigants
- Firm templates and preferred language

The screen should contain:

- Search
- A few useful filters
- A simple results list or table
- A focused detail view

Users can also ask Cyrenza questions over Firm Intelligence from Home, a Deal,
or the global assistant panel.

Do not present Firm Intelligence as another chatbot, file manager, or complex
knowledge graph.

## 10. Professional Work and Evidence

The current artifact and citation rendering should be rebuilt visibly.

### Professional work

Professional deliverables must behave as governed CRE work, not as loose file
downloads. Each accepted version retains its source snapshot, Firm Policy
versions, evaluations, T0–T4 findings, professional corrections, human-review
sessions, acceptance decision and responsibility manifest.

- PDF previews preserve pages and layout.
- DOCX previews preserve pagination, tables, headers, footers, and footnotes.
- XLSX previews preserve sheets, formatting, widths, and frozen panes.
- PPTX previews render actual slides.

The deliverable viewer should use the full working canvas and provide only the
necessary controls: preview, version, review status, revise with Cyrenza, and
download.

### Evidence

Home, Deal Room, Analysis, Decision, and Firm Intelligence use one evidence interaction:

1. A quiet inline reference or source indicator.
2. Hover for a short preview.
3. Click to open the evidence panel.
4. Highlight the exact source passage or table region.

Raw provenance markers must never be visible. Avoid colorful citation-pill
clutter. Use color only for valid, conflicting, unsupported, or approved state.

## 11. What Happens to the Legacy Six

| Legacy area | CRE product treatment |
|---|---|
| Sessions | Becomes Home and Ask Cyrenza |
| History | Lives inside Home/Cyrenza, not primary navigation |
| Vault | Remains Vault |
| Workflows | Becomes invisible deal progress and actions |
| Firm Knowledge | Becomes Firm Intelligence |
| Artifacts | Becomes professional deliverables inside Deals |

No work is lost merely because its old navigation item is removed. It is moved
to the professional CRE object where users expect to find it.

## 12. Technical Model

### Frontend routes

Keep routing small:

```text
/home
/deals
/deals/new
/deals/:dealId
/vault
/vault/folders/:folderId
/firm-intelligence
/firm-intelligence/:recordId
/settings/connectors
/settings/firm-intelligence
```

Deal views can be represented by a small query parameter or nested route:

```text
/deals/:dealId?view=brief
/deals/:dealId?view=review
/deals/:dealId?view=analysis
/deals/:dealId?view=decision
```

Do not create a route for each dataset, workflow step, or internal skill.

### Data flow

The core data flow is:

```text
Vault file
  -> linked to Deal
  -> normalized CRE dataset
  -> displayed and reviewed in Deal Room
  -> reviewed/corrected by user
  -> used in Analysis and governed professional deliverables
  -> final decision becomes Firm Intelligence
```

### Shared table contract

The frontend should have one `ReviewTable` foundation. Each CRE dataset supplies:

- Column definitions
- Row data
- Typed cell metadata
- Review state
- Evidence references
- Allowed actions

Rent roll, lease, T12, reconciliation, and comparable-deal views should adapt
to this contract instead of building unrelated table implementations.

### Cyrenza context contract

The same assistant component is mounted on Home and in the global panel. It
sends only the context needed for the current action:

```text
workspace_id
deal_id, when present
current_view
selected_file_ids
selected_dataset_id
selected_row_ids / cell range
firm_intelligence_reference_ids
```

The backend exposes one public Cyrenza/Concierge agent. Internal skills remain
invisible.

### Action behavior

Cyrenza responses can contain explicit application actions:

- Open deal
- Open file
- Open Analysis view
- Create deal
- Link files to deal
- Propose table corrections
- Create Analysis scenario
- Generate or revise a professional deliverable

Material changes require confirmation or review. Conversation text alone must
not silently alter approved deal data.

## 13. Legacy Cleanup

Remove frontend code that does not support the four areas or required platform
infrastructure, including:

- AI Employee and specialist-agent selection
- Multi-industry presentation and onboarding
- Agent galleries, gradients, and personalities
- Daily briefs and watcher UI
- Generic project, teamspace, canvas, insights, and records remnants
- Hidden placeholders and unreachable workspace routes
- Generic workflow-builder presentation
- Removed backend API clients and types
- Old Vite scaffolding, stale mocks, and unused assets
- Admin controls for removed non-CRE backend features

Remove complete vertical slices: route, component, hook, store state, API client,
types, assets, tests, and copy.

Marketing, Learn, and administration are separate applications. Keep them only
where they have a current purpose, and remove the old multi-industry product
story from them.

## 14. Visual Rule

Modern means minimal, clear, fast, and professional. It does not mean decorative.

### Locked typography signature

`tracking-[-0.07em]` is a deliberate Cyrenza brand characteristic and must
remain. Do not remove it or describe it as a legacy defect. Build the hierarchy
through type size, weight, line-height, measure, contrast, alignment, and
spacing while preserving the Cyrenza tracking.

The tracking should become a named design token rather than being independently
repeated as an unexplained literal throughout components.

### Icon and symbol system

Do not treat a stock icon package as the Cyrenza icon system.

Cyrenza needs two controlled layers:

1. A bespoke Cyrenza symbol set for primary navigation, the assistant, and
   important CRE concepts such as deals, property, leases, rent roll,
   Analysis, diligence, professional deliverables, and decisions.
2. One curated utility family for commodity actions such as search, close,
   download, upload, filter, sort, and more.

All symbols must share a defined grid, optical size, stroke/weight, corner
language, and alignment. Do not mix arbitrary icons from multiple libraries at
component level.

### Monochrome system

Black, white, and gray remain the Cyrenza palette. Monochrome does not mean
using the nearest gray or making every surface equally pale.

Define one semantic hierarchy for:

- Application frame
- Working canvas
- Raised surface
- Subtle surface
- Primary, secondary, and tertiary text
- Primary and secondary icons
- Subtle, standard, and strong borders
- Hover, selected, pressed, disabled, and focus states
- Primary and secondary actions

Pure black should be reserved for the highest emphasis. Pure white should be
reserved for the clearest working or document surface. Gray levels must create
structure without requiring extra borders and cards.

Status colors may communicate error, warning, success, conflict, and approval.
They are not part of the decorative brand palette.

Preserve:

- Neutral monochrome foundation
- Fine borders
- Compact controls
- Strong typography
- Calm whitespace
- Clear document and data focus

Use two densities:

- **Calm:** Home, conversations, reading, and output review
- **Dense:** Deals list and Deal Room tables

Avoid:

- Marketing copy inside the application
- Oversized headings
- Nested cards
- Decorative gradients
- Colorful agent identities
- Excessive badges
- Multiple open side panels
- Dashboard clutter

The frontend must have one source of truth for semantic colors. Competing token
definitions in global styles are not permitted.

Only one secondary panel should be open at a time: Cyrenza, evidence, document
preview, or row detail.

## 15. Build Order

1. Remove legacy workspace code and old API references.
2. Reduce the shell to Home, Deals, Vault, and Firm Intelligence.
3. Make Cyrenza the Home experience and global assistant.
4. Build Deals list and the four-view Deal workspace.
5. Build one ReviewTable and evidence panel.
6. Connect rent roll, leases, T12, reconciliation, and deterministic Analysis.
7. Rebuild professional-deliverable acceptance and evidence rendering.
8. Build the minimal Firm Intelligence browse/search experience.
9. Verify desktop, mobile, keyboard use, large datasets, and all states.

## 16. Final Test

The product is correct if a CRE professional can understand it immediately:

- Ask Cyrenza on Home.
- Open a Deal to do the work.
- Open Vault to find the source.
- Open Firm Intelligence to find what the firm already knows.

Everything else is a capability inside those four areas, not another product.
