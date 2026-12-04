# Cyrenza Workspace API Reference

**Status:** Generated-contract architecture

The authenticated Workspace uses the current Cyrenza backend OpenAPI contract.
The generated source is:

`src/lib/api/generated/cyrenza-openapi.ts`

Do not hand-copy backend response shapes into components. Feature clients use
`ApiSchema` and `ApiOperation` from `src/lib/api/contract.ts` so contract drift
becomes a TypeScript failure.

## Transport and authentication

- Browser requests use the same-origin `/api/backend/v1` gateway.
- Auth0 access and refresh tokens remain server-side.
- The browser does not store or attach bearer tokens.
- `useAuthStore.currentWorkspaceId` is the single active-workspace authority.
- Backend capability responses determine which mutations a user may perform.

## Product clients

| Product responsibility | Frontend client |
|---|---|
| Home conversations and streaming | `src/lib/api/chat.ts`, `src/lib/streaming/sse.ts` |
| Deal intake | `src/lib/api/dealIntake.ts` |
| Deals, Brief, native review, Analysis, Decision and outcomes | `src/lib/api/cre.ts` |
| Saved configurable Tabular Reviews | `src/lib/api/tabular.ts` |
| Professional deliverables, evaluation and acceptance | `src/lib/api/production.ts` |
| Firm Policy and exceptions | `src/lib/api/policy.ts` |
| Property performance and surveillance | `src/lib/api/propertyPerformance.ts` |
| Vault folders, files, evidence and access | `src/lib/api/vault.ts` |
| Firm Intelligence, precedents and outcomes | `src/lib/api/firmIntelligence.ts` |
| Google/Microsoft source connections | `src/lib/api/connections.ts` |
| Workspaces and members | `src/lib/api/workspaces.ts` |

## Deal contract

A Deal exposes four environments:

1. Brief
2. Deal Room
3. Analysis
4. Decision

Deal Room owns sources, native CRE schedules, saved Tabular Reviews,
reconciliation and diligence. Vault remains the canonical document store.
Analysis consumes reviewed Deal state and uses deterministic backend engines;
the frontend never performs CRE calculations.

The backend supports acquisition, refinance, debt placement, development,
lease transaction, disposition, workout and asset review Deals through typed
Deal-specific schemas.

## Contract update procedure

With the backend running locally:

```bash
pnpm --filter @cyrenza/workspace contract:generate
pnpm --filter @cyrenza/workspace type-check
pnpm --filter @cyrenza/workspace test:run
```

The backend separately locks the canonical OpenAPI document in
`docs/api/openapi.lock.sha256`. Any backend contract change requires review,
frontend regeneration and both repositories' verification gates.

## Error handling

The Workspace distinguishes loading, refreshing, empty, filtered-empty,
denied, missing, stale and failed states. It preserves structured backend
errors and offers retry only where the operation is safe.

Common statuses:

- `401`: the server-side session must be re-established.
- `403`: the current user lacks the required capability.
- `404`: the requested record is absent or not visible.
- `409`: current Deal state blocks the requested transition.
- `422`: the submitted data does not satisfy the typed contract.

Components must not turn request failures into empty data and must not infer
readiness, materiality, permissions or next actions in the browser.
