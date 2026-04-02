'use client';

import React from 'react';
import {
  Download,
  FileText,
  FileSpreadsheet,
  Code,
  BarChart3,
  Presentation,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getApiBaseUrl } from '@/lib/api';
import type { WorkflowArtifact, ArtifactType, ArtifactStatus } from '@/stores/workflows/types';

interface WorkflowArtifactCardProps {
  artifact: WorkflowArtifact;
  className?: string;
}

const TYPE_ICONS: Record<ArtifactType, typeof FileText> = {
  document: FileText,
  report: FileText,
  spreadsheet: FileSpreadsheet,
  presentation: Presentation,
  code: Code,
  analysis: BarChart3,
  custom: FileText,
};

const STATUS_STYLES: Record<ArtifactStatus, { bg: string; text: string; label: string }> = {
  draft: { bg: 'bg-muted', text: 'text-muted-foreground', label: 'Draft' },
  pending_approval: { bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', label: 'Awaiting Approval' },
  approved: { bg: 'bg-green-500/10', text: 'text-green-600 dark:text-green-400', label: 'Approved' },
  rejected: { bg: 'bg-red-500/10', text: 'text-red-600 dark:text-red-400', label: 'Rejected' },
};

const FORMAT_LABELS: Record<string, string> = {
  markdown: 'Markdown',
  html: 'HTML',
  pdf: 'PDF',
  docx: 'Word',
  xlsx: 'Excel',
  json: 'JSON',
  csv: 'CSV',
};

export const WorkflowArtifactCard: React.FC<WorkflowArtifactCardProps> = ({ artifact, className }) => {
  const Icon = TYPE_ICONS[artifact.type] || FileText;
  const status = artifact.status ? STATUS_STYLES[artifact.status] : null;
  const formatLabel = artifact.format ? (FORMAT_LABELS[artifact.format] || artifact.format.toUpperCase()) : artifact.type;
  const href = artifact.download_url || `${getApiBaseUrl()}/artifacts/${artifact.artifact_id}/content`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-md border border-border bg-muted/30 hover:bg-muted/60 transition-colors group',
        className,
      )}
    >
      <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
          {artifact.name}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
            {formatLabel}
          </span>
          {status && (
            <span className={cn('text-[10px] font-normal tracking-wider uppercase px-1.5 py-0.5 rounded', status.bg, status.text)}>
              {status.label}
            </span>
          )}
        </div>
      </div>
      {artifact.download_url && (
        <Download className="w-3.5 h-3.5 text-muted-foreground/50 group-hover:text-foreground transition-colors flex-shrink-0" />
      )}
    </a>
  );
};
