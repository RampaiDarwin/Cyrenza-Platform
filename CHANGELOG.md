# Changelog

All notable changes to the Cyrenza Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Documentation
- Cleaned up project root: removed ~100 temporary implementation docs
- Created comprehensive documentation suite (README, CONTRIBUTING, CHANGELOG, etc.)
- All documentation now based on actual codebase implementation

---

## [2.1.0] - 2025-10-26

### Added
- Admin app React 19 upgrade for type compatibility
- Admin login page redesign matching workspace app aesthetic
- Admin AuthLayout security improvements (removed external link)

### Changed
- Admin app upgraded from React 18.3.1 to React 19.2.0
- Admin login now uses borderless inputs with bottom border only
- Admin logo no longer links to marketing site (security)
- Footer border now respects container width instead of full viewport

### Fixed
- Resolved TypeScript error 2786 in admin App.tsx (Routes/Route JSX component type errors)
- Fixed admin app Vercel deployment failures (missing AuthLayout and api-config files)
- All H3 subsection headings removed from legal pages for cleaner presentation

---

## [2.0.0] - 2025-10 (Major Update)

### Added
- **React Query Integration**: Complete Axios + React Query implementation
  - Workspace app: 15 hooks for Home/Chat service with caching and polling
  - Admin app: User, tenant, and analytics management hooks
  - Automatic caching (5-10 minute TTL)
  - Real-time polling (2s-60s intervals)
  - Optimistic updates for instant UI feedback
  
- **AI Employee System**: 62 specialized AI Employees across 8 business domains
  - Finance & Investment (12)
  - Real Estate Operations (8)
  - Legal & Compliance (8)
  - Insurance Operations (6)
  - Consulting Services (6)
  - Marketing Operations (6)
  - Business Operations (9)
  - Project Management (7)

- **Workspace Features**:
  - AI Employee directory and detail pages
  - Task execution and management
  - Analytics dashboard
  - Conversations/chat interface
  - File management
  - Activity monitoring

- **Admin Panel**:
  - User management (CRUD operations)
  - Tenant management
  - Analytics and usage metrics
  - Activity log monitoring
  - Sales-led user provisioning

### Changed
- **API Client Migration**: Migrated from fetch to Axios across all apps
  - Automatic JSON parsing
  - Request/Response interceptors
  - Better error handling
  - Request tracking with unique IDs
  - 401 auto-redirect to login

- **Authentication**: Updated auth flow across all apps
  - Changed "Sign In" to "Log in" for consistency
  - Auth pages now use AuthLayout component
  - Added Sign up link to navigation
  - OAuth callback handling improvements

- **Legal Pages**: Major consolidation and updates
  - Removed all H3 subsection headings
  - Updated jurisdiction to South Africa
  - Changed cloud provider references from AWS to GCP
  - Adopted international commercial law framework (ICC arbitration)
  - Improved content flow and readability

### Fixed
- **CORS Issues**: Comprehensive CORS fixes
  - Added `withCredentials: true` to all Axios clients
  - Fixed API base URLs and header configuration
  - Resolved 403 errors from cookie-based authentication
  - WebSocket authentication fixes

- **Routing Fixes**:
  - Fixed 404 errors for Terms/Privacy links from auth pages
  - Changed relative URLs to absolute (https://cyrenza.com/legal/*)
  - Corrected logo redirects on auth pages

- **Build Errors**:
  - Resolved TypeScript compilation issues
  - Fixed Vercel deployment errors
  - Removed deprecated code breaking builds
  - Fixed react-pdf version mismatch warnings

---

## [1.5.0] - 2025-09

### Added
- **Unified Service Layer**: Complete backend service integration
  - `home.service.ts` - AI chat interface (15 endpoints)
  - `workspace.service.ts` - Workspace operations
  - `wiki.service.ts` - Knowledge base management
  - `insights.service.ts` - Business insights (15 endpoints)
  - `settings.service.ts` - User settings
  - `agents.service.ts` - AI agent management
  - `tasks.service.ts` - Task operations
  - `conversations.service.ts` - Chat history
  - `documents.service.ts` - Document management
  - `integrations.service.ts` - Third-party integrations (20+ providers)

### Changed
- Phase 4 completion: All UI components integrated with backend services
- Phase 3 completion: Component integration with unified services
- Phase 2 completion: Unified service layer implementation

---

## [1.0.0] - 2025-08 (Initial Release)

### Added
- **Monorepo Architecture**: pnpm workspace with 3 apps
  - Marketing app (cyrenza.com)
  - Workspace app (app.cyrenza.com)
  - Admin app (admin.cyrenza.com)

- **Core Technologies**:
  - React 19
  - TypeScript 5.8
  - Vite 7 (Marketing/Workspace)
  - Tailwind CSS 3.4
  - Zustand for state management
  - React Router for routing

- **Marketing Site**:
  - Landing page
  - Features showcase
  - Pricing page
  - About page
  - Legal pages (Privacy, Terms, Cookie, Security)

- **Workspace Platform**:
  - User authentication (Email + Google OAuth)
  - AI Employee directory
  - Task management
  - Analytics dashboard
  - File management
  - Settings

- **Admin Panel**:
  - Admin authentication
  - User management
  - Basic analytics

### Infrastructure
- Vercel deployment for all apps
- Google Cloud Platform backend
- Turborepo for build optimization

---

## Version History

- **v2.1.0** (2025-10-26) - Admin improvements, React 19 upgrade, documentation cleanup
- **v2.0.0** (2025-10) - React Query integration, 62 AI Employees, CORS fixes
- **v1.5.0** (2025-09) - Unified service layer, backend integration
- **v1.0.0** (2025-08) - Initial release with monorepo, 3 apps, core features

---

## Breaking Changes

### v2.0.0
- **API Authentication**: Changed to Bearer token authentication
  - Old: Cookie-based auth
  - New: Bearer token in Authorization header
  - Migration: Update API_BASE_URL environment variable

- **Admin React Version**: Upgraded to React 19
  - Requires updating all React-dependent packages
  - May affect custom components using React 18 APIs

---

## Deprecations

### v2.0.0
- **Fetch API Client**: Replaced with Axios
  - Old client backed up to `apiClient.fetch.backup.ts`
  - Will be removed in v3.0.0

---

## Notes

- All dates in YYYY-MM-DD format
- Major version bumps indicate breaking changes
- Minor version bumps indicate new features
- Patch version bumps indicate bug fixes
- See [CONTRIBUTING.md](./CONTRIBUTING.md) for commit conventions

---

**For detailed commit history**: `git log --oneline --decorate --all`

*Last updated: October 26, 2025*
