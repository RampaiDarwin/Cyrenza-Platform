# Cyrenza Workspace Design Patterns

> **SINGLE SOURCE OF TRUTH** for UI implementation in the Cyrenza Workspace.
> Read this BEFORE building any component. Follow these patterns EXACTLY.

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing Scale](#4-spacing-scale)
5. [Layout Patterns](#5-layout-patterns)
6. [Component Patterns](#6-component-patterns)
7. [Input Patterns](#7-input-patterns)
8. [Button Patterns](#8-button-patterns)
9. [Modal & Dialog Patterns](#9-modal--dialog-patterns)
10. [Card & Section Patterns](#10-card--section-patterns)
11. [Navigation Patterns](#11-navigation-patterns)
12. [Animation Patterns](#12-animation-patterns)
13. [Icon Usage](#13-icon-usage)
14. [Anti-Patterns (NEVER DO)](#14-anti-patterns-never-do)
15. [Component Examples](#15-component-examples)

---

## 1. Design Philosophy

### Core Principles

| Principle | Description |
|-----------|-------------|
| **Minimal** | White canvas, few distractions, lightweight interactions |
| **Borderless** | No heavy borders around inputs/text areas - use underlines |
| **Compact** | Components are slim and compact, never bulky |
| **Contextual** | Tools appear when needed, not crowded toolbars |
| **Monochrome** | Black/White/Grays only - color for accents/status only |
| **Breathing room** | Content uses ~80% width, centered |

### What We Are

- Clean, minimal, frictionless
- Inline context menus over side panels
- Underline inputs over boxed inputs
- Ghost/text buttons over filled buttons
- Flat design over shadowed/elevated

### What We Are NOT

- Dashboard-heavy with charts everywhere
- Blue-accented (we hate blue)
- Crowded with toolbars
- Rounded/bubbly/playful
- Material Design or Bootstrap-looking

---

## 2. Color System

### Semantic Tokens (USE THESE)

```css
/* Backgrounds */
bg-background        /* Main app background - white/dark */
bg-muted             /* Subtle backgrounds (inputs, disabled) */
bg-card              /* Card/panel backgrounds */
bg-accent            /* Hover states */
bg-popover           /* Modals, dropdowns */

/* Foregrounds (Text) */
text-foreground      /* Primary text - black/white */
text-muted-foreground /* Secondary text - gray */

/* Borders */
border-border        /* Default borders */
border-card          /* Card borders */

/* Interactive */
bg-foreground text-background   /* Primary button */
hover:bg-foreground/90          /* Primary hover */
```

### Color Rules

| Use Case | Light Mode | Dark Mode |
|----------|------------|-----------|
| Background | white (#FFFFFF) | dark gray (#121212) |
| Card/Surface | light gray (#E5E5E5) | dark surface (#1A1A1A) |
| Text primary | near-black (#0A0A0A) | off-white (#FAFAFA) |
| Text secondary | gray (#737373) | gray (#A3A3A3) |
| Borders | light gray (#E5E5E5) | dark gray (#3A3A3A) |

### Accent Colors (ONLY for tags, status, highlights)

```css
/* Status */
text-green-600 / bg-green-500/10    /* Success */
text-red-600 / bg-red-500/10        /* Error/Delete */
text-amber-600 / bg-amber-500/10    /* Warning */
text-violet-600 / bg-violet-500/10  /* Links */

/* Tags/Badges (use sparingly) */
text-purple-600, text-teal-600, text-pink-600
```

### ⛔ NEVER USE

- **Blue** - No blue anywhere. Not for links, not for buttons, not for anything.
- **Gradients** on UI elements (only on agent avatars)
- **Saturated colors** for backgrounds

---

## 3. Typography

### Font Family

```css
font-family: var(--font-sans);
font-family: var(--font-mono); /* Code and technical identifiers only */
```

### Typography Scale

| Class | Usage | Properties |
|-------|-------|------------|
| `text-2xl` | Page titles | `font-normal tracking-tighter` |
| `text-lg` | Section headers | `font-normal tracking-tighter` |
| `text-sm` | Body text, labels | `font-normal tracking-tighter` |
| `text-xs` | Captions, buttons | `font-normal tracking-tighter` |
| `text-[11px]` | Micro text | `font-normal tracking-tighter` |

### Typography Rules

```tsx
// ALWAYS use this combination:
className="text-sm font-normal tracking-tighter"

// Page title
className="text-2xl font-normal tracking-tighter text-foreground"

// Section header
className="text-lg font-normal tracking-tighter text-foreground"

// Body text
className="text-sm font-normal tracking-tighter text-foreground"

// Secondary/muted text
className="text-sm font-normal tracking-tighter text-muted-foreground"

// Button text
className="text-xs font-normal tracking-tighter"
```

### CSS Typography Classes (from typography.css)

```css
.heading-hero      /* text-5xl md:text-7xl tracking-tighter font-normal */
.heading-primary   /* text-3xl md:text-4xl lg:text-5xl tracking-tighter font-medium */
.heading-secondary /* text-xl md:text-2xl tracking-tighter font-medium */
.heading-tertiary  /* text-lg md:text-xl tracking-tighter font-medium */
.text-body-large   /* text-base md:text-lg leading-relaxed tracking-tighter font-normal */
.text-body-medium  /* text-sm md:text-base leading-relaxed tracking-tighter font-normal */
.text-body-small   /* text-xs md:text-sm leading-relaxed tracking-tighter font-normal */
```

---

## 4. Spacing Scale

### Standard Spacing

| Token | Value | Usage |
|-------|-------|-------|
| `gap-1` | 4px | Between inline elements |
| `gap-1.5` | 6px | Icon + text |
| `gap-2` | 8px | Small gaps |
| `gap-2.5` | 10px | Icon + label in nav |
| `gap-3` | 12px | Between form fields |
| `gap-4` | 16px | Section padding |
| `gap-6` | 24px | Between sections |
| `gap-8` | 32px | Major sections |

### Component Padding

```tsx
// Card/Section
className="p-6"  // Standard card padding

// Buttons
className="px-3 py-1.5"  // Small button
className="px-4 py-2"    // Standard button

// Inputs
className="px-0 py-2"    // Underline input
className="px-3 py-2"    // Boxed input (modals only)

// List items
className="px-2 py-1"    // Compact
className="px-3 py-2"    // Standard
```

### Page Layout Spacing

```tsx
// Page container
className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6"

// Full width pages (Records, Vault)
className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6"

// Section spacing
className="space-y-1"   // Between stacked cards (Settings)
className="space-y-4"   // Between form fields
className="space-y-6"   // Between major sections
```

---

## 5. Layout Patterns

### Page Structure

```tsx
// Standard page layout (Settings, Billing)
<div className="h-full overflow-y-auto bg-background">
  <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
    {/* Page description */}
    <p className="text-sm font-normal tracking-tighter text-muted-foreground mb-6">
      Page description here
    </p>
    
    {/* Content sections */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-1"
    >
      {/* Sections go here */}
    </motion.div>
  </div>
</div>
```

### Full-Width Page (Records, Vault)

```tsx
<div className="h-full overflow-y-auto bg-background">
  <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-6">
    {/* Description */}
    <p className="text-sm font-normal tracking-tighter mb-6 text-muted-foreground">
      Description
    </p>
    
    {/* Content */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Content */}
    </motion.div>
  </div>
</div>
```

### Grid Layouts

```tsx
// 3-column grid (Vault folders)
className="grid md:grid-cols-3 gap-1"

// 2-column grid
className="grid md:grid-cols-2 gap-4"

// Responsive list
className="space-y-1"
```

---

## 6. Component Patterns

### Section Card (Settings Pattern)

```tsx
<div className="p-6 border bg-card border-card">
  {/* Header with icon */}
  <div className="flex items-center gap-3 mb-4">
    <IconComponent className="w-5 h-5 text-foreground" />
    <h2 className="text-lg font-normal tracking-tighter text-foreground">
      Section Title
    </h2>
  </div>
  
  {/* Content */}
  <div className="space-y-4">
    {/* Form fields or content */}
  </div>
</div>
```

### List Item with Action

```tsx
<div className="flex items-center justify-between py-3 border-b border-border">
  <div className="flex items-center gap-3">
    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
      <Icon className="w-4 h-4 text-muted-foreground" />
    </div>
    <div>
      <p className="text-sm font-normal tracking-tighter text-foreground">
        Item Title
      </p>
      <p className="text-xs font-normal tracking-tighter text-muted-foreground">
        Subtitle or description
      </p>
    </div>
  </div>
  <button className="text-sm font-normal tracking-tighter text-muted-foreground hover:text-foreground transition-colors">
    Action
  </button>
</div>
```

### Empty State

```tsx
<div className="text-center py-12">
  <Icon className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
  <p className="text-sm font-normal tracking-tighter text-muted-foreground">
    No items yet
  </p>
</div>
```

---

## 7. Input Patterns

### Underline Input (DEFAULT - use everywhere)

```tsx
<div>
  <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
    Label
  </label>
  <input
    type="text"
    value={value}
    onChange={(e) => setValue(e.target.value)}
    placeholder="Placeholder text"
    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
  />
</div>
```

### Boxed Input (ONLY in modals)

```tsx
<input
  type="text"
  className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground"
/>
```

### Search Input

```tsx
<div className="relative w-full md:w-[calc(33.333%-2px)]">
  <input
    type="text"
    placeholder="Find in vault..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-tighter focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder:text-muted-foreground"
  />
  <div className="absolute inset-y-0 left-0 flex items-center pl-3">
    <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"/>
      <path d="M21 21l-4.35-4.35"/>
    </svg>
  </div>
</div>
```

### Checkbox

```tsx
<label className="flex items-center gap-3 cursor-pointer">
  <input 
    type="checkbox"
    checked={checked}
    onChange={(e) => setChecked(e.target.checked)}
    className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
  />
  <span className="text-sm font-normal tracking-tighter text-foreground">
    Checkbox label
  </span>
</label>
```

### Radio Button

```tsx
<label className="flex items-center gap-3 cursor-pointer">
  <input 
    type="radio" 
    name="group-name" 
    checked={selected === 'option1'}
    onChange={() => setSelected('option1')}
    className="w-4 h-4 focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
  />
  <span className="text-sm font-normal tracking-tighter text-foreground">
    Radio option
  </span>
</label>
```

---

## 8. Button Patterns

### Primary Button (filled)

```tsx
<button 
  onClick={handleClick}
  disabled={isDisabled}
  className="px-4 py-2 text-sm transition-colors font-normal tracking-tighter disabled:opacity-50 disabled:cursor-not-allowed bg-foreground text-background hover:bg-foreground/90"
>
  Button Text
</button>
```

### Secondary Button (ghost/outline)

```tsx
<button
  onClick={handleClick}
  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-foreground bg-muted border-border hover:bg-accent"
>
  Cancel
</button>
```

### Text Button (no background)

```tsx
<button 
  onClick={handleClick}
  className="text-sm font-normal tracking-tighter transition-colors text-foreground hover:text-muted-foreground"
>
  Change password
</button>
```

### Destructive Button

```tsx
<button
  onClick={handleDelete}
  className="px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors rounded-sm bg-red-600 text-white hover:bg-red-700"
>
  Delete
</button>
```

### Icon Button

```tsx
<button 
  onClick={handleClick}
  className="p-1 transition-colors hover:bg-accent"
>
  <X className="w-5 h-5 text-muted-foreground" />
</button>
```

### Button with Icon

```tsx
<button
  onClick={handleClick}
  className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-tighter transition-colors bg-foreground text-background hover:bg-foreground/90"
>
  <Icon className="w-3.5 h-3.5" />
  Button Text
</button>
```

---

## 9. Modal & Dialog Patterns

### Standard Modal

```tsx
<AnimatePresence>
  {isOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        onClick={onClose} 
        className="absolute inset-0 bg-black/50" 
      />
      
      {/* Modal content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        exit={{ opacity: 0, scale: 0.95 }} 
        onClick={(e) => e.stopPropagation()} 
        className="relative z-10 w-full max-w-md p-6 bg-background"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-normal tracking-tighter text-foreground">
            Modal Title
          </h2>
          <button 
            onClick={onClose}
            className="p-1 transition-colors hover:bg-accent"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4">
          {/* Modal content */}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 pt-4">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-foreground bg-muted border-border hover:bg-accent"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors bg-foreground text-background hover:bg-foreground/90"
          >
            Confirm
          </button>
        </div>
      </motion.div>
    </div>
  )}
</AnimatePresence>
```

### Confirm Delete Modal (use component)

```tsx
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';

<ConfirmDeleteModal
  isOpen={deleteModalState.isOpen}
  onClose={() => setDeleteModalState({ isOpen: false, id: null, name: '' })}
  onConfirm={handleConfirmDelete}
  title="Delete Item"
  description="This action cannot be undone."
  itemName={deleteModalState.name}
  confirmLabel="Delete"
/>
```

---

## 10. Card & Section Patterns

### Settings Section Card

```tsx
<div className="p-6 border bg-card border-card">
  <div className="flex items-center gap-3 mb-4">
    <Icon className="w-5 h-5 text-foreground" />
    <h2 className="text-lg font-normal tracking-tighter text-foreground">
      Section Title
    </h2>
  </div>
  <div className="space-y-4">
    {/* Content */}
  </div>
</div>
```

### Folder/Item Card (Vault)

```tsx
<div
  onClick={() => handleSelect(item)}
  className={cn(
    "p-4 border cursor-pointer transition-all",
    "bg-card border-card hover:border-foreground/20"
  )}
>
  <div className="flex items-center gap-3">
    <Icon className="w-5 h-5 text-muted-foreground" />
    <div className="flex-1 min-w-0">
      <p className="text-sm font-normal tracking-tighter text-foreground truncate">
        {item.name}
      </p>
      <p className="text-xs font-normal tracking-tighter text-muted-foreground">
        {item.count} items
      </p>
    </div>
    <button
      onClick={(e) => handleMenu(e, item.id)}
      className="p-1 transition-colors hover:bg-accent"
    >
      <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
    </button>
  </div>
</div>
```

### Tab Navigation (Records)

```tsx
<div className="flex items-center gap-1 mb-6">
  {tabs.map((tab) => (
    <button
      key={tab.id}
      onClick={() => setActiveTab(tab.id)}
      className={cn(
        "px-3 py-1.5 text-xs font-normal tracking-tighter transition-colors",
        activeTab === tab.id
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground hover:bg-accent"
      )}
    >
      {tab.label}
    </button>
  ))}
</div>
```

---

## 11. Navigation Patterns

### Sidebar Navigation Item

```tsx
<button
  onClick={() => setCurrentRoute(route)}
  className={cn(
    "w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors",
    isActive
      ? "bg-accent text-foreground"
      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
  )}
>
  <Icon className="w-4 h-4" />
  <span className="text-sm font-normal tracking-tighter">
    {label}
  </span>
</button>
```

### Profile Menu Item

```tsx
<button
  onClick={handleClick}
  className="w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-2 py-1 text-left text-xs font-normal tracking-tighter rounded-lg hover:bg-accent hover:text-foreground text-muted-foreground transition-all"
>
  <Icon className="w-3.5 h-3.5" />
  Label
</button>
```

### Dropdown Menu

```tsx
<div className="absolute top-full right-0 mt-1 min-w-[160px] p-1.5 border shadow-lg bg-popover border-border">
  <button
    onClick={handleOption1}
    className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-normal tracking-tighter text-left transition-colors hover:bg-accent"
  >
    <Icon className="w-3.5 h-3.5" />
    Option 1
  </button>
  <button
    onClick={handleOption2}
    className="w-full flex items-center gap-2 px-2 py-1.5 text-xs font-normal tracking-tighter text-left transition-colors hover:bg-accent text-red-600"
  >
    <Trash2 className="w-3.5 h-3.5" />
    Delete
  </button>
</div>
```

---

## 12. Animation Patterns

### Page/Section Enter

```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {/* Content */}
</motion.div>
```

### Modal Enter/Exit

```tsx
<motion.div 
  initial={{ opacity: 0, scale: 0.95 }} 
  animate={{ opacity: 1, scale: 1 }} 
  exit={{ opacity: 0, scale: 0.95 }} 
>
  {/* Modal content */}
</motion.div>
```

### Toast Notification

```tsx
<motion.div
  initial={{ opacity: 0, y: 50 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: 50 }}
  className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background"
>
  <Check className="w-4 h-4" />
  <span className="text-sm font-normal tracking-tighter">{message}</span>
</motion.div>
```

### Sidebar Collapse

```tsx
<motion.div 
  initial={false}
  animate={{ 
    width: collapsed ? 52 : 280,
    minWidth: collapsed ? 52 : 280
  }}
  transition={{ 
    type: "spring",
    stiffness: 300,
    damping: 30
  }}
>
  {/* Sidebar */}
</motion.div>
```

---

## 13. Icon Usage

### Icon Library

Use **Phosphor Icons, Regular** (`@phosphor-icons/react`) throughout the
workspace. Do not mix interface icon families. Brand marks and document-provider
logos remain their original assets. Server components use the package's
`dist/ssr` exports.

### Icon Sizing

| Size | Class | Usage |
|------|-------|-------|
| Tiny | `w-3 h-3` | Inline with micro text |
| Small | `w-3.5 h-3.5` | Buttons, menu items |
| Default | `w-4 h-4` | Standard icons |
| Medium | `w-5 h-5` | Section headers |
| Large | `w-6 h-6` | Empty states |
| XL | `w-8 h-8` | Major empty states |

### Icon Weight

The root `IconContext` sets `weight="regular"`; retain existing size classes.
Phosphor draws its outline shapes as filled paths, so do not apply Lucide-style
stroke overrides or `stroke-current`. Only conventional solid state indicators
(the stop square and selected radio dot) use `weight="fill"`.
Right-side panel controls mirror `SidebarSimple`; left-side controls do not.

### Icon Color

```tsx
// Default
className="text-muted-foreground"

// Active/Primary
className="text-foreground"

// Destructive
className="text-red-600 dark:text-red-400"

// Success
className="text-green-600 dark:text-green-400"
```

---

## 14. Anti-Patterns (NEVER DO)

### Layout

- ❌ **Sidebar + content layouts** for settings pages (use stacked sections)
- ❌ **Nested cards inside cards** (max 1 level of nesting)
- ❌ **More than 3 hierarchy levels** in one view
- ❌ **Full-width content** (always use max-w-4xl or max-w-7xl with mx-auto)

### Colors

- ❌ **Blue anywhere** - not for links, buttons, or anything
- ❌ **Gradients on UI elements** (only agent avatars)
- ❌ **Saturated background colors** (only for tiny accents)
- ❌ **Multiple accent colors in one view**

### Typography

- ❌ **font-medium or font-semibold** (always use `font-normal`)
- ❌ **Missing `tracking-tighter`** on any text
- ❌ **Different fonts** except for code blocks

### Inputs

- ❌ **Borders around text areas** in main content
- ❌ **Boxed inputs** outside of modals
- ❌ **Ring focus states** (use border-color change)
- ❌ **Rounded inputs** (use square or barely rounded)

### Buttons

- ❌ **Filled colored buttons** (except primary action)
- ❌ **Multiple primary buttons** in one section
- ❌ **Buttons with shadows**
- ❌ **Rounded-full buttons** for actions

### General

- ❌ **Hover shadows** on cards
- ❌ **Elevation/z-index overuse**
- ❌ **Thick borders** (1px max)
- ❌ **Demo/mock functionality** unless explicitly requested

---

## 15. Component Examples

### Complete Settings Section

```tsx
// From Settings.tsx - EXACT pattern to follow
<div className="p-6 border bg-card border-card">
  <div className="flex items-center gap-3 mb-4">
    <User className="w-5 h-5 text-foreground" />
    <h2 className="text-lg font-normal tracking-tighter text-foreground">
      Profile
    </h2>
  </div>
  <div className="space-y-4">
    <div>
      <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
        Display Name
      </label>
      <input
        type="text"
        value={localProfile.displayName}
        onChange={(e) => updateProfile({ displayName: e.target.value })}
        placeholder="Your name"
        className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
      />
    </div>
  </div>
</div>
```

### Complete Checkbox Section

```tsx
// From Settings.tsx - Notifications section
<div className="p-6 border bg-card border-card">
  <div className="flex items-center gap-3 mb-4">
    <Bell className="w-5 h-5 text-foreground" />
    <h2 className="text-lg font-normal tracking-tighter text-foreground">
      Notifications
    </h2>
  </div>
  <div className="space-y-3">
    <label className="flex items-center gap-3 cursor-pointer">
      <input 
        type="checkbox"
        checked={notifications.emailTaskCompletions}
        onChange={(e) => updateNotifications({ emailTaskCompletions: e.target.checked })}
        className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
      />
      <span className="text-sm font-normal tracking-tighter text-foreground">
        Email notifications for task completions
      </span>
    </label>
  </div>
</div>
```

### Complete Save Button

```tsx
// From Settings.tsx - Save changes pattern
<div className="pt-4 flex items-center gap-4">
  <button 
    onClick={handleSaveChanges}
    disabled={isSaving || !hasUnsavedChanges}
    className="px-4 py-2 text-sm transition-colors font-normal tracking-tighter disabled:opacity-50 disabled:cursor-not-allowed bg-foreground text-background hover:bg-foreground/90"
  >
    {isSaving ? 'Saving...' : 'Save Changes'}
  </button>
  {hasUnsavedChanges && (
    <span className="text-xs font-normal tracking-tighter text-muted-foreground">
      You have unsaved changes
    </span>
  )}
</div>
```

---

## Quick Reference

### Essential Classes

```tsx
// Text
"text-sm font-normal tracking-tighter text-foreground"
"text-sm font-normal tracking-tighter text-muted-foreground"
"text-xs font-normal tracking-tighter"

// Cards
"p-6 border bg-card border-card"

// Inputs (underline)
"w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"

// Primary button
"px-4 py-2 text-sm transition-colors font-normal tracking-tighter disabled:opacity-50 bg-foreground text-background hover:bg-foreground/90"

// Secondary button
"px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-foreground bg-muted border-border hover:bg-accent"

// Page container
"h-full overflow-y-auto bg-background"
"w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6"

// Animation
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.3 }}
```

---

**Last updated:** January 25, 2026
**Version:** 1.0.0
