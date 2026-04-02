'use client';

import { useEffect, useState } from 'react';
import { SectionShell } from '@/components/ui/SectionShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { systemService } from '@/services';
import type { MaintenanceResponse } from '@/types/api';

export function MaintenanceSection() {
  const [maintenance, setMaintenance] = useState<MaintenanceResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [duration, setDuration] = useState(30);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    try {
      const data = await systemService.getMaintenance();
      setMaintenance(data);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleEnable() {
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      const data = await systemService.enableMaintenance({
        message: message.trim(),
        expected_duration_minutes: duration,
      });
      setMaintenance(data);
      setMessage('');
    } catch {
      // handle
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDisable() {
    setSubmitting(true);
    try {
      const data = await systemService.disableMaintenance();
      setMaintenance(data);
    } catch {
      // handle
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <SectionShell title="Maintenance" subtitle="Maintenance mode control">
        <div className="flex items-center gap-2 text-sm text-muted-foreground tracking-tighter py-20 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          Loading...
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell title="Maintenance" subtitle="Maintenance mode control">
      {/* Current status */}
      <div className="flex items-center gap-3 mb-4 p-4 border border-border bg-card">
        <StatusBadge
          label={maintenance?.is_active ? 'Active' : 'Inactive'}
          variant={maintenance?.is_active ? 'warning' : 'success'}
        />
        {maintenance?.is_active && maintenance.message && (
          <span className="text-sm tracking-tighter text-foreground">
            {maintenance.message}
          </span>
        )}
        {maintenance?.is_active && maintenance.expected_end && (
          <span className="text-xs text-muted-foreground tracking-tighter ml-auto">
            Expected end:{' '}
            {new Date(maintenance.expected_end).toLocaleString()}
          </span>
        )}
      </div>

      {maintenance?.is_active ? (
        <button
          onClick={handleDisable}
          disabled={submitting}
          className="h-9 px-4 text-sm tracking-tighter bg-foreground text-background rounded-md hover:bg-foreground/90 transition-colors disabled:opacity-50"
        >
          {submitting ? 'Disabling...' : 'Disable Maintenance Mode'}
        </button>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="text-xs tracking-tighter text-muted-foreground block mb-1">
              Message
            </label>
            <input
              type="text"
              placeholder="e.g. Scheduled database migration..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md w-full max-w-lg focus:outline-none focus:ring-1 focus:ring-foreground/20"
            />
          </div>
          <div>
            <label className="text-xs tracking-tighter text-muted-foreground block mb-1">
              Expected duration (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={480}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="h-9 px-3 text-sm tracking-tighter bg-background border border-border rounded-md w-32 focus:outline-none focus:ring-1 focus:ring-foreground/20 tabular-nums"
            />
          </div>
          <button
            onClick={handleEnable}
            disabled={submitting || !message.trim()}
            className="h-9 px-4 text-sm tracking-tighter bg-foreground text-background rounded-md hover:bg-foreground/90 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Enabling...' : 'Enable Maintenance Mode'}
          </button>
        </div>
      )}
    </SectionShell>
  );
}
