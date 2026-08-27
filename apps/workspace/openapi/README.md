# Backend contract boundary

`cyrenza-openapi.json` is the reviewed backend contract snapshot used to
generate `src/lib/api/generated/cyrenza-openapi.ts`. The backend owns every
schema. Frontend clients must alias generated schemas rather than recreate
response shapes.

Run `pnpm contract:generate` after replacing the snapshot with a current export
from Cyrenza Backend. CI runs `pnpm contract:check` so the generated types cannot
drift from the reviewed snapshot.

## Visibility

Client-visible APIs expose professional state and permitted actions:

- connector verification;
- Deal document interpretations, candidate facts and authority relationships;
- extraction receipts and explicit re-extraction;
- client-evidence and professional-judgment production exceptions;
- governed valuation review; and
- deliberate post-acceptance delegation signals.

The following backend controls intentionally have no customer-workspace client:

- document classification execution;
- evidence-contract definitions;
- reusable document-mapping creation or activation; and
- empirical production-readiness administration.

Those capabilities operate Cyrenza or belong to governed administrative
surfaces. They must not become ordinary Deal navigation.
