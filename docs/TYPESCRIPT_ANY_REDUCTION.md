# TypeScript `any` Type Reduction Guide

This document provides guidance on reducing the 789 instances of `any` type usage in the Cyrenza Platform codebase.

## Priority Files (Highest `any` Usage)

| File | Count | Priority |
|------|-------|----------|
| `src/services/ui-action-dispatcher.ts` | 45 | HIGH |
| `src/services/cyrenzaApi.ts` | 30 | HIGH |
| `src/services/agents.service.ts` | 16 | MEDIUM |
| `src/services/builder.service.ts` | 15 | MEDIUM |
| `src/types/ui-actions.ts` | 13 | HIGH |
| `src/services/settings.service.ts` | 11 | MEDIUM |
| `src/services/aiCanvasService.ts` | 11 | MEDIUM |
| `src/utils/logger.ts` | 10 | LOW |

## Common Patterns & Fixes

### 1. API Response Types

**Before:**
```typescript
const data = await apiRequest<any>(endpoint);
```

**After:**
```typescript
interface UserResponse {
  id: string;
  name: string;
  email: string;
}
const data = await apiRequest<UserResponse>(endpoint);
```

### 2. Event Handlers

**Before:**
```typescript
const handleChange = (e: any) => {
  setValue(e.target.value);
};
```

**After:**
```typescript
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setValue(e.target.value);
};
```

### 3. Generic Function Parameters

**Before:**
```typescript
function processData(data: any): any {
  return data.map((item: any) => item.value);
}
```

**After:**
```typescript
interface DataItem {
  value: string;
}

function processData<T extends DataItem>(data: T[]): string[] {
  return data.map((item) => item.value);
}
```

### 4. Unknown External Data

**Before:**
```typescript
const parseResponse = (response: any) => {
  return response.data;
};
```

**After:**
```typescript
const parseResponse = (response: unknown): Data | null => {
  if (isValidResponse(response)) {
    return response.data;
  }
  return null;
};

function isValidResponse(response: unknown): response is { data: Data } {
  return typeof response === 'object' && response !== null && 'data' in response;
}
```

### 5. Object with Dynamic Keys

**Before:**
```typescript
const settings: any = {};
settings[key] = value;
```

**After:**
```typescript
const settings: Record<string, string> = {};
settings[key] = value;
```

## Recommended Strategy

### Phase 1: Type Definition Files (Week 1)
Focus on `src/types/` directory first:
- `ui-actions.ts` - Define proper action types
- `services.types.ts` - Define API response types

### Phase 2: Core Services (Week 2-3)
- `ui-action-dispatcher.ts` - Use discriminated unions for actions
- `cyrenzaApi.ts` - Add response type generics
- `agents.service.ts` - Define agent-related types

### Phase 3: Utility Functions (Week 4)
- `logger.ts` - Use proper log level types
- Helper functions with generic constraints

### Phase 4: Component Props (Ongoing)
- Replace `any` in component props gradually
- Add proper event handler types

## ESLint Configuration

Add these rules to catch new `any` usage:

```json
{
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-unsafe-assignment": "warn",
    "@typescript-eslint/no-unsafe-member-access": "warn",
    "@typescript-eslint/no-unsafe-call": "warn",
    "@typescript-eslint/no-unsafe-return": "warn"
  }
}
```

## Quick Wins

These patterns can be replaced with find-and-replace:

1. `Record<string, any>` → `Record<string, unknown>`
2. `Array<any>` → `unknown[]`
3. `Promise<any>` → `Promise<unknown>`
4. `(data: any)` in API calls → proper response types

## Metrics

- **Starting Count:** 789 instances
- **Target:** < 100 instances (essential any usage only)
- **Timeline:** 4-6 weeks for gradual improvement

## Essential `any` Usage (Acceptable)

Some `any` usage is acceptable:
- Third-party library compatibility
- JSON.parse() results (use `unknown` instead)
- Temporary migration code (with TODO comments)

Always add a comment explaining why `any` is necessary:
```typescript
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const legacyData: any = externalLibrary.getData(); // TODO: Add types when library updates
```
