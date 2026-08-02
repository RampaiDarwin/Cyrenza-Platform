'use client';

import { useState, useEffect, useCallback } from 'react';
import { Loader2, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { orgApi } from '@/lib/api/org';
import type { OrgSettings } from '@/lib/api/org';

// =============================================================================
// COMPONENT
// =============================================================================

export default function OrganizationSection() {
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [localName, setLocalName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const hasChanges = settings !== null && localName !== settings.name;

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const fetchSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await orgApi.getSettings();
      setSettings(data);
      setLocalName(data.name);
    } catch (err) {
      console.error('Failed to load organization settings', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleSave = useCallback(async () => {
    if (!hasChanges) return;
    setIsSaving(true);
    try {
      await orgApi.updateSettings({ name: localName });
      setSettings((prev) => (prev ? { ...prev, name: localName } : prev));
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    } catch (err) {
      console.error('Failed to update organization name', err);
    } finally {
      setIsSaving(false);
    }
  }, [localName, hasChanges]);

  const handleCopySlug = useCallback(async () => {
    if (!settings) return;
    try {
      await navigator.clipboard.writeText(settings.slug);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error('Failed to copy slug');
    }
  }, [settings]);

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (isLoading || !settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  const verticalCount = settings.enabled_industries?.length ?? 0;

  return (
    <div className="space-y-1">
      {/* Toast */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-foreground text-background rounded-md text-xs font-normal tracking-[-0.025em] shadow-lg"
        >
          <Check className="w-3.5 h-3.5" />
          Organization updated
        </motion.div>
      )}

      <div className="p-6 border bg-card border-border space-y-6">
        {/* Organization Name */}
        <div>
          <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Organization Name
          </label>
          <div className="flex items-end gap-3">
            <input
              type="text"
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              placeholder="Organization name"
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
            />
            {hasChanges && (
              <button
                onClick={handleSave}
                disabled={isSaving}
                className={cn(
                  'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md flex-shrink-0',
                  isSaving && 'opacity-50 cursor-not-allowed'
                )}
              >
                {isSaving ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Saving...
                  </span>
                ) : (
                  'Save'
                )}
              </button>
            )}
          </div>
        </div>

        {/* Slug */}
        <div>
          <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Slug
          </label>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
              {settings.slug}
            </span>
            <button
              onClick={handleCopySlug}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
              title="Copy slug"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Plan */}
        <div>
          <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Plan
          </label>
          <div className="mt-1">
            <span className="px-2 py-0.5 text-xs bg-foreground/10 text-foreground rounded-full font-normal tracking-[-0.025em]">
              {settings.plan || 'Starter'}
            </span>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1.5">
              {verticalCount} vertical{verticalCount !== 1 ? 's' : ''} enabled
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
