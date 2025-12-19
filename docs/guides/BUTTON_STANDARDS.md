# Button Design System - Cyrenza Platform

## Button Consistency Standards

This document outlines the standardized button system to ensure consistency across the entire Cyrenza platform.

## Component Usage

All buttons should use the `Button` component from `@/components/ui/button` with the following variants:

### Button Variants

#### 1. **Primary Actions** (default)
```tsx
<Button>Primary Action</Button>
<Button className="flex items-center gap-2">
  <Plus size={16} />
  Create New
</Button>
```
- **Use for**: Main actions, form submissions, primary CTAs
- **Colors**: Blue background with white text
- **Size**: Standard height (h-10), standard padding

#### 2. **Secondary Actions** (outline)
```tsx
<Button variant="outline">Secondary Action</Button>
<Button variant="outline" className="flex items-center gap-2">
  <Filter size={16} />
  Filter
</Button>
```
- **Use for**: Secondary actions, filters, cancel buttons
- **Colors**: White background with gray border and text
- **Size**: Standard height (h-10), standard padding

#### 3. **Icon-Only Buttons** (ghost + icon)
```tsx
<Button variant="ghost" size="icon">
  <Settings size={16} />
</Button>
```
- **Use for**: Utility actions, toolbar buttons, minimal actions
- **Colors**: Transparent background, gray text, hover effects
- **Size**: Square (h-10 w-10)

#### 4. **Action Cards** (outline + custom sizing)
```tsx
<Button 
  variant="outline"
  className="flex flex-col items-center gap-2 h-auto p-4"
>
  <Plus size={16} />
  <span>New Task</span>
</Button>
```
- **Use for**: Quick action tiles, feature cards
- **Colors**: White background with border
- **Size**: Custom height with generous padding

#### 5. **Menu/Dropdown Items** (ghost)
```tsx
<Button variant="ghost" className="w-full justify-start">
  <Icon className="h-4 w-4 mr-3" />
  Menu Item
</Button>
```
- **Use for**: Dropdown menu items, navigation
- **Colors**: Transparent with hover effects
- **Size**: Full width, left-aligned content

## Size Standards

### Default Sizes
- **default**: `h-10 px-4 py-2` - Standard buttons
- **sm**: `h-9 px-3` - Compact buttons  
- **lg**: `h-11 px-8` - Large buttons
- **icon**: `h-10 w-10` - Square icon buttons
- **icon-sm**: `h-8 w-8` - Small icon buttons

### Custom Sizing
For special cases, use className overrides:
```tsx
<Button className="h-auto p-4">Custom sized button</Button>
```

## Color Standards

### Hover States
All buttons include consistent hover states:
- Primary: Darker blue background
- Outline: Light gray background
- Ghost: Light gray background

### Focus States
All buttons include keyboard focus indicators with ring styling.

## Icon Guidelines

### Icon Sizes
- **Standard buttons**: 16px icons
- **Small buttons**: 14px icons
- **Large buttons**: 18px icons

### Icon Placement
- **With text**: Use gap-2 for spacing
- **Icon-only**: Center the icon

## Implementation Checklist

When adding new buttons, ensure:

- [ ] Uses the `Button` component from `@/components/ui/button`
- [ ] Appropriate variant is selected based on action priority
- [ ] Consistent sizing using predefined size props
- [ ] Icons are properly sized and spaced
- [ ] Hover and focus states are preserved
- [ ] Accessibility considerations (proper labels, keyboard navigation)

## Examples by Section

### Dashboard Header
```tsx
// Primary action
<Button>Quick Action</Button>

// Filter/utility buttons
<Button variant="outline">Filter</Button>

// Icon-only buttons
<Button variant="ghost" size="icon">
  <Settings size={16} />
</Button>
```

### Quick Actions
```tsx
<Button 
  variant="outline"
  className="flex flex-col items-center gap-2 h-auto p-4"
>
  <Plus size={16} />
  New Task
</Button>
```

### Activity Controls
```tsx
<Button variant="ghost" size="icon">
  <RefreshCw size={16} />
</Button>
```

This standardization ensures:
- Visual consistency across the platform
- Predictable user interactions
- Easier maintenance and updates
- Better accessibility compliance
