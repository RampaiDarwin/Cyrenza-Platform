# Component Development Guidelines

**Last Updated:** January 2025  
**Cyrenza Design System**

---

## Overview

This document provides guidelines for creating and maintaining components in the Cyrenza Workspace. All components must adhere to these standards to ensure consistency, accessibility, and maintainability.

---

## Core Principles

### 1. Minimal by Default
- Components should be clean, compact, and uncluttered
- No excessive padding or margins
- Use fractional spacing (`gap-1.5`, `py-1.5`) for tight layouts

### 2. Theme-Aware
- All colors must use CSS variables from `tokens.css`
- Never use hardcoded hex values
- Never use JavaScript theme conditionals for styling

### 3. Accessible
- Keyboard navigable
- Proper focus indicators
- ARIA attributes where needed
- Sufficient color contrast

### 4. Consistent
- Follow established patterns
- Reuse existing primitives
- Match typography and spacing conventions

---

## Component Checklist

Before submitting a new component or modifying an existing one:

### Design Tokens

- [ ] Uses `bg-background`, `bg-card`, `bg-muted`, or `bg-popover` for backgrounds
- [ ] Uses `text-foreground` or `text-muted-foreground` for text
- [ ] Uses `border-border` for borders
- [ ] Uses `hover:bg-accent` for hover states
- [ ] No hardcoded hex colors (`#FFFFFF`, `[#121212]`, etc.)
- [ ] No Tailwind color utilities (`bg-gray-100`, `text-blue-500`)
- [ ] No `isDark` or theme conditionals for styling

### Accessibility

- [ ] Focus states visible (uses `focus-visible:ring-2 focus-visible:ring-ring`)
- [ ] Keyboard navigation works (Tab, Enter, Escape, Arrow keys where applicable)
- [ ] Interactive elements use semantic HTML (`button`, `a`, `input`)
- [ ] ARIA labels present for non-text content
- [ ] Color is not the only indicator of state

### Typography

- [ ] Uses `font-medium` for headings (not `font-semibold` or `font-bold`)
- [ ] Uses `font-normal` for body text
- [ ] Uses `tracking-tighter` for labels and headings
- [ ] Text sizes use standard scale (`text-sm`, `text-base`, `text-lg`)

### Spacing

- [ ] Follows 4px grid (standard Tailwind spacing)
- [ ] Compact elements use `gap-1.5`, `p-1.5`, `py-1.5`
- [ ] No excessive padding that creates bulky components

### Responsiveness

- [ ] Works at different viewport sizes (if applicable)
- [ ] Content doesn't overflow containers
- [ ] Touch targets are at least 44x44px on mobile

---

## Component Patterns

### Card Component

```tsx
<div className="bg-card border border-border rounded-lg p-4">
  <h3 className="text-foreground font-medium tracking-tighter">Title</h3>
  <p className="text-muted-foreground text-sm mt-1">Description</p>
</div>
```

### Button Variants

```tsx
// Primary (Cyrenza inverted style)
<button className="bg-foreground text-background hover:bg-foreground/90 
  px-4 py-2 rounded-md font-medium focus-visible:ring-2 focus-visible:ring-ring">
  Primary Action
</button>

// Secondary/Ghost
<button className="bg-transparent hover:bg-accent hover:text-accent-foreground 
  px-4 py-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring">
  Secondary
</button>

// Outline
<button className="border border-border bg-background hover:bg-accent 
  text-muted-foreground hover:text-foreground px-4 py-2 rounded-md 
  focus-visible:ring-2 focus-visible:ring-ring">
  Outline
</button>

// Destructive
<button className="bg-destructive text-destructive-foreground hover:bg-destructive/90 
  px-4 py-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring">
  Delete
</button>
```

### Input Fields

```tsx
<input
  type="text"
  className="bg-background border border-border rounded-md px-3 py-2 
    text-foreground placeholder:text-muted-foreground
    focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  placeholder="Enter text..."
/>
```

### Select/Dropdown

```tsx
<div className="bg-popover border border-border rounded-lg shadow-lg p-1">
  <button className="w-full text-left px-3 py-2 rounded-md 
    text-foreground hover:bg-accent">
    Option 1
  </button>
  <button className="w-full text-left px-3 py-2 rounded-md 
    text-muted-foreground hover:bg-accent hover:text-foreground">
    Option 2
  </button>
</div>
```

### Modal/Dialog

```tsx
// Overlay
<div className="fixed inset-0 bg-black/50" />

// Dialog
<div className="bg-background border border-border rounded-xl p-6 shadow-xl">
  <h2 className="text-lg font-medium tracking-tighter text-foreground">
    Modal Title
  </h2>
  <p className="text-muted-foreground mt-2">
    Modal description
  </p>
  <div className="flex justify-end gap-2 mt-6">
    <button className="px-4 py-2 rounded-md hover:bg-accent">Cancel</button>
    <button className="bg-foreground text-background px-4 py-2 rounded-md">
      Confirm
    </button>
  </div>
</div>
```

### Sidebar Items

```tsx
// Active item
<div className="flex items-center gap-2 px-3 py-1.5 rounded-md 
  bg-accent text-foreground border border-border">
  <Icon className="w-4 h-4" />
  <span className="text-sm font-medium">Active Item</span>
</div>

// Inactive item
<div className="flex items-center gap-2 px-3 py-1.5 rounded-md 
  text-muted-foreground hover:bg-accent hover:text-foreground">
  <Icon className="w-4 h-4" />
  <span className="text-sm">Inactive Item</span>
</div>
```

---

## Anti-Patterns

### ❌ Don't: Hardcoded Colors

```tsx
// Wrong
<div className="bg-white dark:bg-[#121212] text-gray-900 dark:text-gray-100" />
```

### ❌ Don't: Theme Conditionals

```tsx
// Wrong
const isDark = theme === 'dark';
<div className={isDark ? 'bg-black' : 'bg-white'} />
```

### ❌ Don't: Blue Colors

```tsx
// Wrong - Blue is not part of Cyrenza palette
<button className="bg-blue-500 text-white" />
```

### ❌ Don't: Bulky Components

```tsx
// Wrong - Excessive padding
<div className="p-8 m-8 space-y-6" />

// Right - Compact spacing
<div className="p-4 space-y-3" />
```

### ❌ Don't: Heavy Font Weights

```tsx
// Wrong in body text
<h2 className="font-bold">Heading</h2>

// Right
<h2 className="font-medium tracking-tighter">Heading</h2>
```

### ❌ Don't: Borders on Text Areas

```tsx
// Wrong - Text inputs shouldn't have visible borders
<textarea className="border-2 border-gray-300 rounded-lg p-4" />

// Right - Minimal border
<textarea className="border border-border bg-background" />
```

---

## File Organization

### Component Structure

```
components/
├── ui/                  # Primitive components (Button, Input, etc.)
│   ├── button.tsx
│   ├── input.tsx
│   └── ...
├── workspace/           # Feature-specific components
│   ├── Session.tsx
│   ├── WorkspaceSidebar.tsx
│   └── ...
└── shared/              # Shared across features
    └── ...
```

### Naming Conventions

- **Files:** PascalCase for components (`Button.tsx`), camelCase for utilities (`useChat.ts`)
- **Components:** PascalCase (`<Button />`, `<WorkspaceSidebar />`)
- **Props interfaces:** `ComponentNameProps` (`interface ButtonProps`)
- **CSS classes:** kebab-case if custom classes needed

---

## Testing Requirements

### Visual Testing

- [ ] Component renders correctly in light mode
- [ ] Component renders correctly in dark mode
- [ ] Focus states are visible
- [ ] Hover states work correctly
- [ ] Active/selected states are distinguishable

### Functional Testing

- [ ] Keyboard navigation works
- [ ] Click/tap handlers fire correctly
- [ ] Props are correctly applied
- [ ] Edge cases handled (empty states, long text, etc.)

### Accessibility Testing

- [ ] Screen reader announces correctly
- [ ] No accessibility warnings in dev tools
- [ ] Color contrast meets WCAG AA

---

## Code Review Checklist

When reviewing component PRs:

1. **No hardcoded colors** - Search for `#`, `rgb`, `hsl` in className
2. **No isDark conditionals** - Search for `isDark`, `theme ===`, `resolvedTheme ===`
3. **Correct tokens used** - Verify semantic naming (`bg-card` not `bg-muted` for cards)
4. **Focus states present** - All interactive elements have focus indicators
5. **Typography correct** - `font-medium` for headings, `tracking-tighter` applied
6. **Compact spacing** - No excessive padding creating bulky UI
7. **Tested both themes** - PR includes verification in light and dark modes

---

## Resources

- [Design Tokens Documentation](./design-tokens.md)
- [tokens.css Source](../src/styles/tokens.css)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Radix UI Primitives](https://www.radix-ui.com/primitives)
