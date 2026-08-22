# Cyrenza CRE Frontend API Contract

**Status:** Existing API capability baseline, not the current product-composition
instruction. Use
[`CYRENZA_PRODUCT_EXPERIENCE_DEFINITION.md`](./CYRENZA_PRODUCT_EXPERIENCE_DEFINITION.md)
for the authoritative application definition and the generated OpenAPI contract
for current request and response types.

The authenticated application has four sections. This contract lists the
backend surfaces each section may use. Internal agents, tools, extraction
jobs, and artifact implementation details are not frontend products.

## Home

Home uses the existing conversation and streaming APIs:

- `GET /v1/conversations`
- `GET /v1/conversations/{conversation_id}`
- `POST /v1/chat/completions`
- `GET /v1/chat/completions/{stream_id}/state`
- `GET /v1/chat/completions/{stream_id}/resume`

A message may include `deal_id`. The backend validates access, stores the
active Deal on the conversation, and loads authoritative Deal context. The
frontend must never ask the model to invent a Deal ID.

## Deals

The Deals list and Deal detail use:

- `GET /v1/deals`
- `GET /v1/deals/{deal_id}`
- `GET /v1/deals/{deal_id}/brief`
- `GET /v1/deals/{deal_id}/decision-authority`
- `GET /v1/deals/{deal_id}/capabilities`
- `GET /v1/deals/{deal_id}/review-schema`
- `GET /v1/deals/{deal_id}/documents`

Native CRE review work uses:

- `GET /v1/deals/{deal_id}/tables/rent-roll`
- `PATCH /v1/deals/{deal_id}/tables/rent-roll/{row_id}`
- `GET /v1/deals/{deal_id}/tables/leases`
- `PATCH /v1/deals/{deal_id}/tables/leases/{row_id}`
- `GET /v1/deals/{deal_id}/tables/operating-statement`
- `PATCH /v1/deals/{deal_id}/tables/operating-statement/{row_id}`
- `GET /v1/deals/{deal_id}/variances`
- `PATCH /v1/deals/{deal_id}/variances/{variance_id}`
- `GET|POST /v1/deals/{deal_id}/diligence/issues`
- `PATCH /v1/deals/{deal_id}/diligence/issues/{issue_id}`

Saved Tabular Review work uses:

- `GET|POST /v1/deals/{deal_id}/tabular-reviews`
- `GET|PATCH|DELETE /v1/deals/{deal_id}/tabular-reviews/{review_id}`
- `GET /v1/deals/{deal_id}/tabular-reviews/{review_id}/grid`
- Row, grouped-source, column, cell, review, comment and activity routes beneath
  the saved Review
- Durable run, SSE event, cancellation, promotion and export routes beneath the
  saved Review
- `GET|POST /v1/tabular-templates`

Analysis and decisions use:

- `GET /v1/deals/{deal_id}/analysis/input-schema`
- `GET|POST /v1/deals/{deal_id}/analysis/runs`
- `GET /v1/deals/{deal_id}/analysis/runs/{run_id}`
- `POST /v1/deals/{deal_id}/analysis/runs/{run_id}/review`
- `GET|POST /v1/deals/{deal_id}/decision-packages`
- `GET /v1/deals/{deal_id}/decision-packages/{package_id}`
- `PATCH /v1/deals/{deal_id}/decision-packages/{package_id}/checkpoints/{checkpoint_id}`
- `POST /v1/deals/{deal_id}/decision-packages/{package_id}/finalize`
- `GET /v1/deals/{deal_id}/outcomes/input-schema`
- `POST /v1/deals/{deal_id}/outcomes`

`DecisionPackageCreate.underwriting_run_id` is optional. A package always
names its `decision_gate_type` and may pin exact
`supporting_deal_document_ids` and `supporting_deliverable_ids`. When an
Analysis run is supplied, the backend requires it to be completed and approved.
Without Analysis, the backend requires selected Deal evidence or professional
work plus an explicit executive summary and professional case. The frontend
must resolve Decision Authority for the same gate type before collecting
checkpoint assignments.

Professional production and Firm Policy use:

- `GET /v1/production/contract`
- The complete deliverable, version, evaluation, T0–T4 finding, human-review,
  correction, acceptance and metrics routes beneath
  `/v1/deals/{deal_id}/production-deliverables`
- `GET|POST /v1/deals/{deal_id}/policy-evaluations`
- Policy exception request and decision routes beneath each evaluation
- Firm Policy administration beneath
  `/v1/workspaces/{workspace_id}/firm-policy-sets`

Persistent Property-performance contracts exist in the backend for governed
state and outcome learning. They are not authorization to add a Property,
Portfolio, surveillance, or asset-management product surface during the current
transaction-first frontend scope.

The Deal is authoritative for current frontend work. Home can invoke Deal
actions, but completed transaction work must appear in Deals.

## Vault

Vault uses:

- `GET /v1/vault/files`
- `POST /v1/vault/upload`
- `GET|POST /v1/vault/folders`
- `GET|PATCH|DELETE /v1/vault/folders/{folder_id}`
- `PATCH /v1/vault/files/{file_id}` for canonical file moves
- `GET /v1/vault/files/{file_id}/download`
- `GET /v1/vault/files/{file_id}/versions`
- `PUT /v1/vault/files/{file_id}/access`
- Trash listing and restore routes

Vault stores source documents. Structured transaction work belongs to Deals.
A file enters Deal analysis only after it is linked to a Deal document.

## Firm Intelligence

Firm Intelligence uses:

- `GET /v1/firm-intelligence/standards`
- `GET /v1/firm-intelligence/standards/{policy_version_id}`
- `GET /v1/firm-intelligence/records`
- `GET /v1/firm-intelligence/records/{record_id}`
- `GET /v1/firm-intelligence/underwriting-precedents`
- `GET /v1/firm-intelligence/underwriting-precedents/{precedent_id}`
- `GET /v1/firm-intelligence/outcome-comparisons`
- `GET /v1/deals/{deal_id}/comparable-precedents`

Final Deal decisions create governed Deal precedent. They do not automatically
publish Deal observations as Firm Standards. Actual outcomes are recorded
against a finalized Deal decision.

## Shared Data Rules

- IDs are opaque strings and must be returned unchanged.
- Monetary and decimal values may arrive as JSON numbers or decimal strings.
- Dates are ISO 8601 strings.
- Deal stages are `intake`, `screening`, `underwriting`, `due_diligence`,
  `committee`, `approved`, `declined`, `closing`, `closed`, or `archived`.
- Review states are `unreviewed`, `approved`, `corrected`, or `rejected`.
- Closing a variance or diligence issue requires an analyst resolution.
- Material changes require explicit user review or approval.

## Evidence

Review rows expose `source_locator`:

```json
{
  "sheet": "Rent Roll",
  "normalized_row": 12
}
```

or:

```json
{
  "page": 14,
  "table": 1,
  "normalized_row": 2
}
```

Diligence evidence can link a variance, source document, or normalized source
record. The frontend renders this through one evidence interaction and never
shows raw provenance markers.

## Errors

- `401`: authentication is required.
- `403`: the user lacks the required workspace role.
- `404`: the Deal or record is not visible.
- `409`: the Deal is not ready for the requested state transition.
- `422`: the request does not satisfy the contract.

The frontend must display these as clear action states. It must not silently
replace failed requests with empty data.
