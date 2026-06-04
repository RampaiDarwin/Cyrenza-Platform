/**
 * Locale context — 2026-05-12.
 *
 * Provides the current locale + setter to any component in the
 * tree via React context. Consumers read `useLocale()` for the
 * code and `useT()` (after the string catalog ships) for keyed
 * translations.
 *
 * This is INFRASTRUCTURE ONLY. No string catalog wired yet — the
 * `t()` function below returns the key verbatim, which is the
 * correct fallback when no translation is available for the
 * current locale. Migration of UI strings to keyed lookups is a
 * separate, larger PR; this stub means the migration can proceed
 * component-by-component without an all-at-once cutover.
 */

'use client';

import React from 'react';
import {
  DEFAULT_LOCALE,
  Locale,
  persistLocale,
  resolveBrowserLocale,
} from './locales';


interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = React.createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {
    // No-op default — replaced by the real setter inside the provider.
  },
});

interface LocaleProviderProps {
  children: React.ReactNode;
  /** Optional initial override (e.g. from a query param at the
   *  onboarding-arc page). When provided, takes priority over the
   *  browser-detected default. */
  initialLocale?: Locale;
}

export function LocaleProvider({ children, initialLocale }: LocaleProviderProps) {
  const [locale, setLocaleState] = React.useState<Locale>(
    () => initialLocale ?? DEFAULT_LOCALE,
  );

  // Resolve the browser locale on mount — can't run on the initial
  // useState because SSR mismatches between server-render
  // (DEFAULT_LOCALE) and client-render (browser-detected) would
  // throw a hydration warning. Resolve client-only post-mount.
  React.useEffect(() => {
    if (initialLocale) return;
    const detected = resolveBrowserLocale();
    if (detected !== locale) setLocaleState(detected);
  }, [initialLocale, locale]);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  const value = React.useMemo(
    () => ({ locale, setLocale }),
    [locale, setLocale],
  );

  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): Locale {
  return React.useContext(LocaleContext).locale;
}

export function useSetLocale(): (locale: Locale) => void {
  return React.useContext(LocaleContext).setLocale;
}

/**
 * Translation function. Returns the keyed translation for the
 * current locale, falling back to the English copy, falling back
 * to the key itself.
 *
 * Today this is a stub — the string catalog isn't wired yet. The
 * function returns the `fallback` if provided, else the key. This
 * lets components migrate to keyed lookups incrementally:
 *
 *   const t = useT();
 *   <button>{t('billing.regenerate', 'Regenerate with feedback')}</button>
 *
 * Once the catalog lands, the same call sites pick up the
 * translation automatically.
 */
export function useT(): (key: string, fallback?: string) => string {
  // The locale variable is kept in scope so future iterations can
  // wire string-catalog lookup without changing the call site.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _locale = useLocale();
  return React.useCallback(
    (key: string, fallback?: string) => fallback ?? key,
    [],
  );
}
