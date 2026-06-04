/**
 * Legal onboarding arc — 2026-05-11
 *
 * Second of eight per-vertical onboarding arcs. Pattern mirrors
 * the Finance arc:
 *   pre-staged sample files → suggested first message → guided
 *   first deliverable in under 90 seconds.
 *
 * Legal arc: user signs up → lands here → sees the canonical use
 * case (NDA redline with risk flags) → one click hands off to the
 * workspace with the contract-review agent pre-routed and an NDA
 * sample pre-staged in vault.
 */

'use client';

import { useRouter } from 'next/navigation';
import { useUser } from '@auth0/nextjs-auth0/client';
import { useEffect } from 'react';
import {
  FileText,
  ArrowRight,
  Sparkles,
  Scale,
} from 'lucide-react';

const SUGGESTED_MESSAGE = (
  'Review the attached mutual NDA between Acme Corp and Beta Holdings. '
  + 'Flag any clauses that deviate from market terms, particularly on '
  + 'definition of confidential information, term length, and '
  + 'remedies. Produce a redlined version with annotations.'
);

const SAMPLE_FILES = [
  {
    name: 'Acme_Beta_Mutual_NDA_draft.docx',
    icon: FileText,
    description: 'Five-page mutual NDA, market-standard terms with three deviations.',
    role: 'Document under review',
  },
  {
    name: 'Acme_NDA_Playbook.pdf',
    icon: Scale,
    description: 'Firm playbook covering standard positions and acceptable fallbacks.',
    role: 'Reference / house rules',
  },
];

export default function LegalOnboardingPage() {
  const router = useRouter();
  const { user, isLoading } = useUser();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/auth/register?return_to=/onboarding/legal');
    }
  }, [user, isLoading, router]);

  const handleStart = () => {
    const params = new URLSearchParams({
      first_message: SUGGESTED_MESSAGE,
      arc: 'legal_contract_review',
    });
    router.push(`/workspace?${params.toString()}`);
  };

  if (isLoading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-10">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
              Cyrenza Legal · First deliverable
            </span>
          </div>
          <h1 className="text-2xl font-normal tracking-[-0.07em] text-foreground mb-3">
            NDA redline with risk flags.
          </h1>
          <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed">
            A junior associate spends a half-day on a routine NDA
            redline. This one takes about a minute. We&rsquo;ve
            pre-staged a sample mutual NDA and your firm&rsquo;s
            playbook — Cyrenza&rsquo;s contract-review agent reads
            both, flags every clause that deviates, and produces a
            redlined version annotated with the playbook positions
            you can override or accept.
          </p>
        </div>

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
            You&rsquo;ll see this in the composer when you continue.
            Edit it if you want — it&rsquo;s a suggestion, not a
            script.
          </p>
        </div>

        <div className="mb-10 grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              n: 1,
              title: 'Routed to contract-review specialist',
              body: 'Cyrenza picks the right agent automatically — you never select one.',
            },
            {
              n: 2,
              title: 'Specialist reads both documents',
              body: 'The agent maps each NDA clause against your playbook and identifies deviations.',
            },
            {
              n: 3,
              title: 'Redlined document ships',
              body: 'You get a DOCX with tracked changes and annotations on every flagged clause.',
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

        <button
          type="button"
          onClick={handleStart}
          className="inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background text-sm font-normal tracking-[-0.07em] hover:bg-foreground/90 transition-colors rounded-md"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Start the NDA review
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
