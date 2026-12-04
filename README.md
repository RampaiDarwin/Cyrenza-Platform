# Cyrenza Platform

Cyrenza is the professional-production platform for commercial real estate.
It turns source evidence into governed Deal state, deterministic Analysis,
professional decisions, accepted work products, persistent Property
performance, and reusable firm intelligence.

The authenticated product has four user-facing sections:

- **Home** — ask Cyrenza and start or continue work.
- **Deals** — execute and govern CRE transactions and asset decisions.
- **Vault** — preserve canonical source documents and evidence.
- **Firm Intelligence** — reuse approved firm judgment, precedents, and actual
  outcomes.

Internal tools, specialists, models, extraction jobs, policy execution, and
production evaluation are implementation machinery. They are not separate
customer-facing products.

## Workspace application

The main application is in `apps/workspace` and uses Next.js, React, TypeScript,
TanStack Query, Zustand, Auth0, and the authenticated same-origin backend
gateway.

```bash
pnpm install
pnpm --filter @cyrenza/workspace dev
pnpm --filter @cyrenza/workspace exec tsc --noEmit
pnpm --filter @cyrenza/workspace test:run
pnpm --filter @cyrenza/workspace build
```

The frontend contract is generated from the Cyrenza backend OpenAPI document:

```bash
CYRENZA_OPENAPI_SOURCE=/path/to/openapi.json \
  pnpm --filter @cyrenza/workspace contract:generate
```

Product boundaries and route ownership are documented in:

- `docs/CRE_FRONTEND_PRODUCT_DIRECTIVE.md`
- `docs/CRE_FRONTEND_API_CONTRACT.md`

Do not introduce generic workflows, visible agent directories, browser bearer
tokens, frontend CRE calculations, or additional top-level product cores.
