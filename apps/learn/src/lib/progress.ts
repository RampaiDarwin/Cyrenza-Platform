'use client';

const STORAGE_KEY = 'cy-learn-progress-v1';

export interface ProgressState {
  // Map "course/module/section" -> ISO timestamp visited
  visited: Record<string, string>;
  // Last route the user was on (for resume)
  last?: {
    href: string;
    courseId: string;
    courseTitle: string;
    moduleTitle?: string;
    sectionTitle?: string;
    at: string;
  };
}

const empty: ProgressState = { visited: {} };

function isClient() {
  return typeof window !== 'undefined';
}

export function getProgress(): ProgressState {
  if (!isClient()) return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as ProgressState;
    return { visited: parsed.visited || {}, last: parsed.last };
  } catch {
    return empty;
  }
}

export function setProgress(state: ProgressState) {
  if (!isClient()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('cy-learn-progress'));
  } catch {
    // ignore (storage full / disabled)
  }
}

export function markVisited(slugParts: string[], opts: {
  href: string;
  courseId: string;
  courseTitle: string;
  moduleTitle?: string;
  sectionTitle?: string;
}) {
  if (!isClient()) return;
  const key = slugParts.join('/');
  const now = new Date().toISOString();
  const state = getProgress();
  state.visited[key] = now;
  state.last = { ...opts, at: now };
  setProgress(state);
}

export function isVisited(slugParts: string[]) {
  return Boolean(getProgress().visited[slugParts.join('/')]);
}

export function clearProgress() {
  if (!isClient()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('cy-learn-progress'));
  } catch {
    // ignore
  }
}

export function courseProgress(courseId: string, allSectionKeys: string[]) {
  const state = getProgress();
  const visitedCount = allSectionKeys.filter((k) => state.visited[k]).length;
  return {
    visited: visitedCount,
    total: allSectionKeys.length,
    percent: allSectionKeys.length === 0 ? 0 : Math.round((visitedCount / allSectionKeys.length) * 100),
  };
}
