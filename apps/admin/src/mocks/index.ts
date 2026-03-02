/**
 * Mock System Entry Point
 * 
 * This file provides the async initializer that can be called on app startup.
 * It dynamically imports the MSW worker so no mock code is bundled in production.
 */

export async function initMocks(): Promise<void> {
  if (process.env.NEXT_PUBLIC_ENABLE_MOCKS !== 'true') {
    return;
  }

  // Dynamic import — tree-shaken in production builds
  const { worker } = await import('./browser');

  await worker.start({
    onUnhandledRequest: 'bypass', // Let non-mocked requests pass through
    quiet: false, // Log intercepted requests to console
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  });

  console.log(
    '%c🧪 Mock Service Worker active — all admin API calls are intercepted',
    'color: #f59e0b; font-weight: bold; font-size: 12px;',
  );
}

/**
 * Check if mock mode is enabled
 */
export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true' && process.env.NODE_ENV === 'development';
}
