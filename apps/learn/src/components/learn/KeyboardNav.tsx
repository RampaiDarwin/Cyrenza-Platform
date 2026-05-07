'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  prev?: string | null;
  next?: string | null;
}

export default function KeyboardNav({ prev, next }: Props) {
  const router = useRouter();
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      // Ignore if typing in an input/textarea or modifier keys held
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft' && prev) {
        e.preventDefault();
        router.push(prev);
      } else if (e.key === 'ArrowRight' && next) {
        e.preventDefault();
        router.push(next);
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [prev, next, router]);
  return null;
}
