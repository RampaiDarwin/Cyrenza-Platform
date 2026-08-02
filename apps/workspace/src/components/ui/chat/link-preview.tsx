import React, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink } from 'lucide-react';

interface LinkMeta {
  title: string | null;
  description: string | null;
  image: string | null;
  domain: string;
  favicon: string | null;
}

// Global cache + in-flight dedup
const metaCache = new Map<string, LinkMeta>();
const inflight = new Map<string, Promise<LinkMeta>>();

function fetchMeta(href: string): Promise<LinkMeta> {
  const cached = metaCache.get(href);
  if (cached) return Promise.resolve(cached);

  const existing = inflight.get(href);
  if (existing) return existing;

  let domain = '';
  try { domain = new URL(href, window.location.origin).hostname; } catch { domain = href; }

  const fallback: LinkMeta = {
    title: null, description: null, image: null,
    domain, favicon: `https://www.google.com/s2/favicons?sz=32&domain=${domain}`,
  };

  const promise = fetch(`/api/link-preview?url=${encodeURIComponent(href)}`)
    .then(r => r.ok ? r.json() : fallback)
    .then((data: LinkMeta) => { metaCache.set(href, data); inflight.delete(href); return data; })
    .catch(() => { metaCache.set(href, fallback); inflight.delete(href); return fallback; });

  inflight.set(href, promise);
  return promise;
}

interface LinkPreviewProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export const LinkPreview: React.FC<LinkPreviewProps> = ({ href, children, className }) => {
  const [show, setShow] = useState(false);
  const [meta, setMeta] = useState<LinkMeta | null>(() => metaCache.get(href) || null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const linkRef = useRef<HTMLAnchorElement>(null);
  const enterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  let domain = '';
  try { domain = new URL(href, window.location.origin).hostname; } catch { domain = href; }

  // Prefetch on viewport intersection (idle priority)
  useEffect(() => {
    const el = linkRef.current;
    if (!el || metaCache.has(href)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          // Use requestIdleCallback if available, otherwise setTimeout
          const schedule = typeof requestIdleCallback !== 'undefined' ? requestIdleCallback : (cb: () => void) => setTimeout(cb, 200);
          schedule(() => {
            fetchMeta(href).then(data => setMeta(data));
          });
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [href]);

  const handleEnter = useCallback(() => {
    if (leaveTimer.current) { clearTimeout(leaveTimer.current); leaveTimer.current = null; }
    if (enterTimer.current) clearTimeout(enterTimer.current);

    enterTimer.current = setTimeout(() => {
      if (!linkRef.current) return;
      const rect = linkRef.current.getBoundingClientRect();
      setPos({
        top: rect.top - 8,
        left: Math.max(160, Math.min(rect.left + rect.width / 2, window.innerWidth - 160)),
      });
      setShow(true);
      // If not prefetched yet, fetch now
      if (!meta) {
        fetchMeta(href).then(data => setMeta(data));
      }
    }, 300);
  }, [href, meta]);

  const handleLeave = useCallback(() => {
    if (enterTimer.current) { clearTimeout(enterTimer.current); enterTimer.current = null; }
    leaveTimer.current = setTimeout(() => setShow(false), 150);
  }, []);

  useEffect(() => () => {
    if (enterTimer.current) clearTimeout(enterTimer.current);
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
  }, []);

  const favicon = meta?.favicon || `https://www.google.com/s2/favicons?sz=16&domain=${domain}`;

  return (
    <>
      <a
        ref={linkRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        {children}
      </a>
      {show && createPortal(
        <div
          className="fixed z-[300]"
          style={{ top: pos.top, left: pos.left, transform: 'translate(-50%, -100%)' }}
          onMouseEnter={() => { if (leaveTimer.current) { clearTimeout(leaveTimer.current); leaveTimer.current = null; } }}
          onMouseLeave={handleLeave}
        >
          <div
            className="bg-popover border border-border shadow-lg rounded-lg w-[280px] overflow-hidden"
            style={{ animation: 'fadeInUp 120ms ease-out' }}
          >
            {meta?.image && (
              <div className="w-full h-[130px] bg-muted overflow-hidden">
                <img
                  src={meta.image}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = 'none'; }}
                />
              </div>
            )}
            <div className="px-3 py-2 space-y-0.5">
              {meta?.title ? (
                <p className="text-sm font-medium tracking-[-0.025em] text-foreground line-clamp-1 leading-snug">
                  {meta.title}
                </p>
              ) : (
                <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground truncate">
                  {href}
                </p>
              )}
              {meta?.description && (
                <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground line-clamp-2 leading-relaxed">
                  {meta.description}
                </p>
              )}
              <div className="flex items-center gap-1.5 pt-0.5">
                <img src={favicon} alt="" className="w-3 h-3 flex-shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/50 truncate">{meta?.domain || domain}</span>
                <ExternalLink className="w-2.5 h-2.5 flex-shrink-0 text-muted-foreground/30 ml-auto" />
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
};

LinkPreview.displayName = 'LinkPreview';
export default LinkPreview;
