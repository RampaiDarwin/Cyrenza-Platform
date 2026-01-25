# Storybook Setup Guide

**Cyrenza Workspace Component Library**

---

## Overview

Storybook is recommended for documenting and testing UI components in isolation. This guide provides instructions for setting up Storybook in the Cyrenza Workspace.

---

## Quick Start

### Installation

From the workspace root, run:

```bash
cd apps/workspace
npx storybook@latest init --type react_vite
```

This will:
- Install Storybook dependencies
- Create `.storybook/` configuration folder
- Add example stories

### Configuration

After installation, update `.storybook/preview.ts` to include Cyrenza styles:

```typescript
// .storybook/preview.ts
import type { Preview } from '@storybook/react';
import '../src/index.css';
import '../src/styles/tokens.css';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#FFFFFF' },
        { name: 'dark', value: '#0A0A0A' },
      ],
    },
  },
  decorators: [
    (Story, context) => {
      const isDark = context.globals.backgrounds?.value === '#0A0A0A';
      return (
        <div className={isDark ? 'dark' : ''}>
          <div className="bg-background text-foreground p-4">
            <Story />
          </div>
        </div>
      );
    },
  ],
};

export default preview;
```

### Running Storybook

```bash
cd apps/workspace
npm run storybook
```

This will start Storybook at `http://localhost:6006`

---

## Priority Components for Stories

Create stories for these components first:

### 1. Button (`components/ui/button.tsx`)

```typescript
// src/stories/Button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../components/ui/button';

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Primary Button',
    variant: 'default',
  },
};

export const Destructive: Story = {
  args: {
    children: 'Delete',
    variant: 'destructive',
  },
};

export const Outline: Story = {
  args: {
    children: 'Outline',
    variant: 'outline',
  },
};

export const Ghost: Story = {
  args: {
    children: 'Ghost',
    variant: 'ghost',
  },
};

export const Small: Story = {
  args: {
    children: 'Small',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    children: 'Large',
    size: 'lg',
  },
};
```

### 2. Input (`components/ui/input.tsx`)

```typescript
// src/stories/Input.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Input } from '../components/ui/input';

const meta: Meta<typeof Input> = {
  title: 'UI/Input',
  component: Input,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: 'Enter text...',
  },
};

export const WithValue: Story = {
  args: {
    value: 'Hello World',
  },
};

export const Disabled: Story = {
  args: {
    placeholder: 'Disabled input',
    disabled: true,
  },
};
```

### 3. Card Pattern

```typescript
// src/stories/Card.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';

const Card = ({ title, description }: { title: string; description: string }) => (
  <div className="bg-card border border-border rounded-lg p-4 max-w-sm">
    <h3 className="text-foreground font-medium tracking-tighter">{title}</h3>
    <p className="text-muted-foreground text-sm mt-1">{description}</p>
  </div>
);

const meta: Meta<typeof Card> = {
  title: 'Patterns/Card',
  component: Card,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Card Title',
    description: 'This is a card description with secondary text styling.',
  },
};
```

### 4. Dialog (`components/ui/dotted-dialog.tsx`)

```typescript
// src/stories/Dialog.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dotted-dialog';
import { Button } from '../components/ui/button';

const meta: Meta<typeof Dialog> = {
  title: 'UI/Dialog',
  component: Dialog,
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open Dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dialog Title</DialogTitle>
          <DialogDescription>
            This is the dialog description. It provides additional context.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-foreground">Dialog content goes here.</p>
        </div>
      </DialogContent>
    </Dialog>
  ),
};
```

---

## Story Organization

Structure stories to match component organization:

```
src/stories/
├── UI/
│   ├── Button.stories.tsx
│   ├── Input.stories.tsx
│   ├── Textarea.stories.tsx
│   ├── Select.stories.tsx
│   ├── Dialog.stories.tsx
│   ├── Alert.stories.tsx
│   └── Badge.stories.tsx
├── Patterns/
│   ├── Card.stories.tsx
│   ├── SidebarItem.stories.tsx
│   └── FormField.stories.tsx
└── Workspace/
    ├── ChatMessage.stories.tsx
    └── AgentAvatar.stories.tsx
```

---

## Testing in Storybook

### Theme Testing

All stories should be tested in both light and dark modes using the Storybook backgrounds toolbar.

### Accessibility Testing

Install the accessibility addon:

```bash
npm install @storybook/addon-a11y --save-dev
```

Add to `.storybook/main.ts`:

```typescript
const config: StorybookConfig = {
  // ...
  addons: [
    '@storybook/addon-a11y',
    // ... other addons
  ],
};
```

### Visual Regression

Consider adding Chromatic for visual regression testing:

```bash
npm install chromatic --save-dev
```

---

## Design Token Documentation in Storybook

Create a documentation page for design tokens:

```typescript
// src/stories/DesignTokens.mdx
import { Meta, ColorPalette, ColorItem } from '@storybook/blocks';

<Meta title="Design System/Tokens" />

# Design Tokens

## Background Colors

<ColorPalette>
  <ColorItem title="Background" colors={{ light: '#FFFFFF', dark: '#0A0A0A' }} />
  <ColorItem title="Card" colors={{ light: '#FFFFFF', dark: '#0A0A0A' }} />
  <ColorItem title="Muted" colors={{ light: '#F5F5F5', dark: '#262626' }} />
  <ColorItem title="Accent" colors={{ light: '#F5F5F5', dark: '#262626' }} />
</ColorPalette>

## Text Colors

<ColorPalette>
  <ColorItem title="Foreground" colors={{ light: '#0A0A0A', dark: '#FAFAFA' }} />
  <ColorItem title="Muted Foreground" colors={{ light: '#737373', dark: '#A3A3A3' }} />
</ColorPalette>

## Border Colors

<ColorPalette>
  <ColorItem title="Border" colors={{ light: '#E5E5E5', dark: '#262626' }} />
</ColorPalette>
```

---

## Integration with CI/CD

Add Storybook build to your CI pipeline:

```yaml
# Example GitHub Actions workflow
name: Storybook

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - run: pnpm install
      - run: cd apps/workspace && pnpm build-storybook
```

---

## Resources

- [Storybook Documentation](https://storybook.js.org/docs)
- [Storybook for Vite](https://storybook.js.org/docs/builders/vite)
- [Design Tokens](./design-tokens.md)
- [Component Guidelines](./component-guidelines.md)
