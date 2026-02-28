# Workspace Admin Mock Data

## Overview
This folder contains mock data generators for the Admin page inside the Cyrenza Workspace app.
All mock data is **feature-flag gated** behind `NEXT_PUBLIC_ENABLE_MOCKS=true` and uses
`@faker-js/faker` for realistic data generation.

## Safety
- **Only activates** when `NEXT_PUBLIC_ENABLE_MOCKS=true` AND `NODE_ENV !== 'production'`
- **Dynamic import** — mock code is never bundled in production builds
- **Visual banner** — a floating pill reminds you mocks are active
- **Store-level injection** — mocks hydrate the Zustand admin store directly, no API interception

## Enable
Add to `apps/workspace/.env.local`:
```
NEXT_PUBLIC_ENABLE_MOCKS=true
```

## Disable
Remove the variable or set `NEXT_PUBLIC_ENABLE_MOCKS=false`.

## Remove entirely
1. Delete `src/mocks/`
2. Remove the `MockProvider` from `Admin.tsx`
3. `pnpm remove @faker-js/faker`
