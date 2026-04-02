/**
 * SearchProgressPanel — DEPRECATED (Pipeline v2)
 *
 * Search events have been removed from the SSE pipeline.
 * This component is kept as a no-op stub for any remaining imports.
 */

import React from 'react';

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface SearchProgressPanelProps {
  search?: unknown;
}

export const SearchProgressPanel: React.FC<SearchProgressPanelProps> = () => {
  return null;
};

export default SearchProgressPanel;
