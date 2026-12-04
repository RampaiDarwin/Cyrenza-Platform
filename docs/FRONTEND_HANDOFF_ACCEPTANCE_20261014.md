# Frontend handoff implementation and acceptance — 14 October 2026

## Outcome

The frontend changes below are implemented and verified. Full actual-Assistant
assignment acceptance is **not signed off**: the operating initial/revision
journey passed, while the new public lease and lender runs failed the existing
acceptance requirements. Those failures remain retained, with no assertion or
terminal-state relaxation.

## Frontend changes

- Collection inspection offers **Load older work** only when `hasNextPage` is
  true, with a disabled loading state while the page is in flight. It passes
  the opaque cursor unchanged, keeps separate saved documents and deduplicates
  repeated references to the same table. The obsolete 50-result footer is gone.
- Changed/invalid cursor boundaries offer a first-page refresh. Denial and
  unexpected failures display errors rather than empty-work copy. Collection
  denial cancels and evicts loaded file/result pages; a late response cannot
  restore their protected content. New work resets the traversal to the first
  page instead of automatically fetching all old cursors again.
- Returning from a result preserves the same conversation, Collection, unsent
  draft and reading position. Hidden conversation surfaces remain mounted and
  stop handling resize/pin events. Appending an Assistant response no longer
  forces a reader back to the bottom; a new user instruction still does.
  The table reference label now follows navigation reactively instead of
  remaining stuck on `Table open` after returning to the conversation.
- The existing table formats date-only values without timezone displacement,
  respects recorded currency/unit and bounded precision, and exposes long text
  in its compact inspector. Live updates retain scroll and selection. A
  180-row, 11-column browser fixture verifies the second 100-row page, long
  values, unknown fees, dates, currency, units and stable selected identities.
- Saved documents offer viewing, authenticated download, authorized version
  inspection and a server-confirmed removal request. Historical cached fields
  cannot restore Save to Vault, Continue in a Deal, format-advisor ceremonies,
  private review badges/notes or reviewer-feedback regeneration.
- Version download now uses the selected version's exact artifact ID instead
  of downloading the current artifact under an older-version filename.
- The unused promotion, retry-diff and private-review UI components were
  removed. Their tracked originals remain recoverable from Git history.
- Completed stream recovery quietly loads canonical saved state; it no longer
  shows an unconditional success notification for a potentially failed turn.
  The pending new-table browser fixture stays in Thinking while the backend
  state is `streaming`, survives reload and resolves the original saved result
  without any production POST. No new recovery control or event was added.
- Connected sources remain visible during a disconnect request and after a
  rejected request. The row changes only after server confirmation. OAuth
  callback errors now reach the existing error area. Decorative card shadows
  were removed from that settings surface.
- Standard-review confirmation uses the shared edit dialog and retains a
  rejected confirmation with its explicit error. It does not use deletion
  styling or imply publication/activation. Existing administrator eligibility
  remains enforced by the backend.
- A development-only, clearly labelled Settings fixture exercises member,
  administrator and owner presentation, pending deletion, invitation failure,
  retention deferral, connector failures and Standard review. Its browser
  effects are intercepted; it does not provision identities or permissions.
- Retired Deal-register/old-demo assertions were replaced with a read-only
  check of current navigation: one New instruction entry, Collection folders
  in the sidebar, firm controls in the account menu and legacy route redirects.

## Verification

- **334 frontend tests passed across 58 files** on the final implementation.
- TypeScript, lint, generated-contract comparison, production build and
  whitespace checks passed.
- **25 distinct UI/read-only WebKit checks passed**: 19 in the final UI set,
  two additional table/source/failure checks, two actual retained-work checks,
  the retained Collection-results rehearsal and current navigation.
- Screenshots of Collection inspection, wide-table reading and role-specific
  access menus were visually inspected.
- The initial new test failures are retained. They included outdated inspector
  expectations, test synchronization and incorrect fixture error shapes. The
  reading-position check exposed and proved the retained-screen fix. A
  disabled React Query observer may recreate an empty cache entry; the denial
  assertion verifies that no loaded page survives, rather than requiring that
  the empty observer itself disappear.

Evidence is retained under
`deliverables/verification/fe-2026-10-14/`. UI fixtures and read-only journeys
are identified separately from actual model work.

## Actual Assistant assignments

The three existing tests ran against the prescribed isolated environment,
without intercepted model responses or fabricated saved results. They created
their labelled source/work records only in the isolated release account. The
operating test reused the previously published fictional Standard.

| Assignment | Current result |
| --- | --- |
| Public historical lease and constructed rent roll | **Failed.** The backend saved a table and PDF but withheld an unverified explanation and ended with `stop_reason: error`. The frontend preserves that incomplete state and its saved PDF; a separate read-only reopen/reload check passed. |
| Lender initial/revision | **Failed at initial-document acceptance.** The requested recommendation returned a saved document whose manifest kind was `comparison`, while the test requires `recommendation`. The revision portion did not run. The frontend must not relabel the backend's saved basis. |
| Operating initial/fresh-conversation revision | **Passed.** The fictional governed materiality applied, corrected evidence used version 2, the same table and subjects were retained, a separate revised PDF rendered, original document bytes remained unchanged, and reload passed. |

All three reported zero browser page errors. The two failures are not waived
by the frontend's passing tests. Current actual evidence is in
`actual-assignments/`; the error-state/PDF and real browser network-loss
reopen checks are in `retained-assignment-states/`.

## Runtime and remaining boundaries

The existing frontend on **http://127.0.0.1:3003/home** and backend on
**http://127.0.0.1:8003** remain running. Frontend and backend readiness returned
HTTP 200. Reads verified the sole private account
`647f944e-4ad4-4c9b-8992-252ed15a2987` in the prescribed
`cyrenza_release_test_20261008` namespace. No ordinary account/database,
identity provisioning, reseeding, schema migration or deployment was used.

The pending-worker browser proof uses controlled public state/resume responses;
actual process-kill and worker continuation guarantees remain the backend's
separate proof. Permission-loss presentation is exercised with controlled
denials; this does not create a hosted revocation guarantee or erase previously
disclosed bytes. Role/provider fixtures do not establish hosted identities,
mail delivery or external provider OAuth/import acceptance. Those need the
corresponding accounts/provider arrangements.

Backend professional repeatability, the two failed assignment findings,
independent CRE assessment, universal restart/uncertain-effect recovery and
hosted operational acceptance remain open. Collection sharing is not exposed.
This pass refines the existing table without adding production controls or
claiming founder sign-off of a broader Tabular redesign.
