'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getProgress, type ProgressState } from '@/lib/progress';

export default function ResumeCard() {
  const [state, setState] = useState<ProgressState | null>(null);

  useEffect(() => {
    const handler = () => setState(getProgress());
    const initialRead = window.setTimeout(handler, 0);
    window.addEventListener('cy-learn-progress', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.clearTimeout(initialRead);
      window.removeEventListener('cy-learn-progress', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  if (!state || !state.last) return null;
  const { href, courseTitle, moduleTitle, sectionTitle, at } = state.last;

  const ago = formatTimeAgo(new Date(at));

  return (
    <div className="mb-10 md:mb-12">
      <Link href={href} className="block group">
        <div className="bg-[#F5F5F5] border border-[#F5F5F5] p-5 md:p-6 hover:bg-[#ECECEC] transition-colors">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-normal uppercase tracking-[-0.025em] text-gray-500 mb-2">Continue where you left off</p>
            <span className="text-sm tracking-[-0.025em] text-gray-400 group-hover:text-black transition-colors">→</span>
          </div>
          <p className="text-base md:text-lg font-normal tracking-[-0.025em] text-black leading-snug">
            {sectionTitle || moduleTitle || courseTitle}
          </p>
          <p className="text-xs tracking-[-0.025em] text-gray-500 mt-2">
            {courseTitle}{moduleTitle && sectionTitle ? ` · ${moduleTitle}` : ''} · {ago}
          </p>
        </div>
      </Link>
    </div>
  );
}

function formatTimeAgo(d: Date): string {
  const ms = Date.now() - d.getTime();
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min${min === 1 ? '' : 's'} ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hour${hr === 1 ? '' : 's'} ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day} day${day === 1 ? '' : 's'} ago`;
  return d.toLocaleDateString();
}
