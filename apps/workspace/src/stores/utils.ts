/**
 * Store utilities — shared helpers for Zustand stores.
 */

// Re-export useShallow for consistent import across the codebase.
// Usage: const { theme, setTheme } = useUIStore(useShallow(s => ({ theme: s.theme, setTheme: s.setTheme })))
export { useShallow } from 'zustand/react/shallow';
