export function navigateWorkspace(href: string, options?: { replace?: boolean }) {
  if (typeof window === 'undefined') return;

  const destination = new URL(href, window.location.href);
  const nextLocation = `${destination.pathname}${destination.search}${destination.hash}`;
  const currentLocation = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextLocation === currentLocation) return;

  if (options?.replace) {
    window.history.replaceState(null, '', nextLocation);
    return;
  }
  window.history.pushState(null, '', nextLocation);
}
