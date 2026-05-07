/**
 * Cyrenza notification wrapper
 *
 * Thin facade over `sonner` so new code imports a stable `notify` API and we
 * can later add telemetry, error reporting, or swap libraries from a single
 * place. Existing custom toasts in Settings.tsx / WorkspaceSettings.tsx stay
 * as-is and will be migrated opportunistically during unrelated maintenance.
 */

import { toast } from 'sonner';

export const notify = {
  success: (message: string, opts?: Parameters<typeof toast.success>[1]) =>
    toast.success(message, opts),
  error: (message: string, opts?: Parameters<typeof toast.error>[1]) =>
    toast.error(message, opts),
  info: (message: string, opts?: Parameters<typeof toast.info>[1]) =>
    toast.info(message, opts),
  warning: (message: string, opts?: Parameters<typeof toast.warning>[1]) =>
    toast.warning(message, opts),
  message: (message: string, opts?: Parameters<typeof toast.message>[1]) =>
    toast.message(message, opts),
  promise: toast.promise,
  dismiss: toast.dismiss,
};
