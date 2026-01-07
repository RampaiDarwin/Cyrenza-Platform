# Cyrenza Platform - Complete Routing & Deployment Configuration Guide

## Executive Summary

This guide covers the complete routing configuration, deployment setup, and verification for the Cyrenza Marketing Site and related applications. The Cyrenza Platform uses a sophisticated **Single Page Application (SPA)** routing system with multiple deployment target support.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                   Cyrenza Platform Architecture              │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Frontend Layer (React + React Router)                │   │
│  │ ├─ Marketing App (apps/marketing/)                   │   │
│  │ ├─ Workspace App (apps/workspace/)                   │   │
│  │ └─ Admin App (apps/admin/)                           │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Build Layer (Vite)                                   │   │
│  │ ├─ Bundles React code into /dist/                    │   │
│  │ ├─ Generates single index.html entry point           │   │
│  │ └─ Creates hashed asset files for caching            │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Routing Layer (Server Configuration)                 │   │
│  │ ├─ vercel.json (Vercel deployment)                   │   │
│  │ ├─ _redirects (Netlify/CDN fallback)                 │   │
│  │ ├─ .htaccess (Apache servers)                        │   │
│  │ └─ nginx.conf (Nginx servers)                        │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Deployment Layer                                     │   │
│  │ ├─ Vercel (Primary)                                  │   │
│  │ ├─ Netlify (Alternative)                             │   │
│  │ ├─ AWS S3 + CloudFront                               │   │
│  │ ├─ Nginx (Self-hosted)                               │   │
│  │ └─ Apache (Self-hosted)                              │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ CDN Layer                                            │   │
│  │ ├─ Caches static assets (/assets/*)                  │   │
│  │ ├─ No-cache on HTML files                            │   │
│  │ └─ Security headers on all responses                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↓                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ User's Browser                                       │   │
│  │ ├─ Loads index.html                                  │   │
│  │ ├─ Executes React Router                             │   │
│  │ └─ Handles client-side routing                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 1. React Router Configuration

### Location
[apps/marketing/src/router/AppRouter.tsx](apps/marketing/src/router/AppRouter.tsx)

### Current Routes (46 total)

```
Core Pages:
├── / → Landing
├── /landing → Landing
├── /auth/login → Login
├── /auth/register → Register
├── /auth/forgot-password → Forgot Password
├── /auth/callback → OAuth Callback
├── /auth/verify-email → Email Verification

Sales & Contact:
├── /contact/sales → Talk to Sales

Company Information:
├── /company/about → About
├── /company/pricing → Pricing

Policy Pages:
├── /documentation → Documentation
├── /terms-of-use → Terms
├── /privacy-policy → Privacy
├── /cookie-policy → Cookies
├── /security-policy → Security

Solutions (Business Categories):
├── /solutions → All Solutions
├── /solutions/business → Business Solutions
├── /solutions/consulting → Consulting Solutions
├── /solutions/insurance → Insurance Solutions
├── /solutions/finance → Finance Solutions
├── /solutions/legal → Legal Solutions
├── /solutions/real-estate → Real Estate Solutions
├── /solutions/commercial-real-estate → Commercial Real Estate
├── /solutions/marketing → Marketing Solutions

Platform Pages:
├── /platform/chat → Sessions/Chat
├── /platform/records/vault → Vault
├── /platform/records/artifacts → Artifacts
├── /platform/records/encyclopedia → Encyclopedia
├── /platform/records/sources → Sources
├── /platform/integrations → Integrations
├── /platform/models → Models

Resources:
├── /resources/blog → Blog
├── /resources/training → Training
├── /resources/guides → Guides
├── /resources/whitepapers → Whitepapers
├── /resources/architecture → Architecture
├── /resources/governance → Governance
├── /resources/industry-notes → Industry Notes
├── /resources/downloads → Downloads

AI Knowledge Workers:
├── /knowledge-workers → Knowledge Workers
├── /meet-ai-employees → Meet AI Employees

App Redirect:
├── /app/* → Workspace App Redirect
└── * → 404 Not Found
```

### Adding New Routes

To add a new route to the marketing site:

1. **Create the page component:**
```tsx
// apps/marketing/src/pages/MyNewPage.tsx
export const MyNewPage = () => {
  return <div>My New Page</div>;
};
```

2. **Add route constant:**
```ts
// apps/marketing/src/router/routes.ts
export const ROUTES = {
  // ... existing routes
  MY_NEW_PAGE: '/my/new/page',
};
```

3. **Add Route to AppRouter:**
```tsx
// apps/marketing/src/router/AppRouter.tsx
import { MyNewPage } from '@/pages/MyNewPage';

<Route path={ROUTES.MY_NEW_PAGE} element={<MyNewPage />} />
```

4. **Export page:**
```ts
// apps/marketing/src/pages/index.ts
export { MyNewPage } from './MyNewPage';
```

5. **Rebuild and test:**
```bash
pnpm run build:marketing
npm run dev --workspace=@cyrenza/marketing
# Navigate to http://localhost:3002/my/new/page
```

---

## 2. Build Configuration (Vite)

### Configuration File
[apps/marketing/vite.config.ts](apps/marketing/vite.config.ts)

### Key Settings

```typescript
// SPA Entry Point - Only one HTML file
input: {
  main: path.resolve(__dirname, 'index.html')
}

// Code Splitting Strategy
manualChunks: {
  'react-vendor': ['react', 'react-dom'],
  'router-vendor': ['react-router-dom'],
  'ui-vendor': ['framer-motion', 'lucide-react'],
  'store-vendor': ['zustand']
}

// Asset Naming for Caching
entryFileNames: 'assets/[name].[hash].js',
chunkFileNames: 'assets/[name].[hash].js',
assetFileNames: 'assets/[name].[hash][extname]'
```

### Build Output

```
dist/
├── index.html                          # Main entry point (~23KB)
├── assets/
│   ├── main-C85wLr9o.js               # Main bundle
│   ├── main-MeqpP3PG.css              # Styles
│   ├── react-vendor-BBZm3vQG.js       # React vendor
│   ├── router-vendor-8xkvUrCO.js      # React Router vendor
│   ├── ui-vendor-ua-j4pPt.js          # UI vendor
│   └── store-vendor-BQJXsbZG.js       # State management vendor
├── 404.html                            # 404 page (from public/)
├── seo-audit.html                      # SEO audit (from public/)
└── reindex-guide.html                  # Reindex guide (from public/)
```

### Build Optimization Checklist

- [x] Single HTML entry point (index.html)
- [x] Code splitting by vendor
- [x] Content-addressable hashing for cache busting
- [x] Source maps in development only
- [x] Minification in production
- [x] Console/debugger removal in production
- [x] Asset size warnings at 1MB limit

### Build Commands

```bash
# Development build (with source maps)
pnpm run build:marketing

# Production build (optimized)
NODE_ENV=production pnpm run build:marketing

# Preview built site locally
cd apps/marketing && npm run preview
```

---

## 3. Deployment Configuration

### 3.1 Vercel (Primary Deployment)

**File:** [apps/marketing/vercel.json](apps/marketing/vercel.json)

**Configuration:**
```json
{
  "buildCommand": "pnpm -w run build:marketing",
  "installCommand": "pnpm install --no-frozen-lockfile",
  "outputDirectory": "dist",
  "framework": "vite",
  "cleanUrls": true,
  "trailingSlash": false,
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://api.cyrenza.com/:path*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html",
      "has": [
        {
          "type": "header",
          "key": "accept",
          "value": "(.*text/html.*)"
        }
      ]
    }
  ],
  "headers": [
    {
      "source": "/assets/:path*",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

**Key Features:**
- Clean URLs (no trailing slashes)
- Conditional SPA rewrite (only for HTML requests)
- API proxy configuration
- Long-lived cache for assets (1 year)
- No-cache for HTML

**Deployment:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel deploy --prod

# Or push to Git (if GitHub integration enabled)
git push origin main
```

### 3.2 Netlify (Alternative Deployment)

**File:** [public/_redirects](public/_redirects)

**Configuration:**
```plaintext
# Cache static assets
/assets/*
  Cache-Control: public, max-age=31536000, immutable

# No cache for HTML
/index.html
  Cache-Control: no-cache, no-store, must-revalidate

# Security headers for all routes
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Strict-Transport-Security: max-age=31536000

# SPA fallback
/*    /index.html   200
```

**Deployment:**
```bash
# Connect GitHub repo to Netlify dashboard
# Build command: pnpm -w run build:marketing
# Publish directory: apps/marketing/dist

# Or use Netlify CLI
npm install -g netlify-cli
netlify deploy --prod --dir=apps/marketing/dist
```

### 3.3 Apache (Self-Hosted)

**File:** [apps/marketing/.htaccess](apps/marketing/.htaccess)

**Configuration:**
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^(.*)$ /index.html [QSA,L]
</IfModule>
```

**Setup:**
1. Place `.htaccess` in the dist directory on your Apache server
2. Ensure `mod_rewrite` is enabled: `a2enmod rewrite`
3. Update Apache config to allow .htaccess overrides

```apache
<Directory /var/www/cyrenza-marketing/dist>
  AllowOverride All
</Directory>
```

4. Restart Apache: `sudo systemctl restart apache2`

### 3.4 Nginx (Self-Hosted)

**File:** [apps/marketing/nginx.conf](apps/marketing/nginx.conf)

**Configuration:**
```nginx
server {
  listen 443 ssl http2;
  server_name cyrenza.com;
  
  root /var/www/cyrenza-marketing/dist;
  
  # SPA routing
  location / {
    try_files $uri $uri/ /index.html;
  }
  
  # Cache static assets
  location ~* \.(js|css|svg|jpg|jpeg|png|gif|webp|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
  
  # No cache for HTML
  location ~* \.html$ {
    expires -1;
    add_header Cache-Control "no-cache, no-store, must-revalidate";
  }
}
```

**Setup:**
1. Copy nginx.conf to `/etc/nginx/sites-available/cyrenza`
2. Enable site: `sudo ln -s /etc/nginx/sites-available/cyrenza /etc/nginx/sites-enabled/`
3. Test config: `sudo nginx -t`
4. Reload: `sudo systemctl reload nginx`

---

## 4. Security Headers Configuration

All deployment targets enforce the following security headers:

| Header | Value | Purpose |
|--------|-------|---------|
| `X-Content-Type-Options` | `nosniff` | Prevent MIME type sniffing |
| `X-Frame-Options` | `DENY` | Clickjacking protection |
| `X-XSS-Protection` | `1; mode=block` | XSS attack prevention |
| `Strict-Transport-Security` | `max-age=31536000` | Force HTTPS |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Privacy protection |
| `Permissions-Policy` | `camera=(), microphone=()` | Disable unnecessary APIs |

---

## 5. Caching Strategy

### Static Assets (`/assets/*`)
- **Cache Duration:** 1 year (31,536,000 seconds)
- **Header:** `Cache-Control: public, max-age=31536000, immutable`
- **Reason:** Hashed filenames ensure uniqueness; safe to cache forever

### HTML Files
- **Cache Duration:** No cache
- **Header:** `Cache-Control: no-cache, no-store, must-revalidate`
- **Reason:** May change frequently; clients should validate

### API Requests
- **Cache Duration:** No cache (per route)
- **Header:** `Cache-Control: no-cache`
- **Reason:** Dynamic content; must always be fresh

---

## 6. Verification & Diagnostics

### Quick Verification
```bash
# Run the comprehensive verification script
./verify-routing.sh

# Expected output:
# ✓ Checks run: 34
# ✓ Passed: 32
# ✓ Warnings: 1-2 (acceptable)
# ✓ Failed: 0
```

### Manual Testing

**Local Development:**
```bash
cd apps/marketing
npm run dev

# Test URLs
curl http://localhost:3002/solutions/finance
curl http://localhost:3002/company/about
curl http://localhost:3002/contact/sales
```

**Production (Vercel Example):**
```bash
# Test HTML is served
curl -I https://cyrenza.com/solutions/finance
# Should return: HTTP/2 200 with Content-Type: text/html

# Test caching headers
curl -I https://cyrenza.com/assets/main-C85wLr9o.js
# Should show: Cache-Control: public, max-age=31536000, immutable

# Test page content
curl https://cyrenza.com/solutions/finance | grep -o '<title>.*</title>'
# Should show: <title>[Page Title]</title>
```

### Browser DevTools Inspection

1. **View Page Source:**
   - Right-click → View Page Source
   - Should show HTML structure with React root div
   - Check for loaded scripts in `/assets/` directory

2. **Network Tab:**
   - F12 → Network
   - Navigate to any route
   - First request should be `/assets/main-[hash].js`
   - No 404 errors on scripts or styles

3. **Application Tab:**
   - F12 → Application → Cache Storage
   - Verify cached assets are being used
   - Check local storage for auth tokens

---

## 7. Troubleshooting

### Problem: All routes show homepage

**Cause:** Incorrect deployment configuration

**Solution:**
```bash
# Check vercel.json rewrites
cat apps/marketing/vercel.json | jq '.rewrites'

# Should have conditional header check
# OR check _redirects for SPA rule
cat public/_redirects | grep index.html
```

### Problem: CSS/JS not loading

**Cause:** Asset path issues or cache busting problems

**Solution:**
```bash
# Check asset files exist
ls -la apps/marketing/dist/assets/

# Verify file names are hashed
# Expected: main-C85wLr9o.js (not main.js)

# Clear browser cache and reload
# Or in DevTools: Disable cache while DevTools open
```

### Problem: Works locally, fails in production

**Cause:** Deployment config mismatch

**Solution:**
1. Verify build output: `pnpm run build:marketing`
2. Check vercel.json or _redirects
3. Test with: `vercel --prod` or `netlify deploy --prod`
4. Review deployment logs for errors

### Problem: 404 on routes

**Cause:** Routes not registered in AppRouter

**Solution:**
1. Add route to [apps/marketing/src/router/AppRouter.tsx](apps/marketing/src/router/AppRouter.tsx)
2. Add route constant to [apps/marketing/src/router/routes.ts](apps/marketing/src/router/routes.ts)
3. Import page component
4. Rebuild and test

---

## 8. Performance Optimization

### Bundle Analysis
```bash
# Install rollup visualizer
npm install -D rollup-plugin-visualizer

# Add to vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

plugins: [
  visualizer({
    open: true,
    gzipSize: true,
    brotliSize: true,
  })
]

# Analyze after build
pnpm run build:marketing
```

### Code Splitting Best Practices

Current vendors:
- `react-vendor.js` - React core
- `router-vendor.js` - React Router
- `ui-vendor.js` - Framer Motion, Lucide
- `store-vendor.js` - Zustand

To add a new vendor chunk:
```typescript
// vite.config.ts
'my-vendor': ['my-package']
```

### Lazy Loading Routes

```tsx
// Reduce initial bundle size
const Solutions = lazy(() => import('@/pages/Solutions'));

<Route path={ROUTES.SOLUTIONS} element={<Suspense fallback={<Loading />}><Solutions /></Suspense>} />
```

---

## 9. SEO Configuration

### Sitemap
- **Location:** [public/sitemap.xml](public/sitemap.xml)
- **Auto-generated:** Yes (via generate-sitemap.js)
- **Routes:** All public routes listed

### Robots.txt
- **Location:** [public/robots.txt](public/robots.txt)
- **Allow:** All routes except /admin/, /internal/, etc.

### Meta Tags
- **Location:** [apps/marketing/src/components/seo/SEOHead.tsx](apps/marketing/src/components/seo/SEOHead.tsx)
- **Dynamic:** Per-page via React Helmet or custom implementation

---

## 10. Deployment Checklist

Before deploying to production:

### Code Quality
- [ ] No TypeScript errors: `pnpm run build:marketing`
- [ ] No console warnings in development
- [ ] All routes tested locally
- [ ] Responsive design verified on mobile

### Build Verification
- [ ] Build output size reasonable (< 2MB total)
- [ ] Only one HTML file (index.html)
- [ ] Assets are hashed
- [ ] No 404 errors in dist/

### Configuration Verification
- [ ] vercel.json/netlify.toml correct
- [ ] _redirects file valid
- [ ] Security headers configured
- [ ] Cache headers correct

### Testing
- [ ] Staging/preview deployment successful
- [ ] All routes accessible
- [ ] Assets load correctly
- [ ] Page performance acceptable
- [ ] SEO metadata correct

### Final Deployment
- [ ] Backup current production
- [ ] Deploy to production
- [ ] Monitor error tracking (Sentry, etc.)
- [ ] Verify all routes in production
- [ ] Test from multiple locations
- [ ] Check mobile responsiveness

---

## 11. Continuous Deployment Setup

### GitHub Actions (Recommended)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Build marketing app
        run: pnpm run build:marketing
      
      - name: Run verification
        run: bash verify-routing.sh
      
      - name: Deploy to Vercel
        run: vercel deploy --prod --token=${{ secrets.VERCEL_TOKEN }}
        env:
          VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
          VERCEL_PROJECT_ID: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Environment Variables

Required for CI/CD:
- `VERCEL_TOKEN` - Vercel API token
- `VERCEL_ORG_ID` - Vercel organization ID
- `VERCEL_PROJECT_ID` - Vercel project ID

---

## 12. Monitoring & Analytics

### Recommended Tools

1. **Error Tracking:** Sentry
   - Captures JavaScript errors
   - Source map integration
   - Performance monitoring

2. **Web Analytics:** Vercel Analytics
   - Core Web Vitals
   - User interaction tracking
   - Real user monitoring

3. **Uptime Monitoring:** StatusPage/UptimeRobot
   - Route health checks
   - Incident tracking
   - Status dashboard

4. **Log Aggregation:** DataDog/CloudWatch
   - Server logs
   - Performance metrics
   - Request tracing

---

## 13. Quick Reference

### Important URLs
- **Production:** https://cyrenza.com
- **Staging:** (Configure in Vercel)
- **Development:** http://localhost:3002

### Important Files
| Purpose | File |
|---------|------|
| Routes | [apps/marketing/src/router/AppRouter.tsx](apps/marketing/src/router/AppRouter.tsx) |
| Route Constants | [apps/marketing/src/router/routes.ts](apps/marketing/src/router/routes.ts) |
| Build Config | [apps/marketing/vite.config.ts](apps/marketing/vite.config.ts) |
| Vercel Config | [apps/marketing/vercel.json](apps/marketing/vercel.json) |
| Redirects | [public/_redirects](public/_redirects) |
| Apache Config | [apps/marketing/.htaccess](apps/marketing/.htaccess) |
| Nginx Config | [apps/marketing/nginx.conf](apps/marketing/nginx.conf) |

### Common Commands
```bash
# Development
npm run dev --workspace=@cyrenza/marketing

# Build
pnpm run build:marketing

# Verify
bash verify-routing.sh

# Deploy (Vercel)
vercel deploy --prod

# Local testing
cd apps/marketing && npm run preview
```

---

## Support & Resources

- **React Router Docs:** https://reactrouter.com/
- **Vite Docs:** https://vitejs.dev/
- **Vercel Docs:** https://vercel.com/docs
- **Netlify Docs:** https://docs.netlify.com/
- **MDN SPA Guide:** https://developer.mozilla.org/en-US/docs/Glossary/SPA

---

**Last Updated:** January 8, 2026  
**Version:** 1.0  
**Maintainer:** Cyrenza Engineering Team
