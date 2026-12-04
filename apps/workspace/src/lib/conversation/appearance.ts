import type { CSSProperties } from 'react';

// Keep both surfaces rounded at mount and through composer state changes,
// even while development stylesheets or theme tokens are being replaced.
export const CONVERSATION_SURFACE_STYLE: CSSProperties = {
  borderRadius: 'var(--conversation-radius, 1rem)',
};
