'use client';

/**
 * MockBanner — Floating dev-only indicator that mock data is active.
 * Shows a small pill in the bottom-left with data summary on click.
 * 
 * SAFETY: Only rendered when isMockMode() === true.
 */

import { useState } from 'react';
import { X } from 'lucide-react';
import { useAdminStore } from '@/stores/admin';

export function MockBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const users = useAdminStore((s) => s.users);
  const workspaces = useAdminStore((s) => s.workspaces);
  const agents = useAdminStore((s) => s.agents);
  const activityLog = useAdminStore((s) => s.activityLog);

  if (dismissed) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[9999] flex flex-col gap-2">
      {expanded && (
        <div className="bg-gray-900 text-white rounded-lg p-3 text-xs shadow-lg max-w-[200px]">
          <div className="font-medium mb-2 text-[11px] uppercase tracking-wider text-gray-400">
            Mock Data Summary
          </div>
          <div className="space-y-1 text-gray-300">
            <div className="flex justify-between">
              <span>Users</span>
              <span className="text-white font-medium">{users.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Workspaces</span>
              <span className="text-white font-medium">{workspaces.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Agents</span>
              <span className="text-white font-medium">{agents.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Activity</span>
              <span className="text-white font-medium">{activityLog.length}</span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-700">
            <button
              onClick={() => {
                import('./seedAdmin').then(({ resetAdminMocks }) => resetAdminMocks());
              }}
              className="text-[11px] text-gray-400 hover:text-white transition-colors"
            >
              ↻ Reset all mock data
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-1">
        <button
          onClick={() => setExpanded(!expanded)}
          className="bg-gray-900 text-white px-2.5 py-1 rounded-full text-[11px] font-medium tracking-tight shadow-lg hover:bg-gray-800 transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
          🧪 MOCK MODE
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="bg-gray-900/80 text-gray-400 hover:text-white p-1 rounded-full transition-colors"
          title="Dismiss banner"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
