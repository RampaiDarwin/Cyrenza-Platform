# Cyrenza product and UI constitution

**Status:** Authoritative product-experience and visible-UI contract
**Date:** 27 September 2026
**Company:** Cyrenza, Inc.

This document supersedes every earlier workspace definition where the two
conflict. It governs the authenticated product surface. Backend depth remains
authoritative underneath and must never become customer operating burden.

## 1. One interaction

Professionals interact with the **Assistant**.

The Assistant may answer in prose, produce a document, or present work as
Tabular when rows, columns and cells are clearer. These are result forms of one
interaction, not separate product modes.

Cyrenza is the company and complete product. It is not the Assistant's name.

The visible top-level navigation has one entry:

```text
New instruction
```

- **New instruction** begins work without preselected Deal context.
- **Collections** is a sidebar label directly below New instruction, not a workspace page. User-created Collections appear beneath it as folders; each folder lists its conversations and opens the same Assistant. Deal context is optional, not transaction setup.
- Standalone Vault and the Deal register are no longer navigation entries. The underlying file storage, source viewers and legacy Deal conversation links remain available; historical Deal migration is not implied.
- **Firm Intelligence** is the firm's readable and governed institutional book, reached from the account menu.

There is no visible Work product, Brief, workpaper, Deal Room, Analysis,
Diligence, Deliverables, Decisions, agent marketplace, execution console or
workflow builder.

## 2. Visual standard

Cyrenza is quiet, light, precise and professional.

- One primary object fills the available workspace.
- Fine dividers establish structure.
- Cards exist only for objects that require containment.
- Colour communicates material meaning, never decoration.
- Successful machine work stays quiet.
- Complexity appears only when a professional must understand, correct,
  approve or reject something.
- Internal IDs, models, tools, confidence decimals, orchestration, execution
  phases and component counts never appear.

Every visible element must help the professional instruct the Assistant, read
the result, inspect its basis, correct it, approve or reject it, or manage a
Vault file or folder.

## 3. New instruction

The Collection contract dated 27 September supersedes earlier Deals/Vault
navigation assumptions below. Opening a Collection continues the existing
Assistant; its sidebar folders, creation and material inspection are presentation,
not another work engine. Collections are private and sharing is not offered.
Old standalone file URLs return to New instruction without deleting stored material.

New instruction is the universal Assistant entry.

It allocates a fresh unsaved conversation, not a fresh context system. Before
the first send, the backend's authorized selection supplies the last selected
active Collection or its recent-work fallback. The existing composer shows the
choice and permits an explicit no-Collection selection. Starting again never
reopens the newest saved conversation or infers context from browser recency.

Collection folder menus rename and archive the folder. Archived Collections
remain restorable from the sidebar heading's menu; existing work stays readable.
Only an empty Collection may be deleted. Its conversations and evidence must
never be separately deleted to make it empty.

Earlier Collection tables and documents return through the same canonical
Assistant results, preserving their original identities and currentness. The
backend performs relevant retrieval; the frontend does not reattach historical
file IDs or add another retrieval selector or filing screen.

Visible UI:

- conversation history;
- current conversation;
- composer;
- attach and reference control;
- sources when used;
- document/source viewer; and
- confirmation only for a consequential action.

There are no Research, Draft, Analyse, Deal or Tabular modes. The professional
asks. The Assistant determines the capabilities and authorized context needed.

An instruction may remain ordinary work. When the professional clearly brings
an existing continuing commercial matter, the Assistant may propose preserving
it as Deal context and ask one focused confirmation. It never claims to have
created the commercial Deal.

Live streaming, interruption, reconnect and conversation reload use one result
contract. The browser may receive prose, sources, a document, a Tabular
reference, a user confirmation, a meaningful warning or an explicit failure.
It never receives private execution machinery.

## 4. Deals

### 4.1 Meaning

A Deal already exists in the real world. Cyrenza is not a Deal maker.

Professionals bring the matter's available context and data so the Assistant
can perform the required work. The backend establishes a durable context record
to preserve continuity. The professional does not recreate or manage the Deal
in software.

### 4.2 Deals register

Deals has one purpose: find a matter and open the Assistant with that matter
understood.

Visible UI:

- search;
- a single restrained list;
- Deal name;
- relevant Property or subject;
- an understated Deal type only where useful; and
- **Bring a Deal**.

Archive or historical retrieval may be available through a restrained
narrowing. There are no Active / Needs attention / Completed dashboard tabs,
stage pipelines, metrics, critical-date columns, component counts or production
status views.

### 4.3 Bring a Deal

There is no **New Deal** or **Create Deal** product action.

A professional may bring a Deal through New instruction or from the Deals
register. They supply any combination of:

- files or folders;
- selected Vault material;
- emails or connected-source records;
- notes or prior work;
- a Property or subject reference; and
- the instruction for the Assistant.

The Assistant identifies the matter, checks likely duplicates, establishes what
it can from the supplied context and asks only for a materially missing
identity or confirmation.

The manual fallback only identifies the matter and supplies context. It is not
a transaction setup form. It does not ask the professional to maintain stage,
owner, amount, participants, dates, workflow or production assignments.

### 4.4 Open a Deal

Opening a Deal opens the Assistant grounded in that matter.

The professional should feel context through the Assistant's accurate work:

- prior conversations are recoverable;
- supplied evidence and exact versions are available;
- prior results and corrections are understood;
- relevant Firm Intelligence is applied; and
- new work is preserved against the same matter when consequential.

No Deal dashboard is shown. Tabular appears only when the Assistant's result is
best expressed as a table. A Deal does not automatically become Tabular.

Stage, workflow and next-step understanding remain backend context. The
professional corrects the Assistant conversationally; they do not maintain a
tracker.

## 5. Tabular

### 5.1 Meaning

Tabular is a table populated and changed by the Assistant.

It is not a spreadsheet application, schema builder, database interface,
workflow or fifth product section. It may appear in any conversation or Deal.

The visible object contains:

- title;
- rows;
- columns;
- cells;
- quiet state only where a result cannot be relied upon;
- exact source inspection; and
- the same Assistant beside it.

The professional may sort the table, select a result, copy it and open its
source. That is ordinary reading behavior, not table management.

### 5.2 No user-operated construction

There are no customer-facing controls for:

- Add row;
- Add column;
- formulas;
- prompts per column;
- schemas;
- dependencies;
- Run or rerun;
- models or agents;
- cell pipelines;
- table workflow;
- bulk production operations; or
- successful-cell approval.

The professional tells the Assistant what to do:

> Add the new lender proposal.

> Include fees and calculate the all-in cost.

> Use the amended lease.

> Add market rents.

> Correct this value.

> Explain the variance and show its source.

The Assistant determines and executes the required structural, evidence,
calculation and validation changes. Smart behavior belongs underneath.

### 5.3 Cells and sources

A cell may contain a source fact, calculation, classification, interpretation,
finding or reference to a produced document or another table. The user does not
need to know the internal type system.

Selecting a material cell may show a compact source view containing the result,
exact document/version/location, supporting passage, calculation basis and any
material conflict. It must not open an evidence dashboard.

Failed, missing, conflicting or stale results remain in place and explain what
prevents reliance. Successful values remain visually quiet.

### 5.4 Assistant beside Tabular

The existing SidePeek is the same Assistant, not another chat product. It
understands the current table and selected cells, rows or columns. Closing it
returns the width to the table.

The definitive visual and interaction details will be designed separately with
the founder before final Tabular UI implementation. No additional table feature
may be added merely because the backend can support it.

## 6. Vault

Vault is the conventional management environment in Cyrenza.

Professionals may:

- add files and folders;
- import;
- organize, rename and move;
- preview and download;
- archive, restore and remove;
- connect selected material to a Deal; and
- give selected material to the Assistant.

OCR, extraction, classification, indexing, authority resolution, provenance,
relationships and retries remain underneath. Only a material failure interrupts
the professional in plain language.

## 7. Firm Intelligence

Firm Intelligence is the firm's governed institutional book. It should read as
the story of what the firm requires, what it decided, what happened and what it
has properly learned over time.

Its governed source families remain distinct underneath:

- Standards;
- Precedent; and
- Performance Learning.

They are chapters, not dashboards. Most use happens automatically through the
Assistant. The manual surface exists for trust, reading and authorized
governance.

User opinion is not firm knowledge. Personal preference remains private memory.
Prior work, corrections and outcomes never become Standards automatically.

## 8. Backend/frontend boundary

The backend owns authorized context, evidence, calculations, planning,
reconciliation, versions, staleness, recovery, institutional learning and human
authority boundaries.

The frontend renders the conversation, table, document, source, confirmation or
failure. It does not expose or reconstruct backend machinery.

The public frontend contract must not expose user-operated Deal administration
or Tabular construction merely because internal services support those actions.

## 9. Canonical proof

The product is accepted only when the populated browser journey proves:

1. bring a real-world Deal with context and data;
2. the Assistant establishes and preserves the correct context;
3. reopen the Deal and continue the same interaction;
4. ask for substantive CRE work;
5. receive a sourced answer, document or populated Tabular result;
6. instruct the Assistant to change the result;
7. inspect an exact source;
8. correct, approve or reject the work;
9. reload without changing the result or context; and
10. complete the journey without operating a workflow or dashboard.

The product promise is:

> Bring the context. Ask the Assistant. Work with the result. Cyrenza carries
> the complexity underneath.
