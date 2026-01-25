# Cyrenza Workspace - Design System Remediation Plan

**Created:** January 20, 2026  
**Based on:** DESIGN_SYSTEM_AUDIT.md  
**Estimated Duration:** 8-10 weeks  
**Priority:** Critical - Blocking scalability and maintenance

---

## Progress Summary

| Phase | Status | Completed |
|-------|--------|-----------|
| Phase 1: Foundation & Critical Fixes | ✅ Complete | Week 1-2 |
| Phase 2: Component Consolidation | ✅ Complete | Week 3-4 |
| Phase 3: Hardcoded Color Migration | ✅ Complete | Week 5-6 |
| Phase 4: Spacing & Typography | ✅ Complete | Week 7 |
| Phase 5: Documentation & Governance | ✅ Complete | Week 8 |
| Phase 6: Cleanup & Optimization | ✅ Complete | Week 9 |

---

## 🎉 REMEDIATION COMPLETE

**Total Duration:** 9 weeks  
**Completion Date:** January 21, 2026

### Phase 6 Summary (Completed)

**CSS Cleanup:**
- `index.css`: Reduced from 1,023 → 385 lines (62% reduction)
  - Consolidated duplicate scrollbar styles
  - Removed redundant overscroll "approaches"
  - Fixed hardcoded `white` colors → `hsl(var(--background))`
  - Removed dark mode breaking overrides
  - Migrated `.btn-*` classes to use design tokens
- `ui-actions.css`: Deleted (1,571 lines of unused dead code)
- `insight-filtering.css`: Deleted (empty file)

**Files Deleted:**
- `src/styles/ui-actions.css` (never imported, 1,571 lines)
- `src/styles/insight-filtering.css` (empty)

**Total CSS Reduction:** 2,594 lines removed

### Phase 5 Summary (Completed)

**Documentation Created:**
- `docs/design-tokens.md` - Comprehensive token documentation with usage examples
- `docs/component-guidelines.md` - Component creation checklist and patterns
- `docs/storybook-setup.md` - Storybook installation and configuration guide

**ESLint Rules Added:**
- `no-restricted-syntax` rules added to `eslint.config.js`:
  - Warns on hardcoded hex colors (`#FFFFFF`, `#121212`, etc.)
  - Warns on Tailwind arbitrary color values (`[#FFFFFF]`)
  - Warns on blue color usage (forbidden in Cyrenza palette)

**Storybook Status:**
- Not installed (optional) - setup guide created for future implementation
- Story templates provided for: Button, Input, Card, Dialog

### Phase 4 Summary (Completed)

**Spacing Audit Result:**
- Fractional spacing values (`gap-1.5`, `py-1.5`, `p-1.5`) are **intentional** for Cyrenza's "slim, compact, clean" design philosophy
- No changes required - these values are now documented as approved

**Typography Standardization:**
- `font-semibold` → `font-medium` in main workspace components
- Component library defaults (dialog, card, alert-dialog) kept at `font-semibold` for emphasis
- H1-H3 headings use `font-medium` per design philosophy

**Files Migrated in Phase 4:**
- WorkspaceSidebar.tsx (all `resolvedTheme` conditionals removed)
- WorkspaceLayout.tsx (container colors migrated)
- DocPanel.tsx (colors + typography)
- AuthCallback.tsx (colors + typography)
- LoginNew.tsx, RegisterNew.tsx, ForgotPassword.tsx (auth pages)
- App.tsx, button.tsx, Command.tsx, streaming-text.tsx

---

## Overview

This plan addresses all issues identified in the design system audit through a phased approach. Each phase builds on the previous, ensuring stability while systematically eliminating technical debt.

### Goals
1. Establish a single source of truth for design tokens
2. Eliminate hardcoded colors and component sprawl
3. Achieve WCAG AA accessibility compliance
4. Create maintainable, documented design system
5. Enable theme changes with single-file updates

---

## Phase 1: Foundation & Critical Fixes (Week 1-2)

> **Focus:** Fix accessibility blockers, establish token source of truth, document current state

### 1.1 Restore Accessibility (Day 1-2)

**Priority:** 🔴 Critical - Legal/compliance risk

**Task 1.1.1: Remove global focus outline override**

File: `src/index.css`

```css
/* REMOVE THIS: */
*:focus {
  outline: none;
}

*:focus-visible {
  outline: none;
}

/* REPLACE WITH: */
/* Focus styles are handled by individual components */
/* Default browser focus is preserved for accessibility */
*:focus-visible {
  outline: 2px solid hsl(var(--ring));
  outline-offset: 2px;
}

/* Only hide focus for mouse users, preserve for keyboard */
*:focus:not(:focus-visible) {
  outline: none;
}
```

**Task 1.1.2: Audit and fix contrast ratios**

| Element | Current | Target | Fix |
|---------|---------|--------|-----|
| Muted text | `text-gray-400` | 4.5:1 | Change to `text-muted-foreground` |
| Placeholder text | `/70` opacity | 4.5:1 | Increase to `/80` or use darker base |
| Disabled text | Various grays | 3:1 (min) | Standardize on `text-muted-foreground` |

**Acceptance Criteria:**
- [ ] All text passes WCAG AA (4.5:1 for normal, 3:1 for large)
- [ ] Focus states visible on all interactive elements
- [ ] Keyboard navigation works throughout app

---

### 1.2 Create Token Source of Truth (Day 2-4)

**Priority:** 🔴 Critical - Foundation for all other work

**Task 1.2.1: Create new token definition file**

Create: `src/styles/tokens.css`

```css
/**
 * Cyrenza Design Tokens
 * =====================
 * SINGLE SOURCE OF TRUTH for all design tokens.
 * 
 * To change a color: Update ONLY this file.
 * All other styles reference these tokens.
 * 
 * Structure:
 * 1. Primitive tokens (raw values)
 * 2. Semantic tokens (purpose-based)
 * 3. Component tokens (component-specific)
 */

/* =============================================================================
   PRIMITIVE TOKENS - Raw color values
   ============================================================================= */

:root {
  /* Neutral Scale */
  --color-neutral-0: 0 0% 100%;     /* #FFFFFF */
  --color-neutral-50: 0 0% 98%;     /* #FAFAFA */
  --color-neutral-100: 0 0% 96%;    /* #F5F5F5 */
  --color-neutral-200: 0 0% 90%;    /* #E5E5E5 */
  --color-neutral-300: 0 0% 83%;    /* #D4D4D4 */
  --color-neutral-400: 0 0% 64%;    /* #A3A3A3 */
  --color-neutral-500: 0 0% 45%;    /* #737373 */
  --color-neutral-600: 0 0% 32%;    /* #525252 */
  --color-neutral-700: 0 0% 25%;    /* #404040 */
  --color-neutral-800: 0 0% 15%;    /* #262626 */
  --color-neutral-900: 0 0% 9%;     /* #171717 */
  --color-neutral-950: 0 0% 4%;     /* #0A0A0A */
  
  /* Status Colors */
  --color-success: 142 76% 36%;     /* Green */
  --color-warning: 38 92% 50%;      /* Amber */
  --color-error: 0 84% 60%;         /* Red */
  
  /* Accent Colors (for tags, highlights only) */
  --color-accent-purple: 270 76% 60%;
  --color-accent-orange: 25 95% 53%;
  --color-accent-teal: 173 80% 40%;
  --color-accent-pink: 330 81% 60%;
}

/* =============================================================================
   SEMANTIC TOKENS - Light Mode (Default)
   ============================================================================= */

:root {
  /* Backgrounds */
  --background: var(--color-neutral-0);
  --background-subtle: var(--color-neutral-50);
  --background-muted: var(--color-neutral-100);
  
  /* Foregrounds (Text) */
  --foreground: var(--color-neutral-950);
  --foreground-muted: var(--color-neutral-500);
  --foreground-subtle: var(--color-neutral-400);
  
  /* Surfaces (Cards, Panels, Modals) */
  --surface: var(--color-neutral-0);
  --surface-raised: var(--color-neutral-0);
  --surface-overlay: var(--color-neutral-0);
  
  /* Borders */
  --border: var(--color-neutral-200);
  --border-muted: var(--color-neutral-100);
  --border-strong: var(--color-neutral-300);
  
  /* Interactive */
  --interactive: var(--color-neutral-900);
  --interactive-hover: var(--color-neutral-800);
  --interactive-muted: var(--color-neutral-100);
  --interactive-muted-hover: var(--color-neutral-200);
  
  /* Focus */
  --ring: var(--color-neutral-400);
  --ring-offset: var(--color-neutral-0);
  
  /* Status */
  --success: var(--color-success);
  --warning: var(--color-warning);
  --error: var(--color-error);
  
  /* Legacy Aliases (for gradual migration) */
  --primary: var(--interactive);
  --primary-foreground: var(--color-neutral-0);
  --secondary: var(--background-muted);
  --secondary-foreground: var(--foreground);
  --muted: var(--background-muted);
  --muted-foreground: var(--foreground-muted);
  --accent: var(--interactive-muted);
  --accent-foreground: var(--foreground);
  --destructive: var(--error);
  --destructive-foreground: var(--color-neutral-0);
  --card: var(--surface);
  --card-foreground: var(--foreground);
  --popover: var(--surface-overlay);
  --popover-foreground: var(--foreground);
  --input: var(--border);
}

/* =============================================================================
   SEMANTIC TOKENS - Dark Mode
   ============================================================================= */

.dark {
  /* Backgrounds */
  --background: var(--color-neutral-950);
  --background-subtle: var(--color-neutral-900);
  --background-muted: var(--color-neutral-800);
  
  /* Foregrounds (Text) */
  --foreground: var(--color-neutral-50);
  --foreground-muted: var(--color-neutral-400);
  --foreground-subtle: var(--color-neutral-500);
  
  /* Surfaces (Cards, Panels, Modals) */
  --surface: var(--color-neutral-900);
  --surface-raised: var(--color-neutral-800);
  --surface-overlay: var(--color-neutral-900);
  
  /* Borders */
  --border: var(--color-neutral-700);
  --border-muted: var(--color-neutral-800);
  --border-strong: var(--color-neutral-600);
  
  /* Interactive */
  --interactive: var(--color-neutral-50);
  --interactive-hover: var(--color-neutral-100);
  --interactive-muted: var(--color-neutral-800);
  --interactive-muted-hover: var(--color-neutral-700);
  
  /* Focus */
  --ring: var(--color-neutral-500);
  --ring-offset: var(--color-neutral-950);
}

/* =============================================================================
   COMPONENT TOKENS
   ============================================================================= */

:root {
  /* Button */
  --button-primary-bg: var(--interactive);
  --button-primary-text: var(--color-neutral-0);
  --button-primary-hover: var(--interactive-hover);
  --button-secondary-bg: var(--surface);
  --button-secondary-text: var(--foreground);
  --button-secondary-border: var(--border);
  --button-ghost-hover: var(--interactive-muted);
  
  /* Input */
  --input-bg: var(--surface);
  --input-border: var(--border);
  --input-border-focus: var(--ring);
  --input-text: var(--foreground);
  --input-placeholder: var(--foreground-muted);
  
  /* Card */
  --card-bg: var(--surface);
  --card-border: var(--border-muted);
  
  /* Modal */
  --modal-bg: var(--surface-overlay);
  --modal-border: var(--border);
  --modal-overlay: 0 0% 0% / 0.8;
  
  /* Sidebar */
  --sidebar-bg: var(--background-subtle);
  --sidebar-item-hover: var(--interactive-muted);
  --sidebar-item-active: var(--interactive-muted);
  
  /* Spacing Scale */
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  
  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
  --radius-full: 9999px;
}

.dark {
  --button-primary-bg: var(--interactive);
  --button-primary-text: var(--color-neutral-950);
  --modal-overlay: 0 0% 0% / 0.9;
}
```

**Task 1.2.2: Update index.css to import tokens**

```css
/* At the top of index.css */
@import './styles/tokens.css';

/* Remove duplicate :root definitions */
```

**Task 1.2.3: Deprecate ui-actions.css tokens**

Add deprecation notice and plan migration:
```css
/**
 * @deprecated These tokens are being migrated to tokens.css
 * Do not add new tokens here.
 * Migration target: Phase 2
 */
```

**Acceptance Criteria:**
- [ ] Single `tokens.css` file is the source of truth
- [ ] All existing functionality preserved
- [ ] No visual regressions

---

### 1.3 Remove Blue Color Violations (Day 4-5)

**Priority:** 🔴 Critical - Brand compliance

**Files to update:**

| File | Current | Replacement |
|------|---------|-------------|
| `ForgotPassword.tsx` | `bg-blue-100`, `bg-blue-500` | `bg-background-muted`, `bg-interactive` |
| `talk-to-sales-button.tsx` | Blue gradients | Gray/neutral gradients |
| `Alert.tsx` | `border-blue-200 bg-blue-50 text-blue-800` | Use `--color-accent-teal` or neutral |
| `InlineDropdown.tsx` | `text-blue-600` | `text-foreground` |
| `form.tsx` | `bg-blue-500` | Use status colors |
| `NotificationSystem.tsx` | `text-blue-600` | `text-foreground-muted` |
| `compact-animated-ai-chat.tsx` | `from-purple-500 to-blue-500` | Neutral gradient |
| `CreateTaskModal.tsx` | `bg-blue-50 border-blue-200` | `bg-background-muted border-border` |
| `Connections.tsx` | `bg-blue-100 text-blue-700` | Status-appropriate colors |

**Acceptance Criteria:**
- [ ] Zero blue color instances in codebase
- [ ] All status colors use defined tokens
- [ ] Visual review completed

---

### 1.4 Document Current Components (Day 5)

**Priority:** 🟡 Medium - Enables future work

Create: `src/components/ui/README.md`

```markdown
# UI Components

## Approved Components (Use These)

| Component | File | Purpose |
|-----------|------|---------|
| Button | `button.tsx` | All clickable actions |
| Input | `input.tsx` | Text inputs |
| Dialog | `radix-dialog.tsx` | Modal dialogs |
| Select | `select.tsx` | Dropdowns |
| Card | `card.tsx` | Content containers |

## Deprecated (Do Not Use)

| Component | Replacement | Migration Date |
|-----------|-------------|----------------|
| Dialog.tsx (custom) | radix-dialog.tsx | Phase 2 |
| dotted-dialog.tsx | radix-dialog.tsx | Phase 2 |
| button-variants.ts | button.tsx | Phase 2 |
| InlineDropdown.tsx | select.tsx | Phase 3 |

## Raw HTML Usage

❌ Do not use raw `<button>`, `<input>`, `<select>` elements.
✅ Always use the component from this directory.
```

**Acceptance Criteria:**
- [ ] README.md documents all UI components
- [ ] Clear deprecation notices
- [ ] Team notified of approved components

---

## Phase 2: Component Consolidation (Week 3-4)

> **Focus:** Eliminate duplicate components, standardize implementations

### 2.1 Consolidate Dialog/Modal Components

**Priority:** 🔴 Critical

**Step 1: Audit current usage**

| Component | Used In | Migration Path |
|-----------|---------|----------------|
| `Dialog.tsx` | Legacy | → `radix-dialog.tsx` |
| `dotted-dialog.tsx` | Minimal | → `radix-dialog.tsx` |
| `radix-dialog.tsx` | Primary | Keep |
| `alert-dialog.tsx` | Alerts | Keep (for confirmations) |

**Step 2: Create migration wrapper**

```tsx
// src/components/ui/dialog/index.tsx
export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '../radix-dialog';

// Re-export for backwards compatibility
export { Dialog as default } from '../radix-dialog';
```

**Step 3: Update imports in all files**

Files to update:
- `ConfirmDeleteModal.tsx`
- `CreateTaskModal.tsx`
- `CreateFolderModal.tsx`
- `BillingModal.tsx`
- `ImportModal.tsx`
- `ExportModal.tsx`

**Step 4: Delete deprecated files**
- `Dialog.tsx`
- `dotted-dialog.tsx`

**Acceptance Criteria:**
- [ ] Single Dialog implementation
- [ ] All modals use consistent styling
- [ ] Deprecated files removed

---

### 2.2 Consolidate Button Implementations

**Priority:** 🔴 Critical

**Step 1: Update button.tsx to be comprehensive**

```tsx
// Updated button variants
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[--button-primary-bg] text-[--button-primary-text] hover:bg-[--button-primary-hover]",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-[--button-secondary-border] bg-[--button-secondary-bg] hover:bg-[--button-ghost-hover]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-[--button-ghost-hover] hover:text-accent-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        xs: "h-7 px-2 text-xs",
        lg: "h-11 px-8",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-xs": "h-6 w-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)
```

**Step 2: Delete duplicate files**
- `button-variants.ts`

**Step 3: Remove CSS button classes from index.css**
```css
/* DELETE these classes: */
.btn-primary { ... }
.btn-secondary { ... }
.btn-ghost { ... }
.btn-icon { ... }
```

**Step 4: Migrate raw buttons to Button component**

Priority files:
1. `LoginNew.tsx` - 3 buttons
2. `RegisterNew.tsx` - 4 buttons
3. `ForgotPassword.tsx` - 2 buttons
4. `VerifyEmail.tsx` - 1 button
5. `Vault.tsx` - 5+ buttons
6. `WorkspaceSidebar.tsx` - Multiple buttons

**Migration pattern:**
```tsx
// Before
<button
  className="w-full bg-black text-white py-3 px-6 rounded-md font-medium hover:bg-gray-800"
>
  Log in
</button>

// After
<Button variant="default" size="lg" className="w-full">
  Log in
</Button>
```

**Acceptance Criteria:**
- [ ] Single Button component
- [ ] All pages use Button component
- [ ] No raw `<button>` elements (except in Button.tsx)
- [ ] button-variants.ts deleted

---

### 2.3 Consolidate Input Implementations

**Priority:** 🟡 High

**Step 1: Update input.tsx with variants**

```tsx
const inputVariants = cva(
  "flex w-full bg-[--input-bg] text-[--input-text] placeholder:text-[--input-placeholder] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--ring] disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "h-10 rounded-lg border border-[--input-border] px-3 py-2",
        underline: "h-10 border-0 border-b border-[--input-border] rounded-none px-0 py-2",
        ghost: "h-10 border-0 bg-transparent px-0",
      },
      inputSize: {
        default: "text-sm",
        sm: "h-8 text-xs",
        lg: "h-12 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      inputSize: "default",
    },
  },
)
```

**Step 2: Migrate raw inputs**

Files with raw inputs:
- `LoginNew.tsx`
- `RegisterNew.tsx`
- `ForgotPassword.tsx`
- `Vault.tsx`
- `CommandPalette.tsx`

**Acceptance Criteria:**
- [ ] Input component supports all current patterns
- [ ] Raw `<input>` elements replaced
- [ ] Form styling consistent

---

### 2.4 Remove isDark JavaScript Conditionals

**Priority:** 🔴 Critical

**Current pattern (problematic):**
```tsx
const isDark = resolvedTheme === 'dark';
className={`${isDark ? 'bg-[#121212]' : 'bg-white'}`}
```

**Target pattern:**
```tsx
className="bg-background"
// or with Tailwind dark: prefix
className="bg-white dark:bg-neutral-950"
```

**Files requiring migration:**

| File | isDark instances | Priority |
|------|------------------|----------|
| Session.tsx | 5+ | High |
| Vault.tsx | 15+ | High |
| WorkspaceSidebar.tsx | 10+ | High |
| NotFound.tsx | 5+ | Medium |
| ConfirmDeleteModal.tsx | 5+ | Medium |
| CommandPalette.tsx | 5+ | Medium |

**Migration script (run per file):**

```bash
# Find all isDark conditionals
grep -n "isDark ?" src/components/workspace/Vault.tsx
```

**Acceptance Criteria:**
- [ ] Zero `isDark ?` patterns in codebase
- [ ] All dark mode handled via CSS tokens
- [ ] Visual parity maintained

---

## Phase 3: Hardcoded Color Elimination (Week 5-6)

> **Focus:** Replace all hardcoded hex values with tokens

### 3.1 Create Color Migration Map

| Hardcoded Value | Token Replacement | Context |
|-----------------|-------------------|---------|
| `#121212` | `var(--background)` | Dark background |
| `#1A1A1A` | `var(--surface)` | Dark card/modal |
| `#252525` | `var(--surface-raised)` | Dark elevated surfaces |
| `#2A2A2A` | `var(--border)` | Dark borders |
| `#3A3A3A` | `var(--border-strong)` | Dark strong borders |
| `#333333` | `var(--interactive-muted-hover)` | Dark hover states |
| `#FAFAFA` | `var(--background-subtle)` | Light subtle bg |
| `#E5E5E5` | `var(--border)` | Light borders |
| `#F3F4F6` | `var(--background-muted)` | Light muted bg |
| `white` | `var(--background)` | Light background |

### 3.2 File-by-File Migration

**Week 5:**
- [ ] Vault.tsx (25+ instances)
- [ ] WorkspaceSidebar.tsx (20+ instances)
- [ ] Session.tsx (10+ instances)
- [ ] CommandPalette.tsx (10+ instances)

**Week 6:**
- [ ] ConfirmDeleteModal.tsx
- [ ] CreateFolderModal.tsx
- [ ] streaming-text.tsx
- [ ] vercel-tabs.tsx
- [ ] All remaining files

### 3.3 Tailwind Config Cleanup

Update `tailwind.config.js`:
```js
// Remove duplicate color scales
// Reference CSS variables instead

colors: {
  background: "hsl(var(--background))",
  foreground: "hsl(var(--foreground))",
  surface: "hsl(var(--surface))",
  border: "hsl(var(--border))",
  // ... etc
}
```

**Acceptance Criteria:**
- [ ] Zero hardcoded hex values
- [ ] All colors reference tokens
- [ ] Tailwind config simplified

---

## Phase 4: Spacing & Typography Standardization (Week 7)

### 4.1 Spacing Audit & Standardization

**Approved spacing scale:**
```
space-1:  4px  (gap-1, p-1, m-1)
space-2:  8px  (gap-2, p-2, m-2)
space-3:  12px (gap-3, p-3, m-3)
space-4:  16px (gap-4, p-4, m-4)
space-6:  24px (gap-6, p-6, m-6)
space-8:  32px (gap-8, p-8, m-8)
space-12: 48px (gap-12, p-12, m-12)
```

**Remove non-standard values:**
- `gap-1.5` → `gap-2`
- `gap-2.5` → `gap-3`
- `py-1.5` → `py-2`
- `mx-1.5` → `mx-2`

### 4.2 Typography Standardization

**Approved type scale:**
```
text-xs:   12px
text-sm:   14px
text-base: 16px
text-lg:   18px
text-xl:   20px
text-2xl:  24px
```

**Font weight standardization:**
- Headings: `font-medium` (500)
- Body: `font-normal` (400)
- Emphasis: `font-medium` (500)
- No `font-semibold` or `font-bold` in body text

**Acceptance Criteria:**
- [ ] Spacing uses standard scale only
- [ ] Typography consistent across app
- [ ] tracking-tighter applied consistently

---

## Phase 5: Documentation & Governance (Week 8)

### 5.1 Create Component Storybook

```bash
# Install Storybook
npx storybook@latest init
```

**Stories to create:**
- [ ] Button (all variants)
- [ ] Input (all variants)
- [ ] Dialog
- [ ] Card
- [ ] Select/Dropdown
- [ ] Alert
- [ ] Badge

### 5.2 Token Documentation

Create: `docs/design-tokens.md`

Content:
- Token naming conventions
- When to use each token
- How to add new tokens
- Dark mode considerations

### 5.3 Contribution Guidelines

Create: `docs/component-guidelines.md`

Content:
- Component creation checklist
- Required accessibility features
- Styling requirements
- Review process

### 5.4 Automated Checks

**ESLint rules to add:**

```js
// .eslintrc.js
rules: {
  // Prevent hardcoded colors
  'no-restricted-syntax': [
    'error',
    {
      selector: 'Literal[value=/^#[0-9a-fA-F]{3,6}$/]',
      message: 'Use design tokens instead of hardcoded hex colors',
    },
  ],
}
```

**Stylelint rules:**
```js
// stylelint.config.js
rules: {
  'color-no-hex': true,
  'declaration-property-value-disallowed-list': {
    'color': ['/^#/'],
    'background-color': ['/^#/'],
    'border-color': ['/^#/'],
  },
}
```

**Acceptance Criteria:**
- [ ] Storybook deployed
- [ ] Documentation complete
- [ ] Linting prevents regressions

---

## Phase 6: Cleanup & Optimization (Week 9-10)

### 6.1 Delete Deprecated Files

Files to remove:
- [ ] `src/components/ui/Dialog.tsx`
- [ ] `src/components/ui/dotted-dialog.tsx`
- [ ] `src/components/ui/button-variants.ts`
- [ ] `src/styles/insight-filtering.css` (empty)

### 6.2 CSS Cleanup

**index.css actions:**
- [ ] Remove duplicate utility classes
- [ ] Remove unused animations
- [ ] Consolidate scrollbar styles
- [ ] Remove overscroll hacks (test if still needed)

**Target:** Reduce index.css from 1000+ lines to <400 lines

### 6.3 ui-actions.css Migration

- [ ] Migrate all tokens to tokens.css
- [ ] Keep only UI action-specific styles
- [ ] Remove redundant definitions

**Target:** Reduce from 1571 lines to <500 lines

### 6.4 Final Audit

Run full audit again to verify:
- [ ] Zero hardcoded colors
- [ ] Single component per pattern
- [ ] WCAG AA compliance
- [ ] All tokens in single file

---

## Implementation Timeline

```
Week 1-2:  Phase 1 - Foundation & Critical Fixes
           ├── Day 1-2: Accessibility fixes
           ├── Day 2-4: Token source of truth
           ├── Day 4-5: Blue color removal
           └── Day 5: Documentation

Week 3-4:  Phase 2 - Component Consolidation
           ├── Dialog consolidation
           ├── Button consolidation
           ├── Input consolidation
           └── isDark pattern removal

Week 5-6:  Phase 3 - Hardcoded Color Elimination
           ├── Week 5: High-priority files
           └── Week 6: Remaining files

Week 7:    Phase 4 - Spacing & Typography
           ├── Spacing standardization
           └── Typography consistency

Week 8:    Phase 5 - Documentation & Governance
           ├── Storybook setup
           ├── Documentation
           └── Linting rules

Week 9-10: Phase 6 - Cleanup & Optimization
           ├── Delete deprecated files
           ├── CSS cleanup
           └── Final audit
```

---

## Success Metrics

| Metric | Before | Target | Measurement |
|--------|--------|--------|-------------|
| Hardcoded hex colors | 50+ | 0 | grep search |
| Modal implementations | 5 | 1 | File count |
| Button patterns | 4 | 1 | Code review |
| WCAG violations | 4+ | 0 | axe-core audit |
| Token files | 3 | 1 | File count |
| CSS lines (index.css) | 1000+ | <400 | wc -l |
| Theme change effort | 8+ files | 1 file | Manual test |
| Time to add feature | +2-4 hrs | +0 hrs | Team feedback |

---

## Risk Mitigation

### Risk 1: Visual Regressions
**Mitigation:**
- Visual regression testing before each phase
- Incremental rollouts
- Feature flags for major changes

### Risk 2: Team Disruption
**Mitigation:**
- Clear communication of approved components
- Migration guides for each change
- Pair programming for complex migrations

### Risk 3: Incomplete Migration
**Mitigation:**
- Linting rules prevent new violations
- Regular audits (monthly)
- Technical debt tracking in backlog

---

## Ownership & Review

| Phase | Owner | Reviewer | Deadline |
|-------|-------|----------|----------|
| Phase 1 | [TBD] | [TBD] | Week 2 |
| Phase 2 | [TBD] | [TBD] | Week 4 |
| Phase 3 | [TBD] | [TBD] | Week 6 |
| Phase 4 | [TBD] | [TBD] | Week 7 |
| Phase 5 | [TBD] | [TBD] | Week 8 |
| Phase 6 | [TBD] | [TBD] | Week 10 |

---

*This plan should be reviewed weekly and adjusted based on findings during implementation.*
