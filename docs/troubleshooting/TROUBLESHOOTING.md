# Troubleshooting Guide - Unified Services

**Quick reference for common issues and solutions**

---

## 🚨 Common Errors

### 1. "workspace_id is required"

**Error Message:**
```
Error: workspace_id is required for this action
```

**Cause:** Service method called without workspace ID

**Solution:**
```typescript
// ❌ Wrong
const projects = await projectsService.list();

// ✅ Correct
import { useWorkspace } from '@/store/workspace';

const { activeWorkspace } = useWorkspace();
const projects = await projectsService.list(activeWorkspace?.id || '');
```

**Prevention:** Always pass workspace_id as first parameter for workspace-scoped operations

---

### 2. "Cannot read property 'id' of undefined"

**Error Message:**
```
TypeError: Cannot read property 'id' of undefined
```

**Cause:** Trying to access `activeWorkspace.id` before workspace is loaded

**Solution:**
```typescript
// ❌ Wrong
const projects = await projectsService.list(activeWorkspace.id);

// ✅ Correct
useEffect(() => {
  const loadData = async () => {
    if (!activeWorkspace?.id) {
      console.log('Waiting for workspace...');
      return; // Exit early if workspace not loaded
    }
    
    const projects = await projectsService.list(activeWorkspace.id);
    setProjects(projects);
  };

  loadData();
}, [activeWorkspace?.id]); // Re-run when workspace loads
```

**Prevention:** Always check `activeWorkspace?.id` before using it

---

### 3. "Service 'xxx' not found"

**Error Message:**
```
Error: Service 'project' not found
```

**Cause:** Typo in service name (should be 'projects' not 'project')

**Solution:**
```typescript
// ❌ Wrong
await callService('project', 'list', { workspace_id });

// ✅ Correct
await callService('projects', 'list', { workspace_id });
```

**Valid Service Names:**
- `home`
- `projects` (not 'project')
- `builder`
- `wiki`
- `insights`
- `settings`

---

### 4. "Action 'xxx' not found on service 'yyy'"

**Error Message:**
```
Error: Action 'getProject' not found on service 'projects'
```

**Cause:** Wrong action name or using old API method

**Solution:**
```typescript
// ❌ Wrong (old API)
const project = await workspaceAPI.projects.getProject(id);

// ✅ Correct (unified service)
const project = await projectsService.get(id);
```

**Common Action Names:**
- `list` - Get all resources
- `get` - Get single resource by ID
- `create` - Create new resource
- `update` - Update existing resource
- `delete` - Delete resource

---

### 5. "401 Unauthorized"

**Error Message:**
```
Error: Request failed with status 401
```

**Cause:** Missing or expired authentication token

**Solution 1:** Check if user is logged in
```typescript
import { useAuthStore } from '@/store';

const { user, isAuthenticated } = useAuthStore();

if (!isAuthenticated) {
  // Redirect to login
  router.push('/login');
  return;
}
```

**Solution 2:** Token refresh might have failed
```typescript
// The unified service automatically retries with refresh token
// If this error persists, user needs to re-login

// Clear auth and redirect
localStorage.removeItem('auth_token');
localStorage.removeItem('refresh_token');
window.location.href = '/login';
```

---

### 6. "403 Forbidden"

**Error Message:**
```
Error: Request failed with status 403
```

**Cause:** User doesn't have permission for this action

**Solution:**
```typescript
// Check user role before attempting action
const { activeWorkspace } = useWorkspace();

if (activeWorkspace?.role === 'viewer') {
  toast.error('You do not have permission to perform this action');
  return;
}

// Proceed with action
await projectsService.create(workspace_id, data);
```

---

### 7. "Network Error" / "Failed to fetch"

**Error Message:**
```
Error: Network Error
Error: Failed to fetch
```

**Cause:** Backend is not running or wrong URL

**Solution 1:** Check if backend is running
```bash
# In terminal
curl http://localhost:8000/api/v1/status

# Should return: {"status": "ok"}
```

**Solution 2:** Check environment variables
```bash
# Check .env file
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_API_URL=http://localhost:8000/api/v1
```

**Solution 3:** Check API_BASE_URL in code
```typescript
// src/config/api-config.ts should have:
export const API_BASE_URL = 
  import.meta.env.VITE_API_BASE_URL || 
  import.meta.env.VITE_API_URL || 
  'http://localhost:8000/api/v1';

console.log('API Base URL:', API_BASE_URL);
```

---

### 8. TypeScript Error: "Type 'X' is not assignable to type 'Y'"

**Error Message:**
```
Type 'any' is not assignable to type 'Project'
```

**Cause:** Missing type annotation

**Solution:**
```typescript
// ❌ Wrong (no type)
const [projects, setProjects] = useState([]);

// ✅ Correct (with type)
import type { Project } from '@/types/api.types';
const [projects, setProjects] = useState<Project[]>([]);
```

---

### 9. "Module not found: Can't resolve '@/services/workspace-api'"

**Error Message:**
```
Module not found: Can't resolve '@/services/workspace-api'
```

**Cause:** Old import still in code after migration

**Solution:**
```typescript
// ❌ Remove old import
import { workspaceAPI } from '@/services/workspace-api';

// ✅ Add new import
import { projectsService, homeService } from '@/services/apiClient';
```

**Find all occurrences:**
```bash
# Search for old imports
grep -r "workspace-api" src --include="*.ts" --include="*.tsx"
```

---

### 10. "Infinite re-render" / "Too many re-renders"

**Error Message:**
```
Error: Too many re-renders. React limits the number of renders.
```

**Cause:** Service call in component body without useEffect

**Solution:**
```typescript
// ❌ Wrong (causes infinite loop)
function MyComponent() {
  const [projects, setProjects] = useState([]);
  
  // This runs on every render!
  const data = await projectsService.list(workspace_id);
  setProjects(data); // Causes re-render, infinite loop!
  
  return <div>{projects.length}</div>;
}

// ✅ Correct (uses useEffect)
function MyComponent() {
  const [projects, setProjects] = useState([]);
  
  useEffect(() => {
    const loadProjects = async () => {
      const data = await projectsService.list(workspace_id);
      setProjects(data);
    };
    
    loadProjects();
  }, [workspace_id]); // Only runs when workspace_id changes
  
  return <div>{projects.length}</div>;
}
```

---

## 🔍 Debugging Tips

### 1. Enable Debug Logging

The unified service automatically logs in development mode. Check console:

```typescript
// You should see logs like:
// 🚀 Calling service: projects / list
// ✅ Service response: { data: [...] }
```

### 2. Inspect Network Requests

Open Chrome DevTools → Network tab:
- Filter by "service" to see unified service calls
- Check request payload
- Check response data
- Check status code

### 3. Check Service Configuration

```typescript
// In console
import { API_BASE_URL } from '@/config/api-config';
console.log('API Base URL:', API_BASE_URL);
```

### 4. Test Service Directly

```typescript
// In console
import { projectsService } from '@/services/apiClient';

// Test service call
const projects = await projectsService.list('workspace_123');
console.log('Projects:', projects);
```

### 5. Check TypeScript Errors

```bash
# Run TypeScript compiler
npx tsc --noEmit

# Check specific file
npx tsc --noEmit src/components/MyComponent.tsx
```

---

## 🧪 Testing Strategies

### Test Individual Services

```typescript
// src/services/__test-unified.ts
import { 
  homeService, 
  projectsService,
  builderService 
} from '@/services/apiClient';

export async function testServices() {
  try {
    console.log('Testing home service...');
    const dashboard = await homeService.getDashboard();
    console.log('✅ Home service works:', dashboard);

    console.log('Testing projects service...');
    const projects = await projectsService.list('workspace_123');
    console.log('✅ Projects service works:', projects);

    console.log('Testing builder service...');
    const workflows = await builderService.listWorkflows('workspace_123');
    console.log('✅ Builder service works:', workflows);

    return true;
  } catch (error) {
    console.error('❌ Service test failed:', error);
    return false;
  }
}

// Run in console:
// testServices();
```

### Test Component Integration

```typescript
// Create test component
function TestComponent() {
  const { activeWorkspace } = useWorkspace();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const test = async () => {
      try {
        console.log('Testing with workspace:', activeWorkspace?.id);
        const result = await projectsService.list(activeWorkspace?.id || '');
        console.log('✅ Test successful:', result);
        setData(result);
      } catch (err) {
        console.error('❌ Test failed:', err);
        setError(err);
      }
    };

    if (activeWorkspace?.id) test();
  }, [activeWorkspace?.id]);

  return (
    <div>
      {error && <div>Error: {error.message}</div>}
      {data && <div>Success: {JSON.stringify(data, null, 2)}</div>}
    </div>
  );
}
```

---

## 📋 Checklist for Debugging

When encountering an issue, go through this checklist:

- [ ] **Check console for errors** - Any red errors in console?
- [ ] **Check network tab** - Are requests being made?
- [ ] **Check workspace is loaded** - Is `activeWorkspace?.id` available?
- [ ] **Check authentication** - Is user logged in?
- [ ] **Check service name** - Using correct service name? (projects not project)
- [ ] **Check action name** - Using correct action name? (list, get, create, etc.)
- [ ] **Check parameters** - Passing all required parameters?
- [ ] **Check types** - Are TypeScript types correct?
- [ ] **Check imports** - Using new services, not old APIs?
- [ ] **Check backend** - Is backend running and accessible?

---

## 🆘 Emergency Fixes

### Complete Reset

If everything is broken, try these steps:

1. **Clear browser cache:**
   ```
   Chrome: Cmd+Shift+Delete → Clear cache
   ```

2. **Clear local storage:**
   ```javascript
   localStorage.clear();
   sessionStorage.clear();
   ```

3. **Restart dev server:**
   ```bash
   # Stop server (Ctrl+C)
   # Clear node cache
   rm -rf node_modules/.vite
   # Restart
   npm run dev
   ```

4. **Check backend is running:**
   ```bash
   # In backend terminal
   uvicorn app.main:app --reload
   ```

5. **Verify environment:**
   ```bash
   # Check .env file exists and has correct values
   cat .env
   
   # Should have:
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```

---

## 📞 Getting Help

### Before Asking for Help

Provide this information:

1. **Error message** (full text)
2. **Console logs** (screenshot or copy)
3. **Component code** (where error occurs)
4. **Service call** (what you're trying to do)
5. **Network request** (from Network tab)

### Example Help Request

```
❌ Issue: Cannot load projects

Error: "workspace_id is required"

Code:
```typescript
const projects = await projectsService.list();
```

Console logs:
```
Error: workspace_id is required for this action
  at projectsService.list
```

Network: No request made

Environment:
- Frontend: localhost:5173
- Backend: localhost:8000
- Browser: Chrome 120
```

### Resources

- **Migration Guide:** `MIGRATION_GUIDE.md`
- **Quick Reference:** `UNIFIED_SERVICES_QUICK_REFERENCE.md`
- **API Types:** `src/types/api.types.ts`
- **Service Files:** `src/services/*.service.ts`

---

**Last Updated:** October 10, 2025  
**Status:** ✅ Complete  
**Version:** 1.0
