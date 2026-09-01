# Cyrenza frontend implementation directive

**Audience:** Cyrenza frontend engineering and product design
**Status:** Paused — do not implement Deals or Tabular tranches
**Date:** 31 August 2026

The product assumptions behind the Deals and Tabular tranches are being tested
against one measurable professional outcome. Frontend engineering must not
implement Tranche 2 or later from this document until the backend proof and the
role of visible Deals have been resolved. This pause prevents an unproven
product theory from becoming interface architecture; it is not a request to
replace it with another surface.

Do not implement this directive while its status is paused. The linked
[`CYRENZA_PRODUCT_UI_CONSTITUTION.md`](./CYRENZA_PRODUCT_UI_CONSTITUTION.md)
remains historical context until the professional-outcome proof produces a
replacement frontend instruction.

## Objective

Recompose the existing workspace around Cyrenza's two working surfaces:

1. The Assistant.
2. Tabular with the existing Assistant SidePeek.

The visible product remains:

```text
+ New instruction
Deals
Vault
Firm Intelligence
```

This is a frontend composition tranche. The backend, generated OpenAPI types,
workspace-owned Tabular contracts, streaming system, source contracts, and
authority boundaries already exist. Do not create substitute frontend truth or
new backend-shaped product surfaces.

## Tranche 1 — workspace entry

Change the sidebar to:

```text
workspace identity

+ New instruction
Deals
Vault
Firm Intelligence

Account
```

Requirements:

- Remove/Replace visible `Home` navigation.
- Remove the global `New Deal` button.
- Keep `/home` as an internal route if useful.
- `New instruction` opens the full Assistant in a clean instruction state.
- Do not persist an empty conversation.
- Do not create a Deal or choose a product mode.
- Keep prior conversations available through conversation history.
- Deal creation remains available through the Assistant and as a restrained
  local action in the Deals register.

Likely implementation files:

- `apps/workspace/src/components/workspace/WorkspaceLayout.tsx`
- `apps/workspace/src/components/workspace/WorkspaceHeader.tsx`
- `apps/workspace/src/components/workspace/Session.tsx`
- `apps/workspace/src/components/workspace/History.tsx`
- `apps/workspace/src/lib/product-routes.ts`

## Tranche 2 — build the definitive Tabular product surface

There is no existing Tabular product UI to refine. The repository contains a
bounded read-only result renderer, `WorkTabularCanvas.tsx`, which can fetch a
grid, search it, open evidence, export it and record schedule acceptance. It is
evidence that the frontend can reach the backend contract; it is not the
structural or interaction foundation for the finished surface.

Build the full professional Tabular environment against the existing backend
contracts and workspace design system. Reuse useful primitives and proven data
access where appropriate, but do not preserve the current component's page
composition merely because it already exists. Do not copy Legora, Hebbia, or
Harvey visually.

### Permanent structure

```text
Deal or independent context / current table v

Cyrenza   Add evidence   Add <subject>   Add column       Export   ...

full-width grid
```

Only the context line, restrained command line, and grid are permanently
visible. SidePeek, source inspection, selection actions, column actions, and
correction controls are contextual.

### Required grid behaviour

- Frozen primary-subject column.
- Selection and row-number gutter.
- Professional headings with units/currency/period where needed.
- Resizable, reorderable and hideable columns.
- Sorting, filtering and grouping through the backend grid query contract.
- Row, cell and range selection.
- Keyboard navigation and copy.
- Professional-scale density and virtualization.
- Quiet in-cell establishing state during execution.
- Exact source inspection from a material cell.
- Clear but restrained distinctions for source facts, assumptions,
  calculations, interpretations, findings, resources, changes, stale values,
  conflicts and failures.
- Schedule-level acceptance—not successful-cell approval theatre.

### Table mutations

`Add <subject>` must use the actual current subject:

- Add document
- Add tenant
- Add lease
- Add lender
- Add proposal
- Add Property
- Add Deal
- Add scenario
- Add comparable
- Add period

Adding a subject establishes every applicable existing column automatically.

`Add column` asks only:

- column name;
- what Cyrenza should establish; and
- format, suggested by Cyrenza and editable where necessary.

There is no visible `Run`, `Add and run`, or `Add without running` choice.
Creating or changing the table invokes the existing authoritative focused
execution contract.

`Add evidence` accepts computer, Vault, connected-source, or existing Deal
evidence. Do not assume that every new document creates a row. The backend
determines whether it supports an existing subject, supersedes an earlier
source, or establishes a new subject.

### Cell inspection

Use an anchored popover containing only applicable professional information:

- result;
- professional definition;
- exact source and file version;
- page/sheet/table/cell coordinates;
- supporting passage;
- calculation inputs and formula;
- conflicting source; and
- Open source.

Do not create a permanent evidence-details panel.

### SidePeek

Reuse `AIChatSidePeek.tsx`. Do not create another Assistant.

SidePeek must receive the current table, Deal if present, table version,
selected rows, columns and cells, supporting evidence, and applicable Firm
Intelligence. It is closed by default so the table receives the available
width.

### Existing contracts to consume

Use the generated types and `professionalWorkApi` methods already present for:

- planning and creating tables;
- listing tables;
- adding, updating, moving and removing rows and columns;
- attaching and synchronizing evidence;
- applying one structural change with focused execution;
- grid querying, sorting, filtering and grouping;
- cell correction and revision history;
- comments;
- source coordinates and resources;
- schedule position and acceptance;
- export; and
- durable run streaming, reconnection and recovery.

Do not recreate this state client-side.

Primary implementation files:

- `apps/workspace/src/components/workspace/WorkTabularCanvas.tsx`
- `apps/workspace/src/components/workspace/ProfessionalWorkCanvas.tsx`
- `apps/workspace/src/components/workspace/AIChatSidePeek.tsx`
- `apps/workspace/src/lib/api/professionalWork.ts`
- `apps/workspace/src/lib/api/tabular.ts`
- `apps/workspace/src/lib/experience/tabular-execution.ts`
- `apps/workspace/src/lib/product-routes.ts`

`WorkTabularCanvas.tsx` may be replaced or decomposed. It must not be treated as
an approved UI skeleton.

`ProfessionalWorkCanvas` and `/work/...` are compatibility implementation
details during migration. They must not remain visible product concepts.

## Tranche 3 — Deals open into Tabular

Opening a Deal must open:

```text
minimal Deal context / selected table
Deal Tabular
existing SidePeek when requested
```

Requirements:

- Select the Deal's current table from the canonical Deal composition.
- If several tables exist, provide one quiet table selector.
- If no current table exists but evidence and an instruction are sufficient,
  use the existing Assistant/backend creation path.
- If the Deal is genuinely bare, show an empty table state with only Add
  evidence and Speak to Cyrenza.
- Never ask the professional to design a schema.
- Keep rename, archive, restore and other restrained Deal actions available
  contextually.
- Show human authority only when a real action is required.

Remove from the opened Deal composition:

- Brief/workpaper as a visible product;
- the `Ask Cyrenza about this Deal` presentation panel;
- Position;
- visible Work;
- Deal Room;
- Analysis;
- Diligence;
- Deliverables;
- permanent Decisions; and
- sources repeated as a second Deal file manager.

Primary implementation files:

- `apps/workspace/src/components/workspace/Deals.tsx`
- `apps/workspace/src/components/workspace/DealExperience.tsx`
- `apps/workspace/src/components/workspace/ProfessionalBrief.tsx`
- `apps/workspace/src/components/workspace/ProfessionalWorkCanvas.tsx`
- `apps/workspace/src/lib/api/cre.ts`
- `apps/workspace/src/lib/product-routes.ts`

Do not delete compatibility components until the replacement route and every
supported deep link work.

## Tranche 4 — Deals register

Keep the register restrained:

- Search.
- Active, Completed and Archived views.
- Composable visible filter chips.
- New Deal as a local action.
- Deal name.
- Deal type.
- Property or relevant subject.
- Concise commercial position.
- One next material date or attention item where useful.

Do not add dashboard metrics, component counts, document counts, production
stages, a wide database table, or a large More filters form.

## Do not do these things

- Do not design another generic canvas.
- Do not expose Professional Work as product terminology.
- Do not make Brief a product feature.
- Do not add new primary navigation.
- Do not add another Assistant implementation.
- Do not put SidePeek permanently on screen.
- Do not expose model confidence, agents, tools, execution pipelines or raw
  provenance objects.
- Do not make professionals manually start every affected cell.
- Do not reproduce backend component graphs in the interface.
- Do not redesign Vault or Firm Intelligence during this first tranche.
- Do not delete compatibility paths before replacement journeys pass.

## Required verification

Use the populated development workspace and test at least:

1. New instruction opens a clean Assistant and history remains available.
2. Atlantic Quarter Acquisition opens directly into Anchor lease review.
3. Tabular opens without visible `/work` or Professional Work language.
4. Adding a column establishes it across the existing rows.
5. Adding a subject establishes the existing columns for the new row.
6. Selecting a cell opens exact source information.
7. SidePeek understands the current table and selection.
8. A run survives interruption, reconnection and reload.
9. A source correction marks affected results stale and re-establishes them.
10. Schedule acceptance remains separate from Deal authority.
11. A bare Deal produces the restrained empty Tabular state.
12. Existing Deal, Vault, source, output and archived links continue to work.

Run the workspace type-check, focused unit tests, streaming tests, route tests,
and browser journeys. Inspect the final populated result at professional laptop
widths before calling the tranche complete.

## Completion condition

The tranche is complete when a professional can:

```text
open a Deal
see its table
work directly in the table
ask Cyrenza about the current selection
inspect the exact source
change the structured work
leave and return without losing position
```

without encountering a Deal dashboard, visible Professional Work, Brief,
backend module navigation, or a second Assistant.
