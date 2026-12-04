# Cyrenza Permanent UI Contract

> **Superseded on 31 August 2026.** The authoritative visible-product contract
> is [`CYRENZA_PRODUCT_UI_CONSTITUTION.md`](./CYRENZA_PRODUCT_UI_CONSTITUTION.md).
> This earlier contract remains historical context and must not be used to
> restore Home as a sidebar destination, visible Work/Brief surfaces, Deal
> dashboards, Deal Room, permanent Deal modules, or a generic canvas.

**Status:** Authoritative UI composition and implementation contract
**Date:** 25 August 2026
**Company:** Cyrenza, Inc.
**Scope:** Authenticated product UI; not visual identity or styling

This contract defines the permanent user-facing shape of Cyrenza. It is a
companion to `CYRENZA_PRODUCT_EXPERIENCE_DEFINITION.md` and
`deals_product_composition_2026-08-22.md`. If an earlier frontend directive
conflicts with this document about a visible surface, control, filter, route,
or interaction, this document governs. The generated OpenAPI schema remains
the authority for request and response types.

This is not a launch-only simplification. It defines how Cyrenza remains calm
and legible as its professional-production capability becomes substantially
deeper.

## 1. Product constitution

Cyrenza is software-delivered professional-production capacity for commercial
real estate firms.

A professional gives Cyrenza a bounded instruction and the relevant evidence,
approved assumptions, and expected output. Cyrenza produces and validates
reviewable work. The client's professionals supply institutional judgment,
approve the work, and retain final authority.

The interface expresses this movement:

```text
Instruct
  → Cyrenza produces the work
  → Inspect the result
  → Resolve material matters
  → Approve the work
  → Exercise human authority
  → Retain precedent and outcomes
```

The user does not operate Cyrenza's machinery. Cyrenza operates the machinery
and presents the professional truth.

### 1.1 Permanent product cores

The authenticated product has four and only four customer-facing cores:

| Core | Permanent responsibility |
| --- | --- |
| Home | Instruct Cyrenza and return to work requiring the user |
| Deals | Hold the transaction, its bounded professional work, and its human Decisions |
| Vault | Hold and verify the firm's canonical evidence |
| Firm Intelligence | Govern Firm Standards, Deal Precedent, and Performance Learning |

Settings, members, connections, security, and billing are administrative
support. They are not additional product cores.

### 1.2 Four classes of interface behavior

Every capability must be placed in exactly one class:

1. **Permanent orientation.** Always present because the professional must
   know where they are, what the object is, where it stands, and what action is
   available.
2. **Contextual professional surface.** Appears only when the current Deal,
   Work, evidence, role, or Decision requires it.
3. **Backend-only production machinery.** Performs work but is never operated
   by an ordinary professional.
4. **Excluded product behavior.** Does not belong in Cyrenza because it
   duplicates another object, transfers system work to the client, or creates
   a generic software category around the professional work.

There is no class called `acceptable after the product becomes larger`.

### 1.3 The permanent inclusion test

A capability belongs only when it helps Cyrenza:

- produce professional work;
- let a professional inspect or correct that work;
- preserve evidence, method, responsibility, or history;
- apply institutional judgment or authority; or
- improve later work through deliberately governed learning.

A visible control belongs only when the current user can take a meaningful
professional action with it in the current context.

## 2. Permanent interaction grammar

### 2.1 One primary canvas

Every route has one primary professional object and one primary working
surface. The product must not place several equal card grids, dashboards, or
mini-applications beside one another.

Examples:

- Home: the current instruction and resulting work.
- Deals: the selected transaction register or open Deal.
- Work: the selected bounded assignment and its natural surface.
- Vault: the evidence result set or selected source.
- Firm Intelligence: the selected Standard, Precedent, or Performance record.

### 2.2 One contextual inspector

Evidence, provenance, relationships, history, comments, and contextual
Cyrenza assistance use one secondary inspector region. Only one inspector is
open at a time. Closing it restores the exact primary context, selection,
scroll position, table position, and active filters where practical.

The inspector is not another product route and does not duplicate the primary
object.

### 2.3 One Assistant

There is one Cyrenza Assistant. Home is its full working environment. The
Assistant available inside Deals, Work, Vault, and Firm Intelligence is the
same conversation system with validated professional context.

```text
Firm
  → Workspace
  → Deal
  → Professional Work
  → native component
  → selected evidence, row, cell, issue, version, or record
```

The frontend supplies identifiers. The model never guesses a Deal, Work,
document, Decision, or intelligence record from prose.

### 2.4 Professional language

Use the actual CRE object or work name wherever it exists:

- Rent Roll Reconciliation
- Current-Effective Lease Review
- T-12 and NOI Normalisation
- Lender Comparison
- Development Draw Review
- Acquisition Underwriting
- Preliminary IC Approval

Do not substitute generic `workflow`, `job`, `task`, `insight`, `AI run`, or
`agent` labels.

`Work`, `Evidence`, `Issue`, `Output`, and `Decision` are acceptable umbrella
terms. The specific professional title should carry more visual and linguistic
weight than the umbrella.

### 2.5 Quiet success, explicit failure

Successful classification, extraction, reconciliation, calculation, policy
evaluation, and production remain summarized. The product does not require a
professional to inspect successful machine actions.

The product must make these conditions explicit:

- evidence Cyrenza cannot read;
- information Cyrenza cannot establish;
- conflicting sources;
- changed or stale work;
- a material unsupported assumption;
- a calculation or policy failure;
- work awaiting professional review;
- a Decision awaiting authority; and
- an action the user is not authorized to take.

## 3. Shared product shell

### 3.1 Global navigation

Persistent navigation contains:

- Home
- Deals
- Vault
- Firm Intelligence

The workspace switcher, user account, settings, security, connections, and help
remain support controls. They do not compete with the four cores.

There is no persistent navigation for Properties, Portfolios, Workflows,
Tasks, Agents, Tabular, Analysis, Outputs, Documents, or Knowledge.

### 3.2 Durable locations

The permanent route grammar is:

```text
/home
/deals
/deals/new
/deals/:dealId
/deals/:dealId/work/:professionalWorkId
/deals/:dealId/room
/deals/:dealId/decisions
/deals/:dealId/decisions/:decisionPackageId
/vault
/vault/folders/:folderId
/vault/files/:fileId
/firm-intelligence/standards
/firm-intelligence/standards/:standardId
/firm-intelligence/precedent
/firm-intelligence/precedent/:precedentId
/firm-intelligence/performance
/firm-intelligence/performance/:performanceId
```

Query parameters own filter, sort, view, and selection state when that state
must survive refresh or sharing. An inspector may use a query parameter rather
than replacing the primary route.

### 3.3 Shared attention contract

`Needs attention` is never an unexplained badge or count. Every attention item
must identify:

- the object requiring attention;
- the professional reason;
- the person or role expected to act;
- whether the matter blocks production or authority;
- the permitted next action; and
- the evidence or state supporting the request.

User-facing attention language is restricted to:

- Needs your answer
- Needs evidence
- Needs review
- Blocked
- Decision required
- Failed

`Ready` and `Complete` are states, not attention. A clear object receives no
decorative success badge unless confirmation is professionally meaningful.

### 3.4 Shared search and filtering grammar

Every list uses the same interaction:

```text
Search  |  pinned high-signal filters  |  Add filter
active filter chips                    |  Clear all
```

`Add filter` is field-aware. It shows only filters that:

- apply to the selected product family and professional object;
- map to a stable server-owned field;
- have applicable values in the current workspace or result context; and
- lead to a meaningful action or comparison.

There is no permanent `More filters` dumping ground. Growing data depth may
increase the values available through the same filter interaction; it must not
create a larger toolbar.

Rules:

- filters and sorting are server-backed;
- active query state is URL-backed;
- active filters become removable chips;
- counts describe the filtered server result;
- empty data and filtered-empty results are different states;
- mixed currencies are never sorted or ranged as if directly comparable;
- commercial stage values are scoped by Deal type; and
- a filter with no applicable values is not rendered disabled merely to show
  product breadth.

### 3.5 Shared table grammar

Tables expose the few fields required to identify the object, understand its
professional state, and choose an action. A type-specific headline value may
replace a generic column. The UI does not expose arbitrary database-field
selection or become a report builder.

When a professional needs a different working view, the system may provide a
small number of named, purpose-built views. It must not accumulate an
unbounded column-configuration product.

## 4. Home

Home is the simplest entrance to Cyrenza. Its permanent UI contains:

- current conversation identity and conversation history;
- the Ask Cyrenza composer;
- evidence and durable-object attachment/reference controls;
- a compact `Continue work` list; and
- a compact `Needs you` list.

The composer accepts an instruction before asking the user to choose internal
capability. Examples include:

- Create an acquisition Deal from this package and screen it.
- Reconcile the rent roll to the current-effective leases.
- Rebuild NOI from the T-12 and explain every adjustment.
- Compare these lender terms.
- What is preventing final approval?

Every result that creates or changes durable state includes a direct link to
the authoritative Deal, Work, evidence, Output, Decision, or intelligence
record. Conversation history is not the only place where professional work
can be recovered.

Home never becomes:

- a KPI dashboard;
- a generic chat landing page with feature suggestions;
- a news feed or daily brief;
- an agent or skill launcher;
- a project/task inbox; or
- a separate copy of Deal attention.

`Continue work` and `Needs you` are backend-composed resumptions of durable
objects, not generic notifications.

## 5. Deals

Deals is the authoritative transaction and capital-matter environment.

### 5.1 Deals index

The index is one professional register. It is not a card gallery, dashboard,
kanban by default, or universal pipeline visualization.

#### Permanent controls

- Search
- Status
- Deal type
- Owner
- Needs attention
- New Deal

`New Deal` offers exactly:

- Create with Cyrenza
- Create manually

#### Default columns

| Column | Meaning |
| --- | --- |
| Deal | Deal name with transaction type |
| Subject | Property, Property group, loan/collateral, lease requirement, project, or provisional subject |
| Stage | Transaction-specific commercial position |
| Economics | Typed headline amount or metric with currency and meaning |
| Owner | Responsible professional |
| Critical date | Date and its professional meaning |
| Attention | Actionable professional state, not a raw count alone |
| Updated | Latest meaningful activity |

When no headline economics are established, the cell remains `Not established`
or is omitted. The interface never substitutes a universal `Target amount`.

#### Pinned filters

- **Status:** Active, On hold, Completed, Archived, All
- **Deal type:** Acquisition, Refinance, Debt placement, Development, Lease
  transaction, Disposition, Workout, Asset review
- **Owner:** Me, Unassigned, named member, Anyone
- **Attention:** Needs my action, Needs attention, All

#### Contextual Add filter fields

- Commercial stage, after one Deal type is selected
- Subject or Property
- Asset class
- Country, region/state/province, or city
- Critical date and date kind
- Attention reason
- Currency
- Typed headline amount and comparable range
- Origination source
- Counterparty
- Created date

The backend transaction contract supplies Deal types, stages, typed economic
anchors, date kinds, and applicable values. The frontend does not hard-code one
acquisition lifecycle across all Deals.

#### Sorting

- Latest meaningful activity, default
- Critical date
- Deal name
- Created date
- Headline economics only after amount type and currency are comparable

A stage board is a named view scoped to one Deal type. Cyrenza never places
Construction, Lease Negotiation, Credit, and Workout Strategy into one invented
universal board.

### 5.2 Deal creation

There are two user-facing modes and one backend authority boundary.

#### Create with Cyrenza

The same Assistant is available from Home and Deals:

```text
Instruction and optional evidence
  → durable assistant intake
  → identity, duplicate, Property, scope, and authority checks
  → only material questions
  → authenticated confirmation
  → authoritative Deal and explicitly authorized Work
```

The confirmation state shows:

- proposed Deal name and type;
- subject and Property matches;
- commercial stage;
- owner;
- typed economics and currency where established;
- material dates;
- evidence received;
- duplicate disposition;
- Work that will begin, when explicitly requested; and
- only unresolved facts that affect identity, scope, or authority.

Each proposed material fact can open its source and has one state:

- Confirmed
- Proposed from evidence
- Needs your answer
- Not yet established

The model cannot perform the final confirmation action.

#### Create manually

Manual creation is one authoritative form submission:

```text
Type → Subject → Commercial stage → Owner
```

The Deal name is suggested and editable. Contextual optional fields are:

- originating relationship;
- principal counterparty;
- one next material date;
- one typed economic anchor;
- currency;
- supporting evidence; and
- an instruction for Cyrenza.

The form does not require a complete Property or asset class where the
transaction legitimately begins before those are known. It does not repeat the
entered values on a second proposal screen.

Uploads, connectors, Vault files, email threads, and data rooms are evidence
sources. They are never Deal-creation modes and never redirect into manual
creation.

### 5.3 Open Deal shell

Every Deal contains exactly four permanent destinations:

- Overview
- Work
- Deal Room
- Decisions

The Deal header permanently identifies:

- Deal name;
- transaction type;
- commercial stage and status;
- subject;
- owner; and
- the next permitted professional action, when one exists.

Secondary Deal administration includes Edit identity, Change stage, Archive,
and other capability-driven actions. It does not dominate the working surface.

### 5.4 Overview

Overview answers `Where does this Deal stand and what needs to happen?`

Its permanent composition is:

1. **Transaction position**
   - subject and Property group;
   - principal parties and origination;
   - transaction-specific stage;
   - typed headline economics;
   - material dates; and
   - participating professionals.
2. **Current professional case**
   - concise backend-composed case;
   - only material Deal-type metrics;
   - source, assumption, calculation, or Standard status for every material
     figure; and
   - current evidence cutoff and stale state where applicable.
3. **Needs attention**
   - ordered user actions;
   - missing evidence;
   - blocking issues;
   - Work awaiting review;
   - Decision authority; and
   - approaching material dates.
4. **Work**
   - active and recently completed named assignments;
   - status, owner, next action, and blocker; and
   - direct opening into the assignment's natural surface.
5. **Decision**
   - current gate, authority state, next checkpoint, conditions, and final
     Decision where recorded.

Meaningful activity is available contextually. It contains professional state
changes, not background processing logs.

Overview is not a configurable dashboard and does not repeat every document,
metric, issue, work item, or activity event.

### 5.5 Work index

Work is a list of bounded professional instructions, not a task system.

#### Default columns

- Assignment title
- Professional type
- Subject
- Status
- Responsible professional
- Due date
- Current professional surface
- Attention or next action
- Updated

#### Pinned filters

- Status: Scoped, In progress, In review, Completed, Cancelled
- Assignment type
- Needs my action

#### Contextual Add filter fields

- Subject type and subject
- Responsible professional
- Due date
- Attention reason
- Expected output type
- Evidence cutoff
- Updated date

`Start work` opens the Deal-bound Assistant. The professional describes the
purpose. Cyrenza prepares the bounded scope, subject, evidence cutoff,
exclusions, outputs, owner, and due date for confirmation. There is no generic
workflow builder.

### 5.6 Assignment shell

The assignment header identifies:

- specific professional title;
- purpose and instruction;
- subject and scope;
- evidence cutoff;
- exclusions;
- expected outputs;
- owner and reviewer;
- status and due date;
- material blocker or next action; and
- scope revision when the instruction changed.

The primary canvas opens the backend-returned `natural_surface`:

- tabular;
- analysis;
- diligence; or
- deliverable.

Other components appear as contextual assignment navigation only when they
exist. The UI never shows four empty permanent tabs and never asks the user to
choose the internal component before describing the work.

#### Structured Review

The visible title is the professional review name, such as Rent Roll
Reconciliation or Lender Comparison. `Tabular` remains an internal component
type, not the primary client label.

Permanent review controls are:

- search within the review;
- needs-review or exception state;
- source evidence; and
- open material issue.

Contextual filters, where applicable, include:

- variance or reconciliation state;
- changed since professional review;
- row subject such as tenant, unit, lease, lender, bid, report, or draw;
- source period or effective date; and
- row group.

The grid supports:

- exact source opening;
- correction with reason;
- comment;
- calculation explanation;
- connected variance or diligence issue; and
- history where a material value changed.

The professional approves the reviewed schedule or work product and resolves
material exceptions. Cyrenza does not require acceptance of every correctly
processed cell. Per-cell acceptance may appear only when that individual cell
is the explicit professional exception under review.

Ordinary professionals never see or configure extraction, classification,
manual-fill, formula, conditional, model, mapping, prompt, or evaluation modes.

#### Analysis

Analysis is transaction-native and deterministic. The visible structure is
provided by the Deal type, assignment type, applicable Firm Standard, and
backend analysis contract.

| Deal type | Professional analysis families |
| --- | --- |
| Acquisition | Property economics, debt, cash flow and returns, sensitivities |
| Refinance | Current debt and payoff, sizing, proceeds, costs and refinance risk |
| Debt placement | Financing request, lender terms, sizing, pricing and comparison |
| Development | Sources and uses, budget/draw, cost-to-complete, lease-up, stabilization and returns |
| Lease transaction | Effective terms, proposal comparison, occupancy costs, NER/NPV and options |
| Disposition | Valuation, bids, costs, debt payoff, proceeds and execution risk |
| Workout | Exposure/default, collateral, alternatives, recovery, loss severity and time |
| Asset review | Actual versus underwritten, leasing, NOI, capex, debt, forecast and alternatives |

The primary analysis composition contains:

- reviewed evidence inputs;
- explicit professional assumptions;
- deterministic calculations;
- scenarios required for the assignment;
- results and binding constraints;
- sensitivities;
- firm-standard evaluations;
- material warnings and stale state;
- source lineage; and
- native model/output.

Cyrenza does not recreate Excel as a general grid editor. It makes the model's
evidence, assumptions, calculations, changes, and review state legible and
produces the native workbook required by the professional process.

Reviewing Analysis, accepting an Output, and approving the transaction remain
three separate actions.

#### Diligence

Diligence is a material issue register, not a task board.

Default fields are:

- Issue
- CRE category
- Severity/materiality
- Professional consequence
- Status
- Expected actor
- Critical date, when material
- Supporting evidence

Pinned filters are Status, Severity, Blocking, and Needs my action.
Contextual filters include category, expected actor, date, source, assignment,
and recorded economic impact.

Issue detail contains:

- what Cyrenza established;
- why it matters to the transaction or assignment;
- economic or procedural consequence;
- exact supporting evidence;
- related variance or calculation;
- resolution or judgment required;
- accepted-risk rationale where authorized; and
- complete material activity.

Administrative task fields do not become the primary expression of diligence.

#### Outputs

The client-facing term is `Output` or the specific professional product name,
not `Artifact`.

Default fields are:

- Work product
- Format
- Version
- Professional status
- Evidence cutoff
- Review state
- Accepted by
- Updated

Pinned filters are Status and Type. Contextual filters include Format, Version,
Reviewer, and Created date.

The output surface supports:

- in-browser inspection where the format permits;
- exact claim-level source opening;
- assumptions and evidence cutoff;
- evaluation findings and unresolved exceptions;
- version comparison;
- download;
- return for correction; and
- professional acceptance or rejection where authorized.

`About this work product` presents scope, exclusions, method, evidence cutoff,
review, acceptance, and responsibility in professional language. Raw
responsibility manifests and production internals are not exposed.

### 5.7 Deal Room

Deal Room is the Deal-scoped evidence context over canonical Vault records.
It is not another data room, file store, Work environment, or umbrella for the
whole Deal.

#### Permanent controls

- Search Deal evidence
- Evidence state
- Document kind
- Add evidence
- Link existing Vault evidence

#### Default fields

- Document
- CRE document kind
- Effective/as-of date
- Source party
- Professional evidence state
- Current/controlling relationship
- Related Work
- Attention
- Added

#### Contextual Add filter fields

- Assignment
- Source party
- Effective/as-of date
- Relevance
- Authority: current, superseded, amendment/modification, draft, executed, not established
- Current version or all versions
- Evidence use
- Added date

The interface exposes exact evidence, admitted facts, conflicts, missing or
unreadable material, controlling-document relationships, and explicit
failures. It does not expose parser names, extraction mappings, model
confidence decimals, candidate-admission plumbing, worker state, or evaluation
corpora.

Adding evidence to an existing Deal never creates another Deal.

### 5.8 Decisions

Decisions represents human authority, not Cyrenza's production approval.

#### Decision index fields

- Decision requested
- Gate type
- Authority status
- Recommendation, when one exists
- Required authority
- Next checkpoint or action
- Due date
- Updated

Pinned filters are Status and Needs my action. Contextual filters include Gate
type, assigned approver, decision date, supporting assignment, and outcome
recorded.

#### Decision detail

The Decision surface contains:

- exact authority event being requested;
- executive case and recommendation;
- accepted supporting Work and Outputs;
- approved Analysis where applicable;
- material risks, conditions, and exceptions;
- applicable Firm Standard and authority version;
- permitted and required decision-makers;
- checkpoint state where policy requires it;
- final Decision and rationale;
- material audit history; and
- later actual outcome when recorded.

Only policy-required checkpoints appear. Cyrenza does not manufacture a
committee workflow or require Analysis for a gate that does not need it.

The interface keeps these actions visibly distinct:

- resolve or review professional work;
- accept or return an Output; and
- approve, condition, decline, defer, recuse, or return the authority event.

## 6. Vault

Vault is the firm's canonical evidence environment. It is not a generic cloud
drive, external investor data room, mixed knowledge feed, or output library.

### 6.1 Permanent views

- All evidence
- Needs attention
- Unassigned

`Recently added` is the default date sort available from All evidence, not a
separate permanent product destination. `Trash` is a secondary recovery
destination. Folders and preserved imported hierarchies are available inside
All evidence without becoming the authoritative CRE relationship model.

### 6.2 Permanent controls

- Search
- Evidence state
- Document kind
- Deal or Property context
- Add evidence

`Add evidence` supports:

- Upload files
- Upload folder or data room
- Gmail
- Outlook
- Google Drive
- OneDrive
- licensed CoStar evidence where permitted

These are evidence sources, not Deal-creation modes.

### 6.3 Default fields

| Field | Meaning |
| --- | --- |
| Document | Canonical filename and file type |
| Kind | CRE document classification |
| Context | Deal and Property relationships |
| Effective date | As-of or controlling date where known |
| Source | Provider and source party |
| Evidence state | Ready, Processing, Needs attention, Failed, Unsupported |
| Version | Version family and controlling relationship |
| Added | Date and actor/source |

Access state appears only when it changes how the current user may work with
the source. It is not a decorative column on every row.

### 6.4 Pinned filters

- Document kind
- Deal or Property
- Evidence state

### 6.5 Contextual Add filter fields

- Assignment
- File type
- Origin provider
- Source party
- Processing or interpretation state
- Document authority
- Access, for authorized users
- Added by
- Folder
- Uploaded date
- Effective/as-of date
- Current version or all versions
- Duplicate relationship
- Deal-, Property-, Work-, or Decision-linked state

The same field-aware filter control contains this depth. Vault does not render
an expanding permanent toolbar.

### 6.6 Search

Vault has one search interaction spanning:

- filename and metadata;
- full text;
- CRE entities;
- extracted facts and figures;
- tables;
- clauses and defined terms; and
- Deal and Property relationships.

Every result states why it matched and opens the exact page, sheet, cell,
clause, table, or source region. A generated answer may summarize results but
does not replace the source result set.

### 6.7 Document viewer

The viewer is one shared source environment used by Vault, Deal Room, Work,
Outputs, Decisions, and Firm Intelligence.

The primary region contains:

- document canvas or native recoverable representation;
- page/sheet navigation;
- search within source;
- exact cited-region focus;
- version selector; and
- permitted download or file action.

The contextual inspector begins with **Evidence** and provides, when present:

- extracted facts, tables, clauses, and effective terms;
- exact source coordinates;
- professional evidence state;
- unresolved conflict or correction;
- where the evidence is used;
- related and controlling documents;
- essential identity, source, access, and date details; and
- material history.

Relationships, Details, and History are contextual sections within the same
inspector. They do not need equal permanent tab weight when no relevant data
exists.

Explicit failure states include:

- unreadable;
- password protected;
- unsupported format;
- missing pages or sheets;
- incomplete OCR;
- incomplete interpretation; and
- failed processing with a permitted retry or replacement action.

## 7. Firm Intelligence

Firm Intelligence is the governed institutional layer connecting what the firm
approved, what it decided, and what happened. It is not a wiki, generic AI
memory, record feed, file library, or analytics dashboard.

Its permanent families are:

- Firm Standards
- Deal Precedent
- Performance Learning

Applicable intelligence must also enter Deal and Work context automatically.
The professional should not have to remember to browse Firm Intelligence before
continuing work.

### 7.1 Firm Standards

Firm Standards contains deliberate institutional policy and method.

Permanent views are:

- Active
- Governance
- Retired

`Governance` contains candidates and draft versions for users authorized to
review or activate policy. Ordinary professionals primarily encounter Active
Standards and the relevant evaluation inside Work or Decisions.

#### Standard index fields

- Standard
- Scope
- Version
- Effective date
- Owner/authority
- Status

Rule count is available in detail; it is not required as a permanent identity
column.

Pinned filters are Search, Scope, and Status. Contextual filters include Deal
type, asset class, jurisdiction, rule category/type, severity, required
authority, effective date, and policy set.

#### Standard detail

- human-readable purpose and institutional position;
- scope and applicability;
- effective version and dates;
- required evidence;
- thresholds and calculations;
- required scenarios;
- prohibited conditions and escalation triggers;
- approval and Decision Authority requirements;
- source and approval history;
- superseded versions; and
- evaluation history.

Authorized governance actions include propose change, create draft version,
review changes, activate, and retire. Ordinary users never operate a raw rule
builder.

Candidate records preserve origin, proposed scope/change, submitter, review,
decision, and promoted draft. No Deal observation, correction, outcome, or
precedent silently becomes policy.

### 7.2 Deal Precedent

Deal Precedent presents one composed professional record per governed Deal
Decision. Backend storage types do not become separate client-facing products.

Each precedent composes:

- Deal and subject;
- transaction context;
- accepted Work and Outputs;
- approved Analysis and assumptions;
- material findings, exceptions, and conditions;
- final Decision, rationale, and authority;
- supporting evidence; and
- later outcome where available.

#### Default fields

- Deal/Subject
- Transaction context
- Decision
- Approved headline economics
- Material conditions
- Decision date
- Outcome state

Pinned filters are Search, Deal type, Asset class, and Decision. Contextual
filters include Geography, Decision date, Gate type, Property,
Decision-maker, Currency, and Outcome state.

After one Deal type is selected, the same `Add filter` interaction can expose
comparable transaction metrics appropriate to that type. Mixed economic
meanings and currencies are never compared without explicit normalization.

Selecting precedents for comparison is an action within this family, not a
fourth intelligence product.

### 7.3 Performance Learning

Performance Learning connects the accepted case and Decision to subsequent
actual results. It never implies that an observation is an approved Standard.

#### Default fields

- Property/Deal
- Measurement period
- Performance state
- Largest material variance
- Actual-data cutoff
- Original Decision
- Updated

Pinned filters are Search, Performance state, Deal type, and Measurement
period. Contextual filters include Asset class, Geography, Property,
actual-data freshness, material variance, metric, variance direction, outcome
date, and original Decision.

#### Performance detail

- original Decision and accepted case;
- approved metrics and assumptions;
- actual metrics and cutoff;
- absolute and relative variance;
- material drivers and exact evidence;
- subsequent forecast where authorized;
- recorded professional learning;
- originating Deal and Precedent; and
- deliberately proposed Standard candidate, when one exists.

Performance state and variance are backend-owned. The frontend does not infer
them from unrelated records or display a time series the product does not
authoritatively hold.

## 8. Role adaptation without separate products

Cyrenza does not create separate applications for analysts, reviewers,
decision-makers, and administrators.

- A preparer sees evidence, active work, exceptions, corrections, and outputs.
- A reviewer sees material changes, assumptions, findings, evidence, and work
  acceptance.
- An authorized decision-maker sees the authority request, accepted support,
  risks, conditions, policy, and decision action.
- An administrator sees members, connections, security, Firm Standards, and
  authority governance.

The backend controls capability and expected actor. The frontend changes
available actions and priority, not the truth of the Deal.

## 9. Backend-only production machinery

The following may be technically powerful and extensive, but never become
ordinary professional UI:

- internal agents, packs, skills, prompts, and tool routing;
- OCR engines, parser selection, chunking, and worker queues;
- extraction mappings and schema-building controls;
- candidate-generation and admission implementation;
- model confidence decimals presented as authority;
- evaluation corpora, readiness scoring internals, and benchmarks;
- token, provider, latency, retry, and infrastructure telemetry;
- deterministic engine configuration that belongs to Cyrenza's CRE method;
- hidden production ownership or human fallback; and
- raw policy, responsibility-manifest, or provenance payloads.

Professional users receive the result, exact source, material exception,
method explanation, and permitted action.

## 10. Excluded product behavior

The following does not belong in Cyrenza's customer product:

- a visible agent or worker catalogue;
- a generic workflow or task builder;
- upload, email, connector, or Vault import as separate Deal-creation modes;
- a universal acquisition-shaped Deal lifecycle;
- a universal target amount;
- a fixed Review/Analysis/Diligence/Output tab set on every assignment;
- a requirement to approve every correctly processed row or cell;
- customer configuration of Cyrenza's extraction or calculation machinery;
- a Deal Room that duplicates Vault storage, permissions, or versions;
- an Analysis run required merely to access an unrelated Decision;
- a mixed Firm Intelligence feed of backend record types;
- automatic promotion of observed Deal behavior into Firm Standards;
- a generic analytics dashboard assembled from unrelated metrics;
- a second Assistant inside each product core; or
- persistent controls whose only purpose is advertising possible capability.

## 11. Contract and implementation map

| UI responsibility | Current authority | Required implementation boundary |
| --- | --- | --- |
| Deals index | `GET /v1/deals` | Wire server search, status, type, owner, attention, stage, date, typed sort, and pagination without frontend inference |
| Deal vocabulary | `GET /v1/deals/contract` | Render type-specific stages, date kinds, subjects, and economic anchors from the contract |
| Assistant creation | `/v1/deal-intakes` and authenticated confirmation | Keep assistant-only; render questions and confirmation in conversation |
| Manual creation | `POST /v1/deals` | One authoritative form; never enter assistant intake |
| Deal Overview | Deal detail and brief experience loaders | Compose position, attention, Work, and Decision without independent fetching or calculated readiness |
| Work | Professional Work list/detail and natural surface | Make named assignment the unit; preserve scope, subject, cutoff, outputs, state, actor, and next action |
| Structured Review | Native schedule and Tabular contracts | Hide production configuration; center exceptions, source, corrections, and reviewed work acceptance |
| Analysis | Deal-specific schemas/runs and generated model | Backend owns deterministic calculation and stale state; frontend explains and reviews |
| Diligence | Deal issue contracts | Present material professional findings, not generic task management |
| Outputs | Production deliverable/version/review/acceptance contracts | Use professional language and keep acceptance separate from Decision authority |
| Deal Room | Deal documents plus canonical Vault records | One evidence identity; no duplicate file system |
| Decisions | Authority, package, checkpoint, finalization, and outcome contracts | Render only policy-required authority and keep it separate from production |
| Vault | Canonical file, folder, version, access, evidence-view contracts | Add a first-class hybrid search/read model before promising exact semantic and structured search |
| Firm Standards | Standard, policy version, candidate, and evaluation contracts | Separate ordinary use from authorized governance |
| Deal Precedent | Decision, accepted Work, underwriting precedent, outcome, and FI record contracts | Provide one canonical composed precedent read model; do not compose truth ad hoc in the browser |
| Performance Learning | Approved case, Decision, Property performance, outcome and evidence contracts | Provide authoritative period/freshness/variance read models before rendering performance state |
| Shared attention | Object-specific backend attention fields | Converge on typed object, reason, expected actor, blocking state, action, and source semantics |
| Shared provenance | Evidence and claim-source contracts | One source inspector across Deal, Work, Vault, Decision, and Firm Intelligence |

### 11.1 Current frontend corrections

- Rename the client-facing Deal `Position` label to `Overview` while retaining
  backend brief/position contracts.
- Replace broad component assembly with backend-owned Deal and Work experience
  loaders.
- Remove ordinary user access to Tabular schema construction and production
  modes.
- Ensure Deal Room and Vault open the same canonical evidence and viewer.
- Replace mixed Firm Intelligence record-family rendering with Standards,
  composed Precedent, and authoritative Performance views.
- Remove any stale upload-first Deal creation path and any path where assistant
  evidence opens the manual form.
- Preserve Work acceptance, Output acceptance, and Decision authority as three
  distinct mutations.

## 12. Dependency-ordered implementation

The implementation order manages contract dependency. It does not authorize
temporary UI bloat or a different final interaction model.

1. **Shared professional primitives**
   - durable routing and context;
   - typed attention and expected actor;
   - evidence/provenance inspector;
   - loading, streaming, empty, stale, failure, denied, and partial states;
   - shared search/filter query behavior; and
   - capability-driven actions.
2. **Deals register and authoritative creation**
   - server-owned Deal vocabulary;
   - two creation modes;
   - one authoritative result; and
   - no evidence-source/creation-mode confusion.
3. **Deal Overview and Work**
   - one composed transaction position;
   - named bounded assignments;
   - natural work surfaces; and
   - review of material professional matters rather than system configuration.
4. **Vault and Deal Room evidence continuity**
   - one canonical file identity;
   - one shared viewer;
   - exact provenance;
   - document relationships and explicit failure; and
   - stale propagation into dependent work.
5. **Outputs and Decisions**
   - professional review and acceptance;
   - human authority; and
   - exact separation of the two.
6. **Firm Intelligence composition**
   - governed active Standards;
   - composed Decision Precedent; and
   - approved-case-to-actual Performance Learning.
7. **Home continuity**
   - instruction, durable handoff, continuation, and attention across the same
     underlying objects.

No step may introduce a temporary generic dashboard, task system, document
store, schema builder, or mixed intelligence feed on the assumption that it
will be simplified later.

## 13. Permanent acceptance test

The product fails this contract if a CRE professional must:

- learn Cyrenza's internal architecture before asking for work;
- configure how Cyrenza reads or calculates ordinary CRE concepts;
- inspect normal processing to discover material exceptions;
- approve every correct machine-produced value;
- navigate between duplicated Deal and Vault evidence;
- reconstruct one assignment from several independent modules;
- infer whether an action is professional review, Output acceptance, or human
  authority;
- browse Firm Intelligence manually to discover an applicable Standard already
  known to Cyrenza;
- maintain relationships already established by authoritative evidence; or
- face more permanent controls merely because Cyrenza supports more work.

The product passes when the professional can:

1. state the CRE instruction;
2. confirm the Deal, scope, evidence boundary, and expected output;
3. leave Cyrenza to perform normal production;
4. return directly to reviewable work or a material exception;
5. inspect the exact evidence and method behind any material conclusion;
6. correct or resolve only what requires professional involvement;
7. approve the work without confusing that approval with transaction
   authority;
8. make or record the permitted human Decision; and
9. later see the exact precedent and outcome without the system silently
   converting observation into firm policy.

Cyrenza may become substantially more capable without gaining another product
core, another interaction grammar, or another layer of visible operational
machinery. That is the permanent standard.
