'use client';

import { useEffect } from 'react';
import { markVisited } from '@/lib/progress';

interface Props {
  slugParts: string[];
  href: string;
  courseId: string;
  courseTitle: string;
  moduleTitle?: string;
  sectionTitle?: string;
}

export default function ProgressTracker({ slugParts, href, courseId, courseTitle, moduleTitle, sectionTitle }: Props) {
  useEffect(() => {
    markVisited(slugParts, { href, courseId, courseTitle, moduleTitle, sectionTitle });
  }, [slugParts.join('/'), href, courseId, courseTitle, moduleTitle, sectionTitle]);
  return null;
}
