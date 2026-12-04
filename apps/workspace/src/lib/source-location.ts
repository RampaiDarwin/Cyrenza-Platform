import type { TabularCell } from './api/tabular';

export interface SourceLocation {
  page?: number;
  sheet?: string;
  range?: string;
  quote?: string;
  version?: number;
}

export function tabularSourceLocation(source: TabularCell['sources'][number]): SourceLocation {
  return {
    page: source.page_number && source.page_number > 0 ? source.page_number : undefined,
    sheet: source.sheet_name || undefined,
    range: source.cell_range || undefined,
    quote: source.quoted_text || undefined,
    version: source.vault_file_version || undefined,
  };
}

export function sourceLocationLabel(location: SourceLocation): string {
  return [location.page ? `Page ${location.page}` : null,
    location.sheet ? `Sheet ${location.sheet}` : null,
    location.range ? `Cells ${location.range}` : null].filter(Boolean).join(' · ');
}

/** Validate A1 addresses before passing them to SheetJS. Never guess a range. */
export function validCellRange(range?: string): boolean {
  return Boolean(range && /^\$?[A-Z]{1,3}\$?[1-9]\d*(?::\$?[A-Z]{1,3}\$?[1-9]\d*)?$/i.test(range));
}
