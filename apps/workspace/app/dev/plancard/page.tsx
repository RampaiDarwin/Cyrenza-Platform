'use client';

/**
 * Dev-only preview route for PlanCard. Renders the component in
 * isolation with fixture markdown so we can iterate visually without
 * having to trigger a real plan-mode chat turn through the backend.
 *
 * Hit this at: http://localhost:3001/dev/plancard
 *
 * The chatStore is initialised in its default empty state; clicking
 * Approve / Revise / etc. will no-op (or surface a "no conversation"
 * toast) — that's fine, we're verifying visual + interaction here,
 * not the round-trip to the backend.
 */

import { useState } from 'react';
import { PlanCard } from '@/components/workspace/PlanCard';

const FIXTURE_PLAN_MD = `## PROPOSED PLAN

**Objective:** Produce a Comparative Market Analysis for the 3-bed Sea Point apartment and recommend a listing price.

**Steps:**

1. Pull the six comparable-sales records from \`sea_point_6_comps.csv\` and the historical sales fixture from \`sea_point_comparable_sales.csv\`.
2. Normalise the comps for floor, view exposure, sqm, levies, and parking-bay count using the standard Cape Town residential adjustment ladder.
3. Triangulate a fair-value range from the adjusted comps + the latest Lightstone area-trend deltas.
4. Produce a one-page DOCX with the recommended listing-price band, the comp-by-comp adjustments, and a short rationale paragraph.

**Tools I'll use:**
- \`vault_fetch_chunks\` — pull the comp records
- \`firm_knowledge_check\` — see whether we've priced this building before
- \`web_search\` — Lightstone area-trend deltas
- \`create_artifact\` — render the final DOCX

**Risks:** If the levies on Unit 8A turn out to be misreported (we've seen this on the 2021 comps), the adjustment math shifts ±R150k.

**Deliverable:** DOCX comparative-market-analysis, partner-quality, suitable for client delivery.`;

export default function PlanCardPreviewPage() {
  const [isActive, setIsActive] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [demoApproved, setDemoApproved] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-base font-medium text-gray-900">
              PlanCard preview
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Dev-only route. Toggles below mutate the fixture props.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-1.5 text-gray-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded"
              />
              isActive
            </label>
            <label className="flex items-center gap-1.5 text-gray-700">
              <input
                type="checkbox"
                checked={isStreaming}
                onChange={(e) => setIsStreaming(e.target.checked)}
                className="rounded"
              />
              isStreaming
            </label>
            <label className="flex items-center gap-1.5 text-gray-700">
              <input
                type="checkbox"
                checked={demoApproved}
                onChange={(e) => setDemoApproved(e.target.checked)}
                className="rounded"
              />
              demoApproved
            </label>
          </div>
        </div>

        {/* Mock assistant-message container — matches the chat surface
            background so the PlanCard sits on the same backdrop a real
            chat would. */}
        <div className="rounded-xl bg-gray-50 p-6">
          <div className="mb-3 text-xs uppercase tracking-wide text-gray-400">
            Assistant message
          </div>
          <PlanCard
            markdown={FIXTURE_PLAN_MD}
            isStreaming={isStreaming}
            isActive={isActive}
            previewApprovedAt={demoApproved ? '12:42' : undefined}
          />
        </div>

        <div className="mt-6 text-xs text-gray-500 leading-relaxed">
          <p className="font-medium text-gray-700 mb-1">Keyboard shortcuts:</p>
          <ul className="space-y-0.5 pl-4 list-disc">
            <li>
              <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-200 rounded text-[10px]">
                ⌘↵
              </kbd>{' '}
              approve plan (idle) / send revision (revising)
            </li>
            <li>
              <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-200 rounded text-[10px]">
                R
              </kbd>{' '}
              open revise textarea
            </li>
            <li>
              <kbd className="px-1 py-0.5 bg-gray-100 border border-gray-200 rounded text-[10px]">
                Esc
              </kbd>{' '}
              cancel revise
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
