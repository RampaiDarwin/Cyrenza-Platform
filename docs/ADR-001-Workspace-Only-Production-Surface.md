# ADR-001: Workspace-Only Production Surface

**Status:** Accepted  
**Date:** 2025-09-29  
**Authors:** Cyrenza Platform Team  

## Context

The Cyrenza Platform project had accumulated significant technical debt with 94+ unused components, experimental features, duplicate implementations, and legacy files that were creating confusion and maintenance overhead. The codebase contained:

- Multiple versions of the same components (`_New`, `_Old`, `_Enhanced`, etc.)
- Experimental features not used in production workspace
- Demo components and test files mixed with production code
- Legacy block renderers and UI components
- Backup files and temporary implementations

This was causing:
- TypeScript compilation errors (229+ errors initially)
- Difficulty in understanding which components are actually used
- Increased build times and bundle size
- Developer confusion about which files to modify
- Maintenance overhead for unused code

## Decision

**We will maintain a Workspace-Only Production Surface for the Cyrenza Platform.**

This means:
1. **Only components actively used in the core workspace functionality will be included in the production build**
2. **All experimental, demo, and unused components have been removed**
3. **Clean build surface with zero TypeScript errors**
4. **Focused codebase that only contains workspace essentials**

### What Was Removed (94 files total):
- Experimental workspace containers (`EnhancedWorkspaceContainer`, `SystemHealthDashboard`)
- Demo components (`APITestDemo`, `AIEmployeeDemo`, `TalkToSalesDemo`)
- Legacy document views (`ProjectDocumentsView_*` variants)
- Unused block renderers and UI components
- Backup and duplicate files
- Empty component files and unused utilities

### What Remains:
- Core workspace layout and functionality
- Active project management components
- AI employee integration (TaskViewPanel, CompactTaskManagement)
- Essential UI components and utilities
- Production routing and authentication

## Consequences

### Positive:
- ✅ **Zero TypeScript errors** - Clean build system
- ✅ **Reduced complexity** - Developers know exactly which files matter
- ✅ **Faster builds** - Smaller surface area to compile
- ✅ **Better maintainability** - No confusion about active vs. unused code
- ✅ **Focused development** - Clear separation of production vs. experimental features

### Negative:
- ⚠️ **Lost experimental features** - Some experimental components were deleted (acceptable trade-off)
- ⚠️ **Reduced flexibility** - Cannot easily toggle between different implementations
- ⚠️ **Historical context lost** - Previous iterations of components are no longer available in codebase

### Mitigation:
- All deleted code is preserved in git history (commits d84c9d0 and 1441035)
- Clean tsconfig.app.json excludes prevent future accumulation of unused files
- ESLint configured to ignore archive/experimental directories
- Clear documentation of what constitutes "workspace-essential" components

## Implementation

1. **Build Configuration:**
   - Updated `tsconfig.app.json` to exclude legacy patterns
   - Configured ESLint to ignore experimental directories
   
2. **Code Organization:**
   - Workspace-essential components remain in `src/components/workspace/`
   - AI employee components in `src/components/ai-employee/`
   - Core UI components in `src/components/ui/`
   
3. **Quality Gates:**
   - TypeScript strict mode with zero errors
   - All imports verified and working
   - Clean git status with no unused files

## Future Considerations

- **New experimental features** should be developed in `src/labs/` or `src/experimental/` directories (excluded from build)
- **Component variations** should be implemented as props/configuration rather than separate files
- **Regular audits** should be conducted to prevent accumulation of unused code
- **Clear naming conventions** should be enforced to avoid `_New`, `_Old` suffixes

## References

- Commits: d84c9d0 (initial cleanup), 1441035 (complete removal)
- Related: TypeScript configuration, ESLint setup, Build optimization
