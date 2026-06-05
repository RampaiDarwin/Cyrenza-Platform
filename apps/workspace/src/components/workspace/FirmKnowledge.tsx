/**
 * FirmKnowledge — the firm's living memory, surfaced as one home.
 *
 * The moat is ambient first (every session is grounded in it); this is the
 * window and the controls. Sub-tabs (mirroring the Records tab shell):
 *  - Consult : ask the firm's memory like a colleague (reuses the Session
 *    greeting + AnimatedAIChat composer; answers are grounded prose +
 *    precedent documents via POST /firm-knowledge/ask).
 *  - Library : the firm's live positions — browsable; each opens to its
 *    stance + the precedent documents that produced it.
 *  - Sources : where the knowledge comes from — Connections (ongoing intake)
 *    and Prior work (bulk legacy seed).
 *
 * Precedent documents open in the platform's real document viewer.
 */

import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight, FileText, Loader2 } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/chat/chat-input';
import {
  firmKnowledgeApi,
  type FirmPovListItem,
  type FirmPovDetail,
  type FirmPovSupportingArtifact,
} from '@/lib/api/firmKnowledge';
import { useAuthStore } from '@/stores';
import { ArtifactFullViewModal } from './ArtifactFullViewModal';
import { Connections } from './Connections';
import { FirmKnowledgeSeed } from './FirmKnowledgeSeed';
import { FirmKnowledgeManage } from './FirmKnowledgeManage';

function titleCase(s: string): string {
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

interface Turn {
  id: string;
  question: string;
  answer: string | null;
  precedents: FirmPovSupportingArtifact[];
  pending: boolean;
  failed?: boolean;
}

type FKTab = 'consult' | 'library' | 'sources' | 'manage';
type SourceView = 'connections' | 'prior_work';

const ADMIN_ROLES = new Set(['admin', 'owner', 'super_admin']);

const GREETING_AVATAR =
  'w-7 h-7 rounded-full bg-gradient-to-br from-foreground/70 to-foreground/30 flex-shrink-0';

const TABS: { key: FKTab; label: string }[] = [
  { key: 'consult', label: 'Consult' },
  { key: 'library', label: 'Library' },
  { key: 'sources', label: 'Sources' },
];

const SOURCE_VIEWS: { key: SourceView; label: string }[] = [
  { key: 'connections', label: 'Connections' },
  { key: 'prior_work', label: 'Prior work' },
];

export function FirmKnowledge() {
  const [activeTab, setActiveTab] = useState<FKTab>('consult');
  const [sourceView, setSourceView] = useState<SourceView>('connections');

  // Manage (governance + transparency) is admin/owner-only. Non-admins
  // never see the tab; the component also fails safe on a 403.
  const user = useAuthStore((s) => s.user);
  const isAdmin = (user?.roles ?? []).some((r) => ADMIN_ROLES.has(r));
  const tabs = isAdmin ? [...TABS, { key: 'manage' as FKTab, label: 'Manage' }] : TABS;

  const [turns, setTurns] = useState<Turn[]>([]);
  const [openDoc, setOpenDoc] = useState<FirmPovSupportingArtifact | null>(null);

  // Library (the firm's live positions).
  const [povs, setPovs] = useState<FirmPovListItem[]>([]);
  const [selectedPovId, setSelectedPovId] = useState<string | null>(null);
  const [povDetail, setPovDetail] = useState<FirmPovDetail | null>(null);
  const [povDetailLoading, setPovDetailLoading] = useState(false);

  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    firmKnowledgeApi.listPovs().then(setPovs).catch((e) => console.warn('[FirmKnowledge] povs:', e));
  }, []);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  useEffect(() => {
    if (!selectedPovId) {
      setPovDetail(null);
      return;
    }
    let alive = true;
    setPovDetailLoading(true);
    firmKnowledgeApi
      .getPov(selectedPovId)
      .then((d) => alive && setPovDetail(d))
      .catch((e) => console.warn('[FirmKnowledge] pov detail:', e))
      .finally(() => alive && setPovDetailLoading(false));
    return () => {
      alive = false;
    };
  }, [selectedPovId]);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    const id = `${Date.now()}`;
    setTurns((prev) => [...prev, { id, question: q, answer: null, precedents: [], pending: true }]);
    try {
      const res = await firmKnowledgeApi.ask(q);
      setTurns((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, answer: res.answer ?? '', precedents: res.precedents ?? [], pending: false } : t,
        ),
      );
    } catch (e) {
      console.warn('[FirmKnowledge] ask failed:', e);
      setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, pending: false, failed: true } : t)));
    }
  };

  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      {/* Sub-tabs — mirrors the Records tab shell exactly. */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-10 shrink-0">
        <div className="flex border-b gap-2 border-border">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 rounded-none transition-colors ${
                activeTab === tab.key
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        {/* ---------------------------------------------------------------- */}
        {/* CONSULT — colleague speaks first; ask in natural language.       */}
        {/* ---------------------------------------------------------------- */}
        {activeTab === 'consult' &&
          (turns.length > 0 ? (
            <div className="flex flex-col h-full">
              <div className="flex-1 overflow-y-auto">
                <div className="w-full max-w-[48rem] mx-auto px-3 md:px-4 py-6 space-y-8">
                  {turns.map((t) => (
                    <ConsultTurn key={t.id} turn={t} onOpenDoc={setOpenDoc} />
                  ))}
                  <div ref={threadEndRef} />
                </div>
              </div>
              <div className="flex-shrink-0">
                <div className="w-full max-w-[48rem] mx-auto px-3 md:px-4 py-4">
                  <AnimatedAIChat onMessage={ask} hideEmployeeSelector placeholder="Ask a follow-up..." />
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-y-auto h-full">
              <div className="w-full max-w-[48rem] mx-auto px-3 md:px-4 pt-10 pb-10">
                <div className="flex items-start gap-3 mb-4 select-none pl-1">
                  <div className={GREETING_AVATAR} />
                  <div className="flex flex-col">
                    <span className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">Firm knowledge</span>
                    <span className="text-base font-normal tracking-[-0.07em] text-foreground">
                      What have we done before?
                    </span>
                  </div>
                </div>
                <AnimatedAIChat
                  onMessage={ask}
                  hideEmployeeSelector
                  placeholder="Ask about a matter, a position, a precedent..."
                />
              </div>
            </div>
          ))}

        {/* ---------------------------------------------------------------- */}
        {/* LIBRARY — the firm's live positions (browse + detail).           */}
        {/* ---------------------------------------------------------------- */}
        {activeTab === 'library' && (
          <div className="overflow-y-auto h-full">
            <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8">
              {selectedPovId ? (
                <div className="max-w-3xl">
                  <button
                    onClick={() => setSelectedPovId(null)}
                    className="flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors mb-6"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Library
                  </button>
                  {povDetailLoading && !povDetail ? (
                    <div className="flex items-center gap-2 py-20 justify-center text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm font-normal tracking-[-0.07em]">Loading position...</span>
                    </div>
                  ) : povDetail ? (
                    <>
                      <div className="mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 font-normal tracking-[-0.07em] capitalize bg-muted text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" />
                          {titleCase(povDetail.industry)}
                        </span>
                      </div>
                      <h1 className="heading-quaternary mb-2 text-foreground">{titleCase(povDetail.topic)}</h1>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal tracking-[-0.07em] text-muted-foreground mb-5">
                        <span>{Math.round(povDetail.confidence * 100)}% confidence</span>
                        <span>·</span>
                        <span>{povDetail.supporting_artifact_count} supporting documents</span>
                      </div>
                      <div className="border bg-card border-border p-6 mb-8">
                        <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed text-foreground whitespace-pre-line">
                          {povDetail.pov_text}
                        </p>
                      </div>
                      <PrecedentList
                        label="Supporting documents"
                        items={povDetail.supporting_artifacts}
                        onOpen={setOpenDoc}
                      />
                    </>
                  ) : null}
                </div>
              ) : povs.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                  {povs.map((pov) => (
                    <div
                      key={pov.id}
                      onClick={() => setSelectedPovId(pov.id)}
                      className="min-h-[150px] p-4 cursor-pointer group hover:shadow-lg transition-all duration-300 flex flex-col border bg-card border-border hover:border-foreground/20"
                    >
                      <div className="mb-2">
                        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 font-normal tracking-[-0.07em] capitalize bg-muted text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" />
                          {titleCase(pov.industry)}
                        </span>
                      </div>
                      <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 line-clamp-1 text-foreground">
                        {titleCase(pov.topic)}
                      </h3>
                      <p className="text-xs font-normal tracking-[-0.07em] leading-relaxed line-clamp-3 flex-1 text-muted-foreground">
                        {pov.pov_text}
                      </p>
                      <div className="flex items-center justify-between text-xs mt-3 pt-3 border-t text-muted-foreground border-border">
                        <span className="font-normal tracking-[-0.07em]">{Math.round(pov.confidence * 100)}% confidence</span>
                        <span className="font-normal tracking-[-0.07em]">{pov.supporting_artifact_count} sources</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                  No firm positions yet. As the firm&apos;s work accumulates, its synthesised positions appear here.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* SOURCES — where the knowledge comes from.                        */}
        {/* ---------------------------------------------------------------- */}
        {activeTab === 'sources' && (
          <div className="h-full flex flex-col">
            <div className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-4 shrink-0">
              <div className="flex gap-2">
                {SOURCE_VIEWS.map((sv) => (
                  <button
                    key={sv.key}
                    onClick={() => setSourceView(sv.key)}
                    className={`px-3 py-1 text-xs font-normal tracking-[-0.07em] border rounded-none transition-colors ${
                      sourceView === sv.key
                        ? 'bg-foreground text-background border-foreground'
                        : 'bg-card text-muted-foreground border-border hover:text-foreground'
                    }`}
                  >
                    {sv.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 min-h-0">
              {sourceView === 'connections' ? <Connections /> : <FirmKnowledgeSeed />}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* MANAGE — admin governance + transparency over the corpus.        */}
        {/* ---------------------------------------------------------------- */}
        {activeTab === 'manage' && isAdmin && <FirmKnowledgeManage />}
      </div>

      {openDoc && (
        <ArtifactFullViewModal
          artifactId={openDoc.artifact_id}
          title={openDoc.title}
          format={openDoc.format ?? 'txt'}
          open={!!openDoc}
          onOpenChange={(o) => {
            if (!o) setOpenDoc(null);
          }}
        />
      )}
    </div>
  );
}

function ConsultTurn({
  turn,
  onOpenDoc,
}: {
  turn: Turn;
  onOpenDoc: (a: FirmPovSupportingArtifact) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="max-w-[80%] px-3.5 py-2 rounded-lg bg-muted text-foreground text-sm font-normal tracking-[-0.07em]">
          {turn.question}
        </div>
      </div>
      <div className="flex items-start gap-3">
        <div className={`${GREETING_AVATAR} mt-0.5`} />
        <div className="flex-1 min-w-0">
          {turn.pending ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm font-normal tracking-[-0.07em]">Consulting the firm&apos;s work...</span>
            </div>
          ) : turn.failed ? (
            <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
              I couldn&apos;t reach the firm&apos;s memory just now. Try again in a moment.
            </p>
          ) : (
            <>
              {turn.answer ? (
                <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed text-foreground whitespace-pre-line">
                  {turn.answer}
                </p>
              ) : (
                <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed text-muted-foreground">
                  {turn.precedents.length > 0
                    ? "Here's what we've worked on that's closest:"
                    : "I couldn't find prior firm work on that yet."}
                </p>
              )}
              {turn.precedents.length > 0 && (
                <div className="mt-4">
                  <PrecedentList label="Precedents" items={turn.precedents} onOpen={onOpenDoc} columns={2} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function PrecedentList({
  label,
  items,
  onOpen,
  columns = 1,
}: {
  label: string;
  items: FirmPovSupportingArtifact[];
  onOpen: (a: FirmPovSupportingArtifact) => void;
  columns?: 1 | 2;
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
        The supporting work product is no longer available.
      </p>
    );
  }
  return (
    <>
      <h3 className="text-xs font-normal uppercase tracking-[-0.07em] text-muted-foreground/70 mb-2">{label}</h3>
      <div className={columns === 2 ? 'grid md:grid-cols-2 gap-1.5' : 'space-y-1.5'}>
        {items.map((a) => (
          <div
            key={a.artifact_id}
            onClick={() => onOpen(a)}
            className="group flex items-center gap-3 p-3 cursor-pointer border bg-card border-border hover:border-foreground/20 transition-colors"
          >
            <FileText className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
            <span className="flex-1 min-w-0 truncate text-sm font-normal tracking-[-0.07em] text-foreground">
              {a.title}
            </span>
            {a.format && (
              <span className="flex-shrink-0 text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground/60">
                {a.format}
              </span>
            )}
            <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
          </div>
        ))}
      </div>
    </>
  );
}

export default FirmKnowledge;
