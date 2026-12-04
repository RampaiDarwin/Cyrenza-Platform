import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '@/components/ui/feedback/error-boundary';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('uses the root recovery action instead of retrying rejected server content', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const reload = vi.fn();
  function RejectedServerContent(): never { throw new Error('fetch failed'); }
  render(<ErrorBoundary onReset={reload} retryLabel="Reload workspace"><RejectedServerContent /></ErrorBoundary>);
  fireEvent.click(screen.getByRole('button', { name: 'Reload workspace' }));
  expect(reload).toHaveBeenCalledOnce();
});
