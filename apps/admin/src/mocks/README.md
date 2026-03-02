# Admin Mock Data System

## Overview
This folder contains the **mock data infrastructure** for the Cyrenza Admin panel.
It uses **MSW (Mock Service Worker)** to intercept API calls at the network level
and **@faker-js/faker** for realistic data generation.

## Safety Guarantees
- **Feature flag gated**: Mocks only activate when `VITE_ENABLE_MOCKS=true` in `.env`
- **Dev-only**: MSW browser worker is never included in production builds
- **Tree-shaken**: All mock code is behind dynamic `import()` — bundlers strip it in production
- **Visual indicator**: A floating banner appears when mocks are active

## How to Enable
1. Create/edit `.env.local` in `apps/admin/`:
   ```
   VITE_ENABLE_MOCKS=true
   ```
2. Start the dev server: `pnpm dev`
3. You'll see a "🧪 MOCK MODE" banner in the bottom-left corner

## How to Disable
- Remove or set `VITE_ENABLE_MOCKS=false` in `.env.local`
- Or simply delete the env variable

## Folder Structure
```
mocks/
├── README.md          ← You are here
├── browser.ts         ← MSW browser worker setup
├── handlers.ts        ← All MSW request handlers (barrel)
├── handlers/
│   ├── auth.ts        ← Auth endpoint handlers
│   ├── users.ts       ← User management handlers
│   ├── tenants.ts     ← Tenant management handlers
│   ├── analytics.ts   ← Analytics/overview handlers
│   └── activity.ts    ← Activity feed handlers
├── data/
│   ├── users.ts       ← Mock user generator
│   ├── tenants.ts     ← Mock tenant generator
│   ├── analytics.ts   ← Mock analytics data
│   └── activity.ts    ← Mock activity feed
├── db.ts              ← In-memory mock database (single source of truth)
└── MockBanner.tsx     ← Dev-only visual indicator component
```

## Adding New Mock Endpoints
1. Create a handler file in `mocks/handlers/`
2. Create matching data generators in `mocks/data/`
3. Export handlers from `mocks/handlers.ts`
4. Seed data in `mocks/db.ts`

## Removing All Mocks
1. Delete the `src/mocks/` folder
2. Remove the mock init block from `src/main.tsx`
3. Uninstall: `pnpm remove msw @faker-js/faker`
4. Delete `public/mockServiceWorker.js`
