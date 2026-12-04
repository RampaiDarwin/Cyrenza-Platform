'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, Stop } from '@phosphor-icons/react';
import { chatApi } from '@/lib/api/chat';
import { connectionsApi, type ConfiguredConnector } from '@/lib/api/connections';
import { workspacesApi } from '@/lib/api/workspaces';
import type { CyrenzaSessionUser } from '@/lib/auth/session';
import { streamChat, type SSEConnection, type AssistantResultEvent, type AssistantUserActionEvent } from '@/lib/streaming/sse';
import type { CitationReference, EnrichedCitation } from '@/lib/streaming/types';
import { buildEnrichedCitationMap } from '@/lib/conversation/enrichedCitations';
import { AssistantResponse } from '@/components/ui/chat/message-item/AssistantResponse';
import { ChoicePicker } from '@/components/ui/chat/choice-picker';
import { AssistantPresentation } from '@/components/ui/chat/assistant-presentation';
import { NativeController } from '@/lib/native/controller';
import { createOfficeAdapter } from '@/lib/native/office';
import { nativeReceipts } from '@/lib/native/receipts';
import { openNativeDialog } from '@/lib/native/dialog';
import { requireUnchanged, type NativeHostAdapter, type NativeResult } from '@/lib/native/protocol';
import { NativeResultInspector } from './NativeResultInspector';
import { NativeSource } from './NativeSource';

type PaneMessage = { id: string; role: 'user' | 'assistant'; content: string; live?: boolean; interrupted?: boolean; citations?: EnrichedCitation[]; results?: AssistantResultEvent[] };
const failureMessage = (error: unknown) => error instanceof Error ? error.message : 'This action could not be completed.';

/** Thin host client for the SAME public Assistant, not another workspace shell. */
export function NativePane() {
  const [adapter, setAdapter] = useState<NativeHostAdapter | null>(null);
  const [watchReady, setWatchReady] = useState(false);
  const [user, setUser] = useState<CyrenzaSessionUser | null>(null);
  const [connections, setConnections] = useState<ConfiguredConnector[]>([]);
  const [connectorId, setConnectorId] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('Opening Office…');
  const [busy, setBusy] = useState(false);
  const [changed, setChanged] = useState(false);
  const [messages, setMessages] = useState<PaneMessage[]>([]);
  const [instruction, setInstruction] = useState('');
  const [pendingAction, setPendingAction] = useState<AssistantUserActionEvent | null>(null);
  const [inspect, setInspect] = useState<NativeResult | null>(null);
  const [source, setSource] = useState<CitationReference | null>(null);
  const controller = useRef<NativeController | null>(null);
  const connection = useRef<SSEConnection | null>(null);
  const streamId = useRef<string | null>(null);
  const activeAssistantId = useRef<string | null>(null);
  const epoch = useRef(0);
  const mounted = useRef(true);
  const streamKey = useRef('');
  const streaming = messages.some(message => message.live);
  const [hasCapture, setHasCapture] = useState(false);

  const detach = useCallback(() => {
    epoch.current++;
    connection.current?.abort();
    connection.current = null;
  }, []);
  const clearVisibleWork = useCallback(() => {
    detach(); controller.current = null; setMessages([]); setSource(null); setInspect(null); setPendingAction(null); setHasCapture(false); setInstruction('');
    streamId.current = null;
    try { if (streamKey.current) sessionStorage.removeItem(streamKey.current); } catch { /* No content is stored here. */ }
    setStatus('Access to this work is no longer available.');
  }, [detach]);
  const initialize = useCallback(async () => {
    setError('');
    try {
      const response = await fetch('/api/backend/v1/users/me', { credentials: 'include', cache: 'no-store' });
      if (response.status === 401) { setUser(null); setStatus('Sign in to your Cyrenza account to continue.'); return; }
      if (!response.ok) throw new Error('Your Cyrenza account is unavailable.');
      const identity = await response.json() as CyrenzaSessionUser;
      const accountId = identity.id || identity.user_id;
      if (!accountId) throw new Error('Your Cyrenza identity could not be established.');
      const { workspaces } = await workspacesApi.list();
      const personal = workspaces.find(workspace => workspace.is_personal && workspace.owner_id === accountId && !workspace.is_archived);
      if (!personal) throw new Error('Your private account storage is unavailable. No browser Collection has been selected.');
      const configured = await connectionsApi.listConfigured(personal.workspace_id);
      if (!mounted.current) return;
      const outlook = configured.filter(item => item.connector_type === 'outlook' && item.is_active);
      setUser(identity); setConnections(outlook);
      setConnectorId(outlook.length === 1 ? outlook[0].id : '');
      setStatus(outlook.length ? 'Select the material you want to work with.' : 'Connect your personal Outlook account to authorize Office instructions.');
    } catch (cause) { if (mounted.current) setError(failureMessage(cause)); }
  }, []);
  useEffect(() => {
    mounted.current = true;
    let disposed = false;
    let host: NativeHostAdapter | null = null;
    const timer = setTimeout(() => { if (!host && mounted.current) setError('Open Cyrenza from Outlook, Excel or Word. The Office host did not become available.'); }, 10_000);
    void createOfficeAdapter().then(value => {
      if (disposed) { value.dispose(); return; }
      host = value; clearTimeout(timer); setAdapter(value); void initialize();
      void value.watch(() => {
        if (disposed) return;
        // Never show one message's work under a newly selected Outlook item.
        if (value.host === 'outlook') {
          setChanged(true); setHasCapture(false); setInspect(null); setSource(null);
          detach(); controller.current = null; setMessages([]); setPendingAction(null);
          setStatus('The selected message changed. Capture it before continuing.');
        } else {
          const active = controller.current;
          if (!active?.snapshot) return;
          const expected = active.snapshot;
          // An unrelated cell edit or our own already-read-back insertion is
          // not a new input. Observe locally; never auto-capture/promote it.
          void value.read().then(actual => {
            if (disposed || controller.current !== active || active.snapshot !== expected) return;
            requireUnchanged(expected, actual);
          }).catch(() => {
            if (disposed || controller.current !== active || active.snapshot !== expected) return;
            setChanged(true); setHasCapture(false); setInspect(null); setSource(null);
          });
        }
      }).then(cleanup => { if (disposed) cleanup(); else setWatchReady(true); }).catch(cause => { if (!disposed) { setWatchReady(false); setError(`Host change detection is unavailable. ${failureMessage(cause)}`); } });
    }).catch(cause => { clearTimeout(timer); if (mounted.current) setError(failureMessage(cause)); });
    return () => { disposed = true; mounted.current = false; clearTimeout(timer); detach(); host?.dispose(); };
  }, [detach, initialize]);
  useEffect(() => {
    detach(); controller.current = null; setMessages([]); setHasCapture(false); setInspect(null); setSource(null);
  }, [connectorId, detach]);
  useEffect(() => {
    const logout = () => { clearVisibleWork(); setUser(null); };
    const recheck = () => {
      const active = controller.current;
      if (!active || document.visibilityState === 'hidden') return;
      void active.refresh().catch(cause => {
        const status = cause && typeof cause === 'object' && 'status' in cause ? Number(cause.status) : 0;
        if (controller.current !== active) return;
        if ([401, 403, 404, 410].includes(status)) { clearVisibleWork(); setError('Access to this work is no longer available.'); }
        else { setChanged(true); setHasCapture(false); }
      });
    };
    window.addEventListener('auth:logout', logout);
    window.addEventListener('focus', recheck);
    document.addEventListener('visibilitychange', recheck);
    return () => { window.removeEventListener('auth:logout', logout); window.removeEventListener('focus', recheck); document.removeEventListener('visibilitychange', recheck); };
  }, [clearVisibleWork]);

  async function guarded(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError('');
    try { await action(); }
    catch (cause) {
      const status = cause && typeof cause === 'object' && 'status' in cause ? Number(cause.status) : 0;
      if ([401, 403, 404, 410].includes(status)) {
        clearVisibleWork();
      }
      if (mounted.current) setError(failureMessage(cause));
    } finally { if (mounted.current) setBusy(false); }
  }
  function track(options: { body?: Record<string, unknown>; resumeId?: string; assistantId: string; turn: number }) {
    activeAssistantId.current = options.assistantId;
    const valid = () => mounted.current && epoch.current === options.turn;
    const update = (fn: (message: PaneMessage) => PaneMessage) => { if (valid()) setMessages(items => items.map(item => item.id === options.assistantId ? fn(item) : item)); };
    connection.current = streamChat({
      url: options.resumeId ? chatApi.getResumeStreamUrl(options.resumeId) : chatApi.getStreamUrl(),
      method: options.resumeId ? 'GET' : 'POST', body: options.body,
      onStreamId: id => { if (valid()) { streamId.current = id; try { sessionStorage.setItem(streamKey.current, id); } catch { setError('Recovery storage is unavailable. Do not resubmit this instruction; reopen this same conversation to retrieve its result.'); } } },
      onTextDelta: event => update(message => ({ ...message, content: message.content + event.text })),
      onCitation: event => update(message => ({ ...message, citations: [...(message.citations || []), event.citation] })),
      onResult: event => update(message => ({ ...message, results: [...(message.results || []).filter(result => result.result_id !== event.result_id), event] })),
      onUserAction: event => { if (valid()) setPendingAction(event); },
      onWarning: event => { if (valid()) setStatus(event.message); },
      onError: event => {
        if (!valid()) return;
        update(message => ({ ...message, live: false, interrupted: true }));
        if (['ACCESS_REVOKED', 'AUTH_ERROR', 'FORBIDDEN', 'CONVERSATION_ACCESS_DENIED'].includes(event.error_code)) {
          clearVisibleWork();
        }
        setError(event.error_message);
      },
      onMessageStop: event => {
        update(message => ({ ...message, live: false, interrupted: event.stop_reason === 'cancelled' || event.stop_reason === 'error' }));
        if (valid()) { streamId.current = null; sessionStorage.removeItem(streamKey.current); }
      },
    });
  }
  async function capture() {
    if (!adapter || !watchReady || !user || !connectorId) return;
    const accountId = user.id || user.user_id!;
    const client = controller.current || new NativeController(adapter, connectorId, nativeReceipts(localStorage, accountId));
    controller.current = client;
    const turn = epoch.current;
    // capture may stop with a pending receipt; retain controller for read-back.
    const context = await client.capture();
    if (turn !== epoch.current || controller.current !== client || !mounted.current) return;
    if (context.state === 'processing') { setStatus('The selected material is being checked. Choose Check material when ready.'); return; }
    if (context.state !== 'ready') throw new Error(context.state === 'rejected' ? 'This material was rejected. It has not been used as evidence.' : 'This material could not be processed. It has not been omitted silently.');
    setChanged(false); setHasCapture(true); setStatus(client.snapshot?.label || 'Current material');
    const history = await chatApi.getConversation(context.conversation_id);
    if (turn !== epoch.current || controller.current !== client || !mounted.current) return;
    setMessages(history.messages.filter(message => message.role === 'user' || message.role === 'assistant').map(message => ({ id: message.id, role: message.role as PaneMessage['role'], content: message.content, citations: message.citations as EnrichedCitation[] | undefined, results: message.results as AssistantResultEvent[] | undefined })));
    setPendingAction(history.pending_user_action ? { ...history.pending_user_action, stream_id: '' } : null);
    streamKey.current = `cyrenza:native:stream:${accountId}:${context.id}`;
    const savedStream = sessionStorage.getItem(streamKey.current);
    if (savedStream) {
      const snapshot = await chatApi.getStreamState(savedStream);
      if (turn !== epoch.current || controller.current !== client || !mounted.current) return;
      if (snapshot.status === 'streaming') {
        const assistantId = snapshot.message_id;
        setMessages(items => [...items.filter(item => item.id !== assistantId), { id: assistantId, role: 'assistant', content: '', live: true }]);
        streamId.current = savedStream;
        track({ resumeId: savedStream, assistantId, turn: epoch.current });
      } else sessionStorage.removeItem(streamKey.current);
    }
  }
  async function send(text: string, choice?: { choice_id: string; option_id: string; freeform_text?: string }) {
    const client = controller.current;
    if (!client || streaming || !text.trim()) return;
    if (streamId.current) throw new Error('Recover the existing response before sending another instruction. Nothing has been resubmitted.');
    const started = epoch.current;
    const request = await client.instruction(text);
    if (started !== epoch.current || controller.current !== client || !mounted.current) throw new Error('The selected context changed before this instruction was sent.');
    if (choice) request.choice_response = choice;
    if (choice?.option_id === 'evidence_attached' && choice.freeform_text) {
      const upload = JSON.parse(choice.freeform_text) as { vault_file_ids?: unknown };
      if (!Array.isArray(upload.vault_file_ids) || upload.vault_file_ids.length > 100 || upload.vault_file_ids.some(id => typeof id !== 'string' || !id || id.length > 36)) throw new Error('The uploaded evidence receipt is invalid.');
      request.vault_file_ids = upload.vault_file_ids;
      request.message = text = 'Attached the requested evidence.';
    }
    const id = crypto.randomUUID();
    detach(); const turn = epoch.current;
    setInstruction(''); setPendingAction(null);
    setMessages(items => [...items, { id: crypto.randomUUID(), role: 'user', content: text }, { id, role: 'assistant', content: '', live: true }]);
    track({ body: request, assistantId: id, turn });
  }
  async function recoverResponse() {
    const client = controller.current;
    const id = streamId.current;
    if (!client || !id) throw new Error('Reopen the original material to recover this response.');
    const started = epoch.current;
    const context = await client.refresh();
    const snapshot = await chatApi.getStreamState(id);
    if (started !== epoch.current || controller.current !== client) return;
    if (snapshot.conversation_id !== context.conversation_id) throw new Error('The saved response belongs to different work.');
    if (snapshot.status === 'streaming') {
      const prior = activeAssistantId.current;
      detach();
      setMessages(items => [...items.filter(item => item.id !== snapshot.message_id && item.id !== prior), { id: snapshot.message_id, role: 'assistant', content: '', live: true }]);
      track({ resumeId: id, assistantId: snapshot.message_id, turn: epoch.current });
      setError('');
    } else {
      const history = await chatApi.getConversation(context.conversation_id);
      if (started !== epoch.current || controller.current !== client) return;
      setMessages(history.messages.filter(message => message.role === 'user' || message.role === 'assistant').map(message => ({ id: message.id, role: message.role as PaneMessage['role'], content: message.content, citations: message.citations as EnrichedCitation[] | undefined, results: message.results as AssistantResultEvent[] | undefined })));
      if (snapshot.status === 'interrupted') setMessages(items => [...items.filter(item => item.id !== snapshot.message_id), { id: snapshot.message_id, role: 'assistant', content: snapshot.content, interrupted: true, results: snapshot.results as AssistantResultEvent[] }]);
      setPendingAction(history.pending_user_action ? { ...history.pending_user_action, stream_id: '' } : null);
      streamId.current = null; sessionStorage.removeItem(streamKey.current);
      setStatus(snapshot.status === 'completed' ? 'Saved response retrieved.' : 'The response was interrupted. Its saved work is shown.');
    }
  }
  async function stopResponse() {
    const id = streamId.current;
    if (!id) throw new Error('The response is still connecting. Try Stop again in a moment.');
    await chatApi.cancelStream(id);
    if (streamId.current !== id) return;
    detach(); streamId.current = null; sessionStorage.removeItem(streamKey.current);
    setMessages(items => items.map(item => item.live ? { ...item, live: false, interrupted: true } : item));
    setStatus('Response stopped. Saved work has been kept.');
  }
  async function apply(result: NativeResult) {
    if (!controller.current) return;
    const receipt = await controller.current.apply(result);
    setStatus(receipt.verification === 'client_readback_matched' ? (receipt.state === 'outdated' ? 'Inserted content read back correctly, but the result is now outdated.' : 'Inserted content read back correctly. Cloud save has not been confirmed.') : receipt.state === 'conflict' ? 'The host content did not match the result. No automatic retry was made.' : 'Read-back is still being checked. Read back the previous change before making another change.');
    // Read-back uses effect lineage, not a fresh input capture. The next
    // instruction can continue against the current verified context directly.
    setHasCapture(receipt.verification === 'client_readback_matched' && controller.current.context?.state === 'ready');
    if (receipt.verification === 'client_readback_matched') setChanged(false);
  }
  return <main className="flex h-dvh min-w-0 flex-col bg-background text-sm text-foreground" aria-label="Cyrenza Assistant for Office">
    <header className="flex items-center justify-between gap-3 border-b border-border/50 px-4 py-3"><h1 className="font-medium">Cyrenza</h1><span className="text-xs text-muted-foreground">{adapter?.host === 'excel' ? 'Excel' : adapter?.host === 'word' ? 'Word' : adapter?.host === 'outlook' ? 'Outlook' : 'Office'}</span></header>
    <div className="min-h-0 flex-1 overflow-auto px-4 py-4">
      <p role="status" className="mb-4 text-xs leading-relaxed text-muted-foreground">{changed ? 'The selection or content changed. Capture it again before continuing.' : status}</p>
      {error && <p role="alert" className="mb-4 rounded-xl bg-muted p-3 leading-relaxed">{error}</p>}
      {adapter && !user && <button className="rounded-lg bg-muted px-3 py-2" onClick={() => void guarded(() => openNativeDialog('/native/auth', () => void initialize()))}>Sign in to Cyrenza</button>}
      {adapter && user && <div className="mb-5 flex flex-wrap items-center gap-2">
        {connections.length > 1 && <label className="text-xs">Microsoft account<select aria-label="Connected Microsoft account" className="ml-2 rounded-lg bg-muted p-2" value={connectorId} onChange={event => setConnectorId(event.target.value)}><option value="">Choose connected account</option>{connections.map(item => <option key={item.id} value={item.id}>{item.display_name}</option>)}</select></label>}
        {!connections.length && <button className="rounded-lg bg-muted px-3 py-2" onClick={() => void guarded(() => openNativeDialog('/native/connect', () => void initialize()))}>Connect personal Outlook</button>}
        <button className="rounded-lg px-3 py-2 hover:bg-muted disabled:opacity-50" disabled={busy || streaming || !connectorId || !watchReady} onClick={() => void guarded(capture)}>{hasCapture ? 'Refresh material' : 'Use current material'}</button>
        <button className="text-xs text-muted-foreground underline" disabled={busy || streaming} onClick={() => void guarded(initialize)}>Refresh connection</button>
        {streamId.current && !streaming && <button className="text-xs underline" disabled={busy} onClick={() => void guarded(recoverResponse)}>Recover response</button>}
        {controller.current?.hasPendingEdit && <button className="text-xs text-muted-foreground underline" disabled={busy || streaming} onClick={() => void guarded(async () => {
          const receipt = await controller.current!.reconcile();
          setStatus(receipt.verification === 'client_readback_matched' ? 'Host content read back correctly. Cloud save has not been confirmed.' : receipt.state === 'conflict' ? 'The target differs from the result. No write was retried.' : 'Read-back is still being checked. No write was retried.');
        })}>Read back previous change</button>}
      </div>}
      {messages.map(message => <section key={message.id} className="mb-6 min-w-0" aria-label={message.role === 'user' ? 'Your instruction' : 'Assistant response'}>
        {message.role === 'user' ? <div className="ml-6 rounded-2xl bg-muted px-4 py-3 whitespace-pre-wrap">{message.content}</div> : <AssistantResponse content={message.content} isLive={Boolean(message.live)} presentationKey={message.id} interrupted={message.interrupted} citationMap={buildEnrichedCitationMap(message.citations || [])} onCitationClick={setSource} />}
        {message.results?.map(result => {
          const ref = result.kind === 'document' && result.document ? { kind: 'artifact' as const, id: result.document.artifact_id } : result.presentation?.reference;
          if (!ref || !['tabular', 'artifact'].includes(ref.kind)) return result.presentation ? <AssistantPresentation key={result.result_id} presentation={result.presentation} onOpenReference={reference => {
            if (reference && ['tabular', 'artifact'].includes(reference.kind)) setInspect(reference as NativeResult);
            else setError('This resource must be opened in its existing viewer; no native location is available.');
          }} /> : null;
          const reference = ref as NativeResult;
          return <div key={result.result_id} className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-muted p-3"><button className="text-left underline" onClick={() => setInspect(reference)}>{result.document?.title || result.presentation?.title || (ref.kind === 'tabular' ? 'Inspect table' : 'Inspect document')}</button>{adapter?.host !== 'outlook' && ((adapter?.host === 'excel') === (reference.kind === 'tabular')) && <button className="text-xs underline disabled:opacity-50" disabled={busy || streaming || !hasCapture || changed} onClick={() => void guarded(() => apply(reference))}>Insert in selected {adapter?.host === 'excel' ? 'range' : 'section'}</button>}</div>;
        })}
      </section>)}
      {inspect && <NativeResultInspector result={inspect} workspaceId={controller.current?.context?.workspace_id || ''} onClose={() => setInspect(null)} />}
      {source && <NativeSource citation={source} onClose={() => setSource(null)} />}
    </div>
    <footer className="px-4 pb-4 pt-2">
      {pendingAction ? <ChoicePicker choice={pendingAction} workspaceId={controller.current?.context?.workspace_id} disabled={busy || streaming || !hasCapture || changed} onSelect={(option, freeform) => guarded(() => send(freeform || pendingAction.options.find(item => item.id === option)?.label || option, { choice_id: pendingAction.choice_id, option_id: option, freeform_text: freeform }))} /> : <form className="conversation-composer rounded-2xl bg-muted p-3" onSubmit={event => { event.preventDefault(); void guarded(() => send(instruction)); }}>
        <textarea aria-label="Instruction" placeholder="Give Cyrenza an instruction…" className="min-h-20 w-full resize-none bg-transparent text-sm outline-none" value={instruction} onChange={event => setInstruction(event.target.value)} disabled={busy || ((!hasCapture || changed) && !controller.current?.canCorrect)} />
        <div className="flex items-center justify-end gap-2">
          {adapter?.host === 'excel' && controller.current?.canCorrect && <button type="button" className="mr-auto text-xs text-muted-foreground underline disabled:opacity-50" disabled={busy || streaming || !instruction.trim()} onClick={() => void guarded(async () => { await controller.current!.correct(instruction); setHasCapture(true); setChanged(false); await send(instruction); })}>Use my cell edits as corrections</button>}
          {streaming ? <button type="button" aria-label="Stop response" className="rounded-full bg-foreground p-2 text-background" onClick={() => void guarded(stopResponse)}><Stop size={16} /></button> : <button type="submit" aria-label="Send instruction" className="rounded-full bg-foreground p-2 text-background disabled:opacity-30" disabled={busy || !hasCapture || changed || !instruction.trim() || Boolean(streamId.current)}><ArrowUp size={16} /></button>}
        </div>
      </form>}
    </footer>
  </main>;
}
