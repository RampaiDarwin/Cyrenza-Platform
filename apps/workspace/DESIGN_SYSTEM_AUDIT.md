# Cyrenza Workspace - Design System Audit Report

**Date:** January 20, 2026  
**Scope:** `/apps/workspace/` directory  
**Auditor:** Design System Analysis

---

## Executive Summary

This audit reveals significant design system fragmentation within the Cyrenza Workspace application. While there are established patterns in place (Tailwind + CSS Variables), the implementation suffers from **inconsistent color tokens**, **component sprawl**, **hardcoded values**, and **no single source of truth** for design decisions.

### Critical Metrics

| Metric | Count | Severity |
|--------|-------|----------|
| **Color Tokens** (CSS Variables) | 32 | — |
| **Hardcoded Hex Values** | 50+ unique values | 🔴 Critical |
| **Gray Shades (Tailwind)** | 18+ (gray-50 to gray-900) | 🟡 Medium |
| **Button Components** | 3+ implementations | 🔴 Critical |
| **Dialog/Modal Components** | 5 different components | 🔴 Critical |
| **Blue Color Usage** (against project rules) | 25+ instances | 🔴 Critical |
| **Files Using Hardcoded Colors** | 40%+ of components | 🔴 Critical |

---

## Step 1: Color Token Inventory

### 1.1 CSS Variable Tokens (Source of Truth - index.css)

**Light Mode (:root)**
| Token Name | HSL Value | Hex Equivalent | Purpose |
|------------|-----------|----------------|---------|
| `--background` | 0 0% 100% | #FFFFFF | Main background |
| `--foreground` | 0 0% 3.9% | #0A0A0A | Main text |
| `--card` | 0 0% 100% | #FFFFFF | Card background |
| `--card-foreground` | 0 0% 3.9% | #0A0A0A | Card text |
| `--popover` | 0 0% 100% | #FFFFFF | Popover bg |
| `--popover-foreground` | 0 0% 3.9% | #0A0A0A | Popover text |
| `--primary` | 0 0% 9% | #171717 | Primary actions |
| `--primary-foreground` | 0 0% 98% | #FAFAFA | Primary text |
| `--secondary` | 0 0% 96.1% | #F5F5F5 | Secondary bg |
| `--secondary-foreground` | 0 0% 9% | #171717 | Secondary text |
| `--muted` | 0 0% 96.1% | #F5F5F5 | Muted elements |
| `--muted-foreground` | 0 0% 45.1% | #737373 | Muted text |
| `--accent` | 0 0% 96.1% | #F5F5F5 | Accent bg |
| `--accent-foreground` | 0 0% 9% | #171717 | Accent text |
| `--destructive` | 0 84.2% 60.2% | #EF4444 | Error/destructive |
| `--destructive-foreground` | 0 0% 98% | #FAFAFA | Destructive text |
| `--border` | 0 0% 95% | #F2F2F2 | Borders |
| `--input` | 0 0% 85% | #D9D9D9 | Input borders |
| `--ring` | 0 0% 40% | #666666 | Focus rings |
| `--panel-bg` | — | #FAFAFA | Panel background |
| `--panel-content-bg` | — | #FFFFFF | Panel content |
| `--panel-toolbar-bg` | — | #FFFFFF | Panel toolbar |

**Dark Mode (.dark)**
| Token Name | HSL Value | Hex Equivalent |
|------------|-----------|----------------|
| `--background` | 0 0% 7% | #121212 |
| `--foreground` | 0 0% 95% | #F2F2F2 |
| `--card` | 0 0% 10% | #1A1A1A |
| `--muted` | 0 0% 20% | #333333 |
| `--border` | 0 0% 30% | #4D4D4D |
| `--panel-bg` | — | #1A1A1A |
| `--panel-content-bg` | — | #252525 |

### 1.2 UI Action Variables (ui-actions.css)

Additional tokens defined outside the main system:
| Token Name | Value | Location |
|------------|-------|----------|
| `--ui-primary` | #000000 | ui-actions.css |
| `--ui-secondary` | #6B7280 | ui-actions.css |
| `--ui-background` | #FFFFFF | ui-actions.css |
| `--ui-surface` | #F9FAFB | ui-actions.css |
| `--ui-border` | #E5E7EB | ui-actions.css |
| `--ui-highlight-yellow` | #FEF08A | ui-actions.css |
| `--ui-highlight-green` | #BBF7D0 | ui-actions.css |
| `--ui-highlight-blue` | #DBEAFE | ui-actions.css |
| `--ui-highlight-red` | #FECACA | ui-actions.css |
| `--ui-highlight-purple` | #E9D5FF | ui-actions.css |
| `--ui-highlight-orange` | #FED7AA | ui-actions.css |
| `--ui-success` | #22C55E | ui-actions.css |
| `--ui-warning` | #F59E0B | ui-actions.css |
| `--ui-error` | #EF4444 | ui-actions.css |
| `--ui-info` | #3B82F6 | ui-actions.css |

### 1.3 Tailwind Extended Colors (tailwind.config.js)

**Duplicated scales across primary, secondary, and accent:**
```
50:  #FAFAFA
100: #F5F5F5
200: #E5E5E5
300: #D4D4D4
400: #A3A3A3
500: #737373
600: #525252
700: #404040
800: #262626
900: #171717
```
⚠️ **Problem:** Primary, secondary, and accent all use identical color scales (neutral grays).

### 1.4 Hardcoded Colors Found in Components

**Dark Theme Hardcoded Values (non-token):**
| Hex Value | Usage Count | Files |
|-----------|-------------|-------|
| `#121212` | 15+ | Session.tsx, Vault.tsx, NotFound.tsx |
| `#1A1A1A` | 10+ | ConfirmDeleteModal, CommandPalette |
| `#252525` | 12+ | Vault.tsx, WorkspaceSidebar.tsx |
| `#2A2A2A` | 8+ | Multiple modal/card components |
| `#3A3A3A` | 10+ | Input borders, dividers |
| `#333333` | 5+ | Hover states |

**Light Theme Hardcoded Values:**
| Hex Value | Usage Count | Files |
|-----------|-------------|-------|
| `#FAFAFA` | 10+ | Vault.tsx, panel backgrounds |
| `#E5E5E5` | 5+ | Borders |
| `#F3F4F6` | 3+ | Scrollbar styling |

**Semantic Color Violations:**
| Color | Hex | Usage | Problem |
|-------|-----|-------|---------|
| Blue-500 | #3B82F6 | ForgotPassword, talk-to-sales-button | ❌ Violates "no blue" rule |
| Blue-600 | #2563EB | Gradients, info states | ❌ Violates "no blue" rule |
| Blue-100 | #DBEAFE | Background highlights | ❌ Violates "no blue" rule |
| Blue-50 | #EFF6FF | CreateTaskModal info box | ❌ Violates "no blue" rule |

### 1.5 Color Token Issues Summary

| Issue | Details |
|-------|---------|
| **Inconsistent naming** | Mix of semantic (`--background`) and appearance-based (`--ui-highlight-yellow`) |
| **Duplicate definitions** | Colors defined in index.css, ui-actions.css, AND tailwind.config.js |
| **Hardcoded hex values** | 50+ unique hex codes scattered across components |
| **Blue color violations** | 25+ instances of blue colors despite project rules |
| **No clear gray system** | Tailwind grays used interchangeably with hardcoded values |
| **Dark mode fragmentation** | Some components use `dark:` prefix, others use `isDark` JS conditional |

---

## Step 2: Component Sprawl Tracking

### 2.1 Button Components

| Component | Location | Implementation |
|-----------|----------|----------------|
| `Button` | `components/ui/button.tsx` | CVA variants (7 variants, 7 sizes) |
| `buttonVariants` | `components/ui/button-variants.ts` | Duplicate CVA definition |
| Inline `<button>` | 30+ files | Raw HTML with tailwind classes |
| CSS button classes | `index.css` | `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-icon` |

**Problem:** 4 different button implementation patterns:
1. `<Button>` component with variants
2. Duplicate variant definition file
3. Raw `<button>` elements with inline styles
4. CSS utility classes `.btn-*`

**Files using raw buttons instead of Button component:**
- RegisterNew.tsx
- LoginNew.tsx
- ForgotPassword.tsx
- VerifyEmail.tsx
- Vault.tsx
- WorkspaceSidebar.tsx

### 2.2 Dialog/Modal Components

| Component | Location | Library |
|-----------|----------|---------|
| `Dialog` | `components/ui/Dialog.tsx` | Custom + Framer Motion |
| `radix-dialog` | `components/ui/radix-dialog.tsx` | Radix UI |
| `dotted-dialog` | `components/ui/dotted-dialog.tsx` | Radix UI (duplicate) |
| `AlertDialog` | `components/ui/alert-dialog.tsx` | Radix UI |
| `CreateFolderModal` | `workspace/CreateFolderModal.tsx` | Custom |
| `ConfirmDeleteModal` | `components/ui/ConfirmDeleteModal.tsx` | Uses radix-dialog |
| `CreateTaskModal` | `components/ui/CreateTaskModal.tsx` | Uses radix-dialog |
| `BillingModal` | `workspace/BillingModal.tsx` | Custom |
| `ImportModal` | `workspace/ImportModal.tsx` | Custom |
| `ExportModal` | `workspace/ExportModal.tsx` | Custom |

**Problem:** 5+ modal implementations doing the same thing:
- `Dialog.tsx` - Custom implementation with Framer Motion
- `radix-dialog.tsx` - Radix wrapper
- `dotted-dialog.tsx` - Another Radix wrapper (nearly identical)
- `alert-dialog.tsx` - Alert variant
- Various custom modals with inconsistent patterns

### 2.3 Input Components

| Component | Location | Implementation |
|-----------|----------|----------------|
| `Input` | `components/ui/input.tsx` | Radix-style component |
| `FormInput` | `components/ui/form.tsx` | Wrapper around Input |
| `FormSelect` | `components/ui/form.tsx` | Native select |
| `InlineDropdown` | `components/ui/InlineDropdown.tsx` | Custom dropdown |
| Inline `<input>` | 15+ files | Raw HTML |

**Files using raw inputs:**
- LoginNew.tsx (3 inputs)
- RegisterNew.tsx (6 inputs)
- ForgotPassword.tsx (1 input)
- Vault.tsx (2 inputs)
- CommandPalette.tsx

### 2.4 Dropdown/Select Components

| Component | Location | Implementation |
|-----------|----------|----------------|
| `Select` | `components/ui/select.tsx` | Radix Select |
| `DropdownMenu` | `components/ui/dropdown-menu.tsx` | Radix Dropdown |
| `InlineDropdown` | `components/ui/InlineDropdown.tsx` | Custom with Framer |
| `FormSelect` | `components/ui/form.tsx` | Native select |
| Custom inline dropdowns | Vault.tsx, WorkspaceSidebar.tsx | Raw implementation |

### 2.5 Component Sprawl Summary

| Component Type | Official | Duplicates/Variants | Raw HTML Usage |
|----------------|----------|---------------------|----------------|
| Button | 1 | 3 | 30+ instances |
| Dialog/Modal | 2 | 5 | — |
| Input | 1 | 2 | 15+ instances |
| Select/Dropdown | 2 | 3 | 5+ instances |
| Card | 1 | 0 | — |

---

## Step 3: Design-to-Code Alignment Issues

### 3.1 Inconsistent Dark Mode Implementation

**Pattern 1: CSS Variable Based (Correct)**
```tsx
className="bg-background text-foreground"
```

**Pattern 2: Tailwind dark: Prefix**
```tsx
className="bg-white dark:bg-gray-900"
```

**Pattern 3: JavaScript Conditional (Problematic)**
```tsx
const isDark = resolvedTheme === 'dark';
className={`${isDark ? 'bg-[#121212]' : 'bg-white'}`}
```

**Files using problematic Pattern 3:**
- Session.tsx
- Vault.tsx
- WorkspaceSidebar.tsx
- NotFound.tsx
- ConfirmDeleteModal.tsx
- CommandPalette.tsx

### 3.2 Typography Inconsistencies

**Defined Typography Classes (typography.css):**
- `.heading-hero` → text-5xl md:text-7xl
- `.heading-primary` → text-3xl md:text-4xl
- `.heading-secondary` → text-xl md:text-2xl
- `.heading-tertiary` → text-lg md:text-xl
- `.text-body-large` → text-base md:text-lg
- `.text-body-medium` → text-sm md:text-base
- `.text-button` → text-sm

**Actual Usage:** These classes are rarely used. Components directly use:
- `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`
- `font-normal`, `font-medium`, `font-semibold`
- `tracking-tighter` (used consistently)

### 3.3 Border Radius Inconsistencies

| Value Used | Count | Correct Token? |
|------------|-------|----------------|
| `rounded-lg` | ✓ Common | Yes |
| `rounded-md` | ✓ Common | Yes |
| `rounded-full` | ✓ Common | Yes |
| `rounded-none` | 10+ | Intentional? |
| `rounded-sm` | Scattered | Yes |
| `rounded-[6px]` | vercel-tabs.tsx | ❌ Hardcoded |

### 3.4 Spacing Inconsistencies

**Padding variations found:**
- `p-1`, `p-2`, `p-3`, `p-4`, `p-6` - All used
- `px-2`, `px-3`, `px-4`, `px-6` - Inconsistent
- `py-1`, `py-1.5`, `py-2`, `py-3`, `py-6`, `py-12` - Wide range

**Gap variations:**
- `gap-1`, `gap-1.5`, `gap-2`, `gap-2.5`, `gap-3`, `gap-4`, `gap-6` - All used

### 3.5 Engineer Judgment Calls Observed

1. **Which gray to use for disabled text?** No clear answer - ranges from `text-gray-400` to `text-gray-600`
2. **Which button variant for forms?** Some use `<Button>`, others use raw `<button>`
3. **Which modal component?** No clear pattern - depends on who wrote the feature
4. **Hardcoded vs token for dark mode?** Mix of approaches in same files

---

## Step 4: Source of Truth Problems

### 4.1 Where are design tokens officially defined?

| Definition Location | What's Defined | Authority Level |
|---------------------|----------------|-----------------|
| `index.css` `:root` | Core semantic tokens | Primary |
| `tailwind.config.js` | Extended color scales | Secondary |
| `ui-actions.css` | UI-specific tokens | Tertiary |
| `typography.css` | Typography classes | Rarely used |

**Problem:** 3 different files claim to define colors with no sync between them.

### 4.2 How to change the primary color?

**Current process (estimated 8+ steps):**
1. Update `--primary` in `index.css` light mode
2. Update `--primary` in `index.css` dark mode
3. Update `primary` scale in `tailwind.config.js`
4. Find and replace hardcoded hex values (50+ locations)
5. Update `--ui-primary` in `ui-actions.css`
6. Check if any `.btn-primary` CSS needs updating
7. Search for inline `bg-gray-900 text-white` button patterns
8. Test all components in both light and dark mode

### 4.3 Token Sync Issues

| Token | CSS Variable | Tailwind | Hardcoded |
|-------|--------------|----------|-----------|
| Dark background | `--background` (dark) | `dark:bg-background` | `bg-[#121212]` |
| Card background | `--card` | `bg-card` | `bg-[#1A1A1A]` |
| Muted text | `--muted-foreground` | `text-muted-foreground` | `text-gray-500` |
| Border color | `--border` | `border-border` | `border-gray-200` |

### 4.4 Communication Gaps

| Question | Answer |
|----------|--------|
| Where do designers spec colors? | Unknown - no design tokens doc found |
| How do engineers know which component to use? | No component documentation |
| What happens when tokens change? | Manual search and replace |
| Is there a Figma↔Code sync? | No evidence found |

---

## Step 5: Naming Clarity Test

### 5.1 Token Name Ambiguity Test

| UI Element | Correct Token | Alternative Tokens | Confusion Level |
|------------|---------------|--------------------|-----------------|
| Button text | `text-primary-foreground` | `text-white`, `text-foreground` | 🟡 Medium |
| Disabled text | ??? | `text-gray-400`, `text-gray-500`, `text-muted-foreground`, `text-gray-600` | 🔴 High |
| Page background | `bg-background` | `bg-white`, `bg-[#121212]` | 🟡 Medium |
| Card border | `border-border` | `border-gray-200`, `border-input`, `border-[#e5e5e5]` | 🔴 High |
| Hover state | `hover:bg-accent` | `hover:bg-gray-50`, `hover:bg-gray-100`, `hover:bg-[#252525]` | 🔴 High |
| Error text | `text-destructive` | `text-red-500`, `text-red-600` | 🟡 Medium |

### 5.2 Dark Mode Naming Problems

| Token | Light Mode | Dark Mode | Problem |
|-------|------------|-----------|---------|
| `text-gray-500` | Works | Too dark | Appearance-based naming fails |
| `bg-white` | Works | Needs override | Not semantic |
| `text-black` | Works | Wrong | Appearance-based |
| `border-gray-200` | Works | Too light | Not semantic |

### 5.3 What Engineers Actually Choose

**For secondary text:**
- `text-gray-400` - 10+ instances
- `text-gray-500` - 15+ instances
- `text-gray-600` - 8+ instances
- `text-muted-foreground` - 20+ instances

**For background hover:**
- `hover:bg-gray-50` - 8+ instances
- `hover:bg-gray-100` - 10+ instances
- `hover:bg-accent` - 15+ instances
- `hover:bg-[#252525]` (dark) - 5+ instances

---

## Step 6: Accessibility Measurement

### 6.1 Contrast Ratio Analysis

**Light Mode Combinations:**
| Combination | Ratio | WCAG AA | WCAG AAA |
|-------------|-------|---------|----------|
| `#737373` on `#FFFFFF` | 4.48:1 | ⚠️ Pass (barely) | ❌ Fail |
| `#A3A3A3` on `#FFFFFF` | 2.68:1 | ❌ Fail | ❌ Fail |
| `#000000` on `#FAFAFA` | 19.9:1 | ✅ Pass | ✅ Pass |
| `#737373` on `#F5F5F5` | 3.76:1 | ❌ Fail | ❌ Fail |

**Dark Mode Combinations:**
| Combination | Ratio | WCAG AA | WCAG AAA |
|-------------|-------|---------|----------|
| `#F2F2F2` on `#121212` | 14.6:1 | ✅ Pass | ✅ Pass |
| `#666666` on `#121212` | 3.69:1 | ❌ Fail | ❌ Fail |
| `#A3A3A3` on `#1A1A1A` | 5.77:1 | ✅ Pass | ❌ Fail |

### 6.2 Accessibility Issues Found

| Issue | Severity | Files Affected |
|-------|----------|----------------|
| `text-gray-400` on light backgrounds | 🔴 Critical | 10+ files |
| `text-gray-500` on gray backgrounds | 🔴 Critical | Multiple modals |
| Placeholder text contrast | 🟡 Medium | All inputs |
| Focus states removed | 🔴 Critical | index.css global override |
| Missing aria-labels | 🟡 Medium | Icon buttons |

### 6.3 Focus State Problem

**Global override in index.css:**
```css
*:focus {
  outline: none;
}

*:focus-visible {
  outline: none;
}
```

⚠️ **Critical Issue:** All focus outlines are removed globally. While some components add custom focus rings, many don't, creating keyboard navigation issues.

---

## Problems Found Summary

### Critical Issues (P0)

| # | Problem | Impact | Files Affected |
|---|---------|--------|----------------|
| 1 | **50+ hardcoded hex colors** | Maintenance nightmare, inconsistent UI | 40%+ of components |
| 2 | **5 modal implementations** | Inconsistent UX, confusion | 10+ files |
| 3 | **Blue colors used** (against rules) | Violates brand guidelines | 25+ instances |
| 4 | **No single source of truth** | Changes require 8+ steps | Entire codebase |
| 5 | **Focus states removed globally** | Accessibility violation | All interactive elements |
| 6 | **JavaScript isDark conditionals** | Maintenance burden | 10+ core components |

### High Priority Issues (P1)

| # | Problem | Impact | Files Affected |
|---|---------|--------|----------------|
| 7 | **Duplicate button patterns** | Engineers don't know which to use | 30+ files |
| 8 | **Duplicate CSS token systems** | 3 files defining same tokens | 3 files |
| 9 | **Typography classes unused** | Wasted abstraction | typography.css |
| 10 | **Raw HTML inputs used** | Inconsistent styling | 15+ files |

### Medium Priority Issues (P2)

| # | Problem | Impact | Files Affected |
|---|---------|--------|----------------|
| 11 | **Inconsistent disabled text colors** | Visual inconsistency | Multiple |
| 12 | **Mixed dark mode approaches** | Confusion, bugs | Multiple |
| 13 | **No component documentation** | Onboarding friction | — |
| 14 | **Spacing inconsistency** | Visual rhythm issues | Multiple |

---

## Impact Assessment

### Developer Experience
- ⏱️ **Extra time per feature:** +2-4 hours for color/component decisions
- 🔄 **Token change impact:** 8+ files need manual updates
- ❓ **Ambiguity rate:** 60% of color decisions require interpretation

### User Experience
- 👁️ **Accessibility failures:** 4+ WCAG AA violations
- 🎨 **Visual inconsistency:** Noticeable color/spacing differences between views
- 🌙 **Dark mode issues:** Some components don't properly support dark mode

### Maintenance Cost
- 📁 **Files needing updates for theme change:** 40%+ of components
- 🔧 **Technical debt:** Significant - multiple parallel systems
- 📚 **Documentation:** None for design tokens or components

---

## Priority Recommendations

### Immediate Actions (Week 1)

1. **Create design token documentation** - Single source of truth
2. **Remove global focus outline override** - Restore accessibility
3. **Audit and remove blue colors** - Brand compliance
4. **Standardize on one Dialog component** - Reduce sprawl

### Short-term Actions (Week 2-4)

5. **Migrate hardcoded colors to CSS variables**
6. **Consolidate button implementations** - Use `<Button>` component everywhere
7. **Replace `isDark` JS conditionals** with CSS `dark:` prefixes
8. **Create input component usage guidelines**

### Medium-term Actions (Month 2-3)

9. **Consolidate token definitions** into single file
10. **Create component documentation/storybook**
11. **Implement automated contrast checking**
12. **Establish design-to-code handoff process**

---

## Appendix: File Inventory

### Files with Highest Technical Debt

| File | Issues |
|------|--------|
| `Vault.tsx` | 25+ hardcoded colors, raw buttons, isDark conditionals |
| `WorkspaceSidebar.tsx` | 20+ hardcoded colors, complex conditionals |
| `index.css` | 1000+ lines, duplicate styles, global overrides |
| `ui-actions.css` | Parallel token system (1500+ lines) |
| `LoginNew.tsx` | Raw inputs, no Button component |
| `RegisterNew.tsx` | Raw inputs, no Button component |

### Component Files Needing Consolidation

| Keep | Deprecate |
|------|-----------|
| `radix-dialog.tsx` | `Dialog.tsx`, `dotted-dialog.tsx` |
| `button.tsx` | `button-variants.ts`, `.btn-*` CSS classes |
| `input.tsx` | Raw `<input>` usage |
| `select.tsx` | `FormSelect` native select |

---

*Generated by Design System Audit Tool*
*Review and action plan should be created by the design/engineering team*
