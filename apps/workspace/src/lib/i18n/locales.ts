/**
 * Supported locales for the Cyrenza workspace UI.
 *
 * 2026-05-12 — infrastructure stub. The BE already ships synthesis
 * in 7 languages (cyrenza/tools/artifact_synthesis/locale_dictionaries:
 * de, en, es, fr, ja, pt, zh). This module mirrors that set on the
 * FE so the UI shell can localize alongside the deliverables.
 *
 * The actual string catalogs are not yet authored — this file
 * defines the locale codes, the default, the browser-detection
 * helper, and the React context that consumers will read from.
 * Migration of UI strings from hardcoded English to keyed lookups
 * is a separate, larger PR.
 */

export type Locale = 'en' | 'de' | 'es' | 'fr' | 'ja' | 'pt' | 'zh';

export const SUPPORTED_LOCALES: readonly Locale[] = [
  'en', 'de', 'es', 'fr', 'ja', 'pt', 'zh',
] as const;

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_DISPLAY_NAMES: Record<Locale, string> = {
  en: 'English',
  de: 'Deutsch',
  es: 'Español',
  fr: 'Français',
  ja: '日本語',
  pt: 'Português',
  zh: '中文',
};

/**
 * Resolve the locale preference for the current user, in priority
 * order:
 *   1. localStorage (`cyrenza_locale`) — user explicit choice
 *   2. browser language (Navigator.language) — silent default
 *   3. DEFAULT_LOCALE — fallback when nothing matches
 *
 * Returns one of the SUPPORTED_LOCALES exactly; unsupported language
 * preferences degrade to the default rather than throwing.
 */
export function resolveBrowserLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;

  const stored = window.localStorage?.getItem('cyrenza_locale');
  if (stored && (SUPPORTED_LOCALES as readonly string[]).includes(stored)) {
    return stored as Locale;
  }

  const nav = window.navigator?.language;
  if (nav) {
    const base = nav.split('-')[0]?.toLowerCase();
    if (base && (SUPPORTED_LOCALES as readonly string[]).includes(base)) {
      return base as Locale;
    }
  }

  return DEFAULT_LOCALE;
}

/**
 * Persist the user's explicit locale choice. Read back via
 * resolveBrowserLocale on next mount.
 */
export function persistLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('cyrenza_locale', locale);
  } catch {
    // Storage quota / private mode — ignore. The locale will revert
    // to browser default on next mount; better than crashing.
  }
}
