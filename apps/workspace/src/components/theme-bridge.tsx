'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';

import { useUIStore } from '@/stores/ui/uiStore';

/**
 * ThemeBridge — keeps next-themes (now the single owner of the <html> class,
 * persistence, system-preference tracking, and the pre-paint no-FOUC script)
 * in sync with the legacy `useUIStore` theme slice, so every existing consumer
 * (Settings radio, command palette toggle, logo inversion, admin) keeps
 * reading/writing `useUIStore` unchanged.
 *
 * - Read path: mirror next-themes → useUIStore (theme + resolvedTheme).
 * - Write path: `useUIStore.setTheme` dispatches a `cyrenza:set-theme` event
 *   (a Zustand action can't call the useTheme() hook); this bridge forwards it
 *   to `next-themes.setTheme`, which flips the class and persists.
 *
 * Mounting once near the provider root is enough — it renders nothing.
 */
export function ThemeBridge() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  // next-themes → useUIStore mirror (keeps readers accurate). next-themes is the
  // source of truth on load, so this also overwrites any stale persisted value.
  useEffect(() => {
    useUIStore.setState({
      theme: (theme as 'light' | 'dark' | 'system') ?? 'system',
      resolvedTheme: (resolvedTheme as 'light' | 'dark') ?? 'light',
    });
  }, [theme, resolvedTheme]);

  // useUIStore.setTheme → next-themes (imperative user action, via event).
  useEffect(() => {
    const handler = (e: Event) => {
      const next = (e as CustomEvent<string>).detail;
      if (next) setTheme(next);
    };
    window.addEventListener('cyrenza:set-theme', handler);
    return () => window.removeEventListener('cyrenza:set-theme', handler);
  }, [setTheme]);

  return null;
}
