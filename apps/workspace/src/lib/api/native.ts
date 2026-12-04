import { post } from './client';
import type { ApiSchema } from './contract';

const path = (contextId: string) => `/assistant/native/contexts/${encodeURIComponent(contextId)}`;
// Especially /begin: a response may be lost AFTER the send intent commits.
// Transport retries must never turn that uncertainty into a second host write.
const once = { skipRetry: true } as const;
export const nativeApi = {
  bind: (body: ApiSchema<'NativeBindIn'>) => post<ApiSchema<'NativeContextOut'>>('/assistant/native/contexts', body, once),
  resolve: (id: string, body: ApiSchema<'NativeActorIn'>) => post<ApiSchema<'NativeContextOut'>>(path(id) + '/resolve', body, once),
  capture: (id: string, body: ApiSchema<'NativeCaptureIn'>) => post<ApiSchema<'NativeContextOut'>>(path(id) + '/captures', body, once),
  correct: (id: string, body: ApiSchema<'NativeCorrectionIn'>) => post<ApiSchema<'NativeCorrectionOut'>>(path(id) + '/corrections', body, once),
  plan: (id: string, body: ApiSchema<'NativePlanIn'>) => post<ApiSchema<'NativeEditOut'>>(path(id) + '/edits', body, once),
  begin: (id: string, editId: string, body: ApiSchema<'NativeBeginIn'>) => post<ApiSchema<'NativeEditOut'>>(`${path(id)}/edits/${encodeURIComponent(editId)}/begin`, body, once),
  readback: (id: string, editId: string, body: ApiSchema<'NativeReadbackIn'>) => post<ApiSchema<'NativeEditOut'>>(`${path(id)}/edits/${encodeURIComponent(editId)}/readback`, body, once),
};
