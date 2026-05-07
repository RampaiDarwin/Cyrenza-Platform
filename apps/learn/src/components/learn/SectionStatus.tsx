'use client';

import { useEffect, useState } from 'react';
import { getProgress } from '@/lib/progress';

interface Props {
  slugParts: string[];
  className?: string;
}

/**
 * Always renders a fixed-size slot so list items don't shift left/right when a row toggles
 * between visited and unvisited. The visited state shows a filled black circle with a centred
 * SVG check; unvisited shows a 1px ring placeholder.
 */
export default function SectionStatus({ slugParts, className }: Props) {
  const [visited, setVisited] = useState(false);
  const key = slugParts.join('/');

  useEffect(() => {
    const update = () => {
      setVisited(Boolean(getProgress().visited[key]));
    };
    update();
    window.addEventListener('cy-learn-progress', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('cy-learn-progress', update);
      window.removeEventListener('storage', update);
    };
  }, [key]);

  return (
    <span
      aria-label={visited ? 'visited' : undefined}
      title={visited ? 'Visited' : undefined}
      className={`inline-flex items-center justify-center w-4 h-4 rounded-full flex-shrink-0 ${
        visited ? 'bg-black text-white' : 'border border-gray-200 bg-white'
      } ${className || ''}`}
    >
      {visited && (
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M2 5.2L4 7.2L8 3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}
