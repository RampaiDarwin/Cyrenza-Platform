# Cyrenza Frontend — UI/UX Audit (June 2026)

> **Status:** authoritative, grounded. Supersedes the stale root
> `AUDIT_REPORT.md` and `STREAMING_UI_GAP_ANALYSIS.md` — both were found
> to describe a primitive product that does NOT match the current code
> (e.g. they claim a typewriter `StreamingText` rendering ~40% of events;
> the real code is a sophisticated segment-based engine handling all 9).
> **Verify against code, not against the old docs.**
>
> **Method:** a 7-front read-only audit (architecture, streaming core,
> artifacts/citations, design polish, IA/onboarding/states, data/auth/
> reliability, vault/upload/admin) of `apps/workspace` (367 ts/tsx files;
> Next 16 / React 19 / Tailwind / Radix / TanStack Query / Zustand /
> framer-motion). Every claim is anchored to a real file.

## Execution status (2026-06-19) — branch `fix/cre-reskin-and-cleanup`
Shipped on the branch (verified by reading + `tsc --noEmit` clean; **NOT yet run/QA'd — test before merge**):
- **P1 re-skin** — Deal Room confirmed as the front door; "AI Employee"/"Knowledge Worker" copy swept to "specialist"/"Artifacts"; finance/legal onboarding deleted; get-started checklist reframed. (The admin industry list was left 8-vertical on purpose — operator-facing, mirrors the backend's shelved-not-deleted `Industry` union.)
- **P3 cleanup** — dead Vite scaffold removed (18 files); pnpm pinned (`only-allow`); lint/type-check/build CI workflow added.
- **P2 auth (full)** — refresh token → httpOnly cookie; access token in-memory; dev-login via server route (de-bundles `NEXT_PUBLIC_DEV_PASSWORD`); `unsafe-eval` dropped from CSP; retry amplifier + env-oracle + token logging fixed. **Must be tested: login → refresh → hard-reload → logout.**
- **P5 (partial)** — per-frame message re-render fixed (memoized top-level/follow-on partition).
- **P6 (partial)** — work-product links de-purpled (monochrome foreground+underline); HTML artifacts DOMPurify-sanitized; inline-code negative tracking removed; dialog corners rounded.

**Remaining = the [Implementation spec](#implementation-spec-for-the-remaining-fe-effort) at the bottom** (each needs a running app + a design eye): P4 upload pipe, P5 list virtualization + list error states, and the rest of P6 (skeletons, next-themes, the body/heading typography sweep, PPTX-as-slide-PNG, the artifacts library, duplicate-primitive consolidation).

## Headline
The frontend is **far better than feared and is a recoverable, well-built
foundation — not a rewrite.** The founder's single biggest stated pain —
"artifacts production and showing them in the app" — is, in the code, one
of the **strongest** parts of the product. What actually undermines a demo
today is not the chat or the artifacts; it's that **the app still presents
as the old 8-vertical "AI Employee" platform instead of a CRE deal desk**,
plus a real auth-security gap. The fixes are surgical, not structural.

## What is already partner-grade — DO NOT rewrite these
These verified strengths are the product's spine. Touch them only to extend.
- **Streaming chat core** — `src/lib/streaming/sse.ts` (robust hand-rolled
  SSE: partial frames, ping keepalives, dedup, backpressure, stall timer,
  `Last-Event-ID` resume), `src/stores/chat/chatStore*.ts` (all 9 event
  types + ~18 extensions handled; rAF cadence-metered smooth text),
  `MessageItem`/`WorkingLog`/`Prose` (interleaved thinking/tool/consult log,
  block-stable markdown, tool status/duration chips, plan-mode checkpoints).
  No stale-state leak between turns; the "streaming fails next prompt"
  symptom is NOT caused by FE state hygiene.
- **Artifact viewers** — `DocumentRenderer.tsx`: real in-browser rendering
  (PDF iframe, DOCX via `docx-preview` re-typeset, XLSX via SheetJS Excel
  grid), in a 90vw modal + a resizable in-chat `DocPanel`. NOT download-only.
- **The citation/provenance trust layer — the single strongest asset.**
  `citation-marker.tsx`, `CitationPanel.tsx`, `enrichedCitations.ts`,
  `artifact-citations-drawer.tsx`: inline markers are interactive hover-cards
  that click through to the source, **scroll to it and highlight the cited
  passage**; web cites are trust-tier color-coded; the `[?]` orphan renders
  as a red chip; and the provenance drawer **proudly shows caught
  fabrications in red ("not in source")**. This IS the verification demo.
- **Design foundation** — disciplined HSL token system, neutral monochrome
  identity, no AI-slop gradients (a strong B+/A−).
- **Vault file manager** (`FolderView.tsx`/`Vault.tsx`), **connectors UI**
  (`Connections.tsx`), and the **admin app** (`apps/admin`, real-backend-
  wired, 17/18 sections functional) are solid.
- **`conversation_id` contract is correct** — not the per-turn-context-loss
  cause.

---

## P1 — Re-skin to CRE (DEMO-BREAKER / strategic). The front door.
The plumbing is CRE-ready (the excellent `DealRoomGoldenPath.tsx` exists —
upload deal docs → cited investment memo via `cre-investment-memo`), but it
is **not the front door**, and ~20–25% of the user-facing surface still
wears the old 8-vertical skin. A REIT analyst opens the app and sees a
generic "AI Employee" tool — the exact thing the pivot exists to escape.
- The landing renders generic `WorkspaceLayout`; breadcrumb literally shows
  `AI Employee: {name}` — `WorkspaceHeader.tsx:407`. Make `DealRoomGoldenPath`
  the default Session surface; it's currently only referenced by `Session.tsx`.
- Purge "AI Employee" / "Knowledge Worker" copy (24+ sites): `create-task-
  modal.tsx:410-1236`, `Records.tsx:2153-2191`, root metadata `app/layout.tsx:24`
  ("AI Employee Workspace"), register CTA `app/auth/register/page.tsx:59`,
  tagline `contexts/LanguageContext.tsx:18`. Replace with CRE language
  (specialist, deal, memo, underwriting).
- Admin **omits CRE and lists the old 8 verticals** — `IndustriesAgentsSection.tsx:20-25`,
  `FeatureFlagsSection.tsx:89-95`, `data/agentGradients.ts` (80 agents/8 industries),
  `lib/api/org.ts:21-30`. CRE-gate or hide this; prune the 8-vertical enums.
- Delete the orphaned pre-pivot onboarding arcs `app/onboarding/finance/page.tsx`
  + `app/onboarding/legal/page.tsx` (fake ABC Corp / Acme NDA samples; they
  also call Auth0 `useUser()` unconditionally and throw in dev). Build
  `onboarding/cre` from the Deal Room flow if a vertical arc is wanted.
- First-run checklist step 1 is "Set your practice areas / verticals" —
  `GetStartedChecklist.tsx:88-91`. Drop or reword to a CRE setup action; it
  competes with the Deal Room golden path on the same screen.

## P2 — Auth security (PILOT / SECURITY-REVIEW BLOCKER)
A bank's security review blocks on this; for a "trust layer" product it must
be fixed before any pilot.
- **JWT + 7-day refresh token in `localStorage`** under a CSP allowing
  `script-src 'unsafe-inline' 'unsafe-eval'` — `lib/api/interceptors.ts:46-53`,
  `lib/auth/tokenExchange.ts:57-59`, `next.config.mjs:61`. One XSS = a 7-day
  account takeover. **Fix:** move the refresh token to an httpOnly, SameSite
  cookie set by the Next route handler; keep only the short access token in
  memory; drop `unsafe-eval`, scope `unsafe-inline`.
- **Dev password bundled** via `NEXT_PUBLIC_DEV_PASSWORD` — `.env.local`,
  consumed `authStore.ts:282`. Prod is currently safe (not set in
  `.env.production`) but the pattern leaks the string into any build where
  set. **Fix:** never put a credential behind `NEXT_PUBLIC_`.
- **Three contradictory auth implementations; two dead and misleading.**
  Root `PRODUCTION_AUTH_STORE.ts` (Vite-era, can't run, imported by nothing)
  **falsely advertises the secure cookie design the live code lacks**;
  `app/api/backend/[...path]/route.ts` is an unused cookie-proxy. **Fix:**
  delete the dead files; pick one auth model.
- Token-exchange route ships a public **GET** env-config oracle +
  per-exchange token-metadata logging — `app/api/auth/token/exchange/route.ts:19-54,101-109`.
  Delete the GET; drop the logging.
- Dead HS256 dev-token generator with a hardcoded secret —
  `lib/auth/devToken.ts`. Delete.

## P3 — Repo hygiene + CI
The repo looks half-migrated; with active drift and no gate, regressions ship
silently.
- **Delete the retired Vite SPA at the root**: `index.html` (boots a dead
  `/src/main.tsx`), `vite.config.ts`, `server.js`, `PRODUCTION_AUTH_STORE.ts`,
  `generate-ai-employees.js`, the root `vercel.json` (declares `framework:vite`
  + SPA rewrite — a live deploy foot-gun), and the local `dist/` (110 MB).
- **Delete ~6 zero-byte stub scripts** at root (`mock-server.js`,
  `cleanup-console.js`, `setup-oauth.js`, `audit-platform.sh`,
  `deploy-verify.sh`, `temp_tasks.txt`) — they carry no behavior.
- **Dual lockfiles** — delete stale `package-lock.json` (the repo is pnpm@10);
  add an `only-allow pnpm` preinstall guard.
- **Add a CI gate** — `.github/workflows/` has only `sanity-backup.yml`. Add
  `pnpm install --frozen-lockfile && turbo run lint type-check build` (+ the
  configured vitest) on every PR. Type health is currently **unverified**.
- Remove the dangling `@legacy-pages/*` tsconfig alias and the 3
  `react-router-dom` imports inside the Next App-Router app
  (`RedirectManager.tsx`, `PageTransition.tsx`, `scroll-to-top.tsx`);
  reconcile the duplicate `WorkspaceSettings.tsx`. Strip stray `console.*`
  (335 in `src`, incl. `WorkspaceSidebar.tsx:151-159`).
- Break up the `Admin.tsx` god-component (6,606 lines, 83 hooks) into the
  existing `adminStore` + a tab router (lower priority; not demo-blocking).

## P4 — The upload pipe (the "load 30 deal docs" core action)
The file *manager* is partner-grade; the upload *transport* is the weak link.
- **All uploads proxy through the backend**; presigned helpers
  (`getSignedUploadUrl`/`uploadToSignedUrl`/`confirmSignedUpload`) are stubs
  that throw — `lib/api/vault.ts:439-449`. The composer's "500MB / signed-URL"
  tier silently falls back to the proxy (`use-composer.ts:419-437`). **Fix:**
  wire the presigned path when the backend ships it; until then delete the
  fake top tier so the UI doesn't imply a capability it lacks.
- **Strictly sequential uploads** — `useVaultData.ts:415-435` (`for…await`),
  with a 1.5s artificial per-file floor. `vaultApi.uploadBulk()` (up to 100)
  exists and is **wired nowhere**. **Fix:** use `uploadBulk` or a
  concurrency pool (~4–6); drop the artificial floor.
- **No upload retry anywhere** — every error path `setTimeout(removeUpload)`;
  the composer silently downgrades a failed large upload to base64-in-the-
  chat-body (`use-composer.ts:400-418`). **Fix:** pin failed uploads with an
  explicit Retry; never auto-remove a failure.
- Attach-to-chat vault picker is a 3-level hover-maze (`AttachMenu.tsx:144-333`),
  not keyboard-accessible; a clean `VaultPickerModal` exists but is only used
  by Workflows. Empty-vault is not a drop target (`Vault.tsx:599-618`).

## P5 — Performance at scale (fine on fixtures, bites with real data)
- **No list virtualization anywhere** — message thread (`Session.tsx:1441`),
  vault (`FolderView.tsx:580`), history (`History.tsx:334`) mount all N rows;
  `useVaultStore` is subscribed **inside every `MessageItem`** so any vault
  mutation re-renders the whole thread. **Fix:** `@tanstack/react-virtual` on
  all three; lift the vault lookup out of `MessageItem`.
- **Per-frame O(N) re-split** — `Session.tsx:1431-1441` rebuilds a parent→
  follow-ons map in the render body every frame during streaming, re-rendering
  every parent. **Fix:** wrap in `useMemo`.
- **Retry amplifier** — React Query retries `NetworkError`/`BackendOfflineError`
  3× (they carry no `status`, so the gate doesn't skip them) — `lib/react-query.ts:29-39`.
  On a slow/flapping backend this is a self-inflicted thundering herd. **Fix:**
  return `false` for network/offline/timeout in the retry predicate.
- Silent-fail false-empty on backend outage — `History.tsx` (no error branch),
  `WorkspaceSidebar.tsx:142-148` (no catch). Add error+retry (mirror `Vault.tsx:366-399`).
- `updatePreferences` never calls the backend (optimistic-only) — `authStore.ts:439-459`.

## P6 — Design finish + format gaps (the partner-grade week)
- **Purple links in the work product** — `markdown-renderer.tsx:531`,
  `rich-text.tsx:52,63`, `Records.tsx` (multiple): every link in deliverables
  renders `text-violet-600`. It's the #1 AI-slop tell, in the most-clicked
  element, breaking the neutral identity. Route through a `--link` token.
- **Global `-0.07em` tracking on body + monospace** — `typography.css`,
  `index.css:194`, `markdown-renderer.tsx:546`. Display-heading tracking on
  reading text = cramped; on code = broken column alignment. Cap tracking to
  headings; body to `tracking-normal`; remove from all `font-mono`.
- **No skeleton loaders anywhere** (spinner-on-blank) — `History.tsx:281`,
  `Briefs.tsx:287`, Records/Vault. Add a `Skeleton` primitive + an
  `EmptyState`/`ErrorState`; wire across the list surfaces (highest perceived-
  quality-per-hour fix).
- **No reading-measure cap** — `markdown-renderer.tsx:611` (`max-w-none`);
  prose runs 120–160ch. Cap the reading column at ~72ch (keep tables/artifacts
  full-width).
- **PPTX is download-only AND routes through Microsoft's public Office embed**
  — `DocumentRenderer.tsx:336-345,387-418`: behind auth/VPC the embed fails to
  the download card, and it egresses client deal data to a public viewer (a
  trust-product smell). **Fix:** render server-built slide PNGs (the backend's
  `_pptx_chrome.py` already produces them) in a carousel.
- **The `/workspace/artifacts` library is debug-grade** — `WorkspaceArtifacts.tsx:188-231`:
  plain table, generic file icon, raw `<a>` download with no signed-URL retry,
  no in-place preview, no review-status/citation column. Reuse `FormatIcon` +
  `ArtifactFullViewModal` + the chat card's signed-URL retry.
- **Per-source appendices flatten to plain markdown** in the viewer (the
  inline citations are richer than the artifact's own Sources section).
- DOCX **full-view modal drops page chrome/footnotes** (lower fidelity than
  the side panel) — align `DocumentRenderer.tsx:300-310` to `DocPanel.tsx:387-403`.
- Duplicate `Button`/`Card` definitions (focus ring dropped on one path);
  sharp-cornered dialogs (`dotted-dialog.tsx:43` has no `rounded-*`); dark mode
  tokenized but **no `next-themes`/ThemeProvider** (FOUC risk). Consolidate;
  wire `next-themes` (`attribute="class"`).
- Security in this layer: HTML artifacts via `dangerouslySetInnerHTML` without
  DOMPurify (`DocumentRenderer.tsx:557-565`); `xlsx@0.18.5` has unpatched CVEs
  (Prototype Pollution + ReDoS) — move to the patched SheetJS CDN build.

---

## The punch list (sequenced, with effort + suggested owner)
| # | Item | Priority | Effort | Best owner |
|---|---|---|---|---|
| 1 | CRE re-skin (front door + copy sweep + CRE-gate admin + delete finance/legal onboarding) | **P1 demo-breaker** | 3–5 d | Surgical — code/copy/routing/deletion |
| 2 | Auth: refresh token → httpOnly cookie, tighten CSP, delete dead auth files | **P2 pilot-blocker** | 2–4 d | Needs careful auth testing |
| 3 | Repo cleanup (delete Vite corpse, dual lockfiles, root vercel.json) + CI gate | P3 | 1–2 d | Surgical |
| 4 | Upload pipe: wire `uploadBulk` + concurrency + retry; kill the fake 500MB tier | P4 | 2–4 d | FE effort (needs running app) |
| 5 | Perf-at-scale: virtualize 3 lists, memoize the Session re-split, fix the retry gate | P5 | 2–3 d | FE effort (needs profiling) |
| 6 | Design-finish week: purple→token, typography/measure, skeletons, dialog radii, next-themes, PPTX-as-PNG, DOMPurify/xlsx, artifacts library | P6 | 5 d | FE + design eye (needs running app) |

**Total ≈ 3–4 focused weeks.** P1–P3 are the demo + security + cleanliness
blockers and are mostly surgical; P4–P6 are sustained frontend work better
done with the app running and a design eye.

---

## Implementation spec for the remaining FE effort
Everything here needs the app running + a design eye — that is *why* it was
left out of the 2026-06-19 surgical pass. Each task lists the file, the change,
and an acceptance check. Branch off `fix/cre-reskin-and-cleanup`.

### Already shipped on that branch — DO NOT redo
- **P5:** per-frame message-partition memo (`Session.tsx`); React-Query retry
  amplifier (`react-query.ts`, gated by error name).
- **P6:** work-product link de-purple (`markdown-renderer.tsx`); inline-code
  negative-tracking removed (`markdown-renderer.tsx`); HTML-artifact DOMPurify
  sanitization (`DocumentRenderer.tsx`); dialog `rounded-lg` (`dotted-dialog.tsx`).

### P4 — upload pipe
1. **Kill the fake 500MB tier** — remove the dead "signed URL" branch in
   `use-composer.ts:419-437` that silently falls back to the proxy. The presigned
   helpers (`vault.ts:439-449`) throw; don't advertise a capability that isn't
   wired. *Accept:* no `getSignedUploadUrl` call path remains.
2. **Parallelize multi-file upload** — replace the sequential `for…await` in
   `useVaultData.ts:415-435` with `vaultApi.uploadBulk()` (already implemented,
   unused) or a 4–6 Promise pool (no new dep). Drop the 1.5s artificial floor.
   *Accept:* 30 files upload concurrently; total ≈ slowest-few, not the sum.
3. **Upload retry** — on failure pin the row with a "Retry" button instead of
   `setTimeout(removeUpload)`; remove the composer's silent base64 downgrade
   (`use-composer.ts:400-418`). *Accept:* a failed upload stays visible + retryable.
4. *(optional)* make the empty-vault panel + vault root drop targets
   (`Vault.tsx:599-618`); strip leftover `console.log` in the drop handlers.

### P5 — virtualization + list error states
1. **Virtualize** with `@tanstack/react-virtual` (new dep): message thread
   (`Session.tsx` `topLevel.map`), vault (`FolderView.tsx:580`), history
   (`History.tsx:334`). Keep existing row components as the renderer.
   *Accept:* a 1,000-row list mounts only visible rows; scroll is smooth.
2. **Lift `useVaultStore` out of `MessageItem`** (`Session.tsx:291-292`) — a
   vault mutation must not re-render the whole thread. *Accept:* mutating a vault
   file re-renders 0 message rows (React DevTools Profiler).
3. **List error states** — `History.tsx` + `WorkspaceSidebar.tsx:142-148` fall
   through to false-empty on outage. Add error+retry mirroring `Vault.tsx:366-399`.
   *Accept:* backend down → "couldn't load — retry", not "no sessions yet".

### P6 — remaining design-finish
1. **Typography sweep** — set body/reading text to `tracking-normal` at the
   leverage points (`index.css:194` body rule, `typography.css`); keep tight
   tracking on heading classes only. De-purple the remaining links
   (`rich-text.tsx:52,63`, `rich-text-input.tsx:92,105`, `Records.tsx`) with the
   same monochrome `text-foreground` + underline treatment used in
   `markdown-renderer.tsx`. *Accept:* long memos read at normal tracking; zero
   violet anywhere; headings stay tight.
2. **Skeleton loaders** — add a `Skeleton` primitive + shared `EmptyState`/
   `ErrorState`; wire content-shaped skeletons on Records/History/Briefs/Vault
   (replace bare spinners at `History.tsx:281`, `Briefs.tsx:287`). *Accept:* no
   layout shift on load; list shape visible while fetching.
3. **Reading-measure cap** — wrap the prose reading column at `max-w-[72ch]`
   (`markdown-renderer.tsx:611` `max-w-none`; the Session message column). Keep
   tables/artifacts full-width. *Accept:* deliverable text caps ~72ch on wide screens.
4. **next-themes** — wire `ThemeProvider` (`attribute="class"`; `<html>` already
   has `suppressHydrationWarning`) in `app/providers.tsx` + one toggle. The
   `.dark` palette is already tuned. *Accept:* flash-free toggle + system sync.
5. **PPTX viewer** — replace the Microsoft public Office embed
   (`DocumentRenderer.tsx:336-345,387-418`) with server-built slide PNGs (backend
   `_pptx_chrome.py` already renders them; needs a preview endpoint returning slide
   images) in a carousel. *Accept:* decks preview in-app, no egress to
   view.officeapps.live.com.
6. **Artifacts library** (`WorkspaceArtifacts.tsx:188-231`) — per-format
   `FormatIcon`, row-click → `ArtifactFullViewModal`, the chat card's signed-URL
   retry on download, a review-status/citation-count column. *Accept:* the library
   matches the chat card's polish.
7. **Per-source appendix rendering** — detect `## Sources / ## Web Sources / …`
   headings in the viewer and render them with the type-aware chips the inline
   `CitationPanel` already uses.
8. **DOCX modal fidelity** — align the modal's `renderAsync` options
   (`DocumentRenderer.tsx:300-310`) to DocPanel's (`DocPanel.tsx:387-403`) so page
   chrome + footnotes render in the full view.
9. **Consolidate** duplicate `Button`/`Card` definitions; restore the dropped
   `focus-visible:ring-2` on the button path.
10. **xlsx CVE** — bump `xlsx` off 0.18.5 to the patched SheetJS CDN build
    (Prototype Pollution + ReDoS). *(A background task may already track this.)*

### Repo hygiene leftovers (low priority)
- Remove the dangling `@legacy-pages/*` tsconfig alias + the 3 `react-router-dom`
  imports (`RedirectManager`/`PageTransition`/`scroll-to-top`); reconcile the
  duplicate `WorkspaceSettings.tsx`; strip stray `console.*`.
- Break up `Admin.tsx` (6,606 lines, 83 hooks) into `adminStore` + a tab router.
