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
  const slugKey = slugParts.join('/');

  useEffect(() => {
    markVisited(slugKey.split('/'), { href, courseId, courseTitle, moduleTitle, sectionTitle });
  }, [slugKey, href, courseId, courseTitle, moduleTitle, sectionTitle]);
  return null;
}
