/**
 * Vitest config for the workspace app.
 *
 * Mirrors the `@/` path alias from `tsconfig.json` so test files can
 * import via the same shape as production code, and pulls in the
 * shared `__tests__/setup.ts` (matchMedia / scrollTo / ResizeObserver
 * polyfills + `@testing-library/jest-dom` matchers).
 */

import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '@components': path.resolve(import.meta.dirname, './src/components'),
      '@stores': path.resolve(import.meta.dirname, './src/stores'),
      '@lib': path.resolve(import.meta.dirname, './src/lib'),
      '@hooks': path.resolve(import.meta.dirname, './src/hooks'),
      '@utils': path.resolve(import.meta.dirname, './src/utils'),
      '@data': path.resolve(import.meta.dirname, './src/data'),
    },
  },
  test: {
    // Keep browser-like suites responsive; CPU/memory oversubscription caused
    // unrelated five-second interaction tests to time out under full-suite load.
    maxWorkers: 4,
    environment: 'jsdom',
    // @testing-library/jest-dom expects `expect` on globalThis to register
    // its custom matchers — keeping `globals: true` matches the convention
    // used by every Vitest + RTL setup in this repo's stack.
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
});
