/**
 * Finance onboarding arc — 2026-05-11
 *
 * The first of eight per-vertical onboarding arcs. The pattern from
 * the plan: a guided "first deliverable in under 90 seconds" flow
 * that demonstrates Cyrenza's value for one specific vertical
 * before the user lands in the generic workspace.
 *
 * Finance arc: user signs up → lands here → sees the canonical use
 * case (credit memo from a 10-K + financials) → one click loads
 * pre-staged sample files into Vault and opens a conversation with
 * the credit-memo agent pre-routed → the first deliverable (the
 * credit memo PPTX/DOCX) ships back in ~60s.
 *
 * This is the SHELL: a static page that introduces the arc, presents
 * the sample files, and routes into the workspace with a suggested
 * first message. The auto-creation of the conversation +
 * pre-attachment of files is a follow-up that needs API design (one
 * round-trip to create-conversation-with-attachments).
 */

'use client';

import { useRouter } from 'next/navigation';
import { useUser } from '@auth0/nextjs-auth0/client';
import { useEffect } from 'react';
import {
  FileSpreadsheet,
  FileText,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const SUGGESTED_MESSAGE = (
  'I have ABC Corp’s most recent 10-K and 5-year financials. '
  + 'Produce a credit memo with covenant analysis, leverage trajectory, '
  + 'and a recommended internal rating.'
);

const SAMPLE_FILES = [
  {
    name: 'ABC_Corp_10K_2024.pdf',
    icon: FileText,
    description: '180-page annual report, audited financials.',
    role: 'Reference document',
  },
  {
    name: 'ABC_Corp_5Y_Financials.xlsx',
    icon: FileSpreadsheet,
    description: 'Income statement, balance sheet, cash flow.',
    role: 'Quantitative source',
  },
];

export default function FinanceOnboardingPage() {
  const router = useRouter();
  const { user, isLoading } = useUser();

  // Don't gate behind auth — onboarding pages can be discovered
  // pre-register from marketing links — but redirect logged-in
  // users who clicked through directly to a contextful start state.
  useEffect(() => {
    if (!isLoading && !user) {
      // Not logged in — redirect to register so the arc completes
      // in an authenticated workspace at the end.
      router.replace('/auth/register?return_to=/onboarding/finance');
    }
  }, [user, isLoading, router]);

  const handleStart = () => {
    // Hand off to the workspace with the suggested message as a
    // URL param so the chat composer can pre-fill it. The user
    // confirms (clicks send) before the turn fires — never auto-
    // submit, that would violate the "users never trigger work
    // they didn't agree to" principle.
    const params = new URLSearchParams({
      first_message: SUGGESTED_MESSAGE,
      arc: 'finance_credit_memo',
    });
    router.push(`/workspace?${params.toString()}`);
  };

  if (isLoading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Heading */}
        <div className="mb-10">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
              Cyrenza Finance · First deliverable
            </span>
          </div>
          <h1 className="text-2xl font-normal tracking-[-0.07em] text-foreground mb-3">
            Credit memo from a 10-K and financials.
          </h1>
          <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed">
            Most credit memos take a junior analyst three days. This one
            will take about a minute. We&rsquo;ve pre-staged a sample
            10-K and a 5-year financial model for ABC Corp; Cyrenza
            will produce a covenant analysis, leverage trajectory, and
            a recommended internal rating using its credit-specialist
            agent.
          </p>
        </div>

        {/* Sample files */}
        <div className="mb-8 border border-border rounded-md overflow-hidden">
          <div className="px-4 py-2 border-b border-border bg-muted/40">
            <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
              Sample files (pre-staged in your vault)
            </span>
          </div>
          <div className="divide-y divide-border">
            {SAMPLE_FILES.map(({ name, icon: Icon, description, role }) => (
              <div key={name} className="flex items-center gap-3 px-4 py-3">
                <Icon
                  className="w-4 h-4 text-muted-foreground flex-shrink-0"
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
                    {name}
                  </div>
                  <div className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate">
                    {description}
                  </div>
                </div>
                <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground flex-shrink-0">
                  {role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Suggested message */}
        <div className="mb-8">
          <div className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-2">
            Your first message
          </div>
          <div className="border border-border rounded-md px-4 py-3 bg-muted/40">
            <p className="text-sm font-normal tracking-[-0.07em] text-foreground leading-relaxed">
              {SUGGESTED_MESSAGE}
            </p>
          </div>
          <p className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground mt-2">
            You&rsquo;ll see this in the composer when you continue. Edit
            it if you want — it&rsquo;s a suggestion, not a script.
          </p>
        </div>

        {/* What happens next */}
        <div className="mb-10 grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              n: 1,
              title: 'Routed to credit specialist',
              body: 'Cyrenza picks the right agent automatically — you never select one.',
            },
            {
              n: 2,
              title: 'Specialist analysis runs',
              body: 'The agent reads both files, builds the covenant table, computes the leverage trajectory.',
            },
            {
              n: 3,
              title: 'Credit memo ships',
              body: 'You get a reviewed DOCX with citations linking back to the source documents.',
            },
          ].map(({ n, title, body }) => (
            <div key={n} className="border border-border rounded-md p-3">
              <div className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-1">
                Step {n}
              </div>
              <div className="text-sm font-normal tracking-[-0.07em] text-foreground mb-1">
                {title}
              </div>
              <div className="text-xs font-normal tracking-[-0.07em] text-muted-foreground leading-snug">
                {body}
              </div>
            </div>
          ))}
        </div>

        {/* Start CTA */}
        <button
          type="button"
          onClick={handleStart}
          className="inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background text-sm font-normal tracking-[-0.07em] hover:bg-foreground/90 transition-colors rounded-md"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Start the credit memo
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => router.push('/workspace')}
            className="text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip — take me straight to the workspace
          </button>
        </div>
      </div>
    </div>
  );
}
