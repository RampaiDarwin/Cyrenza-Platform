'use client';

import { useEffect, useState } from 'react';
import { getProgress } from '@/lib/progress';

interface Props {
  sectionKeys: string[]; // ["course/module/section", ...]
  className?: string;
  showText?: boolean;
}

export default function CourseProgressBadge({ sectionKeys, className, showText = true }: Props) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => {
      const visited = getProgress().visited;
      setCount(sectionKeys.filter((k) => visited[k]).length);
    };
    update();
    window.addEventListener('cy-learn-progress', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('cy-learn-progress', update);
      window.removeEventListener('storage', update);
    };
  }, [sectionKeys.join('|')]);

  const total = sectionKeys.length;
  const pct = total === 0 ? 0 : Math.round((count / total) * 100);

  return (
    <div className={`inline-flex items-center gap-2 ${className || ''}`}>
      <div className="w-16 h-1 bg-gray-200 overflow-hidden">
        <div className="h-full bg-black transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
      {showText && (
        <span className="text-xs tracking-[-0.025em] text-gray-500">
          {count}/{total}
        </span>
      )}
    </div>
  );
}
