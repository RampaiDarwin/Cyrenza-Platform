# Cyrenza Marketing Site - Routing & Deployment Diagnostics

## Quick Diagnostic Checklist

### 1. **Check Route Handler HTML Output**
```bash
# Development (should serve HTML for all routes)
curl -I http://localhost:3002/solutions/finance
curl -I http://localhost:3002/company/about
curl -I http://localhost:3002/contact/sales

# Production (check Content-Type: text/html)
curl -I https://cyrenza.com/solutions/finance
curl -I https://cyrenza.com/company/about
curl -I https://cyrenza.com/contact/sales

# These should all return 200 with text/html
# If they return 404, deployment config is broken
```

### 2. **Check Page Source (View in Browser)**
```
Right-click → View Page Source on each URL
- Check if HTML contains <div id="root"></div>
- Check if scripts are loaded (should be from /assets/)
- Check if React Router is handling the routing
```

### 3. **Check Response Headers**
```bash
# Development server
curl -v http://localhost:3002/solutions/finance 2>&1 | grep -E 'HTTP|Cache-Control|X-'

# Production
curl -v https://cyrenza.com/solutions/finance 2>&1 | grep -E 'HTTP|Cache-Control|X-'

# Expected headers:
# HTTP/2 200 (or 1.1 200 OK)
# Cache-Control: no-cache, no-store, must-revalidate
# X-Content-Type-Options: nosniff
# Content-Type: text/html
```

### 4. **Inspect Network Waterfall (Browser DevTools)**
```
F12 → Network tab → Navigate to /solutions/finance

What you should see:
1. Initial request to /solutions/finance → 200 HTML (from index.html)
2. Assets load from /assets/*.js, /assets/*.css
3. No 404 errors on static assets
4. React Router handles the routing client-side

What you DON'T want to see:
- Redirect loops (status 301/302)
- 404 on HTML request
- Everything loading from / instead of actual path
```

### 5. **Check if URLs work in Development vs Production**
```bash
# Test in development
npm run dev --workspace=@cyrenza/marketing
# Then navigate to:
# - http://localhost:3002/
# - http://localhost:3002/solutions/finance
# - http://localhost:3002/company/about
# - http://localhost:3002/contact/sales

# All should load without 404s and show the correct content
```

### 6. **Verify Build Output**
```bash
# Build the marketing app
pnpm run build:marketing

# Check dist folder structure
ls -la apps/marketing/dist/

# Expected structure:
# dist/
#   index.html (main entry point, ~5KB)
#   assets/
#     main.[hash].js (main bundle)
#     vendor/
#       react.[hash].js
#       router.[hash].js
#       ... other chunks

# The ONLY HTML file should be index.html
# All routes should be handled by React Router in JavaScript
```

### 7. **Test Deployment Config (Vercel)**
```bash
# Check vercel.json syntax
cat apps/marketing/vercel.json | jq .

# Expected structure:
# - buildCommand: correct
# - outputDirectory: "dist"
# - framework: "vite"
# - rewrites: array with conditional HTML-only rewrite
# - headers: proper caching for assets

# If vercel.json has errors, deploy will fail silently
```

### 8. **Test Deployment Config (Netlify)**
```bash
# If using Netlify, check _redirects file
cat public/_redirects

# Should have:
# /assets/* → no rewrite (serve as-is)
# /* /index.html 200 → SPA fallback
# Security headers for all routes
```

---

## Common Issues & Fixes

### Issue 1: All routes redirect to homepage
**Symptom:** Every URL shows the same content
**Cause:** Deployment config forces everything to `/index.html` incorrectly
**Fix:** Ensure `vercel.json` or `_redirects` has conditional rewrites

### Issue 2: CSS/JS not loading
**Symptom:** Page loads but is unstyled and non-interactive
**Cause:** Asset paths are wrong or cache config is broken
**Fix:** Check browser console for 404 errors on /assets/*, verify vite.config.ts

### Issue 3: 404 on HTML requests
**Symptom:** curl shows 404 for /solutions/finance
**Cause:** Routes not registered in AppRouter
**Fix:** Check apps/marketing/src/router/AppRouter.tsx for missing Route definitions

### Issue 4: Build output has multiple HTML files
**Symptom:** dist/ folder has more than one .html file
**Cause:** Vite configuration or build script issue
**Fix:** Should only have dist/index.html; check vite.config.ts rollupOptions.input

### Issue 5: Development works, production doesn't
**Symptom:** localhost:3002 works fine, but production fails
**Cause:** Deployment platform configuration (vercel.json, _redirects, nginx, etc.)
**Fix:** Review deployment config files - see sections above

### Issue 6: Trailing slashes inconsistent
**Symptom:** /solutions/finance works but /solutions/finance/ doesn't
**Cause:** nginx or .htaccess configuration
**Fix:** Configure cleanUrls in vercel.json or trailing slash handling in nginx

---

## Debugging Process (Step-by-Step)

### Step 1: Verify Local Development
```bash
cd apps/marketing
npm run dev

# Test these URLs in browser:
# http://localhost:3002/ → Should show landing page
# http://localhost:3002/solutions/finance → Should show finance solutions
# http://localhost:3002/company/about → Should show about page

# If any of these fail locally:
# 1. Check AppRouter.tsx for Route definitions
# 2. Check routes.ts for ROUTES constants
# 3. Check pages are properly imported
```

### Step 2: Check Build Output
```bash
# Build and verify
pnpm run build:marketing
cd apps/marketing/dist

# Count HTML files (should be exactly 1)
find . -name "*.html" | wc -l

# Check assets are hashed (for caching)
ls assets/ | head -20

# Each file should have [hash] in the name
```

### Step 3: Test with Local Server
```bash
# Use simple-http-server to test dist build locally
cd apps/marketing
python3 -m http.server 8000

# Test URLs (note: will all go to index.html due to Python config)
curl -I http://localhost:8000/solutions/finance

# Should return 200 with content-type: text/html
```

### Step 4: Verify Configuration Files
```bash
# Check vercel.json
cat apps/marketing/vercel.json | jq . 2>/dev/null || echo "Invalid JSON"

# Check _redirects format (no JSON, plain text)
cat public/_redirects | head -30

# Check package.json build command
cat apps/marketing/package.json | grep -A2 '"build"'
```

### Step 5: Deploy to Staging First
```bash
# Before production, test on staging environment:
# 1. Deploy to Vercel preview with vercel-cli
# 2. Test all critical routes
# 3. Check page source in browser
# 4. Verify assets load correctly
```

---

## Performance Monitoring

### Monitor Build Times
```bash
# Check build performance
pnpm run build:marketing -- --mode production 2>&1 | grep -E "dist|✓|ms|chunk"

# Should complete in < 30 seconds
# Check for warnings about large chunks
```

### Monitor Bundle Size
```bash
# View dist folder size
du -sh apps/marketing/dist/

# View asset sizes
du -sh apps/marketing/dist/assets/

# JS bundle should be < 500KB gzipped
# Total dist should be < 2MB
```

### Monitor Cache Effectiveness
```bash
# Check if caching headers are working in browser
# DevTools → Network → click on request → Headers tab
# Look for:
# Cache-Control: public, max-age=31536000, immutable (assets)
# Cache-Control: no-cache, no-store, must-revalidate (index.html)
```

---

## Configuration Files Location & Purpose

| File | Location | Purpose | When to Edit |
|------|----------|---------|--------------|
| vercel.json | apps/marketing/ | Vercel deployment config | Rewrites, headers, framework settings |
| _redirects | public/ | Netlify/general CDN config | HTTP → HTTPS, SPA fallback, security headers |
| .htaccess | apps/marketing/ | Apache server config | Rewrites, caching, security headers |
| nginx.conf | apps/marketing/ | Nginx server config | Rewrites, caching, security headers |
| vite.config.ts | apps/marketing/ | Build configuration | Build output, rollup options, caching |
| AppRouter.tsx | apps/marketing/src/router/ | Route registration | Add/remove routes |
| routes.ts | apps/marketing/src/router/ | Route constants | Update route paths |

---

## Quick Fixes by Deployment Platform

### Vercel
```json
{
  "cleanUrls": true,
  "trailingSlash": false,
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html",
      "has": [{ "type": "header", "key": "accept", "value": "(.*text/html.*)" }]
    }
  ]
}
```

### Netlify
```
# Only rewrite HTML requests to index.html
/*  /index.html  200
```

### Apache (.htaccess)
```apache
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ /index.html [L]
```

### Nginx
```nginx
try_files $uri $uri/ /index.html;
```

---

## Testing Checklist Before Production Deployment

- [ ] All routes load in development (`npm run dev`)
- [ ] Build completes without errors (`pnpm run build:marketing`)
- [ ] Only one index.html in dist/
- [ ] Assets are hashed and under /assets/
- [ ] Browser DevTools shows no 404 errors
- [ ] Page source shows correct HTML structure
- [ ] Cache headers are set correctly
- [ ] Security headers are present
- [ ] URLs work on staging/preview deployment
- [ ] Redirects work (old URLs → new URLs)
- [ ] 404 page shows for invalid routes
- [ ] No console errors in browser DevTools

---

## Additional Resources

- [React Router Documentation](https://reactrouter.com/)
- [Vite Build Guide](https://vitejs.dev/guide/build.html)
- [Vercel Routing Documentation](https://vercel.com/docs/concepts/projects/custom-domains/routing)
- [Netlify Redirects](https://docs.netlify.com/routing/redirects/)
- [MDN: SPA Routing](https://developer.mozilla.org/en-US/docs/Glossary/SPA)
