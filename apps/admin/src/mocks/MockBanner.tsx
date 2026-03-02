/**
 * MockBanner — Dev-only visual indicator that mock mode is active.
 * Renders a small floating pill in the bottom-left corner.
 * This component should ONLY be rendered when mocks are enabled.
 */

'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { db } from './db';

export function MockBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (dismissed) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[9999] flex flex-col gap-2">
      {/* Expanded info panel */}
      {expanded && (
        <div className="bg-gray-900 text-white rounded-lg p-3 text-xs shadow-lg max-w-xs">
          <div className="font-medium mb-2 text-[11px] uppercase tracking-wider text-gray-400">
            Mock Data Summary
          </div>
          <div className="space-y-1 text-gray-300">
            <div className="flex justify-between">
              <span>Users</span>
              <span className="text-white font-medium">{db.users.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Tenants</span>
              <span className="text-white font-medium">{db.tenants.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Activities</span>
              <span className="text-white font-medium">{db.activities.length}</span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-700">
            <button
              onClick={() => {
                db.reset();
                window.location.reload();
              }}
              className="text-[11px] text-gray-400 hover:text-white transition-colors"
            >
              ↻ Reset all mock data
            </button>
          </div>
        </div>
      )}

      {/* Badge */}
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
