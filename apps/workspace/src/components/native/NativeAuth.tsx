'use client';

import { useEffect, useState } from 'react';
import { authLoginUrl } from '@/lib/auth/routing';

export function NativeAuth({ mode }: { mode: 'signin' | 'connect' }) {
  const [error, setError] = useState('');
  useEffect(() => {
    let disposed = false;
    void (async () => {
      const state = new URLSearchParams(window.location.search).get('state') || '';
      if (!/^[\w-]{20,100}$/.test(state)) throw new Error('This sign-in window has expired. Close it and try again from the Office pane.');
      const me = await fetch('/api/backend/v1/users/me', { credentials: 'include', cache: 'no-store' });
      if (!me.ok) {
        if (me.status === 401) {
          window.location.replace(authLoginUrl(`/native/${mode === 'connect' ? 'connect' : 'auth'}?state=${encodeURIComponent(state)}`));
          return;
        }
        throw new Error('Your Cyrenza account could not be verified.');
      }
      if (disposed) return;
      if (mode === 'connect') {
        // Existing backend owns PKCE, scope selection and credentials. This
        // native consent does not enable email sending or company mailboxes.
        const response = await fetch('/api/backend/v1/connectors/outlook/oauth/authorize?purpose=assistant&deliver_to_requester=false&response=json', { credentials: 'include', cache: 'no-store' });
        if (!response.ok) throw new Error('The personal Outlook connection could not be started.');
        const data = await response.json() as { authorize_url: string };
        const target = new URL(data.authorize_url);
        if (target.protocol !== 'https:' || target.hostname !== 'login.microsoftonline.com') throw new Error('The provider sign-in address could not be verified.');
        window.location.replace(target.href);
      } else {
        await Office.onReady();
        if (!disposed) Office.context.ui.messageParent(JSON.stringify({ type: 'cyrenza-session-ready', state }), { targetOrigin: window.location.origin });
      }
    })().catch(cause => { if (!disposed) setError(cause instanceof Error ? cause.message : 'Sign-in failed.'); });
    return () => { disposed = true; };
  }, [mode]);
  return <main className="mx-auto max-w-md p-6 text-sm"><h1 className="mb-3 text-lg font-medium">Cyrenza</h1><p role={error ? 'alert' : 'status'}>{error || (mode === 'connect' ? 'Opening your personal Outlook connection…' : 'Checking your Cyrenza sign-in…')}</p><p className="mt-4 text-muted-foreground">You can close this window when finished. Return to the Office pane and refresh the connection if needed.</p></main>;
}
