# Cyrenza CRE Frontend API Contract

**Status:** Locked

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
- `GET /v1/deals/{deal_id}/documents`

Deal Analysis uses:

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

Underwriting and decisions use:

- `GET|POST /v1/deals/{deal_id}/underwriting/runs`
- `GET /v1/deals/{deal_id}/underwriting/runs/{run_id}`
- `GET|POST /v1/deals/{deal_id}/decision-packages`
- `GET /v1/deals/{deal_id}/decision-packages/{package_id}`
- `PATCH /v1/deals/{deal_id}/decision-packages/{package_id}/checkpoints/{checkpoint_id}`
- `POST /v1/deals/{deal_id}/decision-packages/{package_id}/finalize`

The Deal is authoritative. Home can invoke these actions, but completed work
must appear here.

## Vault

Vault uses:

- `GET /v1/vault/files`
- `POST /v1/vault/upload`
- `GET|POST /v1/vault/folders`
- `GET /v1/vault/files/{file_id}/download`
- `GET /v1/vault/files/{file_id}/versions`
- `PATCH /v1/vault/files/{file_id}/access`

Vault stores source documents. Structured transaction work belongs to Deals.
A file enters Deal analysis only after it is linked to a Deal document.

## Firm Intelligence

Firm Intelligence uses:

- `GET /v1/firm-intelligence/records`
- `GET /v1/firm-intelligence/records/{record_id}`
- `POST /v1/deals/{deal_id}/outcomes`

Approved decisions automatically create decision, assumption, benchmark,
risk, and criteria records. Actual outcomes are recorded against a finalized
Deal decision.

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
