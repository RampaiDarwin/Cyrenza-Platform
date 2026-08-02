'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Loader2, Upload, Trash2, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { orgApi } from '@/lib/api/org';
import type { OrgSettings, OrgBranding } from '@/lib/api/org';
import { vaultApi } from '@/lib/api';

// =============================================================================
// HELPERS
// =============================================================================

const DEFAULT_BRANDING: OrgBranding = {
  company_name: '',
  primary_color: '#1a1a1a',
  secondary_color: '#6b7280',
  header_text: '',
  footer_text: '',
  logo_file_id: undefined,
  logo_url: undefined,
};

function brandingEqual(a: OrgBranding, b: OrgBranding): boolean {
  return (
    (a.company_name ?? '') === (b.company_name ?? '') &&
    (a.primary_color ?? '') === (b.primary_color ?? '') &&
    (a.secondary_color ?? '') === (b.secondary_color ?? '') &&
    (a.header_text ?? '') === (b.header_text ?? '') &&
    (a.footer_text ?? '') === (b.footer_text ?? '') &&
    (a.logo_file_id ?? '') === (b.logo_file_id ?? '') &&
    (a.logo_url ?? '') === (b.logo_url ?? '')
  );
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function BrandingSection() {
  const [settings, setSettings] = useState<OrgSettings | null>(null);
  const [branding, setBranding] = useState<OrgBranding>(DEFAULT_BRANDING);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const savedBranding = settings?.settings?.branding ?? DEFAULT_BRANDING;
  const hasChanges = !brandingEqual(branding, savedBranding);

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const fetchSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await orgApi.getSettings();
      setSettings(data);
      setBranding({ ...DEFAULT_BRANDING, ...data.settings.branding });
    } catch (err) {
      console.error('Failed to load branding settings', err);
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

  const updateField = useCallback(<K extends keyof OrgBranding>(key: K, value: OrgBranding[K]) => {
    setBranding((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      await orgApi.updateSettings({ branding });
      setSettings((prev) =>
        prev ? { ...prev, settings: { ...prev.settings, branding } } : prev
      );
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    } catch (err) {
      console.error('Failed to save branding', err);
    } finally {
      setIsSaving(false);
    }
  }, [branding]);

  const handleLogoUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    try {
      const result = await vaultApi.uploadFile(file);
      setBranding((current) => ({
        ...current,
        logo_file_id: result.file_id,
        logo_url: undefined,
      }));
    } catch (err) {
      console.error('Failed to upload logo', err);
    } finally {
      setIsUploading(false);
    }
  }, [updateField]);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleLogoUpload(file);
    },
    [handleLogoUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) handleLogoUpload(file);
    },
    [handleLogoUpload]
  );

  const handleRemoveLogo = useCallback(() => {
    setBranding((current) => ({
      ...current,
      logo_file_id: undefined,
      logo_url: undefined,
    }));
  }, []);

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

  const primaryColor = branding.primary_color || '#1a1a1a';
  const secondaryColor = branding.secondary_color || '#6b7280';
  const logoPreviewUrl =
    branding.logo_url ||
    (branding.logo_file_id
      ? `/api/backend/v1/vault/files/${branding.logo_file_id}/download`
      : undefined);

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
          Branding saved
        </motion.div>
      )}

      {/* ================================================================= */}
      {/* COMPANY NAME */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Company Name
        </label>
        <input
          type="text"
          value={branding.company_name ?? ''}
          onChange={(e) => updateField('company_name', e.target.value)}
          placeholder="Your company name"
          className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
        />
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-2">
          Appears on all generated documents
        </p>
      </div>

      {/* ================================================================= */}
      {/* LOGO */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Logo
        </label>

        <div className="mt-3 flex items-start gap-4">
          {/* Preview */}
          {logoPreviewUrl ? (
            <div className="w-16 h-16 rounded-md bg-muted border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
              <img
                src={logoPreviewUrl}
                alt={`${branding.company_name || settings.name} logo`}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-md border border-dashed border-border flex items-center justify-center flex-shrink-0">
              <Upload className="w-4 h-4 text-muted-foreground" />
            </div>
          )}

          {/* Upload area */}
          <div className="flex-1">
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-border rounded-md p-4 text-center cursor-pointer hover:border-foreground/30 transition-colors"
            >
              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                {isUploading ? 'Uploading...' : 'Drag and drop or click to upload'}
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/svg+xml,image/jpeg"
              onChange={handleFileSelect}
              className="hidden"
            />

            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md"
              >
                {logoPreviewUrl ? 'Replace' : 'Upload'}
              </button>
              {logoPreviewUrl && (
                <button
                  onClick={handleRemoveLogo}
                  className="text-xs font-normal tracking-[-0.025em] text-red-500 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-3">
          PNG, SVG, or JPEG. Shown on document headers.
        </p>
      </div>

      {/* ================================================================= */}
      {/* COLORS */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Colors
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-3">
          {/* Primary */}
          <div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Primary Color
            </p>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => updateField('primary_color', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-border bg-transparent p-0"
              />
              <input
                type="text"
                value={branding.primary_color ?? ''}
                onChange={(e) => updateField('primary_color', e.target.value)}
                placeholder="#1a1a1a"
                className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Secondary */}
          <div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Secondary Color
            </p>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => updateField('secondary_color', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border border-border bg-transparent p-0"
              />
              <input
                type="text"
                value={branding.secondary_color ?? ''}
                onChange={(e) => updateField('secondary_color', e.target.value)}
                placeholder="#6b7280"
                className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>
        </div>

        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-3">
          Primary color is used for document headings. Secondary for accents.
        </p>
      </div>

      {/* ================================================================= */}
      {/* DOCUMENT TEXT */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Document Text
        </label>

        <div className="mt-3 space-y-4">
          <div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Header Text
            </p>
            <input
              type="text"
              value={branding.header_text ?? ''}
              onChange={(e) => updateField('header_text', e.target.value)}
              placeholder="Text shown at the top of generated documents"
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Footer Text
            </p>
            <input
              type="text"
              value={branding.footer_text ?? ''}
              onChange={(e) => updateField('footer_text', e.target.value)}
              placeholder="Text shown at the bottom of generated documents"
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* LIVE PREVIEW */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <label className="text-sm font-normal tracking-[-0.025em] text-foreground mb-3 block">
          Live Preview
        </label>

        <div className="border border-border rounded-md overflow-hidden bg-white max-w-md">
          {/* Top bar */}
          <div
            className="px-4 py-3 flex items-center gap-2"
            style={{ backgroundColor: primaryColor }}
          >
            {branding.logo_file_id && (
              <div className="w-5 h-5 rounded bg-white/20 flex-shrink-0" />
            )}
            <span className="text-xs font-normal tracking-[-0.025em] text-white truncate">
              {branding.company_name || 'Company Name'}
            </span>
          </div>

          {/* Header text */}
          {branding.header_text && (
            <div className="px-4 pt-2">
              <p className="text-[10px] text-gray-400 tracking-[-0.025em]">
                {branding.header_text}
              </p>
            </div>
          )}

          {/* Body content */}
          <div className="px-4 py-4 space-y-2">
            <div className="h-2 bg-gray-200 rounded w-full" />
            <div className="h-2 bg-gray-200 rounded w-4/5" />
            <div className="h-2 bg-gray-200 rounded w-3/5" />

            <div className="pt-2">
              <div
                className="h-2.5 rounded w-2/5"
                style={{ backgroundColor: primaryColor }}
              />
            </div>

            <div className="h-2 bg-gray-200 rounded w-full" />
            <div className="h-2 bg-gray-200 rounded w-5/6" />
            <div className="h-2 bg-gray-200 rounded w-2/3" />
          </div>

          {/* Footer */}
          <div className="px-4 pb-3">
            <div
              className="h-px w-full mb-2"
              style={{ backgroundColor: secondaryColor }}
            />
            {branding.footer_text && (
              <p className="text-[10px] text-gray-400 tracking-[-0.025em]">
                {branding.footer_text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SAVE BUTTON */}
      {/* ================================================================= */}
      {hasChanges && (
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={cn(
              'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md',
              isSaving && 'opacity-50 cursor-not-allowed'
            )}
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-3 h-3 animate-spin" />
                Saving...
              </span>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
