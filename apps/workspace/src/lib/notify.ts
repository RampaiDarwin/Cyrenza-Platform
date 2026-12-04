/**
 * Cyrenza notification wrapper
 *
 * Thin facade over `sonner` so new code imports a stable `notify` API and we
 * can later add telemetry, error reporting, or swap libraries from a single
 * place. Every transient workspace notice renders through the shared provider.
 */

import { toast } from 'sonner';

export const notify = {
  success: (message: string, opts?: Parameters<typeof toast.success>[1]) =>
    toast.success(message, { duration: 2_400, closeButton: false, ...opts }),
  error: (message: string, opts?: Parameters<typeof toast.error>[1]) =>
    toast.error(message, { duration: 6_000, closeButton: true, ...opts }),
  info: (message: string, opts?: Parameters<typeof toast.info>[1]) =>
    toast.info(message, { duration: 4_000, closeButton: true, ...opts }),
  warning: (message: string, opts?: Parameters<typeof toast.warning>[1]) =>
    toast.warning(message, { duration: 5_000, closeButton: true, ...opts }),
  message: (message: string, opts?: Parameters<typeof toast.message>[1]) =>
    toast.message(message, opts),
  promise: toast.promise,
  dismiss: toast.dismiss,
};
