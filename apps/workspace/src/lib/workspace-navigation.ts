import { startTransition } from 'react';

export function navigateWorkspace(href: string, options?: { replace?: boolean }) {
  if (typeof window === 'undefined') return;

  const destination = new URL(href, window.location.href);
  const nextLocation = `${destination.pathname}${destination.search}${destination.hash}`;
  const currentLocation = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextLocation === currentLocation) return;

  // Next observes the native history APIs and updates usePathname from them.
  // Mark that render as non-urgent so a cold section can be prepared without
  // monopolizing the pointer interaction that requested it.
  startTransition(() => {
    if (options?.replace) {
      window.history.replaceState(null, '', nextLocation);
      window.dispatchEvent(new Event('cyrenza:navigate'));
      return;
    }
    window.history.pushState(null, '', nextLocation);
    window.dispatchEvent(new Event('cyrenza:navigate'));
  });
}
