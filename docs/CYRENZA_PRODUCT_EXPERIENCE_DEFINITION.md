# Cyrenza Product Experience Definition

> **Superseded for visible product composition on 31 August 2026.** The
> authoritative product and UI contract is now
> [`CYRENZA_PRODUCT_UI_CONSTITUTION.md`](./CYRENZA_PRODUCT_UI_CONSTITUTION.md).
> This document remains as historical design context only and must not be used
> to restore Home navigation, Deal dashboards, visible Professional Work,
> Brief/workpaper product surfaces, a generic working canvas, or permanent
> Deal modules.

**Status:** Authoritative product and interaction definition

**Date:** 25 August 2026

**Scope:** Authenticated application, canonical demonstration, and marketing
handoff. This document governs product behavior and interface composition; it
does not prescribe the final visual design.

The exact permanent UI surfaces, controls, filters, contextual disclosure,
backend-only machinery, and excluded product behavior are governed by
[`CYRENZA_PERMANENT_UI_CONTRACT.md`](./CYRENZA_PERMANENT_UI_CONTRACT.md). This
definition owns the product model; the permanent UI contract owns its exact
customer-facing composition.

## 1. The product being expressed

Cyrenza is the professional commercial real estate production platform through
which firms turn source evidence into governed professional work, apply human
authority, and retain what the firm decided and subsequently learned.

The customer is not buying a chatbot, a project manager, a generic data room,
an agent catalogue, or another place to manually coordinate CRE work. The
customer is buying a materially faster and more disciplined way to produce
professional CRE work.

The user-level promise is:

```text
Give Cyrenza the Deal and the work required.
Cyrenza organizes the evidence, produces the work, surfaces what matters,
and preserves the professional record.
```

Institutional users retain investment, credit, asset, and other delegated
authority. Cyrenza owns increasingly more of the production beneath that
authority.

## 2. The permanent product boundary

The authenticated product has four permanent customer-facing cores:

| Core              | User expectation                                              | Durable owner                          |
| ----------------- | ------------------------------------------------------------- | -------------------------------------- |
| Home              | Ask for work or continue it                                   | Conversation and initiation            |
| Deals             | Understand transactions and produce Deal-bound work           | Transaction state, work, and decisions |
| Vault             | Find, organize, and verify source evidence                    | Canonical files and folders            |
| Firm Intelligence | Use the firm's standards, precedent, and performance learning | Governed institutional knowledge       |

Settings and security are administrative support, not a fifth product core.

Do not add visible cores for Properties, Portfolios, Workflows, Agents,
Artifacts, Tabular, Analysis, Surveillance, Outputs, or Knowledge. These may be
real domain objects or capabilities without becoming navigation.

## 3. The user's mental model

The platform must preserve four distinct CRE concepts:

```text
Deal
  the transaction or capital matter

Subject
  the Property, Properties, lease, documents, or other CRE records concerned

Work
  the bounded professional instruction being produced

Decision
  the human authority event that permits, conditions, returns, or stops action
```

Users must never need to understand the backend distinction before they can
start. The distinction exists so that Cyrenza can give them simpler choices and
preserve a truthful professional record.

Examples:

```text
Deal:       Atlantic Quarter Acquisition
Subject:    Atlantic Quarter and its current leases
Work:       Current-Effective Lease Review
Decision:   Preliminary acquisition approval
```

## 4. Interaction principles

### 4.1 Start with the professional purpose

Users choose or describe the actual CRE work, not the backend capability that
will fulfil it. They should ask for `Current-Effective Lease Review`, not choose
between extraction, Tabular, diligence, Analysis, and artifacts.

### 4.2 Show the current position, not the whole machine

Every environment initially answers the few questions required to continue.
Additional evidence, history, policy detail, calculations, and provenance are
available in context. They are not all displayed at once.

### 4.3 Make exceptions louder than normal processing

Cyrenza should not make a professional inspect every successful machine action.
Normal work may remain summarized. Conflicts, missing evidence, failed cells,
material variances, blocking findings, changed assumptions, and required human
judgment must be easy to reach.

### 4.4 Use CRE language at the point of work

The interface may be minimal, but it must say `rent roll`, `lease amendment`,
`NOI normalization`, `recovery variance`, `debt yield`, `draw request`, and
`decision condition` where those are the actual concepts. It must not replace
them with generic tasks, records, jobs, or insights.

### 4.5 Treat AI as behavior, not product navigation

The Assistant may start, explain, or continue any permitted work. Internal
agents, skills, tools, reasoning chains, model routing, extraction jobs, and
evaluators are never presented as products the user must operate.

### 4.6 Preserve human authority exactly

The product must distinguish a principal decision, delegated approval,
independent approval, committee decision, conditional decision, and policy
exception. It must never manufacture approval theater.

### 4.7 Let the backend own professional state

The frontend displays returned status, capabilities, attention, readiness,
policy results, natural work surface, and next actions. It does not calculate or
infer them from loosely related records.

## 5. Global navigation and continuity

The persistent destinations are:

```text
/home
/deals
/vault
/firm-intelligence
```

Every durable object must have a restorable location. Browser refresh, Back,
Forward, shared links, and permission-denied states must work without relying on
transient component state.

The active Deal remains available as context when the user moves to Home or
opens Deal-linked evidence. Returning must restore the prior work, selection,
filters, and relevant scroll or grid position where practical.

Cross-core links do not duplicate records:

- Deal Room links to canonical Vault files.
- Firm Intelligence links back to originating Deals, decisions, work, and
  evidence.
- Home links to the durable work it created or changed.
- The same file can support several Deals or work products without becoming
  several physical files.

## 6. Home

Home is the simplest entrance to Cyrenza. It owns conversation, not the durable
work created through conversation.

Users can:

- describe an opportunity;
- attach or reference evidence;
- ask Cyrenza to create a Deal;
- request named CRE work;
- ask what requires attention;
- ask for an explanation of a source-linked result; and
- resume work already attached to a Deal.

When Home creates or changes durable state, the response identifies what was
created or changed and offers a direct route to it. The user is never expected
to recover professional work from conversation history.

The Assistant's streaming language describes actual backend events. It is not a
hard-coded theatrical sequence and does not expose hidden reasoning.

### 6.1 Assistant context and durable work

The Assistant is one continuous interaction across Home and Deal-bound work.
Its context narrows and widens with the user's location:

```text
Firm
→ Workspace
→ Deal
→ Professional Work
→ native component
→ current selection
```

At Home, the user may supply a new instruction without repeating the history
already held by the active Deal and Property records. Inside named work, the
frontend supplies the exact `professional_work_id`, natural surface, component
and current selection. The model is never expected to recover these identifiers
from prose, filenames or conversation history.

Conversation preserves intent and explanation. Professional Work preserves the
scope, progress and result. Closing a conversation, navigating elsewhere or
losing a connection must not discard the work. Authorized processing may
continue and the user may return to completed results or the few items requiring
attention.

The embedded Assistant inside a working surface is not a second Assistant. It
inherits the current surface and selection. For example, a question asked while
two lease cells are selected concerns those cells and their source evidence
unless the user deliberately widens the scope.

The Assistant uses Tabular when the professional instruction requires a saved,
repeatable structured review across several documents, subjects, periods,
proposals or findings. It does not create a Tabular Review for an explanation,
a simple Deal-state question, one source lookup or an instruction that belongs
more naturally in deterministic Analysis, diligence or a deliverable. The user
describes the CRE purpose; Cyrenza opens or creates the appropriate work surface.

Personal working preferences are separately controlled and inspectable. They
may affect preferred area units, currency presentation, response detail,
citation presentation and explicit output conventions. They never become Deal
facts, underwriting assumptions, Firm Standards or Firm learning.

## 7. Deals

Deals is the firm's transaction book and the place where Deal-bound
professional work is produced.

### 7.1 Deal list

The Deal list answers:

- What Deal is this?
- What Property or Properties does it concern?
- Where does it stand?
- Who owns it?
- What material matter requires attention?
- What decision or critical date is next?
- What changed recently?

The default view is **Live**, which maps to backend status `active`.

Status views are:

- Live (`active`)
- On hold (`on_hold`)
- Completed (`completed`)
- Archived (`archived`)

`All` may exist as a filter reset. It is not a fifth Deal status. `Declined` is
a decision or Deal-stage outcome, not a top-level status invented beside the
backend contract.

Search and filters may include Deal type, asset class, market, owner, stage,
critical date, and material attention. They narrow the same list; they do not
create separate dashboards.

Each list result should expose only the minimum professional identity and
position needed to choose a Deal:

- Deal name and type;
- primary Property, with an indication when several Properties are involved;
- stage and status;
- owner;
- next critical date;
- material attention count; and
- latest activity.

Do not place every metric, document count, work item, or historical action on
the list.

### 7.2 Creating a Deal

Cyrenza does not invent a new commercial process for CRE transactions. It
preserves how a matter actually begins and removes the administrative work
required to establish it in the firm's system.

Two events remain distinct:

```text
Commercial origination
  an opportunity, mandate, event, requirement or problem enters the firm

System creation
  the firm records enough identity, ownership and position to advance it
```

A Deal is not created merely because a form was completed. It is created when
the firm recognizes a transaction or capital matter it intends to screen,
advance, supervise or preserve. An inbound email, new file or connector event
may be proposed to the user by the Assistant; it may not silently create an
authoritative Deal.

```text
Home or Deals Assistant
→ instruction and optional evidence
→ assistant Deal intake
→ identity, duplicate, Property and authority checks
→ authenticated confirmation
→ authoritative Deal
```

Or:

```text
Deals
→ Create manually
→ Type, Subject, Commercial stage and Owner
→ one authoritative submission
→ authoritative Deal
```

#### Two entrances, one authoritative Deal

There are exactly two user-facing creation modes:

1. **Create with Cyrenza.** The same Assistant is available from Home and
   Deals. It prepares a durable Deal intake from the user's instruction and
   any supplied evidence, asks only material identity questions, and presents
   one authenticated confirmation action.
2. **Create manually.** A professional creates an authoritative Deal directly
   from one concise form in Deals. It does not create a Deal intake and it does
   not repeat the entered facts on a proposal screen.

Uploads, Vault files, Gmail, Outlook, Google Drive and OneDrive are evidence
sources. They are never additional creation modes. Uploading a file to Vault
does not create a Deal; attaching evidence to an existing Deal does not create
another Deal; and evidence supplied to the Assistant never opens the manual
form.

Both modes call the same backend authority boundary. It owns permissions,
duplicate protection, Property creation and matching, Property-group links,
transaction vocabulary, ownership, evidence links, activity, optional
Professional Work and atomicity. The resulting Deal is therefore identical
regardless of its entrance.

The Assistant may receive:

- one file, several files, or a complete data-room hierarchy;
- Google Drive or OneDrive material when connected;
- Gmail or Outlook messages and attachments when connected;
- an existing Property or Property group;
- an instruction from Home or from the Assistant embedded in Deals; or
- any deliberate combination of those inputs.

Information already available in evidence is not retyped. Information not yet
known remains explicitly unknown.

#### Manual creation

Manual creation is the fast authoritative path for a professional who already
knows what the matter is. Its core is:

```text
Type → Subject → Commercial stage → Owner
```

`Subject` can be an existing Property, several Properties, a new provisional
Property, a loan and its collateral, a premises requirement, a development
project or site search, a document set, or the Deal itself while the exact
Property remains unsettled. A complete Property record and asset class are not
universal prerequisites.

The Deal name is suggested from the subject and transaction type and remains
editable. Optional information available at creation includes originating
relationship, counterparties, the next material date, one typed economic
anchor, supporting evidence, and an instruction for Cyrenza.

If no instruction is supplied, the action is `Create Deal`. If an instruction
is supplied, the action is `Create Deal and begin work`. Manually entered facts
are not repeated on a second review screen. A material Property or Deal
duplicate is resolved before the authoritative request commits, not by
redirecting manual creation into assistant intake.

#### Transaction-specific commercial position

One acquisition-shaped stage list may not be applied to every Deal:

| Deal type | Commercial lifecycle |
| --- | --- |
| Acquisition | Screening → Underwriting → Offer → Under contract → Due diligence → Closing → Closed or Passed |
| Refinance | Identified → Sizing → Lender market → Underwriting/Credit → Commitment → Closing → Funded or Passed |
| Debt placement | Mandate → Lender outreach → Term sheets → Selection → Credit/Commitment → Closing → Funded or Passed |
| Development | Opportunity/Site control → Feasibility → Entitlements/Design → Financing → Construction → Lease-up → Stabilized |
| Lease transaction | Requirement → Market/Touring → Proposals → LOI → Lease negotiation → Executed → Commenced or Passed |
| Disposition | Hold/Sell → Preparation → Marketed → Bids/BAFO → Buyer selected → Under contract → Closing → Closed or Withdrawn |
| Workout | Watchlist/Trigger → Assessment → Strategy → Negotiation → Execution → Monitoring → Resolved |
| Asset review | Opened → Analysis → Recommendation → Authorized action → Monitoring → Complete |

The Deal stage is the commercial position. Document processing and individual
Work progress remain separate states.

The economic anchor is also typed rather than stored as one universal target
price: guide or purchase price, payoff or requested proceeds, loan request,
development cost or capital requirement, lease occupancy economics, expected
sale price, or outstanding exposure. Asset review may have no headline amount.
Currency is explicit, evidence-derived, inherited from an existing Property or
firm setting, or `not established`; it is never inferred from Cyrenza's founder
or company geography.

#### Cyrenza-assisted creation

The assisted path behaves identically whether opened from Home or Deals. It
performs a fast identity pass before complete document processing finishes. It
proposes transaction type, subject, Property matches,
principal parties, origin, currency, commercial stage, material dates,
headline economics, evidence received, likely duplicates and whether the user
gave a bounded instruction.

Every proposed fact exposes its source and one of four professional states:

- confirmed;
- proposed from evidence;
- requires an answer; or
- not yet known.

The product does not expose model-confidence decimals as a substitute for those
states.

The Assistant cannot perform the confirmation. It creates a durable
confirmation request bound to the authenticated user, conversation, exact
intake and proposal version. The user's action creates atomically:

- the Deal;
- any new or existing Property links and transaction-specific Property group;
- Deal ownership, source, participants and critical dates;
- canonical Vault evidence and document versions;
- the durable activity record; and
- Professional Work only when explicitly requested, including its subject,
  expected output, evidence cutoff and exclusions when known.

The Deal opens immediately while longer-running interpretation continues in
the background. If identity, authority or a material link cannot be committed,
Cyrenza must not leave a half-created Deal.

Evidence-led Deal capture is not the differentiation: Dealpath, DealCloud and
other systems already extract offering memoranda and inbound material into a
pipeline record. Cyrenza's product movement begins when the same instruction
and evidence establish the Deal and, when authorized, begin the governed
professional production required to advance it.

### 7.3 Open Deal

The old permanent `Brief / Deal Room / Analysis / Decision` tabs are retired as
the product model.

The authoritative composition is:

```text
Deal
├── Position and work                       landing
├── Work / {professionalWorkId}             natural work surface
├── Deal Room                               Deal evidence
└── Decisions / {decisionPackageId}         human authority
```

The Deal landing gives the shortest accurate understanding of the transaction.
It answers:

- What is the Deal and its subject?
- What is the current professional position?
- What evidence or material risk requires attention?
- What work is active, awaiting review, or complete?
- What Decision gates exist?
- What should happen next?

The backend `Deal Brief` remains the composed read model powering this position.
`Brief` is not a separate user-facing work product and does not need to remain a
navigation label.

The landing does not become a dashboard of every backend capability. It may
prioritize no more than the few next actions materially required to continue.

### 7.4 Work

The user-facing umbrella word is **Work**. Individual items are always named in
specific CRE terms. The interface should normally emphasize the names, not the
abstract phrase `Professional Work`.

Examples:

- Current-Effective Lease Review
- Rent Roll Reconciliation
- T-12 and NOI Normalisation
- Acquisition Underwriting
- Refinance Analysis
- Lender Comparison
- Technical Diligence Review
- Environmental Findings Review
- Development Draw Review
- Preliminary IC Materials
- Final Credit Memo

A work item preserves its purpose, subject, instructions, scope, exclusions,
expected outputs, owner, due date, source cut-off, status, and revisions.

User-facing work statuses are:

- Scoped
- In progress
- In review
- Completed
- Cancelled

The work can be initiated from Home, from the Deal, from evidence in the Deal
Room, or from an authorized firm template. The creation interaction asks only
for facts that cannot be safely resolved from the Deal, its evidence, and Firm
Standards.

Opening work follows the backend-returned `natural_surface`. The frontend never
infers the surface from the title.

#### Tabular work

Tabular is the natural surface for structured review across many documents,
subjects, proposals, periods, or findings.

A Deal may have zero, one, or many saved Tabular Reviews. Each one belongs to a
bounded professional purpose:

```text
Current-Effective Lease Review
  one row per lease or tenant; base lease and amendments can be grouped

Rent Roll Reconciliation
  one row per tenancy or unit

Lender Comparison
  one row per lender or proposal

Environmental Findings Review
  one row per report or finding
```

There is no single universal table for a Deal. Tabular is not a top-level core,
an Analysis subsection, or a Vault feature.

The Tabular surface may support source selection, configurable typed columns,
streaming cell completion, exact cell evidence, corrections, verification,
locking, comments, reruns, export, and deliberate promotion. These capabilities
should appear as required by the work, not as an initial wall of controls.

Native reviewed CRE schedules and flexible Tabular Reviews have different
authority. Native schedules may feed deterministic calculations after review.
Flexible results remain work-product findings until deliberately promoted.

#### Analysis work

Analysis is the natural surface for deterministic CRE economics, including
acquisition, refinance, debt placement, development, lease transaction,
disposition, workout, and asset-review problems.

It presents the source state, required assumptions, user overrides and reasons,
scenarios required by the applicable standard, deterministic results,
sensitivities, binding constraints, warnings, model artifact, and professional
review state.

It is not a permanent destination on every Deal. It appears when the named work
requires economic Analysis.

#### Diligence work

Diligence work organizes material findings and their professional resolution.
Each finding retains CRE category, severity, evidence, economic or transaction
impact, owner, critical date, required resolution, status, and accepted-risk
rationale where applicable.

The product should emphasize open, material and blocking findings. A generic
task-board experience is not the primary expression.

#### Deliverable work

Deliverable work concerns the professional output and its acceptance: memo,
report, analysis pack, model, recommendation, or other agreed output.

The user can inspect the output version, evidence and assumptions used,
evaluation findings, unresolved exceptions, review state, responsibility scope,
and acceptance decision. Internal production plumbing remains hidden.

### 7.5 Deal Room

Deal Room has one meaning: the governed evidence available to the Deal.

It contains:

- Deal-linked folders and files;
- preserved imported data-room hierarchy;
- document versions and primary-source designation;
- CRE document classification and dates;
- source party and subject links;
- extraction and source-review state;
- missing, unreadable, duplicated, or conflicting evidence;
- access controls; and
- links to the work and Decisions using each source.

Users can add local files, link existing Vault files, or import from connected
sources. They can preview evidence without losing their place in the work that
opened it.

Deal Room is not the home of Tabular, Analysis, diligence, or deliverables.
Those work products use its evidence.

Vault owns the canonical file. Deal Room is the Deal-filtered professional
context over the same file.

### 7.6 Decisions

A Deal can contain zero, one, or many human Decision gates. Examples include:

- screening;
- diligence authorization;
- bid or term-sheet authorization;
- preliminary approval;
- re-trade;
- policy exception;
- final approval;
- closing authorization; and
- workout or disposition alternative selection.

The Decisions destination answers:

- What authority event is being requested?
- What accepted work and evidence support it?
- Which Firm Standard and authority version apply?
- Who is permitted or required to decide?
- What is pending, approved, declined, conditional, returned, or recused?
- What conditions remain unresolved?
- What exact human authority was exercised?

Cyrenza renders the authority path resolved by policy. It supports authorized
principal, delegated individual, independent, multi-stage, and committee
decisions without presuming one universal structure.

Analysis may support a gate but is not synonymous with a gate. A screening,
consent, exception, or closing decision can be supported by other accepted work
and evidence.

## 8. Vault

Vault is the firm's canonical evidence environment. It is not another detached
file drive, a generic knowledge base, a work-product area, or primarily an
external virtual data room.

CRE evidence arrives as offering memoranda, rent rolls, operating statements,
leases and amendments, loan packages, appraisals, title and survey material,
construction budgets and draws, correspondence, lender terms, bids and many
other document families. The professional problem is not only finding a file.
It is determining what the file is, whether it is complete and current, which
version or amendment controls, what facts may safely be used, and where each
fact later appeared.

Vault therefore answers five questions:

1. What evidence does the firm possess?
2. What exact source and version is it?
3. What CRE subject, period, Deal and work does it concern?
4. What has Cyrenza safely established from it, and what remains unresolved?
5. Everywhere this evidence was used, can the professional return to the exact
   page, table, clause, cell or region?

### 8.1 Canonical identity and organization

One physical file can support several Deals and assignments without being
copied into competing stores. Vault owns:

- immutable file identity and source version;
- original filename, format, content hash, origin and source provider;
- preserved local or imported data-room hierarchy;
- folders, nesting, breadcrumbs, rename and move;
- duplicate groups and explicit version families;
- current, prior, draft, executed, superseded and amended relationships;
- Property, Deal, lease, loan, participant, assignment and Decision links;
- access policy, confidentiality, retention, deletion and recovery; and
- complete file and permission activity.

Folders answer `where was this kept?`; relationships and CRE metadata answer
`what is it and what does it support?`. The relational truth must not depend on
a user maintaining the perfect folder structure.

The primary Vault views are:

- **All evidence**;
- **Recently added**;
- **Unassigned**, where no authoritative subject or Deal relationship exists;
- **Needs attention**, where a material classification, version, authority,
  readability, conflict or admission issue remains; and
- **Trash**, with recoverable deletion inside the applicable retention period.

These are live views, not manufactured folders.

### 8.2 Evidence intake

Evidence enters once through local upload, folder/data-room upload, Gmail,
Outlook, Google Drive, OneDrive or licensed CoStar access. Intake must preserve
source identifiers, messages and attachment relationships, directory paths,
timestamps, permissions and exact versions where the provider exposes them.

Validation, malware/quarantine state, hashing and duplicate checks happen
before evidence becomes usable. An imported data room may preserve its external
structure without making that structure the authoritative CRE model.

Initial Vault scope does not require Cyrenza to replace external deal-sharing
and investor VDRs. Controlled external sharing, Q&A, watermarks, download
restrictions and bidder analytics are a separate commercial capability if and
when clients require Cyrenza to operate the external room.

### 8.3 Document interpretation

Every supported format produces one canonical internal document representation:

- pages, reading order, text spans and exact coordinates;
- tables, cells, merged regions and headers;
- spreadsheet sheets, values, formulas, names and cell references;
- sections, headings, clauses, schedules and exhibits;
- form fields, checkboxes, images and handwriting where recoverable;
- emails, messages and attachments; and
- links among base documents, amendments, modifications, restatements and
  controlling versions.

Processing includes format recovery, OCR, layout reconstruction, automatic CRE
classification, table and clause extraction, defined-term and cross-reference
resolution, candidate facts, units, currencies, periods, document authority,
and exact field-level provenance.

The interface shows meaningful professional states, not pipeline internals:

- processing;
- ready;
- needs attention;
- unreadable or incomplete;
- unsupported;
- failed with a permitted retry; and
- superseded or not controlling.

Internal parser names, mappings, evaluation corpora, model routing and worker
state remain operational machinery.

### 8.4 Candidate evidence and authoritative evidence

OCR or extraction does not make a fact authoritative. Vault distinguishes:

```text
source content
→ typed candidate fact
→ deterministic validation and reconciliation
→ admission or explicit exception
→ authoritative Deal evidence
```

Every material candidate carries value, definition, unit, currency, period,
source coordinates, extraction method, validation state and alternatives when
applicable. Admission may require type validity, required-field coverage,
internal arithmetic consistency, document authority and cross-document
consistency. Model confidence alone never admits a material fact.

Facts, assumptions, calculations, Firm Standards and human decisions remain
different objects even when displayed together.

### 8.5 Document hierarchy and effective terms

Correct extraction from the wrong controlling document is still wrong. Vault
therefore resolves and exposes:

- base lease → amendment chain → current effective terms;
- original loan → modification or forbearance → current obligations;
- original budget → change orders → revised budget;
- historical statement → restatement → controlling period;
- preliminary → final report; and
- draft → executed agreement.

Genuinely ambiguous precedence or language returns to an authorized client
professional. Cyrenza may not silently select the most recent filename and call
it authority.

### 8.6 Search and inspection

Search spans filename, full text, semantic CRE meaning and structured evidence.
Professionals can search and filter by Property, Deal, document kind, source
party, tenant, lender, borrower, clause, defined term, figure, currency, date,
period, geography, version, authority and review state.

Search results remain source results. A generated answer may summarize them,
but it may not replace the evidence list or provenance.

One consistent viewer supports PDF, spreadsheet, word-processing and other
recoverable formats. It can open directly to the cited page, table, cell,
clause or region and show:

- the canonical source;
- document identity and version;
- related and controlling documents;
- extracted tables, clauses and facts;
- unresolved evidence issues; and
- every Deal, Work item, deliverable or Decision using the evidence.

### 8.7 Vault and Deal Room

Vault owns the canonical evidence. Deal Room is a transaction lens over the
same evidence. It adds Deal-specific relevance, missing-evidence requests,
coverage, conflicts, current authority, production exceptions and links to the
work and Decisions consuming each source.

Deal Room must never become a second upload store. A correction to canonical
evidence propagates through the authoritative relationships and marks dependent
work stale where required.

Vault is complete when a permissioned real document can enter Cyrenza once,
retain its exact identity and hierarchy, become safely admitted evidence,
support professional work and a human Decision, and later be reopened from any
dependent claim without losing the source location or the history of what
changed.

## 9. Firm Intelligence

Firm Intelligence is not a mixed record feed, wiki, file manager, or second
chatbot. It exposes three professional bodies of institutional knowledge:

Individual ingredients are not unprecedented: firms already maintain policy
documents, transaction databases, approved models and asset-performance
reporting. Cyrenza's new product proposition is the governed connection among
them. The exact accepted work and human Decision become Deal Precedent; later
actual performance remains linked to what was originally believed; observed
results may propose a Standard change but can never silently become policy.
That closed professional record is what Cyrenza brings to the firm—not a claim
that CRE firms have never had standards, precedents or performance data.

### 9.1 Firm Standards

What the firm has deliberately approved as its current institutional position:

- investment criteria;
- credit policy;
- underwriting standards;
- Decision Authority;
- required evidence and diligence;
- market and asset-class conventions;
- valuation and exit assumptions;
- required stress cases; and
- memo, review, and acceptance standards.

Every Standard has human-readable meaning plus its governed metadata: scope,
owner, version, effective date, approval state, superseded version, and
structured rules where deterministic enforcement is appropriate.

Ordinary users should not be presented with a raw policy-rule builder.

Candidate changes live within the governance of Firm Standards. A candidate
preserves its source, review, approval, draft-version creation, and activation.
Observed Deal behavior can never silently become firm policy.

### 9.2 Deal Precedent

What the firm previously considered and decided:

- approved, declined, and conditional Deals;
- exact accepted assumptions and Analysis;
- rationale, conditions, risks, and exceptions;
- counterparties and terms;
- originating deliverables and evidence; and
- comparable underwriting precedents.

Users search and compare coherent Deal precedents. Risks, relationships,
markets, Deal types, and asset classes are filters and context—not competing
top-level intelligence families.

### 9.3 Performance Learning

What happened compared with what the firm believed:

- underwriting versus actual performance;
- approved business plan versus current plan;
- forecast versus occupancy, NOI, capex, lease-up, covenant, refinance, sale,
  or recovery outcomes;
- material recurring variances; and
- candidate improvements to Firm Standards.

Performance Learning must distinguish observed results from approved policy.

### 9.4 Entry and search behavior

The first visit enters **Firm Standards**. Subsequent visits may restore the
last family used. Do not default to an `All` stream mixing raw record types.

A global Firm Intelligence search may search all three families, but results
must remain grouped and labelled by family. Within a Deal, Cyrenza should bring
applicable Standards and comparable Precedent into context so the user does not
have to browse manually before continuing work.

The durable locations are:

```text
/firm-intelligence/standards
/firm-intelligence/standards/:standardId
/firm-intelligence/precedent
/firm-intelligence/precedent/records/:recordId
/firm-intelligence/precedent/underwriting/:precedentId
/firm-intelligence/performance
/firm-intelligence/performance/comparisons/:comparisonId
```

These route names define product identity, not visual navigation treatment.

## 10. Shared state behavior

Every data environment must distinguish:

- initial loading;
- background refreshing;
- live processing or streaming;
- genuine empty state;
- filtered-empty state;
- recoverable error;
- access denied;
- missing or deleted object;
- stale or conflicting version;
- partial success; and
- completed state with attention.

An empty state explains what belongs in that core and offers the single most
appropriate start action. It does not simulate data or show an empty dashboard.

Processing language comes from actual backend state. Technical error details
remain available for support, while the primary message says what failed, what
was preserved, and what the user can do next.

Actions are rendered from backend capabilities. Unavailable high-value actions
should explain the permission, evidence, policy, review, or state requirement
when that explanation helps the user progress.

Destructive, authority-changing, promotion, finalization, and acceptance
actions require deliberate confirmation. Ordinary navigation, source preview,
filtering, saving, and reversible corrections should not be burdened with
ceremony.

## 11. Role adaptation

The product does not become a separate application for every role.

- An analyst primarily encounters source state, active work, exceptions, and
  corrections.
- A senior reviewer encounters assumptions, material changes, findings,
  accepted evidence, and professional acceptance.
- An authorized decision-maker encounters the decision case, conditions,
  authority, supporting accepted work, and exact decision action.
- A firm administrator encounters Firm Standards, authority configuration,
  members, connections, security, and governance.

The backend decides capabilities. The frontend changes available actions and
priority, not the truth of the underlying Deal.

## 12. Simplicity acceptance test

An experience fails Cyrenza's product standard if it requires the user to:

- choose an internal agent, tool, workflow, or model;
- decide whether work belongs in Tabular, Analysis, or an artifact before
  describing the professional purpose;
- inspect all successful extraction to discover the few material exceptions;
- manually recreate links already known from Deal evidence;
- understand backend stages to find current work;
- navigate a mixed intelligence feed of assumptions, risks, relationships, and
  outcomes;
- create an Analysis run merely to reach an unrelated Decision gate;
- treat a Deal Room as an umbrella for the whole transaction; or
- configure CRE concepts Cyrenza should already understand.

An experience passes when a new CRE professional can:

1. create or open the Deal;
2. understand its position;
3. open the named work requiring attention;
4. inspect exact evidence when needed;
5. review or correct the material point;
6. complete the permitted professional or authority action; and
7. return without losing context.

## 13. Canonical product demonstration

The canonical demonstration is one realistic acquisition Deal, not a tour of
features.

### Demonstration subject

`Atlantic Quarter Acquisition` is a retail acquisition with an offering
memorandum, current and prior rent rolls, operating statements, leases and
amendments, environmental evidence, title evidence, and an existing firm
standard set.

### Demonstration journey

```text
1. Ask Cyrenza from Home or Deals to create the Deal and begin the bounded acquisition work, attaching the available evidence.
2. Review only material Deal identity uncertainty and confirm the exact proposed Deal.
3. Land on the live Deal position.
4. Open Current-Effective Lease Review in Tabular.
5. Inspect the anchor tenant row supported by the base lease and amendments.
6. Resolve a material recovery or termination-right conflict.
7. See the reviewed result affect the Deal position and required work.
8. Open T-12 and NOI Normalisation or Acquisition Underwriting.
9. Review the source-linked bridge, assumptions, downside, and material risks.
10. Accept the required professional deliverable.
11. Open the appropriate preliminary or final Decision gate.
12. Record the authority actually required by the firm policy.
13. Find the resulting Deal Precedent in Firm Intelligence.
14. Introduce a later actual result and show Performance Learning without
    silently changing Firm Standards.
```

The demonstration must prove continuity, not merely generation:

- the same evidence supports cells, calculations, findings, and the Decision;
- corrections change dependent work without erasing history;
- accepted work is distinguishable from machine output;
- authority is human and policy-resolved; and
- the Deal creates precedent while standards remain governed.

Every demonstration fact must come from a controlled fixture and be reproducible.
Do not use invented customer claims, fake integrations, unsupported accuracy
percentages, or simulated security assurances.

## 14. Marketing-site handoff

The marketing site has one job: make the company and its difference immediately
understandable before a visitor sees the application.

It should communicate:

1. Cyrenza is exclusively for professional commercial real estate work.
2. Cyrenza produces governed work rather than merely answering questions.
3. Evidence, calculations, review, and human authority remain connected.
4. The firm's standards, precedent, and outcomes improve future production.

The primary product movement is:

```text
Evidence
→ governed Deal state
→ professional work
→ human decision
→ performance learning
```

The initial website should remain deliberately small:

- Home;
- Product;
- Security and trust;
- Company; and
- Request access / Talk to Cyrenza.

It does not need a page for every backend capability or work type. Solutions
pages may be added only when Cyrenza has evidence and a clear commercial offer
for the stated customer group.

The existing generic concepts must not survive as the company's primary
message:

- AI workforce;
- visible agent or worker catalogue;
- multi-industry platform;
- Context Fabric as the product;
- generic workflows;
- generic Memory, Encyclopedia, Models, Sessions, and Artifacts pages;
- public benchmark claims without a governed empirical programme; and
- unsupported integrations or customer outcomes.

Security, legal, privacy, and contractual material must be reviewed separately
rather than cosmetically relabelled. Product terminology inside legal terms can
create real obligations and must match the service Cyrenza actually offers.

The website may launch without product screenshots. In that case, it must use
precise language, the production movement, selected CRE work examples, and
verifiable trust statements. It must not compensate with vague AI spectacle.

## 15. Investor-readiness handoff

The frontend and marketing definition supports, but does not itself prove, the
investment case. The minimum investor package should eventually contain:

- a concise company thesis;
- a short product demonstration following the canonical Deal;
- a longer diligence demonstration with evidence and governance;
- the product and technical architecture at the correct altitude;
- empirical acceptance results when available;
- design-partner or customer evidence when available;
- security and data-governance material;
- company formation, capitalization, IP, and financial materials; and
- the use of funds tied to product proof and commercial validation.

The company must distinguish existing capability, current validation, planned
work, and long-term ambition. It must not present architecture as traction.

## 16. Definition-to-build gate

Before visual design or component implementation begins, the team must be able
to answer yes to all of the following:

- Is every visible object owned by one of the four cores?
- Does an open Deal start with position and named work rather than four backend
  stages?
- Does Deal Room mean evidence only?
- Does each work item open the backend-returned natural surface?
- Can one Deal contain several independent Tabular Reviews and Decision gates?
- Are Firm Standards, Deal Precedent, and Performance Learning visibly distinct?
- Are all actions capability-driven and all professional state backend-owned?
- Are streaming, empty, error, denied, stale, and attention states defined?
- Is the canonical Deal fixture sufficient to demonstrate continuity?
- Has no visual styling decision been mistaken for a product decision?

This definition now governs implementation. Visual identity, typography,
colour, spacing, motion, and final page composition remain separate design
work, but the product objects, authority boundaries, routes, states, and
interface responsibilities are no longer awaiting design approval.

## Appendix A. Contract-to-experience ownership

This mapping prevents the future frontend from assembling product truth from
the wrong backend records.

Appendix A is the application implementation boundary. It governs durable
route identity, generated contract adoption, typed experience loaders,
workspace-scoped query state, mutation invalidation, failure classification,
interface composition, and contract tests. Styling and visual identity remain
separate work.

| Experience                    | Authoritative backend contracts                                                                                                         |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Assistant active context      | Typed `professional_context` on chat requests, typed message context manifests, and conversation `active_professional_context`          |
| Personal work preferences     | `GET`, `PUT`, and `DELETE /v1/users/me/professional-preferences`; never a substitute for Firm Standards                                 |
| Deal list                     | `GET /v1/deals`                                                                                                                         |
| Deal creation vocabulary      | `GET /v1/deals/contract`; the frontend does not duplicate stage or headline-amount semantics                                           |
| Assistant Deal intake         | `/v1/deal-intakes`; used only by the same Assistant in Home and Deals, with evidence mode separate from creation mode                    |
| Manual Deal creation          | `POST /v1/deals`; one authoritative submission using the same shared creation service as confirmed assistant intake                     |
| Deal position                 | `GET /v1/deals/{deal_id}` and `GET /v1/deals/{deal_id}/brief`                                                                           |
| Deal subject Properties       | `GET /v1/deals/{deal_id}/properties`                                                                                                    |
| Work list and work detail     | `GET /v1/deals/{deal_id}/professional-work` and `GET /v1/deals/{deal_id}/professional-work/{professional_work_id}`                      |
| Work type and natural surface | `GET /v1/professional-work/contract` plus each work response                                                                            |
| Deal Room evidence            | Deal-document contracts plus canonical Vault folder, file, version, access, search, Trash, and restore contracts                        |
| Tabular work                  | Saved Tabular Review grid, run, event, source, cell, review, template, promotion, and export contracts under the parent Deal            |
| Analysis work                 | Deal-specific Analysis input-schema, run, detail, artifact, and review contracts                                                        |
| Diligence work                | Deal diligence issue list, create, update, evidence, and professional-work component contracts                                          |
| Deliverable work              | Professional production, version, evaluation, review, acceptance, and responsibility-manifest contracts                                 |
| Decisions                     | Deal Decision Authority plus package, checkpoint, condition, finalization, and outcome contracts                                        |
| Firm Standards                | `/v1/firm-intelligence/standards` and Standard Candidate contracts; policy-set administration remains a governed administrative surface |
| Deal Precedent                | Firm Intelligence records, underwriting precedents, originating Decisions, and Deal-ranked comparable-precedent contracts               |
| Performance Learning          | Outcome comparison list and direct detail, Property-performance, production-learning, and Standard Candidate contracts                  |

The generated OpenAPI schema is the type authority. Handwritten frontend types
must not silently narrow, rename, or invent response shapes.

## Appendix B. Research grounding for Deal creation and Vault

The product definition is based on commercial workflows and incumbent behavior,
not an invented SaaS information architecture.

Deal-creation research covered acquisition, lending, leasing, development,
workout and asset-management lifecycles, plus incumbent CRE pipeline capture.
The consistent finding was that transaction records begin early and incomplete,
but the commercial lifecycle differs materially by Deal type. Dealpath,
DealCloud and adjacent products already capture inbound documents and offering
memoranda into pipeline records; this is table stakes rather than Cyrenza's
differentiation.

Vault research covered acquisition due diligence, lender submission and loan
files, lease abstraction, construction document control, CRE systems of record,
AI document products and virtual data-room controls. The reviewed sources
included:

- Thompson Coburn's commercial real-estate acquisition due-diligence checklist;
- ICSC/Norton Rose transaction due-diligence materials;
- the OCC Commercial Real Estate Lending handbook;
- Freddie Mac Multifamily Deal Submission Essentials;
- Leasecake lease-abstraction guidance;
- Los Angeles construction document-control procedures;
- Dealpath deal execution and Power Search;
- Intapp DealCloud document ingestion and advanced search;
- VTS Lease and VTS AI;
- Juniper Square data rooms;
- Henry, Cadastral, Hebbia and V7 document-production products; and
- MotionCRE and iDeals data-room controls.

The convergent finding was that storage, external data rooms, search,
extraction, lease abstraction and citation already exist in the market.
Cyrenza's Vault must be the governed evidence layer that connects source
identity, document authority, admitted facts, professional production, human
authority and eventual outcomes.

## Appendix C. Remaining implementation boundaries

### Authenticated application

The application now exposes the four permanent cores, Deal Position, bounded
Work, Deal Room, and Decisions through durable routes. Deal creation consumes
the backend-owned transaction vocabulary, and Firm Intelligence exposes Firm
Standards, Deal Precedent, and Performance Learning.

Remaining work is empirical and interaction-level: validate the authenticated
document-to-decision journey with real CRE evidence, deepen Vault inspection
and effective-document authority, complete loading/failure/empty/accessibility
states, and simplify the final visual composition without exposing internal
production machinery.

### Marketing application

The current marketing repository still contains substantial legacy product
architecture, including:

- visible agent and worker concepts;
- a multi-industry agent catalogue;
- AI-workforce language;
- Context Fabric as a primary product concept;
- generic workflow, benchmark, Memory, Encyclopedia, Model, Session, Source,
  and Artifact pages; and
- legal language describing the former multi-industry agent platform.

Those contradictions must be inventoried before the marketing rewrite. Legal,
privacy, security, subprocessor, and contractual pages require separate
substantive review; they must not be bulk-rewritten as marketing copy.
