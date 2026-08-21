'use client';

import { useEffect, useState } from 'react';

interface Heading {
  id: string;
  text: string;
  level: number;
}

interface Props {
  headings: Heading[];
}

export default function SectionToc({ headings }: Props) {
  const [activeId, setActiveId] = useState<string | null>(headings[0]?.id ?? null);
  const headingIds = headings.map((heading) => heading.id).join('|');

  useEffect(() => {
    if (!headingIds) return;
    const elements = headingIds
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        // Choose the entry closest to the top that is currently visible
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-100px 0px -60% 0px', threshold: 0 }
    );
    elements.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [headingIds]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="On this page" className="space-y-2">
      <p className="text-xs font-normal tracking-[-0.025em] text-gray-400 uppercase mb-3">On this page</p>
      <ul className="space-y-2">
        {headings.map((h) => {
          const isActive = h.id === activeId;
          return (
            <li key={h.id} className={h.level >= 4 ? 'pl-3' : ''}>
              <a
                href={`#${h.id}`}
                className={`block text-sm tracking-[-0.025em] leading-snug transition-colors ${
                  isActive ? 'text-black font-medium' : 'text-gray-400 hover:text-black'
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
