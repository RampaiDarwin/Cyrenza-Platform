# Cyrenza Authenticated Acceptance Definition

**Status:** Authoritative future browser-acceptance brief  
**Date:** 22 August 2026  
**Scope:** Full-stack authenticated product behavior after the defined
application experience is implemented. This document does not authorize UI
implementation and is not an authentication bypass.

## 1. Purpose

The browser suite must prove that a CRE professional can use the deployed-style
frontend and backend as one product. API tests, mocked frontend tests, and visual
inspection cannot replace this journey.

The suite verifies:

- real Auth0 session handling through the BFF;
- workspace and tenant resolution;
- durable navigation;
- Deal intake and streaming;
- named professional work;
- evidence and provenance;
- Tabular and deterministic Analysis work;
- professional acceptance;
- policy-resolved human Decisions;
- Deal Precedent and Performance Learning; and
- recovery from realistic failures.

## 2. Browser and authentication

The primary local acceptance browser is Playwright WebKit because it exercises
the Safari-compatible application path repeatably. A separately captured real
Safari session is useful for manual verification but does not automatically
become Playwright storage state.

No authentication bypass, hard-coded bearer token, or preparer impersonation is
permitted.

The suite uses:

```text
.auth/cyrenza-user.json
```

for the primary authenticated professional.

A second session is required only for a test fixture whose effective Decision
Authority Policy requires another human:

```text
.auth/cyrenza-approver.json
```

The baseline journey may use one authorized principal where policy permits that
person to decide. The independent-governance variant must use a genuinely
different active workspace member. The test must never assume that all firms
require two people or that all firms permit self-approval.

## 3. Controlled fixture

The canonical fixture is `Atlantic Quarter Acquisition` and includes:

- Property and Deal facts;
- offering memorandum;
- current and prior rent roll;
- operating statements;
- anchor base lease and several amendments;
- environmental and title evidence;
- an intentionally material lease or recovery conflict;
- deterministic underwriting expectations;
- Firm Standards and Decision Authority fixtures; and
- a later actual-performance fixture.

The fixture must be resettable and uniquely namespaced per run. Repeated tests
must not depend on cleanup of another run or create ambiguous duplicate Deals.

## 4. Baseline authenticated journey

### 4.1 Entry and workspace

1. Authenticate through Auth0.
2. Resolve one authoritative active workspace.
3. Reach Home, Deals, Vault, and Firm Intelligence through durable URLs.
4. Refresh each route without losing authentication or context.

### 4.2 Deal intake

1. Open `/deals/new`.
2. Add the controlled Deal package.
3. Observe genuine SSE processing events.
4. Disconnect and resume the stream without duplicating intake.
5. Review only the seeded attention items.
6. Confirm the proposal once.
7. Retry the confirmation request and prove idempotency.
8. Land on `/deals/{dealId}`.

### 4.3 Deal position

1. Confirm the Deal and Property identity.
2. Confirm current work, attention, evidence readiness, Decisions, and next
   action come from the composed backend response.
3. Confirm the browser does not present the retired permanent four-stage shell.
4. Refresh and restore the same Deal position.

### 4.4 Professional work and Tabular

1. Open the named Current-Effective Lease Review through
   `/deals/{dealId}/work/{professionalWorkId}`.
2. Confirm the returned natural surface is Tabular.
3. Confirm one anchor row groups the base lease and amendments.
4. Run selected extraction and conditional columns.
5. Observe cell-level streaming and partial progress.
6. Open exact source evidence for a material cell.
7. Correct and verify the cell.
8. Lock the approved cell.
9. Rerun the column and prove locked content is preserved.
10. Confirm dependent cells become stale where required.
11. Resolve a professional comment or flag.
12. Export the saved Review with evidence references.
13. Confirm unpromoted flexible findings do not silently change authoritative
    Analysis inputs.

### 4.5 Deal Room and Vault continuity

1. Open Deal Room and locate the same canonical lease evidence.
2. Preview the current version and version history.
3. Follow its work link back to the Tabular Review without losing context.
4. Open the canonical file in Vault.
5. Confirm the Deal link, CRE metadata, and folder path remain intact.
6. Rename or move an authorized file and confirm links survive.
7. Move a test file to Trash, restore it, and confirm its evidence relationship
   is recovered.

### 4.6 Deterministic Analysis and professional acceptance

1. Open the named acquisition Analysis work.
2. Confirm the Deal-specific input schema and source snapshot.
3. Change an authorized assumption with the required rationale.
4. Run deterministic base and policy-required scenarios.
5. Confirm expected headline results and binding constraints.
6. Open the generated model through the authenticated artifact resolver.
7. Complete professional review.
8. Inspect the deliverable version, evaluation state, unresolved exceptions,
   and responsibility manifest.
9. Accept or return the work according to the fixture.
10. Confirm the parent work status changes authoritatively.

### 4.7 Human Decision

1. Open the required Decision gate.
2. Confirm the effective authority policy and version.
3. Confirm accepted supporting work and evidence.
4. Complete the configured authority path.
5. Record an approved, declined, or conditional Decision according to the
   fixture.
6. Confirm conditions, rationale, actor identity, role, and timestamps.
7. Confirm the frontend never labels an individual Decision as committee or
   independent approval.

### 4.8 Firm Intelligence

1. Open Firm Standards and confirm the applicable Standard and version.
2. Open Deal Precedent and find the completed Deal.
3. Open its accepted assumptions, Decision rationale, supporting work, and
   evidence links.
4. Record the later actual-performance fixture.
5. Open Performance Learning and compare underwritten with actual results.
6. Create a candidate Standard change from permitted learning.
7. Confirm the candidate does not affect effective Firm Standards before human
   review, draft-version creation, and deliberate activation.

## 5. Authority variants

### Authorized-principal fixture

One authenticated principal may prepare and decide where the active policy
explicitly permits that authority. The audit must state that this was a
principal Decision, not independent approval.

### Independent-approval fixture

The preparer submits the gate. A separately authenticated workspace member
completes the independent checkpoint. The preparer cannot impersonate the
approver or finalize before the required vote.

### Committee fixture

Where configured, several named members complete ordered or quorum-based
checkpoints. Recusal, conditional votes, declined vetoes, and missing quorum
must be enforced by policy rather than frontend convention.

Only the variants supported by the selected launch customer policy need to be
in the launch-blocking suite. The others remain domain verification unless and
until commercially required.

## 6. Failure and recovery matrix

The suite must verify:

- no Deals versus filtered-empty Deals;
- unreadable and unsupported files;
- mixed-Property package requiring confirmation;
- duplicate and stale document versions;
- failed extraction and selective retry;
- SSE interruption and reconnection;
- duplicate mutation requests;
- stale professional-work revision;
- failed and partial Tabular cells;
- cancelled Tabular run;
- source version changed after review;
- missing required evidence;
- Analysis readiness blocker;
- returned or rejected professional work;
- policy exception and unresolved condition;
- viewer, editor, reviewer, decision-maker, and administrator capabilities;
- access denied versus missing object;
- workspace switching;
- browser refresh and Back/Forward;
- concurrent reviewers; and
- backend error with preserved completed work.

## 7. Marketing acceptance

The future marketing rewrite must separately prove:

- the company is understandable without application knowledge;
- no legacy agent, worker, multi-industry, Context Fabric, or generic workflow
  proposition remains in primary navigation or metadata;
- every material product and security claim has an evidence owner;
- redirects preserve intentionally retained inbound paths;
- contact submission reaches the authorized recipient and records consent;
- legal links, cookies, analytics, accessibility, metadata, performance, and
  responsive behavior pass their release gates; and
- no controlled demonstration is presented as customer adoption.

## 8. Release gate

The application experience is not accepted until:

- the baseline authenticated journey passes without manual database repair;
- the commercially applicable authority variant passes;
- every critical mutation is idempotent or safely recoverable;
- no frontend calculation or guessed state determines professional truth;
- the canonical fixture produces the expected deterministic results;
- exact source evidence remains reachable at every material review point;
- access and tenant isolation tests pass; and
- browser failures produce evidence sufficient to diagnose the boundary that
  failed.
