# Cyrenza UI Components

> Design System Documentation - Phase 1 Complete

## Quick Reference

### Approved Components (Use These)

| Component | Location | Purpose |
|-----------|----------|---------|
| `Button` | `./button.tsx` | All button interactions |
| `Dialog` | `./dialog.tsx` | Modal dialogs (Radix-based) |
| `Input` | `./input.tsx` | Text inputs |
| `Textarea` | `./textarea.tsx` | Multi-line text inputs |
| `Select` | `./select.tsx` | Dropdown selects (Radix-based) |
| `Card` | `./card.tsx` | Content containers |
| `Badge` | `./badge.tsx` | Status indicators |
| `Alert` | `./Alert.tsx` | Notifications and alerts |
| `Tooltip` | `./tooltip.tsx` | Hover tooltips |
| `StreamingText` | `./streaming-text.tsx` | AI response streaming |

### Deprecated Components (Do NOT Use)

| Component | Replacement | Notes |
|-----------|-------------|-------|
| `ConfirmModal` | `Dialog` | Use Dialog with confirm actions |
| `GenericModal` | `Dialog` | Use Dialog directly |
| `ConfirmDeleteModal` | `Dialog` | Use Dialog with destructive styling |
| Inline modal patterns | `Dialog` | Extract to Dialog component |

---

## Design Tokens

All design tokens are defined in `/src/styles/tokens.css`. Import this file at the top of your CSS.

### Color Usage

**DO:**
```tsx
// Use CSS variables
className="bg-background text-foreground"
className="border-border"
className="text-muted-foreground"
```

**DON'T:**
```tsx
// Never use hardcoded colors
className="bg-white text-black"
className="bg-[#1a1a1a]"
className="#3b82f6" // NEVER use blue
```

### Approved Accent Colors

| Color | Usage | Light | Dark |
|-------|-------|-------|------|
| Teal | Primary accent, links | `teal-600` | `teal-400` |
| Emerald | Success states | `emerald-600` | `emerald-400` |
| Amber | Warning states | `amber-600` | `amber-400` |
| Red | Error states | `red-600` | `red-400` |
| Gray | Neutral, info | `gray-600` | `gray-400` |

### Forbidden Colors

❌ **NEVER use blue** - This is a strict brand guideline

```tsx
// WRONG - Never do this
className="text-blue-500"
className="bg-blue-100"
className="border-blue-200"
```

---

## Button Component

### Variants

```tsx
import { Button } from '@/components/ui/button';

// Primary (default) - Black background
<Button>Submit</Button>

// Secondary - Light gray background
<Button variant="secondary">Cancel</Button>

// Ghost - Transparent, no background
<Button variant="ghost">More Options</Button>

// Destructive - Red for dangerous actions
<Button variant="destructive">Delete</Button>

// Outline - Border only
<Button variant="outline">Details</Button>
```

### Sizes

```tsx
<Button size="sm">Small</Button>    // 32px height
<Button size="default">Default</Button>  // 36px height
<Button size="lg">Large</Button>    // 44px height
<Button size="icon">🔍</Button>     // Square, icon only
```

---

## Dialog Component

### Standard Usage

```tsx
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent className="sm:max-w-md">
    <DialogHeader>
      <DialogTitle>Confirm Action</DialogTitle>
      <DialogDescription>
        Are you sure you want to proceed?
      </DialogDescription>
    </DialogHeader>
    
    {/* Your content here */}
    
    <DialogFooter>
      <Button variant="ghost" onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleConfirm}>
        Confirm
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Confirm Delete Pattern

```tsx
<Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
  <DialogContent className="sm:max-w-md">
    <DialogHeader>
      <DialogTitle>Delete Item</DialogTitle>
      <DialogDescription>
        This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="ghost" onClick={() => setDeleteConfirmOpen(false)}>
        Cancel
      </Button>
      <Button variant="destructive" onClick={handleDelete}>
        Delete
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## Dark Mode

### CSS-First Approach (Preferred)

```css
/* Use .dark selector in CSS */
.my-component {
  background: hsl(var(--background));
  color: hsl(var(--foreground));
}
```

### Tailwind Dark Variant

```tsx
// Only when CSS variables aren't sufficient
className="bg-white dark:bg-[#1a1a1a]"
className="text-gray-900 dark:text-gray-100"
```

### Avoid JavaScript Conditionals

```tsx
// DON'T do this
const isDark = resolvedTheme === 'dark';
className={isDark ? 'bg-black' : 'bg-white'}

// DO this instead
className="bg-background"  // Automatically handles dark mode
```

---

## Spacing Scale

Use consistent spacing from the token system:

| Token | Value | Usage |
|-------|-------|-------|
| `--spacing-xs` | 4px | Tight internal padding |
| `--spacing-sm` | 8px | Small gaps |
| `--spacing-md` | 16px | Default gaps |
| `--spacing-lg` | 24px | Section spacing |
| `--spacing-xl` | 32px | Large sections |
| `--spacing-2xl` | 48px | Page sections |

---

## Typography

### Font Families

- **Body/UI:** Inter (system font stack)
- **Code and technical identifiers:** Geist Mono

### Text Classes

```tsx
// Headings
className="text-heading-1"  // 2.5rem, bold
className="text-heading-2"  // 2rem, semibold
className="text-heading-3"  // 1.5rem, semibold

// Body
className="text-body"       // 1rem, normal
className="text-body-sm"    // 0.875rem

// Labels
className="text-label"      // 0.75rem, medium
className="text-caption"    // 0.75rem, normal
```

---

## Accessibility Requirements

### Focus States

All interactive elements must have visible focus states:

```css
*:focus-visible {
  outline: 2px solid hsl(var(--ring));
  outline-offset: 2px;
}
```

### Minimum Touch Targets

Mobile touch targets must be at least 44×44px:

```tsx
<Button size="lg" className="min-h-[44px] min-w-[44px]">
  Touch Target
</Button>
```

### Color Contrast

- Text must have 4.5:1 contrast ratio against background
- Large text (18px+) must have 3:1 contrast ratio
- UI elements must have 3:1 contrast ratio

---

## Component Compact Sizing

All Cyrenza components must be compact. Never make components bulky.

### Card Example

```tsx
// CORRECT - Compact
<Card className="p-4">
  <CardTitle className="text-sm">Title</CardTitle>
  <CardContent className="text-sm">Content</CardContent>
</Card>

// WRONG - Too bulky
<Card className="p-8">
  <CardTitle className="text-2xl">Title</CardTitle>
  <CardContent className="text-lg">Content</CardContent>
</Card>
```

---

## Migration Notes

### Phase 1 Complete ✅

- [x] Accessible focus styles restored
- [x] tokens.css created as single source of truth
- [x] Blue colors removed from all components
- [x] Component documentation created

### Phase 2 Complete ✅

- [x] Consolidated dialog implementations to single source (dotted-dialog.tsx)
- [x] dialog.tsx and radix-dialog.tsx now re-export from dotted-dialog.tsx
- [x] ConfirmDeleteModal updated to use CSS variables (no more isDark)
- [x] Created Textarea component with proper CSS variable usage
- [x] Button component already uses class-variance-authority (properly structured)
- [x] Input component already uses CSS variables

### Phase 3 (Next)

- [ ] Migrate 50+ hardcoded hex colors to CSS variables
- [ ] Remove all isDark JavaScript conditionals from components

### Phase 4 (Planned)

- [ ] Spacing and typography standardization
- [ ] Add ESLint rules to prevent regressions

---

## Component Import Guide

Always import from the canonical location:

```tsx
// ✅ Correct - canonical imports
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

// ⚠️ Deprecated - works but will be removed
import { Dialog } from '@/components/ui/dialog';       // re-exports from dotted-dialog
import { Dialog } from '@/components/ui/radix-dialog'; // re-exports from dotted-dialog
```

---

## Questions?

Refer to `DESIGN_SYSTEM_AUDIT.md` and `DESIGN_SYSTEM_REMEDIATION_PLAN.md` for complete documentation.
