'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { workspacesApi } from '@/lib/api/workspaces';
import { useAuthStore, useWorkspacesStore } from '@/stores';

type InviteState =
  | { status: 'loading' }
  | { status: 'success'; workspaceName: string }
  | { status: 'error'; message: string }
  | { status: 'no-token' };

export default function InvitePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
      </div>
    }>
      <InviteContent />
    </Suspense>
  );
}

function InviteContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { isAuthenticated } = useAuthStore();
  const [state, setState] = useState<InviteState>(
    token ? { status: 'loading' } : { status: 'no-token' }
  );

  useEffect(() => {
    if (!token) {
      setState({ status: 'no-token' });
      return;
    }

    // Must be authenticated to accept an invite
    if (!isAuthenticated) {
      // Store the invite URL so we can redirect back after login
      sessionStorage.setItem('cyrenza_pending_invite', window.location.href);
      window.location.href = `/auth/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      return;
    }

    const acceptInvite = async () => {
      try {
        const result = await workspacesApi.acceptInvite(token);
        setState({ status: 'success', workspaceName: result.workspace.name });

        // Add the joined workspace to the store and switch to it
        const store = useWorkspacesStore.getState();
        await store.fetchWorkspace(result.workspace.workspace_id);
        store.switchWorkspace(result.workspace.workspace_id);

        // Redirect to workspace after brief delay
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to accept invitation';
        setState({ status: 'error', message });
      }
    };

    acceptInvite();
  }, [token, isAuthenticated]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center max-w-md px-4">
        {state.status === 'loading' && (
          <>
            <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-500">Accepting invitation...</p>
          </>
        )}

        {state.status === 'success' && (
          <>
            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-lg font-normal tracking-[-0.07em] text-gray-900 mb-2">
              You've joined {state.workspaceName}
            </h1>
            <p className="text-sm text-gray-500 mb-4">
              Redirecting to your workspace...
            </p>
            <a
              href="/"
              className="text-sm text-gray-700 underline hover:text-black"
            >
              Go now
            </a>
          </>
        )}

        {state.status === 'error' && (
          <>
            <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-lg font-normal tracking-[-0.07em] text-gray-900 mb-2">
              Invitation Failed
            </h1>
            <p className="text-sm text-gray-500 mb-4">{state.message}</p>
            <a
              href="/"
              className="px-4 py-2 text-xs text-white bg-black rounded hover:bg-gray-800 transition-colors inline-block"
            >
              Go to Workspace
            </a>
          </>
        )}

        {state.status === 'no-token' && (
          <>
            <h1 className="text-lg font-normal tracking-[-0.07em] text-gray-900 mb-2">
              Invalid Invitation
            </h1>
            <p className="text-sm text-gray-500 mb-4">
              This invitation link is missing or invalid. Please check the link and try again.
            </p>
            <a
              href="/"
              className="px-4 py-2 text-xs text-white bg-black rounded hover:bg-gray-800 transition-colors inline-block"
            >
              Go to Workspace
            </a>
          </>
        )}
      </div>
    </div>
  );
}
