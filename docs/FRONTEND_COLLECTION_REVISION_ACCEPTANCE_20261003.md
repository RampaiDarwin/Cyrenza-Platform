# Collection revision: frontend completion — 3 October 2026

## Implemented

- Collections remains a sidebar heading with named folders and nested instructions.
- `Files and results` is one inspection dialog. Files and saved work are visible together, with fine dividers and the existing menu width. Separate tabs, intake buttons and the second file-admission picker are removed.
- Supplied files open their exact identities and versions. Processing or rejected files open details; they are not presented as ready content or as a request to upload stored material again.
- Repeated references to a canonical table appear once in Collection inspection. Separate saved documents retain their separate identities. Opening a result restores its conversation and Collection alongside the existing viewer or table.
- The composer owns file and folder intake. Folder imports preserve relative paths, the Collection target and the original idempotency key across retries. Failed imports retain a visible error; late completion cannot attach itself to another conversation. Keyboard menu navigation supports Enter, arrows and Escape. Enter cannot send while a turn is already streaming.
- Exact source inspection verifies the requested file's own version. A retained older file no longer fails merely because its replacement is newer. An incompatible version or unsupported locator has an explicit fallback; failed access withholds content.
- Newly returned document events cannot replace another document being inspected. Content updates carry their artifact identity. Document card opening cannot borrow another viewer's text. Saved-document downloads use the selected artifact's authenticated route, including after reload.
- Document access loss clears related open document/citation content. Earlier saved documents remain readable when authorized, with an out-of-date notice, and download their original bytes. Unsupported presentation formats use authenticated bytes/downloads rather than an external embed of a private route.
- The existing table retains its live subscription, paging, sorting, selected-cell context and subject identities. Its loading treatment resembles a table; missing, failed, stale and updating values remain distinct. Calculation inspection uses recorded basis and known input labels. A compact return control leaves more room for the title when viewers are open.
- The unreachable Follow-on/Stage branches were removed from Session. Genuine user actions and the existing Thinking disclosure remain. No public stream, authority or table-production API was added.

## Verification

The full frontend suite passed **302 tests across 56 files**. The final affected component/hook set passed **43 tests**. TypeScript, lint, generated-contract comparison, production build and diff checks passed.

**21 distinct controlled WebKit checks passed**, with affected checks rerun after corrections. The final affected browser set passed eight checks; the final keyboard/menu check passed in both themes. The checks cover:

- selected and unbound fresh instructions, temporary-to-saved identity and reload;
- Collection create/rename/archive/restore/empty-only deletion, nested history and mobile layout;
- one composed file/result inspection view and durable intake from the composer;
- cross-conversation return of original table/document identities;
- rejected source revision without a new document or success notification;
- correction preserving the same table/subject identities, exact old/new source versions, a separate revised document, unchanged earlier bytes and their stale notice;
- document-storage failure leaving the existing table accessible and no fabricated document;
- source-storage failure/retry, exact PDF page, sheet/cell and text-passage inspection;
- live table changes, preserved selection, no idle polling, reconnect and revoked results;
- light/dark streaming and composer consistency; Settings/Firm Access edit, cancellation and failure states; keyboard attachment menus.

These are browser fixtures. They exercise the real frontend against controlled public responses and intercepted effects; they do not prove backend transaction rollback, model judgment, OCR quality, Standard applicability or hosted access control. Initial selector assertions that assumed the former permanent cell inspector were corrected to inspect the current popover after reopening the preserved selection.

Primary browser evidence is in `apps/workspace/tests/e2e/collection-revision-acceptance.spec.ts`, `collection-result-continuity.spec.ts`, `collections-presentation.spec.ts`, `tabular-live.spec.ts`, `controlled-result-ui.spec.ts`, `document-currentness.spec.ts`, `streaming-ui.spec.ts`, `settings-menus.spec.ts` and `menu-content-consistency.spec.ts`.

## Runtime and remaining acceptance

The isolated frontend is running at **http://localhost:3002/home**, with **http://127.0.0.1:8001** serving the corrected backend code. Readiness and the frontend returned HTTP 200. The identity is Demo Professional in account `2b97a3d1-2d85-4c8b-a0c8-17f7a47a31dc`, using the existing isolated PostgreSQL database, Redis, Weaviate and object-storage directory. The ordinary backend was not used for these checks.

Current read-only checks found no saved conversations or tables in that demo account. It was not seeded. Consequently a newly populated live/model acceptance journey, independent professional communication sign-off, whole-assignment restart and autonomous response to a source change remain outside the completed frontend verification. This pass preserves the current Tabular layout; it does not invent the broader visual redesign the founder reserved for separate discussion.
