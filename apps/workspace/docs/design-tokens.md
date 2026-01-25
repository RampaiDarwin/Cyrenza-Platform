# Cyrenza Design Tokens

**Last Updated:** January 21, 2026  
**Source of Truth:** `src/styles/tokens.css`

---

## Overview

Design tokens are the single source of truth for visual design decisions in Cyrenza Workspace. All colors, spacing, typography, and other visual properties should reference these tokens rather than hardcoded values.

### Key Principles

1. **Single Source of Truth** - All tokens defined in `tokens.css`
2. **Semantic Naming** - Tokens describe purpose, not appearance
3. **Theme-Aware** - CSS variables automatically adapt to light/dark mode
4. **No Hardcoded Values** - Components use tokens exclusively

---

## Color Tokens

### Background Colors

| Token | CSS Variable | Usage |
|-------|--------------|-------|
| `bg-background` | `--background` | Main page background |
| `bg-card` | `--card` | Card and panel backgrounds |
| `bg-popover` | `--popover` | Dropdowns, menus, tooltips |
| `bg-muted` | `--muted` | Subtle backgrounds, disabled states |
| `bg-accent` | `--accent` | Hover states, highlights |

### Text Colors

| Token | CSS Variable | Usage |
|-------|--------------|-------|
| `text-foreground` | `--foreground` | Primary text, headings |
| `text-muted-foreground` | `--muted-foreground` | Secondary text, captions |
| `text-primary` | `--primary` | Brand accent text (rarely used) |
| `text-destructive` | `--destructive` | Error messages, delete actions |

### Border Colors

| Token | CSS Variable | Usage |
|-------|--------------|-------|
| `border-border` | `--border` | Default borders |
| `border-input` | `--input` | Input field borders |
| `border-ring` | `--ring` | Focus rings |

### Interactive Colors

| Token | CSS Variable | Usage |
|-------|--------------|-------|
| `bg-primary` | `--primary` | Primary buttons (inverted) |
| `text-primary-foreground` | `--primary-foreground` | Text on primary bg |
| `bg-secondary` | `--secondary` | Secondary buttons |
| `bg-destructive` | `--destructive` | Delete buttons, errors |

---

## How to Use Tokens

### ✅ Correct Usage

```tsx
// Background colors
<div className="bg-background" />
<div className="bg-card" />
<div className="bg-muted" />

// Text colors
<p className="text-foreground">Primary text</p>
<span className="text-muted-foreground">Secondary text</span>

// Borders
<div className="border border-border" />

// Hover states
<button className="hover:bg-accent hover:text-accent-foreground" />

// Primary button pattern (Cyrenza-specific)
<button className="bg-foreground text-background hover:bg-foreground/90" />
```

### ❌ Incorrect Usage

```tsx
// DON'T use hardcoded colors
<div className="bg-white dark:bg-[#121212]" />
<p className="text-gray-700 dark:text-gray-300" />
<div className="border-gray-200 dark:border-[#3a3a3a]" />

// DON'T use isDark conditionals
const isDark = theme === 'dark';
<div className={isDark ? 'bg-black' : 'bg-white'} />
```

---

## Spacing Scale

Cyrenza uses a consistent 4px-based spacing scale:

| Class | Value | Usage |
|-------|-------|-------|
| `gap-1`, `p-1`, `m-1` | 4px | Tight spacing (icons, badges) |
| `gap-1.5`, `p-1.5` | 6px | Compact elements (intentional) |
| `gap-2`, `p-2`, `m-2` | 8px | Default component spacing |
| `gap-3`, `p-3`, `m-3` | 12px | Medium spacing |
| `gap-4`, `p-4`, `m-4` | 16px | Standard section spacing |
| `gap-6`, `p-6`, `m-6` | 24px | Large spacing |
| `gap-8`, `p-8`, `m-8` | 32px | Section dividers |

### Note on Fractional Spacing

Values like `gap-1.5`, `py-1.5`, `p-1.5` are **intentional** for Cyrenza's compact design philosophy. These create the "slim, clean" UI feel described in design principles.

---

## Typography

### Font Weights

| Weight | Class | Usage |
|--------|-------|-------|
| 400 | `font-normal` | Body text, descriptions |
| 500 | `font-medium` | Headings, emphasis, labels |

**Note:** Avoid `font-semibold` (600) and `font-bold` (700) in body text. Use `font-medium` for headings.

### Tracking

Always use `tracking-tighter` for headings and labels to match Cyrenza's typography style:

```tsx
<h1 className="text-lg font-medium tracking-tighter">Page Title</h1>
<label className="text-sm font-medium tracking-tighter">Field Label</label>
```

---

## Dark Mode

Dark mode is handled automatically via CSS variables. The `:root` and `.dark` selectors in `tokens.css` define light and dark values respectively.

### Theme Toggle

Theme is controlled via the `useUIStore` hook:

```tsx
const { resolvedTheme, setTheme } = useUIStore();

// Toggle theme
setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
```

### When isDark is Acceptable

Only use `isDark` conditionals for:
1. **Dynamic image sources** - `<img src={isDark ? darkLogo : lightLogo} />`
2. **Theme toggle UI** - Showing different icons/labels

Never use `isDark` for:
- Background colors
- Text colors
- Border colors
- Any CSS styling

---

## Adding New Tokens

When adding a new token:

1. **Define in tokens.css** - Add to both `:root` and `.dark` sections
2. **Use semantic naming** - Describe purpose, not color (`--surface-error` not `--red-100`)
3. **Document here** - Add to appropriate section in this file
4. **Update Tailwind config** - If needed for utility class access

### Example: Adding a new semantic color

```css
/* In tokens.css */
:root {
  --success: 142 76% 36%;  /* Green */
}

.dark {
  --success: 142 69% 58%;  /* Lighter green for dark mode */
}
```

```js
// In tailwind.config.js (if needed)
colors: {
  success: "hsl(var(--success))",
}
```

---

## Color Palette Reference

### Primitives (Do Not Use Directly)

These are defined in `tokens.css` but should only be referenced by semantic tokens:

**Light Mode:**
- Background: `#FFFFFF`
- Foreground: `#0A0A0A`
- Muted: `#F5F5F5`
- Border: `#E5E5E5`

**Dark Mode:**
- Background: `#0A0A0A`
- Foreground: `#FAFAFA`
- Muted: `#262626`
- Border: `#262626`

### Colors to Avoid

| Color | Status | Reason |
|-------|--------|--------|
| Blue (`#3B82F6`, `blue-500`, etc.) | ❌ Forbidden | Not part of Cyrenza brand |
| Tailwind grays (`gray-100`, etc.) | ⚠️ Avoid | Use semantic tokens instead |
| Hardcoded hex values | ❌ Forbidden | Use tokens |

---

## Quick Reference

### Common Patterns

```tsx
// Card component
<div className="bg-card border border-border rounded-lg p-4">

// Button - Primary (Cyrenza inverted style)
<button className="bg-foreground text-background hover:bg-foreground/90 px-4 py-2 rounded-md font-medium">

// Button - Secondary/Ghost
<button className="hover:bg-accent hover:text-accent-foreground px-4 py-2 rounded-md">

// Input field
<input className="bg-background border border-border text-foreground placeholder:text-muted-foreground" />

// Sidebar item - Active
<div className="bg-accent text-foreground border border-border">

// Sidebar item - Inactive
<div className="text-muted-foreground hover:bg-accent hover:text-foreground">

// Dropdown/Popover
<div className="bg-popover border border-border shadow-lg rounded-lg">

// Muted text
<p className="text-muted-foreground text-sm">Secondary information</p>

// Error state
<p className="text-destructive text-sm">Error message</p>
<div className="bg-destructive/10 border border-destructive/30 rounded-md p-4">
```

---

## Migration Checklist

When migrating a component to use tokens:

- [ ] Replace all `bg-white` → `bg-background`
- [ ] Replace all `bg-gray-*` → `bg-muted` or `bg-accent`
- [ ] Replace all `text-gray-*` → `text-foreground` or `text-muted-foreground`
- [ ] Replace all `border-gray-*` → `border-border`
- [ ] Remove all `isDark` conditionals
- [ ] Remove all `dark:` prefixes with hardcoded values
- [ ] Replace all hex values (`#FFFFFF`, `[#121212]`) with tokens
- [ ] Test in both light and dark modes
