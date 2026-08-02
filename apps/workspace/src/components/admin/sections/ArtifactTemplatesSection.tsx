/**
 * ArtifactTemplatesSection
 *
 * Admin view for managing enterprise document templates used when generating
 * artifacts (v4 April 2026). Templates carry brand styling (logo, colors,
 * fonts) and header/footer text that the backend applies automatically.
 *
 * Visual language matches sibling admin sections (BrandingSection,
 * PeopleSection, IndustriesAgentsSection):
 *   - `space-y-1` outer stack, `p-6 border bg-card border-border` cards
 *   - Borderless bottom-border inputs, `text-sm font-normal tracking-[-0.025em]`
 *     labels
 *   - Inline `AnimatePresence` expanding form (never a Dialog primitive)
 *   - Inline motion delete modal, bottom-right motion toast
 */

'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  X,
  Trash2,
  Loader2,
  FileText,
  FileSpreadsheet,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useArtifactTemplates,
  useCreateArtifactTemplate,
  useDeleteArtifactTemplate,
} from '@/hooks/useArtifactTemplates';
import type {
  ArtifactTemplate,
  ArtifactTemplateFormat,
} from '@/lib/api/artifactTemplates';

// =============================================================================
// CONSTANTS
// =============================================================================

const FORMAT_OPTIONS: {
  value: ArtifactTemplateFormat;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'docx', label: 'Word (DOCX)', icon: FileText },
  { value: 'xlsx', label: 'Excel (XLSX)', icon: FileSpreadsheet },
  { value: 'pdf', label: 'PDF', icon: Layers },
];

const FONT_OPTIONS = [
  'Inter',
  'Arial',
  'Calibri',
  'Helvetica',
  'Times New Roman',
  'Georgia',
  'Roboto',
];

interface TemplateFormState {
  name: string;
  format: ArtifactTemplateFormat;
  logo_url: string;
  header_text: string;
  footer_text: string;
  primary_color: string;
  secondary_color: string;
  font_family: string;
}

const DEFAULT_FORM: TemplateFormState = {
  name: '',
  format: 'docx',
  logo_url: '',
  header_text: '',
  footer_text: '',
  primary_color: '#1a73e8',
  secondary_color: '#5f6368',
  font_family: 'Inter',
};

// =============================================================================
// COMPONENT
// =============================================================================

export default function ArtifactTemplatesSection() {
  const [activeFormat, setActiveFormat] = useState<ArtifactTemplateFormat>('docx');
  const { data: templates, isLoading, error } = useArtifactTemplates(activeFormat);
  const createTemplate = useCreateArtifactTemplate();
  const deleteTemplate = useDeleteArtifactTemplate();

  // Inline expanding form (matches PeopleSection invite-form pattern)
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState<TemplateFormState>(DEFAULT_FORM);

  // Delete confirmation target
  const [deleteTarget, setDeleteTarget] = useState<ArtifactTemplate | null>(null);

  // Toast (matches PeopleSection toast pattern)
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const updateField = useCallback(
    <K extends keyof TemplateFormState>(key: K, value: TemplateFormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const toggleCreateForm = () => {
    if (showCreateForm) {
      setShowCreateForm(false);
      setForm(DEFAULT_FORM);
    } else {
      setForm({ ...DEFAULT_FORM, format: activeFormat });
      setShowCreateForm(true);
    }
  };

  const handleCreate = async () => {
    if (!form.name.trim()) {
      showToast('Template name is required');
      return;
    }
    try {
      await createTemplate.mutateAsync({
        name: form.name.trim(),
        format: form.format,
        logo_url: form.logo_url.trim() || undefined,
        header_text: form.header_text.trim() || undefined,
        footer_text: form.footer_text.trim() || undefined,
        primary_color: form.primary_color || undefined,
        secondary_color: form.secondary_color || undefined,
        font_family: form.font_family || undefined,
      });
      showToast(`Template "${form.name.trim()}" created`);
      setShowCreateForm(false);
      setForm(DEFAULT_FORM);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create template');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTemplate.mutateAsync(deleteTarget.template_id);
      showToast(`Template "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete template');
    }
  };

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (isLoading && !templates) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const list = templates ?? [];

  return (
    <div className="space-y-1">
      {/* ================================================================= */}
      {/* HEADER */}
      {/* ================================================================= */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Artifact Templates
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            Brand styling and header/footer content applied to generated documents.
          </p>
        </div>
        <button
          onClick={toggleCreateForm}
          className="px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5"
        >
          {showCreateForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          {showCreateForm ? 'Cancel' : 'New Template'}
        </button>
      </div>

      {/* ================================================================= */}
      {/* CREATE FORM (inline expanding card) */}
      {/* ================================================================= */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 border bg-card border-border space-y-4">
              <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
                New Template
              </h4>

              {/* Name + Format */}
              <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-4">
                <div>
                  <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Cyrenza Investor Report"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div>
                  <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                    Format
                  </label>
                  <select
                    value={form.format}
                    onChange={(e) =>
                      updateField('format', e.target.value as ArtifactTemplateFormat)
                    }
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground"
                  >
                    {FORMAT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Logo URL */}
              <div>
                <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={form.logo_url}
                  onChange={(e) => updateField('logo_url', e.target.value)}
                  placeholder="https://cdn.example.com/logo.png"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                />
              </div>

              {/* Header / Footer */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                    Header text
                  </label>
                  <input
                    type="text"
                    value={form.header_text}
                    onChange={(e) => updateField('header_text', e.target.value)}
                    placeholder="Confidential · {{date}}"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div>
                  <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                    Footer text
                  </label>
                  <input
                    type="text"
                    value={form.footer_text}
                    onChange={(e) => updateField('footer_text', e.target.value)}
                    placeholder="© Cyrenza · Page {{page}}"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {/* Colors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                    Primary color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={form.primary_color}
                      onChange={(e) => updateField('primary_color', e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer border border-border bg-transparent p-0 flex-shrink-0"
                    />
                    <input
                      type="text"
                      value={form.primary_color}
                      onChange={(e) => updateField('primary_color', e.target.value)}
                      placeholder="#1a73e8"
                      className="flex-1 px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                    Secondary color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={form.secondary_color}
                      onChange={(e) => updateField('secondary_color', e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer border border-border bg-transparent p-0 flex-shrink-0"
                    />
                    <input
                      type="text"
                      value={form.secondary_color}
                      onChange={(e) => updateField('secondary_color', e.target.value)}
                      placeholder="#5f6368"
                      className="flex-1 px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
              </div>

              {/* Font family */}
              <div>
                <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
                  Font family
                </label>
                <select
                  value={form.font_family}
                  onChange={(e) => updateField('font_family', e.target.value)}
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground"
                >
                  {FONT_OPTIONS.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>

              {/* Submit row */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setForm(DEFAULT_FORM);
                  }}
                  disabled={createTemplate.isPending}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={createTemplate.isPending || !form.name.trim()}
                  className={cn(
                    'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5',
                    (createTemplate.isPending || !form.name.trim()) &&
                      'opacity-50 cursor-not-allowed',
                  )}
                >
                  {createTemplate.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Create Template
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* FORMAT SELECTOR (mirrors MODEL_TIERS pattern in IndustriesAgentsSection) */}
      {/* ================================================================= */}
      <div className="p-6 border bg-card border-border">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Format
        </p>
        <div className="flex flex-wrap gap-2">
          {FORMAT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isActive = activeFormat === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setActiveFormat(option.value)}
                className={cn(
                  'px-4 py-2 rounded-md text-xs font-normal tracking-[-0.025em] transition-colors inline-flex items-center gap-1.5',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'border border-border text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="w-3 h-3" />
                {option.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-3">
          Backend automatically applies the most-recent template per format.
        </p>
      </div>

      {/* ================================================================= */}
      {/* TEMPLATE GRID (mirrors industries grid pattern) */}
      {/* ================================================================= */}
      <div>
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
          {activeFormat.toUpperCase()} Templates
        </p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
          {list.length} template{list.length === 1 ? '' : 's'} for this format
        </p>

        {error && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-red-500 text-center">
              Failed to load templates.
            </p>
          </div>
        )}

        {!error && list.length === 0 && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground text-center">
              No {activeFormat.toUpperCase()} templates yet.
            </p>
          </div>
        )}

        {!error && list.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map((template) => (
              <div
                key={template.template_id}
                className="p-6 border bg-card border-border"
              >
                {/* Header row: logo + name + delete */}
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1 min-w-0 mr-4">
                    {template.logo_url ? (
                      <img
                        src={template.logo_url}
                        alt={`${template.name} logo`}
                        className="w-10 h-10 object-contain rounded-md bg-muted flex-shrink-0"
                      />
                    ) : (
                      <div
                        className="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: template.primary_color ?? '#1a73e8' }}
                      >
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium tracking-[-0.025em] text-foreground truncate">
                        {template.name}
                      </p>
                      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
                        {template.format.toUpperCase()}
                        {template.is_default && ' · default'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(template)}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-muted transition-colors flex-shrink-0"
                    title="Delete template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Header / footer snippets */}
                {(template.header_text || template.footer_text) && (
                  <div className="mt-4 pt-4 border-t border-border space-y-1">
                    {template.header_text && (
                      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                        <span className="text-muted-foreground/60">Header: </span>
                        {template.header_text}
                      </p>
                    )}
                    {template.footer_text && (
                      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                        <span className="text-muted-foreground/60">Footer: </span>
                        {template.footer_text}
                      </p>
                    )}
                  </div>
                )}

                {/* Colors + font */}
                <div className="mt-4 pt-4 border-t border-border flex items-center gap-3">
                  {template.primary_color && (
                    <div className="flex items-center gap-1.5">
                      <div
                        className="w-3 h-3 rounded-sm border border-border"
                        style={{ backgroundColor: template.primary_color }}
                      />
                      <span className="text-[10px] font-mono tracking-[-0.025em] text-muted-foreground">
                        {template.primary_color}
                      </span>
                    </div>
                  )}
                  {template.secondary_color && (
                    <div className="flex items-center gap-1.5">
                      <div
                        className="w-3 h-3 rounded-sm border border-border"
                        style={{ backgroundColor: template.secondary_color }}
                      />
                      <span className="text-[10px] font-mono tracking-[-0.025em] text-muted-foreground">
                        {template.secondary_color}
                      </span>
                    </div>
                  )}
                  {template.font_family && (
                    <span className="ml-auto text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {template.font_family}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* DELETE CONFIRMATION (inline motion modal — PeopleSection pattern) */}
      {/* ================================================================= */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={() => !deleteTemplate.isPending && setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 border bg-card border-border w-full max-w-sm space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                Delete {deleteTarget.name}?
              </h4>
              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                This cannot be undone. Documents already generated with this template are unaffected.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleteTemplate.isPending}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleteTemplate.isPending}
                  className={cn(
                    'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-red-500 text-white hover:bg-red-600 rounded-md inline-flex items-center gap-1.5',
                    deleteTemplate.isPending && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {deleteTemplate.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* TOAST (PeopleSection pattern) */}
      {/* ================================================================= */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background rounded-md shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
