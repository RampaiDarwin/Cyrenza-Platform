# Native Office client — 25 October 2026

Status: implemented frontend foundation; controlled verification only. **Not accepted in an installed Office host, not Office SSO, not live email delivery.**

This implements the frontend side of the 24 October native Outlook/Excel/Word handoff. It does not migrate any backend database, seed any account, enable a provider, create another Assistant or add browser workspace modules.

## Implemented

- Opt-in `/native` task pane, outside the persistent workspace layout. `/native/auth` and `/native/connect` use the existing Cyrenza session/BFF. Graph tokens are never substituted for Cyrenza authentication or passed to the pane.
- Office.js runtime loaded from Microsoft's hosted SDK, with the response nonce. Microsoft framing is allowed only on enabled `/native` routes; ordinary workspace pages retain `frame-ancestors 'none'` and `X-Frame-Options: DENY`.
- Typed native bind, resolve, capture, correction, plan, begin and read-back API client. Effect POSTs are not automatically retried.
- Excel captures one bounded rectangular selection, including current unsaved values and observed formulas. It checks identity/content again immediately before assigning values to exactly that range. No expansion, formula assignment, script execution or neighbouring-cell formatting.
- Word wraps an explicitly selected nonempty section in a content control when needed, then reads/replaces only that managed control using plain text, not HTML. Empty or oversized selections are refused before creating a control.
- Outlook captures only the currently selected saved message body. Changing the item clears the prior conversation view. No pane-based mail rewrite or send operation.
- Backend screening must report READY before instruction admission. Rejected, failed, empty and processing captures are not silently omitted.
- Same `/chat/completions` admission, public SSE, conversation/history, citations, result APIs and resume/state/cancel contracts. Requests use the returned conversation/private storage and explicit `collection_id: null`. No browser Deal, Collection or earlier attachment list is inferred.
- Shared prose/streaming typography, presentation and genuine user-action components. Native table inspection uses the existing table APIs/live subscription and exact-source preview. Documents use the existing authenticated document renderer. This does not redesign the browser Tabular surface.
- Requested uploads carry the native private-storage boundary explicitly. Only the newly attached file IDs are admitted with that response.
- Write-back has a persisted local receipt before begin. The begin response is validated against the current context, revision, target, fingerprint and allowed data operation. Lost begin responses leave an uncertain receipt; recovery reads back, never replays the host write. Outbound Excel formula-like strings are rejected locally as well as by the backend.
- Read-back reports client-observed content, not a Microsoft cloud-save confirmation. Processing read-back remains pending and blocks another edit. A verified result stays on effect lineage, so follow-up instructions do not require recapturing the inserted output as fresh source evidence. Unrelated edits and already-read-back self-edits do not invalidate a still-current target.
- Cell corrections are promoted only through explicit professional correction intent and the backend's screened diff; no replacement values are sent to the correction endpoint.
- Close/reload detaches rather than cancels. Explicit Stop waits for cancellation acknowledgement. A saved accepted stream is resumed, not re-admitted. Access loss hides visible prose/results/sources and disables further admission.
- Three origin-specific XML sideload manifests and Office toolbar icons derived from the existing brand SVG. Outlook requests `ReadItem`, not send or mailbox-write permission. Excel/Word request `ReadWriteDocument`; the adapter itself remains strictly bounded.

## Controlled verification

The browser suite is `apps/workspace/tests/e2e/native-pane-fixtures.spec.ts`. It intercepts **every** backend request and replaces Office.js with an explicitly labelled host fixture. No development/founder/demo account, Microsoft provider, model, evidence service or database is used.

Ten browser journeys cover capture/instruction/insertion/read-back/direct follow-up; rejected material; unsaved edits; lost begin/read-back reconciliation; access loss; genuine approval requests; managed Word selection; Outlook item switching; explicit Stop; and reload/resume without a second instruction POST. An eleventh test verifies native-only framing while ordinary and similarly named non-native pages remain unframeable.

Unit tests exercise the actual adapter methods against structural host fakes, controller/receipt recovery, operation validation, numeric/content bounds, copied-file isolation, local-storage failure, explicit correction, API routing, auth-dialog origin/state and native-only CSP. They are not evidence of Microsoft host execution.

Microsoft's `office-addin-manifest validate` accepted all three generated manifests for `https://localhost:3012`. Its schema/platform report is **manifest validation**, not execution, sign-in, sideload or real-host acceptance. The temporary manifest output is `/private/tmp/cyrenza-office-manifests-20261025`.

Full unit suite: **385 tests across 63 files passed**. TypeScript and targeted ESLint passed. The optimized Next.js production build completed successfully. The eleven WebKit checks also passed against the compiled production bundle; fixture execution remains separate from Office-host acceptance.

## Local fixture rehearsal

No backend is required. Start the FE from the repository root with a deliberately unused backend address and local development authentication disabled:

```sh
OFFICE_ADDIN_ENABLED=true CYRENZA_LOCAL_DEV_AUTH=false BACKEND_URL=http://127.0.0.1:8999 APP_BASE_URL=http://localhost:3012 pnpm --filter @cyrenza/workspace exec next dev --hostname 127.0.0.1 --port 3012
```

Then run the intercepted suite:

```sh
CYRENZA_E2E_BASE_URL=http://127.0.0.1:3012 CYRENZA_E2E_LOCAL_AUTH=1 pnpm --filter @cyrenza/workspace exec playwright test tests/e2e/native-pane-fixtures.spec.ts --project=authenticated-webkit
```

`CYRENZA_E2E_LOCAL_AUTH=1` here only suppresses loading a saved Playwright account. The server's local account authentication remains disabled, and `/users/me` is intercepted with a fictional fixture response. Opening `/native` in a normal browser is not an Office demo; without the fixture it requires the real Office host SDK.

## Real-host installation and acceptance still required

1. Provision a dedicated Microsoft professional/test account and an isolated backend/schema with the authorized personal Outlook connection and migration `004_native_context.py`. The handoff explicitly permits that migration only in temporary test schemas; this change does not run it anywhere.
2. Configure a trusted HTTPS application origin and Cyrenza Auth0 callback/logout origins. For local HTTPS, supply already trusted certificate/key files to Next's `--experimental-https --experimental-https-cert ... --experimental-https-key ...` options. This work does not install/trust a root certificate or change macOS security settings.
3. Generate manifests for that exact origin into a new directory:

   ```sh
   pnpm --filter @cyrenza/workspace exec node scripts/office-manifests.mjs https://YOUR-EXACT-ORIGIN /absolute/new/manifest-directory
   ```

   The generator refuses HTTP, credentials, path/query/fragment origins and overwriting existing manifest files. Sideload only into the designated Office test installation/account. This machine has no Excel, Word or Outlook app in `/Applications`; no host was installed or sideloaded.
4. Verify Cyrenza's existing session in the actual Office webview and dialog. The message carries only an origin/state-checked completion notification; the pane rechecks its BFF session. Cookie partitioning may prevent a signed-in dialog session from being available to the pane. **No backend Office SSO/token-exchange contract exists in this handoff, and this implementation does not pretend to provide one.** Resolve that integration if the target host cannot use the existing session.
5. The existing connector callback returns to `/settings/connectors`, not a native dialog completion URL. For now the professional closes that window and refreshes the connection. A supported native callback/return contract remains backend follow-up; no arbitrary return URL has been added to bypass PKCE/redirect protections. Native consent requests `purpose=assistant`, with email delivery disabled rather than silently requesting send authority.
6. Verify actual host identity, saved/unsaved capture, source screening, canonical results, literal insertion, exact location, read-back, physical pane close/reopen, conflicts, copies/Save As, selected-email changes and revoked access. The adapters use the exact current file URL or Outlook item ID as client-snapshot lookup hints, **not** provider-attested stable Graph identities. Move/Save As may require a fresh association; immutable Graph ID continuity is not claimed.
7. Current pre-write checks are narrow compare-before-write guards, **not an atomic Microsoft coauthoring transaction**. Real-host/coauthor conflict acceptance is still required. Never call these checks a provider compare-and-swap or claim remote-save acknowledgement.
8. Recovery references are account-scoped local storage, not a cross-device receipt discovery service. If that storage is lost or the pane opens on another client, the backend still fences uncertain writes, but a server-side pending-receipt lookup is needed to discover/reconcile the old edit ID. No source bytes or executable operation are persisted in browser storage.
9. Verify exact citation-page/sheet/passage opening. Where a source resolver only supplies a file, the pane explicitly says it opens the file and uses the recorded passage; it does not claim exact-location acceptance.
10. Separately activate and test company-mailbox transport under the backend operator controls. No company consent, notification callback, subscription, live send or delivery receipt is exercised by this frontend change.

## Microsoft references

- [Office dialog authentication](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/auth-with-office-dialog-api)
- [Office document/file properties](https://learn.microsoft.com/en-us/javascript/api/office/office.document)
- [Excel worksheet identity and events](https://learn.microsoft.com/en-us/javascript/api/excel/excel.worksheet)
- [Outlook immutable Graph IDs](https://learn.microsoft.com/en-us/graph/outlook-immutable-id)
- [Add-in XML manifests](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/xml-manifest-overview)
- [Document add-in permissions](https://learn.microsoft.com/en-us/office/dev/add-ins/develop/requesting-permissions-for-api-use-in-content-and-task-pane-add-ins)
