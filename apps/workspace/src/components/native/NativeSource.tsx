'use client';

import { useEffect, useState } from 'react';
import type { CitationReference } from '@/lib/streaming/types';

function safeLink(value: string): string {
  const url = new URL(value, window.location.origin);
  if (url.protocol !== 'https:' && !(url.origin === window.location.origin && url.protocol === 'http:')) throw new Error('This source address cannot be opened safely.');
  return url.href;
}

export function NativeSource({ citation, onClose }: { citation: CitationReference; onClose: () => void }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let disposed = false;
    setUrl(''); setError('');
    void (async () => {
      if (citation.kind === 'web' && citation.url) return safeLink(citation.url);
      if (!citation.handle) throw new Error('Only the recorded citation can be inspected; a source file location is not available.');
      const response = await fetch(`/api/backend/v1/citations/${encodeURIComponent(citation.handle)}/preview-url`, { credentials: 'include', cache: 'no-store' });
      if (!response.ok) throw new Error([401, 403, 404, 410].includes(response.status) ? 'This source is no longer available to you.' : 'The source could not be opened. Try again.');
      const resolved = await response.json() as { preview_url?: string };
      if (!resolved.preview_url) throw new Error('The source file is unavailable.');
      const target = new URL(safeLink(resolved.preview_url));
      if (citation.location?.page && /\.pdf$/i.test(target.pathname)) target.hash = `page=${citation.location.page}`;
      return target.href;
    })().then(value => { if (!disposed) setUrl(value); }).catch(cause => { if (!disposed) setError(cause instanceof Error ? cause.message : 'Source unavailable.'); });
    return () => { disposed = true; };
  }, [citation]);
  return <section className="mt-4 rounded-xl bg-muted p-3" aria-label="Cited source"><div className="flex justify-between gap-3"><h2 className="font-medium">{citation.filename || citation.title || 'Source'}</h2><button onClick={onClose} aria-label="Close source">Close</button></div>
    {error ? <p role="alert" className="mt-3">{error}</p> : <><p className="mt-2 text-xs text-muted-foreground">{citation.location?.page ? `Page ${citation.location.page}` : citation.section_path || 'Recorded source'}</p><blockquote className="my-3 whitespace-pre-wrap leading-relaxed">{citation.preview || citation.location?.text_excerpt}</blockquote>{url ? <a href={url} target="_blank" rel="noopener noreferrer" className="underline">Open source file</a> : <p role="status">Checking source access…</p>}<p className="mt-2 text-xs text-muted-foreground">The file opens in its existing viewer. Where an exact passage cannot be selected, use the citation above to locate it.</p></>}
  </section>;
}
