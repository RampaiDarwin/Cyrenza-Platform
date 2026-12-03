# Cyrenza frontend implementation directive

**Audience:** Cyrenza frontend engineering and product design
**Status:** Active for Deal-context contraction; definitive Tabular UI requires founder review
**Date:** 1 September 2026

The authoritative visible-product definition is
[`CYRENZA_PRODUCT_UI_CONSTITUTION.md`](./CYRENZA_PRODUCT_UI_CONSTITUTION.md).

## Current objective

### Paged Collection results and current acceptance — 14 October 2026

The existing inspector now loads older work on request using the canonical
cursor, restarts from its first page after a changed boundary and withholds
denied work. Result navigation preserves the draft, reading position and table
selection. Historical filing/private-review UI is retired, and saved-version
downloads use their exact identities. Pending new-table recovery uses the
existing state/resume paths without resubmission or additional controls.

See [the current frontend acceptance record](./FRONTEND_HANDOFF_ACCEPTANCE_20261014.md)
for implementation evidence, role/failure checks and the actual assignment
outcomes. The operating journey passed; lease explanation and lender document
classification failed their existing gates and still prevent full sign-off.

### Frontend revision completion — 3 October 2026

Collection file/result inspection is composed into one existing menu. Intake
belongs in the composer; canonical results reopen with their conversation.
Retained source versions, separate document outputs, truthful failures and
revoked viewers have controlled browser coverage. Historical Follow-on/Stage
presentation is retired while genuine user choices and Thinking remain.
See [the implementation and acceptance record](./FRONTEND_COLLECTION_REVISION_ACCEPTANCE_20261003.md)
for exact checks and the separate populated live/model acceptance boundary.

### Collection selection and continuity — 28 September 2026

This supersedes the old standalone Deals/Vault navigation below. Collections
is a sidebar heading with folders and nested conversations. Firm Intelligence
is reached from the account menu; New instruction is the sole top-level action.

New instruction loads `GET /collections/selection` and creates a fresh local
draft in the returned authorized Collection. Selection changes write through
`PUT /collections/selection`, including an explicit `collection_id: null` for
no Collection. Do not reopen an old conversation or use browser recency as the
selection authority. Preserve temporary-to-saved identity across a complete
stream batch and restore Collection context on cold conversation links.

Folder controls use the existing rename/archive/restore/empty-delete APIs.
Archived folders are restored from a sidebar menu, not a new workspace page.
Deletion is empty-only; populated folders must be archived without separately
deleting their conversations or files.

Older tables and documents returned by the Assistant use their original result
IDs and existing viewers. Both document viewers recheck access and currentness
before displaying saved or cached content. Collection retrieval stays in the
backend; do not add a results-retrieval UI or replay historical file IDs.

### Verified integration boundary — 21 September 2026

The existing table is wired to `/v1/tabular/{id}/updates` through the authenticated
backend proxy. Do not restore polling as its normal refresh mechanism. The live
hook coalesces committed-change notifications, preserves current selection/sort/
page/conversation, reconnects with bounded backoff, and evicts revoked results.
It closes when the view is hidden. The Assistant activity parser/state/renderer
has been removed; synchronization signals are not messages to display.

This is wiring, not the definitive Tabular design. Keep New instruction and
opened Deals as the same Assistant interaction. Tabular can arise in either;
opening a Deal must not automatically open a table or dashboard. The UI/UX team
retains ownership of visual refinement. Tests include the controlled WebKit
`tabular-live.spec.ts` journey; no demo account or evidence was seeded.

Remove the remaining assumption that professionals create or manage Deals in
Cyrenza. Contract the workspace around one Assistant interaction and its
results.

Current top-level action:

```text
+ New instruction
```

Tabular is a result form inside an instruction or Deal. It is not a navigation
section or user-operated spreadsheet.

## Tranche 1 — Bring a Deal

- Replace **New Deal** and **Create Deal** with **Bring a Deal**.
- New instruction remains the natural entry.
- The Deals-local fallback identifies the matter and accepts context; it does
  not ask for workflow administration.
- Do not expose stage, owner, amount, participants, origin, critical dates,
  production assignments or backend authority records as setup work.
- The Assistant may ask for one missing identity or confirmation.
- Establishing the backend context record is not described as creating the
  commercial Deal.

## Tranche 2 — Deals

Deals is one list used to find a matter.

Visible UI:

- search;
- Deal name;
- relevant Property or subject;
- Deal type only where useful;
- Bring a Deal; and
- a restrained historical/archive narrowing if required.

Remove management views, stage and critical-date columns, attention dashboards,
pipeline tabs and wide filter systems.

Opening a Deal opens the same Assistant with that matter understood. Do not
open Tabular automatically and do not display a Deal dashboard.

## Tranche 3 — Tabular contract contraction

The final Tabular visual interaction must be reviewed with the founder before
implementation. Until then:

- preserve the verified read-only table boundary;
- preserve selection and exact-source context;
- preserve the existing Assistant SidePeek;
- keep sorting available;
- remove frontend clients and product controls for manual row, column, schema,
  formula, run, rerun, dependency, comments, acceptance and workflow
  management; and
- keep those operations available only to internal Assistant orchestration
  where still required.

Do not add features to make the table appear powerful. The table is rows,
columns and cells populated by the Assistant.

## Tranche 4 — Vault

Vault remains the files-and-folders environment professionals manage. Use file,
folder, upload, import, move, rename, preview, download, archive and restore
language. Successful processing stays quiet.

## Tranche 5 — Firm Intelligence

Firm Intelligence reads as an institutional book. Standards, Precedent and
Performance Learning are governed chapters, not dashboards. Most application
occurs through the Assistant.

## Required proof

The populated workspace must prove:

1. New instruction performs ordinary CRE work without a Deal.
2. A professional brings an existing Deal and supplies context.
3. Opening the Deal resumes the Assistant with the correct context.
4. The Assistant returns prose, a document or populated Tabular.
5. A follow-up instruction changes Tabular without manual table construction.
6. Exact sources open.
7. Reload preserves conversation, Deal and result identity.
8. Firm Intelligence influences work without unauthorized learning.
9. No workflow, dashboard or backend machinery is operated by the user.

## Prohibited

- New Deal / Create Deal product actions.
- Deal dashboards or management tabs.
- User-maintained stage and workflow.
- User-operated Add row, Add column, formulas or runs.
- Visible Professional Work, Brief, workpaper or component terminology.
- Duplicate Assistant implementations.
- Feature or control growth without founder-approved professional necessity.
