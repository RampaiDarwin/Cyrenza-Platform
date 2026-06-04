import { useState, useEffect, useCallback } from 'react';
import { Check, ArrowRight, X } from 'lucide-react';
import { useAuthStore, useUIStore } from '@/stores';
import { onboardingApi } from '@/lib/api/onboarding';
import { connectionsApi } from '@/lib/api/connections';
import { firmKnowledgeSeedApi } from '@/lib/api/firmKnowledgeSeed';

/**
 * GetStartedChecklist — the first-run cold-start.
 *
 * A calm, dismissible "Get started" card on the Session landing that guides a
 * new firm through the three setup steps, each linking into a surface that
 * already exists. The moat is ambient first, so this never blocks the product
 * — it overlays (absolute) and disappears once complete or dismissed.
 *
 * Admin/owner-only (connecting + seeding are admin actions): if the
 * onboarding fetch 403s, the card simply doesn't render.
 */

interface Step {
  key: string;
  label: string;
  description: string;
  done: boolean;
  onClick: () => void;
}

export function GetStartedChecklist() {
  const workspaceId = useAuthStore((s) => s.currentWorkspaceId);
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);

  const [visible, setVisible] = useState(false);
  const [industriesDone, setIndustriesDone] = useState(false);
  const [connectionsDone, setConnectionsDone] = useState(false);
  const [priorWorkDone, setPriorWorkDone] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      let onb;
      try {
        onb = await onboardingApi.get();
      } catch {
        // Non-admin (403) or error → no checklist.
        if (alive) setVisible(false);
        return;
      }
      if (!alive) return;
      if (onb.dismissed) {
        setVisible(false);
        return;
      }
      setIndustriesDone((onb.enabled_industries?.length ?? 0) > 0);
      setVisible(true);
      // Derive the other two steps best-effort (failures leave them "to do").
      try {
        if (workspaceId) {
          const configured = await connectionsApi.listConfigured(workspaceId);
          if (alive) setConnectionsDone(configured.some((c) => c.is_active));
        }
      } catch {
        // rationale: best-effort step derivation; a failed check just shows the step as to-do
      }
      try {
        const jobs = await firmKnowledgeSeedApi.list();
        if (alive) setPriorWorkDone(jobs.length > 0);
      } catch {
        // rationale: best-effort step derivation; a failed check just shows the step as to-do
      }
    })();
    return () => {
      alive = false;
    };
  }, [workspaceId]);

  const dismiss = useCallback(async () => {
    setVisible(false);
    try {
      await onboardingApi.dismiss();
    } catch {
      // rationale: dismissal is best-effort UX; hiding locally is enough this session
    }
  }, []);

  const steps: Step[] = [
    {
      key: 'industries',
      label: 'Set your practice areas',
      description: 'The verticals your specialists cover',
      done: industriesDone,
      onClick: () => setCurrentRoute('settings'),
    },
    {
      key: 'connections',
      label: 'Connect your sources',
      description: 'Email, drive, chat — the moat’s ongoing intake',
      done: connectionsDone,
      onClick: () => setCurrentRoute('firm-knowledge'),
    },
    {
      key: 'prior_work',
      label: 'Seed your prior work',
      description: 'Past memos give the moat instant depth',
      done: priorWorkDone,
      onClick: () => setCurrentRoute('firm-knowledge'),
    },
  ];

  const completed = steps.filter((s) => s.done).length;
  if (!visible || completed === steps.length) return null;

  return (
    <div className="absolute bottom-6 right-6 z-20 w-80 border bg-card border-border shadow-lg">
      <div className="flex items-start justify-between px-4 py-3 border-b border-border">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.07em] text-foreground">Get started</h3>
          <p className="text-caption text-muted-foreground">{completed} of {steps.length} complete</p>
        </div>
        <button
          onClick={dismiss}
          className="p-1 -mr-1 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Dismiss get-started checklist"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-1">
        {steps.map((s) => (
          <button
            key={s.key}
            onClick={s.done ? undefined : s.onClick}
            disabled={s.done}
            className={`w-full flex items-start gap-3 px-3 py-2 text-left transition-colors ${
              s.done ? 'opacity-60' : 'hover:bg-accent cursor-pointer'
            }`}
          >
            <span
              className={`mt-0.5 w-4 h-4 flex items-center justify-center border ${
                s.done ? 'bg-foreground border-foreground text-background' : 'border-border'
              }`}
            >
              {s.done && <Check className="w-3 h-3" />}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-normal tracking-[-0.07em] text-foreground">{s.label}</span>
              <span className="block text-caption text-muted-foreground">{s.description}</span>
            </span>
            {!s.done && <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/50 mt-0.5 flex-shrink-0" />}
          </button>
        ))}
      </div>
    </div>
  );
}
