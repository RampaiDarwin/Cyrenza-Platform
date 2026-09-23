import { readFileSync } from 'node:fs';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { toast } from 'sonner';
import { NotificationProvider, useToast } from '@/components/ui/feedback/notification-system';
import { notify } from '@/lib/notify';

function LegacyNotificationTrigger() {
  const legacy = useToast();
  return (
    <button type="button" onClick={() => legacy.toast.info('Connected source ready')}>
      Show provider notification
    </button>
  );
}

afterEach(() => toast.dismiss());

describe('workspace notification contract', () => {
  it('uses one compact neutral renderer for notify and the existing provider API', async () => {
    render(
      <NotificationProvider>
        <button type="button" onClick={() => notify.success('Saved to Vault')}>Show success</button>
        <LegacyNotificationTrigger />
      </NotificationProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show success' }));
    const success = await screen.findByText('Saved to Vault');
    const successToast = success.closest('[data-sonner-toast]')!;
    expect(successToast).toHaveClass(
      '!min-h-0',
      '!rounded-lg',
      '!border-border/60',
      '!bg-card',
      '!font-sans',
      '!text-foreground',
    );
    expect(successToast).not.toHaveClass('bg-green-50', 'text-green-800', 'bg-emerald-50');
    expect(successToast.querySelector('.lucide-check')).toHaveClass('h-3.5', 'w-3.5');
    expect(successToast.querySelector('[data-close-button]')).not.toBeInTheDocument();
    expect(success).toHaveClass('ui-control-copy', '!font-normal');

    fireEvent.click(screen.getByRole('button', { name: 'Show provider notification' }));
    const providerMessage = await screen.findByText('Connected source ready');
    expect(providerMessage.closest('[data-sonner-toast]')).toHaveClass('!bg-card', '!border-border/60');
    expect(screen.getAllByRole('region', { name: /Workspace notifications/ })).toHaveLength(1);
  });

  it('keeps errors longer and dismissible while confirmations stay brief', async () => {
    render(
      <NotificationProvider>
        <button type="button" onClick={() => notify.error('Update failed')}>Show error</button>
      </NotificationProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Show error' }));
    const message = await screen.findByText('Update failed');
    const errorToast = message.closest('[data-sonner-toast]')!;
    expect(errorToast).toHaveClass('!border-destructive/35');
    expect(toast.getToasts().find((item) => 'title' in item && item.title === 'Update failed')).toMatchObject({
      duration: 6_000,
      closeButton: true,
      type: 'error',
    });
    const close = errorToast.querySelector<HTMLButtonElement>('[data-close-button]')!;
    expect(close).toHaveAttribute('aria-label', 'Close toast');
    expect(close).toHaveClass('!right-1.5', '!border-0', '!bg-transparent');
    fireEvent.click(close);
    await waitFor(() => expect(screen.queryByText('Update failed')).not.toBeInTheDocument());
  });

  it('mounts no competing toaster and leaves routine visible mutations silent', () => {
    const layout = readFileSync('app/layout.tsx', 'utf8');
    const providers = readFileSync('app/providers.tsx', 'utf8');
    const account = readFileSync('src/components/admin/sections/AccountSettingsSection.tsx', 'utf8');
    const vault = readFileSync('src/components/workspace/Vault.tsx', 'utf8');
    const deals = readFileSync('src/components/workspace/Deals.tsx', 'utf8');
    const tabular = readFileSync('src/components/workspace/TabularWorkspace.tsx', 'utf8');

    expect(layout).not.toContain("from 'sonner'");
    expect(layout).not.toContain('<Toaster');
    expect(providers.match(/<NotificationProvider/g)).toHaveLength(1);
    expect(account).not.toContain('fixed top-6 right-6');
    expect(account).not.toContain('setShowToast');
    expect(vault).not.toMatch(/notify\.success\('(File moved|Folder moved|Folder renamed|File moved to Trash)/);
    expect(deals).not.toMatch(/notify\.success\((nextStatus|success)/);
    expect(tabular).not.toContain("notify.success('Cell corrected')");
    expect(tabular).not.toContain("notify.success('Comment added')");
  });
});
