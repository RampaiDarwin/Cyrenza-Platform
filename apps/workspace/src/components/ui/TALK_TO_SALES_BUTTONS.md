# Talk to Sales Button Components

## Overview
Enhanced "Talk to Sales" button components with improved animations, better user experience, and multiple variants for different use cases.

## Components

### 1. TalkToSalesButton (Main Component)
The primary button with smooth animations and customizable options.

```tsx
import { TalkToSalesButton } from '@/components/ui/talk-to-sales-button';

// Basic usage
<TalkToSalesButton />

// With custom props
<TalkToSalesButton 
  variant="outline" 
  size="lg" 
  href="/custom-sales-page"
  showIcon={true}
/>

// With click handler (no navigation)
<TalkToSalesButton 
  onClick={() => console.log('Custom action')}
  href={null}
/>
```

**Props:**
- `variant`: "default" | "outline" | "ghost"
- `size`: "default" | "sm" | "lg"
- `className`: string
- `showIcon`: boolean (default: true)
- `href`: string (default: "/talk-to-sales")
- `onClick`: () => void

### 2. TalkToSalesButtonCompact
Smaller button perfect for navigation bars and inline use.

```tsx
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button';

<TalkToSalesButtonCompact />
<TalkToSalesButtonCompact onClick={handleClick} />
```

### 3. TalkToSalesButtonCTA
Premium call-to-action button with enhanced styling and glow effects.

```tsx
import { TalkToSalesButtonCTA } from '@/components/ui/talk-to-sales-button';

<TalkToSalesButtonCTA />
<TalkToSalesButtonCTA onClick={handleClick} />
```

## Features

### Visual Enhancements
- **Smooth Hover Animations**: Scale effects and shadow transitions
- **Gradient Backgrounds**: Beautiful color transitions
- **Shine Effects**: Subtle light animations across the button
- **Icon Animations**: Phone and message icons with transitions
- **Text Sliding**: Dynamic text changes on hover

### Technical Features
- **React Router Integration**: Automatic navigation with Link component
- **TypeScript Support**: Proper type definitions for all props
- **Customizable Variants**: Multiple styling options
- **Accessibility**: Proper ARIA attributes and keyboard navigation
- **Performance Optimized**: Efficient animations with CSS transforms

## Usage Examples

### Hero Section
```tsx
<div className="text-center">
  <h1>Transform Your Business</h1>
  <p>Ready to get started?</p>
  <TalkToSalesButtonCTA />
</div>
```

### Navigation Bar
```tsx
<nav className="flex items-center justify-between">
  <Logo />
  <div className="flex items-center gap-4">
    <NavLinks />
    <TalkToSalesButtonCompact />
  </div>
</nav>
```

### Pricing Cards
```tsx
<div className="pricing-card">
  <h3>Enterprise Plan</h3>
  <p>Custom pricing</p>
  <TalkToSalesButton size="default" />
</div>
```

## Styling Customization

The buttons use CSS variables and Tailwind classes for easy customization:

```tsx
// Custom styling
<TalkToSalesButton 
  className="my-custom-class" 
  style={{ '--custom-color': '#your-color' }}
/>
```

## Migration from Old Button

**Before:**
```tsx
<Link to="/talk-to-sales" className="bg-black text-white px-6 py-3 rounded-md">
  Talk to Sales Team
</Link>
```

**After:**
```tsx
<TalkToSalesButton />
```

## Browser Support
- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

All modern browsers with CSS Grid and CSS Custom Properties support.
