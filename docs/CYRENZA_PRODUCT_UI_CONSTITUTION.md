# Cyrenza product and UI constitution

**Status:** Authoritative product-experience and visible-UI contract
**Date:** 31 August 2026
**Company:** Cyrenza, Inc.
**Scope:** Authenticated workspace product. Backend authority remains governed by
the generated OpenAPI contract and backend constitutions.

This document supersedes earlier visible-product definitions wherever they
describe Home as a navigation destination, Deal dashboards, a generic working
canvas, Brief as a product surface, visible Professional Work, Deal Room, or
permanent Analysis, Diligence, Deliverables, and Decisions modules.

## 1. The product

Cyrenza is a professional AI platform for commercial real estate firms.

Professionals work in two ways:

1. They speak to Cyrenza.
2. They work in Tabular with Cyrenza available beside them.

Cyrenza understands and preserves the user's Deals, Vault evidence, and the
firm's governed knowledge. These are context systems, not peer applications the
professional must manually orchestrate.

Professional Work, synthesis records, processing jobs, authority records,
provenance graphs, and production components remain authoritative underneath.
They are not product modes, navigation, or customer-facing feature names.

## 2. Permanent workspace shell

The visible sidebar is:

```text
Cyrenza / current workspace

+ New instruction

Deals
Vault
Firm Intelligence

Account
```

There is no visible `Home` destination and no global `New Deal` button.
`/home` may remain the implementation route for New instruction.

The workspace selector belongs with workspace identity. Creating and managing
workspaces belongs in the selector, onboarding, or workspace settings—not in
the everyday professional-work controls.

The existing shell, typography, control language, SidePeek, source viewer, and
document viewer are reused. The product is recomposed inside them; it is not
redesigned into another visual system.

## 3. Visual and interaction standard

Cyrenza should feel quiet, precise, light, and professional.

- One primary object fills the available workspace.
- Fine dividers establish structure; cards are used only for actual objects
  that require containment.
- Controls use the existing light control grammar and occupy no more space than
  their importance warrants.
- Ordinary facts remain visually neutral.
- Colour is reserved for meaning: material attention, conflict, change, or a
  professional classification where colour genuinely improves reading.
- Internal states, identifiers, confidence decimals, model routing, execution
  machinery, and production component counts are never decoration.
- Successful machine work stays quiet. A failure is visible only when it
  changes what the professional can rely upon or do next.

Every visible element must help the professional instruct Cyrenza, work with a
result, inspect its basis, correct it, preserve it, or exercise authority.

## 4. New instruction

New instruction is Cyrenza's universal Assistant.

Permanent UI:

- access to conversation history;
- the current conversation;
- the composer;
- attach and reference control;
- sources when a response uses them;
- the existing source/document viewer; and
- confirmations only for consequential actions.

Selecting New instruction opens a clean instruction. It does not persist an
empty conversation, create a Deal, choose a mode, or discard the prior
conversation. The conversation is persisted when the professional sends a
meaningful instruction.

The professional can ask a CRE question, research, search, read files, draft a
document, compare Deals, create or continue a Deal, search Vault, apply Firm
Intelligence, or create Tabular. There are no Research, Draft, Analyse, Deal,
or Tabular mode selectors.

When a result is naturally repeated across subjects, Cyrenza creates or opens
Tabular. Documents open in the existing document viewer. Sources open in the
source viewer. Ordinary answers remain in the conversation. There is no
generic working canvas.

Streaming must preserve one representation across:

```text
live response -> interrupted response -> reconnect -> conversation reload
```

The user may see composed prose, sources, a compact table or document
reference, a confirmation, a clear material failure, and a link to Tabular.
They do not see internal tool events, model phases, agent names, hidden
reasoning, or backend object graphs.

## 5. Deals

### 5.1 Deals register

Deals is a calm transaction register, not a dashboard.

Permanent UI:

- Search.
- Active, Completed, and Archived views.
- A restrained Filter control.
- New Deal as a local action.
- Deal name.
- Deal type.
- Property or relevant subject.
- Concise commercial position.
- The next material date or attention item, only when useful.

On-hold Deals remain commercially visible through the Active view and may be
narrowed by a status filter. `Needs my attention` may be a saved narrowing or
filter, but must not create a second dashboard.

The register does not show component counts, document counts, production
stages, every economic field, or an eleven-column database view.

Filters are composable chips with named value pickers. Applied filters remain
visible and URL-persisted. There is no giant More filters database form.

### 5.2 Creating a Deal

There are exactly two routes:

1. Create with Cyrenza through New instruction or the Assistant opened from
   Deals.
2. Create manually from the Deals register.

Assistant creation accepts an instruction, files, messages, connected
evidence, an existing Property, or any combination. Cyrenza proposes identity,
checks duplicates, asks only material questions, and requests one authenticated
confirmation.

Manual creation is one concise submission. It never creates an Assistant
intake or repeats the entered information in a second confirmation form.

Uploading evidence through the Assistant never opens manual Deal creation.

### 5.3 Opening a Deal

Opening a Deal opens its Tabular environment directly:

```text
minimal Deal context
current Deal table
Cyrenza SidePeek when opened
```

The Deal is context Cyrenza maintains, not a duplicate transaction-management
system the professional must babysit.

There is no permanent Deal Overview dashboard and no permanent Position, Work,
Deal Room, Analysis, Diligence, Deliverables, or Decisions navigation.
Human authority appears contextually only when an actual decision is ready or
required.

If the Deal has several tables, one occupies the workspace at a time. The table
selector lists existing tables and allows Cyrenza to create another. These are
structured bodies of work, not workflow stages or mandatory Deal modules.

If a Deal has sufficient evidence and an instruction, Cyrenza should normally
construct its initial table before the professional opens it. A genuinely bare
manual Deal shows a restrained empty table state with two actions: add the
relevant material or speak to Cyrenza. The professional is not asked to design
a schema.

## 6. Tabular constitution

Tabular is Cyrenza's full-page, source-connected structured working surface.

Its grammar is:

```text
a collection of CRE subjects
x
the professional work to establish across them
=
source-connected results and produced work
```

Rows may represent documents, Properties, Deals, tenants, units, leases,
lenders, proposals, bids, development draws, operating periods, scenarios,
comparables, findings, markets, or another professionally meaningful CRE
subject selected from the instruction.

Columns express what Cyrenza must establish: extracted or current-effective
facts, comparisons, classifications, calculations, variances, Firm Standard
tests, materiality, findings, recommendations, source collections, generated
tables, or produced documents and models.

### 6.1 Permanent anatomy

Only three regions are permanently visible:

1. Context line.
2. Restrained command line.
3. The grid.

Contextual popovers, selection actions, and SidePeek appear only when invoked.

#### Context line

Deal-connected table:

```text
Atlantic Quarter Acquisition / Anchor lease review v
```

Independent table:

```text
Lender proposal comparison v
```

The selector contains existing tables in the current context, Create with
Cyrenza, Rename, Duplicate structure, Archive, and table information. Backend
Work identity and execution status are not shown.

#### Command line

```text
Cyrenza   Add evidence   Add tenant   Add column              Export   ...
```

`Add tenant` is dynamic. It becomes Add document, Add lease, Add lender, Add
proposal, Add Property, Add Deal, Add scenario, Add comparable, or Add period
according to the current row subject.

There is no permanent Run action. A professional changes the table; Cyrenza
establishes the affected results.

`...` contains only infrequent table actions such as rename, duplicate
structure, column visibility, table information, and archive.

### 6.2 Grid

The grid fills the available professional workspace.

- narrow selection and row-number gutter;
- frozen primary-subject column;
- professional column headings;
- unit, currency, or period beneath a heading where needed;
- alignment by data type;
- resizable and reorderable columns;
- horizontal and vertical scrolling;
- column visibility;
- sorting, filtering, and grouping;
- row, range, and multi-range selection where technically supported; and
- virtualization for professional-scale tables.

Target desktop density:

- 36-40 px headers;
- 34-38 px ordinary rows;
- 12-14 px table type;
- compact horizontal padding;
- fine borders;
- no card containers around cells; and
- no pills around ordinary values.

The design must remain legible with 5, 50, and 500 rows; 10 and 40 columns;
long Property and document names; several currencies; and CRE-specific units.

### 6.3 Adding a column

The direct interaction asks only:

- Column name.
- What should Cyrenza establish?
- Format, suggested by Cyrenza and editable when necessary.

Dependencies and deterministic calculation definitions are composed
underneath. The professional can alternatively tell SidePeek:

> Add an all-in borrowing-cost column using rate, fees and term.

Both routes invoke the same authoritative operation. There is no separate AI
prompt-builder product and no Add without running choice.

After the column is added, applicable cells begin establishing immediately.
The new column remains visible while values arrive. Failed or unsupported
cells resolve to explicit material states rather than disappearing.

### 6.4 Adding a subject

Adding a subject uses language and sources appropriate to the table:

- upload or select a document;
- select a tenant, lease, lender, Property, Deal, proposal, or period;
- import from a connected source; or
- ask Cyrenza to find the appropriate subjects.

Every applicable existing column is established for the new row
automatically. The professional never adds a row and then manually starts every
question again.

### 6.5 Adding evidence

Evidence can come from the computer, Vault, a connected source, or existing
Deal evidence.

Evidence does not always create a row. Cyrenza determines whether it supports
an existing subject, supersedes a prior source, or establishes a new subject.
If identity is materially ambiguous, Cyrenza asks one focused question.

When a new version or amendment changes a result, the affected cells become
stale or changed. Accepted results are never silently rewritten.

### 6.6 Cell types

Tabular supports:

- text;
- number;
- currency;
- percentage;
- date;
- classification;
- source collection;
- deterministic calculation;
- interpretation;
- finding;
- embedded schedule or table; and
- produced document or model.

Ordinary source facts are neutral. Calculations receive a restrained formula
cue. User assumptions, Cyrenza interpretations, changed values, stale results,
and material exceptions have distinct but quiet markers. Produced objects are
compact named references that open in the correct viewer; large thumbnails do
not dominate ordinary cells.

### 6.7 Cell inspection

Selecting a source-connected cell opens a compact anchored popover—not an
evidence dashboard.

It contains, as applicable:

- result and professional definition;
- exact source document and version;
- page, sheet, table, row, column, cell range, or bounding region;
- supporting passage;
- calculation inputs and formula;
- conflicting source; and
- Open source.

Only Open source opens the full source viewer.

### 6.8 Selection and direct interaction

Single click selects a cell. The selected row and column receive restrained
trace highlighting. Double click or Enter opens the permitted correction or
inspection interaction. Arrow keys move; Shift extends selection; Escape
closes contextual UI; common copy shortcuts copy the displayed selection.

A temporary selection strip may offer only actions valid for the selection:
Ask Cyrenza, explain, compare, update, export selection, create another table,
or produce a document. It does not exist when nothing is selected.

Column menus contain only column actions: sort, filter, rename, edit
instruction, format, move, duplicate, hide, and remove. Row menus contain only
subject actions. Models, agents, execution strategies, and dependency graphs
are never exposed.

### 6.9 Corrections, conflicts, and stale results

A correction requires the replacement value and a concise reason. The prior
value remains in revision history. Dependent cells become stale and are
re-established through the authoritative backend operation.

Conflicting, unreadable, unsupported, or failed results remain in position and
state plainly what prevents reliance. Successful cells do not receive review
badges merely to prove the system worked.

Material exceptions may be filtered or gathered through a temporary view, but
Tabular does not become an issue-management dashboard.

### 6.10 Establishing and streaming

During production, the grid remains the primary surface.

- affected cells show a quiet in-place pending state;
- completed values appear in place;
- a small temporary status line may report meaningful progress;
- interruption preserves completed cells and the durable run position;
- reconnect resumes from the last event; and
- reload shows the same current table state.

The professional does not see tool events, model phases, execution logs, or a
separate processing screen.

### 6.11 Acceptance and correction versions

Schedule acceptance is contextual and schedule-level. It is not hundreds of
cell approvals.

An accepted table receives a restrained accepted position. Editing accepted
production deliberately opens a correction version; it never mutates the
accepted basis in place. Output acceptance, bounded-work acceptance, and Deal
authority remain separate underneath and appear only when the professional's
action is actually required.

### 6.12 Cyrenza SidePeek

Tabular reuses the existing SidePeek. It is closed by default so the grid owns
the width.

When opened it understands:

- current table and table version;
- current Deal, if any;
- selected rows, columns, and cells;
- exact supporting evidence; and
- relevant Firm Intelligence.

It does not start a separate Assistant, lose the selection, make the user
restate context, permanently occupy one-third of the page, or expose internal
tool execution.

### 6.13 Independent Tabular

Tabular does not require a Deal. It can begin from New instruction or selected
Vault files and remains linked to the originating conversation. The
professional may later save it, add evidence, connect it to an existing Deal,
use it while creating a Deal, produce a document, or archive it.

Independent Tabular does not become a fifth sidebar destination.

## 7. Vault

Vault is a familiar personal or shared-workspace file system.

Permanent UI:

- breadcrumb or folder tree;
- compact file and folder list;
- search;
- restrained sort and filters;
- upload files;
- upload folder;
- import;
- new folder;
- rename;
- move;
- preview;
- download;
- archive, trash, and restore;
- attach selected files to a Deal; and
- ask Cyrenza about the selection.

The root uses the same compact filesystem grammar as inner folders. It does
not switch to oversized folder cards. User-facing language says files,
folders, upload, or import—not Add evidence and Other evidence.

OCR, extraction, classification, document authority, relationships, hashes,
indexing, retries, and usage records remain underneath. A quiet processing cue
may appear on the file. Only a material failure interrupts the professional in
plain language.

Personal work remains in the user's private workspace. Shared-workspace Vault
contains only material deliberately placed in that collaborative boundary.

## 8. Firm Intelligence

Firm Intelligence is the firm's governed library.

Its shelves are:

- Standards;
- Precedent; and
- Performance Learning.

The library has quiet search, restrained professional filters, clean lists,
and readable publications.

A Standard reads as the firm's authored guidance: what the firm requires, why
it matters, where it applies, and how Cyrenza uses it. Precedent explains the
prior matter, decision, reasoning, conditions, and source basis. Performance
Learning connects the original expectation with what occurred and what the
firm can learn.

Status, versions, activation, authority, rule operators, quorum, and machine
evaluation definitions remain available to authorized governors without
dominating the publication. Personal preferences and memory never become Firm
Intelligence silently.

Most use occurs through Cyrenza automatically. The library exists to read,
inspect, and govern what the firm has deliberately authorized.

## 9. What is removed from the visible product

- Home as a sidebar label.
- Global New Deal.
- Deal dashboards.
- Visible Professional Work terminology and `/work/...` as a product
  destination.
- Brief or workpaper as a feature.
- Position, Work, Deal Room, Decisions, Analysis, Diligence, and Deliverables
  as permanent Deal modules.
- Component counts and production-stage dashboards.
- Evidence-processing dashboards.
- Giant More filters forms.
- Generic work-management screens.
- Generic working-canvas architecture.
- Duplicate Assistant implementations.
- Permanent Run controls in Tabular.

The underlying authority and production capabilities remain.

## 10. Backend/frontend boundary

The backend owns identity, authorization, planning, evidence admission,
professional calculations, sources, revisions, staleness, execution,
acceptance, and human-authority boundaries.

The frontend renders professional meaning and invokes only backend-permitted
actions. It never reconstructs production truth from several unrelated
records.

The current generated contracts already support the required Tabular
lifecycle: workspace-owned planning and creation, rows, columns, evidence,
focused automatic execution, query/filter/sort/group, cell sources,
corrections, revisions, comments, schedule acceptance, export, durable run
events, reconnection, and independent or Deal-connected ownership.

## 11. Implementation order

1. Rename the visible Assistant entry to New instruction and remove global New
   Deal.
2. Build the definitive full-page Tabular environment against the existing
   generated contracts and existing SidePeek.
3. Make an opened Deal route directly to its current Tabular environment.
4. Simplify the Deals register and retain creation only in the Assistant and
   local Deals action.
5. Return Vault to one compact files-and-folders grammar.
6. Recompose Firm Intelligence records as publications.
7. Remove obsolete visible Work, Brief, dashboard, module, Deal Room, and
   duplicate Assistant routes after no supported journey depends on them.
8. Verify the complete populated product in the browser.

## 12. Required product proof

The final product is not accepted until browser tests and populated inspection
prove:

- New instruction -> answer, research, source-backed document, and reload;
- New instruction -> independent Tabular;
- Assistant-created Deal -> Deal Tabular;
- manual Deal -> restrained empty Tabular -> evidence/instruction;
- Vault selection -> Tabular without fabricated Deal;
- adding a subject populates applicable existing columns;
- adding a column populates applicable existing rows;
- exact source opening from a material cell;
- source correction -> stale dependents -> revised values;
- interrupted Tabular execution -> reconnect -> identical table;
- schedule acceptance and immutable correction version;
- Tabular -> recommendation or document;
- human authority remains separate;
- Deal archival preserves accepted work;
- restricted evidence never leaks into derived results; and
- empty, loading, populated, partial, failed, recoverable, stale, denied,
  archived, and restored states remain calm and truthful.

The product promise is simple:

> Speak to Cyrenza. Work with the answer. When structure matters, work in
> Tabular. Cyrenza understands and preserves the Deals, evidence, and firm
> knowledge underneath.
