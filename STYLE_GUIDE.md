# Style Guide

Frontend coding conventions, component naming, CSS/JSX rules, and TypeScript standards for Cyrenza Platform.

---

## Table of Contents

- [Design Philosophy](#design-philosophy)
- [TypeScript Guidelines](#typescript-guidelines)
- [React Guidelines](#react-guidelines)
- [Styling Guidelines](#styling-guidelines)
- [Naming Conventions](#naming-conventions)
- [File Organization](#file-organization)
- [Code Formatting](#code-formatting)
- [Comments and Documentation](#comments-and-documentation)

---

## Design Philosophy

### Minimalist Principles

Cyrenza follows a **minimal, canvas-based design** inspired by Notion and Linear:

1. **Clean & Simple**: White canvas, minimal distractions
2. **Compact Components**: Never big and bulky
3. **Contextual Tools**: Actions appear when needed (hover, `/` command, right-click)
4. **Breathing Room**: 80% width/height content layout, centered with margins
5. **Borderless**: Clean text inputs without boxes or borders

### Color Palette

```css
/* Primary Colors */
Black:      #000000
White:      #FFFFFF

/* Text & UI Grays */
Gray-600:   #6B7280  /* Primary text */
Gray-400:   #9CA3AF  /* Secondary text */
Gray-300:   #D1D5DB  /* Borders, dividers */
Gray-200:   #E5E7EB  /* Subtle backgrounds */
Gray-100:   #F3F4F6  /* Very subtle backgrounds */

/* Accent Colors (Use Sparingly) */
- Only for: Tags, highlights, database properties
- Avoid: Blue accents (strictly prohibited unless explicitly required)
```

### Typography

```css
/* Font Stack */
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

/* Font Sizes (Tailwind Classes) */
text-xs:    0.75rem   /* 12px */
text-sm:    0.875rem  /* 14px */
text-base:  1rem      /* 16px - Body text */
text-lg:    1.125rem  /* 18px */
text-xl:    1.25rem   /* 20px */
text-2xl:   1.5rem    /* 24px - Section titles */
text-3xl:   1.875rem  /* 30px */
text-4xl:   2.25rem   /* 36px - Page titles */
text-5xl:   3rem      /* 48px - Hero text */

/* Font Weights */
font-normal:   400  /* Body text */
font-medium:   500  /* Emphasis */
font-semibold: 600  /* Headings */
font-bold:     700  /* Strong emphasis */
```

---

## TypeScript Guidelines

### Types Over Interfaces (Prefer Types)

```typescript
// ✅ Good - Use type for most cases
type User = {
  id: string;
  name: string;
  email: string;
};

// ✅ Good - Use interface for extendable objects
interface AIEmployeeDetails {
  id: string;
  name: string;
  title: string;
}

interface ExtendedAIEmployee extends AIEmployeeDetails {
  department: string;
}
```

### Avoid `any`

```typescript
// ❌ Bad
function processData(data: any) {
  return data.value;
}

// ✅ Good
function processData(data: { value: string }): string {
  return data.value;
}

// ✅ Better - Generic
function processData<T extends { value: string }>(data: T): string {
  return data.value;
}
```

### Use Type Inference

```typescript
// ❌ Bad - Unnecessary type annotation
const count: number = 5;
const name: string = "Cyrenza";

// ✅ Good - Let TypeScript infer
const count = 5;
const name = "Cyrenza";

// ✅ Good - Explicit when needed
const data: APIResponse<User> = await fetchUser();
```

### Define Props Interfaces

```typescript
// ✅ Good - Clear prop types
interface TaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
  onDelete?: (id: string) => void;  // Optional prop
  className?: string;
}

export const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  onComplete, 
  onDelete,
  className 
}) => {
  // Component logic
};
```

### Use Enums for Constants

```typescript
// ✅ Good
enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

// ✅ Also good - Union type
type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed';
```

---

## React Guidelines

### Functional Components Only

```typescript
// ❌ Bad - Class component
class TaskCard extends React.Component {
  render() {
    return <div>Task</div>;
  }
}

// ✅ Good - Functional component
export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  return <div>{task.title}</div>;
};
```

### Use Hooks

```typescript
// ✅ Good - useState
const [count, setCount] = useState(0);

// ✅ Good - useEffect
useEffect(() => {
  fetchData();
}, []);

// ✅ Good - Custom hooks
const { data, isLoading } = useHomeQueries();
```

### Prop Destructuring

```typescript
// ❌ Bad
export const TaskCard: React.FC<TaskCardProps> = (props) => {
  return <div>{props.task.title}</div>;
};

// ✅ Good
export const TaskCard: React.FC<TaskCardProps> = ({ task, onComplete }) => {
  return (
    <div onClick={() => onComplete(task.id)}>
      {task.title}
    </div>
  );
};
```

### Conditional Rendering

```typescript
// ❌ Bad
{isLoading ? <Spinner /> : null}

// ✅ Good
{isLoading && <Spinner />}

// ✅ Good - Multiple conditions
{isLoading ? (
  <Spinner />
) : error ? (
  <Error message={error.message} />
) : (
  <Content data={data} />
)}
```

### Event Handlers

```typescript
// ❌ Bad - Inline function in render
<button onClick={() => console.log('clicked')}>Click</button>

// ✅ Good - Named function
const handleClick = () => {
  console.log('clicked');
};

<button onClick={handleClick}>Click</button>

// ✅ Good - With parameters
const handleTaskComplete = (taskId: string) => {
  completeTask(taskId);
};

<button onClick={() => handleTaskComplete(task.id)}>Complete</button>
```

### Component Organization

```typescript
// ✅ Recommended order
import React, { useState, useEffect } from 'react';
import { ExternalLib } from 'external-lib';
import { InternalComponent } from '@/components';
import { useCustomHook } from '@/hooks';
import { API_CONSTANT } from '@/utils/constants';
import type { TaskProps } from '@/types';

interface TaskCardProps {
  task: Task;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  // 1. Hooks
  const [isExpanded, setIsExpanded] = useState(false);
  const { data } = useCustomHook();
  
  // 2. Event handlers
  const handleExpand = () => {
    setIsExpanded(!isExpanded);
  };
  
  // 3. Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // 4. Helper functions
  const formatDate = (date: Date) => {
    return date.toLocaleDateString();
  };
  
  // 5. Render
  return (
    <div onClick={handleExpand}>
      {/* JSX */}
    </div>
  );
};
```

---

## Styling Guidelines

### Tailwind CSS Utility Classes

```typescript
// ✅ Good - Utility classes
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm">
  <h2 className="text-lg font-semibold text-gray-900">Title</h2>
  <button className="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800">
    Action
  </button>
</div>

// ❌ Bad - Inline styles
<div style={{ display: 'flex', padding: '16px', background: 'white' }}>
  <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Title</h2>
</div>
```

### Component-Specific Classes

```typescript
// ✅ Good - Use Tailwind utilities
<div className="task-card"> {/* ❌ Avoid custom classes */}

// ✅ Better
<div className="flex flex-col gap-4 p-6 bg-white rounded-lg">
```

### Conditional Classes

```typescript
// ✅ Good - clsx/cn utility
import { cn } from '@/utils/cn';

<div className={cn(
  "px-4 py-2 rounded-md",
  isActive && "bg-black text-white",
  !isActive && "bg-gray-100 text-gray-600"
)}>
```

### Responsive Design

```typescript
// ✅ Good - Mobile-first approach
<div className="
  flex flex-col gap-2      /* Mobile */
  md:flex-row md:gap-4     /* Tablet */
  lg:gap-6                 /* Desktop */
">
```

### Layout Patterns

```typescript
// ✅ Page Layout (80% width, centered)
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
  {/* Content */}
</div>

// ✅ Card Component
<div className="bg-white rounded-lg shadow-sm p-6">
  {/* Card content */}
</div>

// ✅ Input (borderless with bottom border)
<input
  className="w-full border-0 border-b border-gray-300 focus:border-gray-500 focus:ring-0"
  placeholder="Enter text"
/>
```

---

## Naming Conventions

### Files and Folders

```
Components:     PascalCase.tsx         TaskExecutionBlock.tsx
Hooks:          camelCase.ts           useHomeQueries.ts
Utils:          camelCase.ts           apiClient.ts
Types:          PascalCase.ts          AIEmployeeTypes.ts
Constants:      camelCase.ts           routes.ts
Services:       camelCase.service.ts   home.service.ts
Stores:         camelCase.ts           uiStore.ts
```

### Variables and Functions

```typescript
// Variables: camelCase
const userName = "John";
const isActive = true;
const taskCount = 10;

// Functions: camelCase, verb-first
function fetchUserData() {}
function handleClick() {}
function validateEmail() {}

// Booleans: is/has/should prefix
const isLoading = false;
const hasPermission = true;
const shouldRender = true;

// Constants: UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.cyrenza.com';
const MAX_RETRIES = 3;
const DEFAULT_TIMEOUT = 30000;
```

### Components

```typescript
// Components: PascalCase
export const TaskCard: React.FC = () => {};
export const AIEmployeeList: React.FC = () => {};
export const NavigationMenu: React.FC = () => {};

// Component props: PascalCase + Props suffix
interface TaskCardProps {}
interface AIEmployeeListProps {}
```

### Types and Interfaces

```typescript
// Types/Interfaces: PascalCase
type User = {};
interface AIEmployee {}
type APIResponse<T> = {};

// Enums: PascalCase
enum TaskStatus {}
enum UserRole {}
```

---

## File Organization

### Component File Structure

```typescript
// TaskCard.tsx
import React from 'react';
import { cn } from '@/utils';
import type { Task } from '@/types';

// Types/Interfaces
interface TaskCardProps {
  task: Task;
}

// Component
export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  return <div>{task.title}</div>;
};

// Exports at bottom
export default TaskCard;
```

### Index Files

```typescript
// components/index.ts
export { TaskCard } from './TaskCard';
export { AIEmployeeList } from './AIEmployeeList';
export { TaskExecutionBlock } from './TaskExecutionBlock';

// Usage
import { TaskCard, AIEmployeeList } from '@/components';
```

### Folder Structure

```
src/
├── components/
│   ├── ui/                  # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── index.ts
│   ├── layout/              # Layout components
│   ├── tasks/               # Feature-specific components
│   └── index.ts
├── pages/                   # Page components
├── hooks/                   # Custom hooks
├── services/                # API services
├── store/                   # State management
├── types/                   # TypeScript types
├── utils/                   # Utility functions
└── lib/                     # Third-party library configs
```

---

## Code Formatting

### Prettier Configuration

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "arrowParens": "always"
}
```

### ESLint Rules

```json
{
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn"
  }
}
```

### Line Length

- **Maximum**: 100 characters
- **Preferred**: 80 characters
- Break long lines for readability

```typescript
// ❌ Bad - Too long
const veryLongFunctionName = (parameter1: string, parameter2: number, parameter3: boolean, parameter4: string) => {};

// ✅ Good - Broken across lines
const veryLongFunctionName = (
  parameter1: string,
  parameter2: number,
  parameter3: boolean,
  parameter4: string
) => {
  // Function body
};
```

---

## Comments and Documentation

### Component Documentation

```typescript
/**
 * TaskCard Component
 * 
 * Displays a single task with title, description, and actions.
 * Supports expand/collapse functionality and completion tracking.
 * 
 * @example
 * ```tsx
 * <TaskCard 
 *   task={task} 
 *   onComplete={handleComplete}
 *   onDelete={handleDelete}
 * />
 * ```
 */
export const TaskCard: React.FC<TaskCardProps> = ({ task, onComplete }) => {
  // Component logic
};
```

### Function Documentation

```typescript
/**
 * Fetches user data from the API
 * 
 * @param userId - The unique identifier for the user
 * @returns Promise resolving to user data
 * @throws {APIError} When the API request fails
 * 
 * @example
 * ```typescript
 * const user = await fetchUser('user_123');
 * console.log(user.name);
 * ```
 */
async function fetchUser(userId: string): Promise<User> {
  // Function logic
}
```

### Inline Comments

```typescript
// ✅ Good - Explain why, not what
// Delay execution to avoid rate limiting
await sleep(1000);

// ❌ Bad - States the obvious
// Set count to 0
setCount(0);

// ✅ Good - Complex logic explanation
// Calculate compound interest using formula: A = P(1 + r/n)^(nt)
// Where P = principal, r = rate, n = compounds per year, t = time
const amount = principal * Math.pow(1 + rate / compounds, compounds * years);
```

### TODO Comments

```typescript
// TODO: Add error handling for network failures
// TODO(username): Optimize this function for large datasets
// FIXME: This breaks when task list is empty
// HACK: Temporary workaround until API is fixed
// NOTE: This must run before initialization
```

---

## Best Practices Summary

### Do's ✅

- Use TypeScript for all code
- Functional components with hooks
- Tailwind CSS utility classes
- Meaningful variable/function names
- Prop destructuring
- Custom hooks for reusable logic
- Small, focused components (< 300 lines)
- Consistent file organization
- Comments for complex logic

### Don'ts ❌

- No `any` type (use `unknown` if necessary)
- No class components
- No inline styles (use Tailwind)
- No large components (break them down)
- No unused imports/variables
- No console.logs in production
- No hardcoded values (use constants)
- No blue accents (unless explicitly required)

---

*Last updated: October 26, 2025*
