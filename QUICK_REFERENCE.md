# Cyrenza Platform - Quick Reference Card

## 🚀 Quick Start Commands

```bash
# Development
npm run dev --workspace=@cyrenza/marketing          # Start dev server (port 3002)

# Build
pnpm run build:marketing                            # Production build

# Verify
bash verify-routing.sh                              # Run verification checks

# Deploy
vercel deploy --prod                                # Deploy to Vercel
netlify deploy --prod --dir=apps/marketing/dist     # Deploy to Netlify

# Test
curl http://localhost:3002/solutions/finance        # Test locally
curl https://cyrenza.com/solutions/finance          # Test production
```

---

## 📁 Key Files Location

| Task | File |
|------|------|
| Add new route | [apps/marketing/src/router/AppRouter.tsx](apps/marketing/src/router/AppRouter.tsx) |
| Route constants | [apps/marketing/src/router/routes.ts](apps/marketing/src/router/routes.ts) |
| Build config | [apps/marketing/vite.config.ts](apps/marketing/vite.config.ts) |
| Vercel deploy | [apps/marketing/vercel.json](apps/marketing/vercel.json) |
| CDN redirects | [public/_redirects](public/_redirects) |
| Apache config | [apps/marketing/.htaccess](apps/marketing/.htaccess) |
| Nginx config | [apps/marketing/nginx.conf](apps/marketing/nginx.conf) |

---

## ✅ Current Route Status

```
46 Routes Total
├── Core Pages (8)
├── Company/Policy Pages (7)
├── Solutions Pages (9)
├── Platform Pages (7)
├── Resources Pages (8)
├── AI Pages (2)
└── System Routes (1)
```

---

## 🔧 Add New Route (3 Steps)

### Step 1: Create Page
```tsx
// apps/marketing/src/pages/MyPage.tsx
export const MyPage = () => {
  return <div>My Content</div>;
};
```

### Step 2: Add Route Config
```ts
// apps/marketing/src/router/routes.ts
MY_PAGE: '/my/page',
```

```tsx
// apps/marketing/src/router/AppRouter.tsx
import { MyPage } from '@/pages/MyPage';
<Route path={ROUTES.MY_PAGE} element={<MyPage />} />
```

### Step 3: Export & Test
```ts
// apps/marketing/src/pages/index.ts
export { MyPage } from './MyPage';
```

```bash
npm run dev --workspace=@cyrenza/marketing
# Test: http://localhost:3002/my/page
```

---

## 📊 Build Output Structure

```
dist/
├── index.html                    (23 KB) ← Main entry point
├── assets/
│   ├── main-C85wLr9o.js         (867 KB) ← App code
│   ├── main-MeqpP3PG.css        (137 KB) ← Styles
│   ├── react-vendor-BBZm3vQG.js (12 KB)  ← React
│   ├── router-vendor-8xkvUrCO.js(35 KB)  ← React Router
│   ├── ui-vendor-ua-j4pPt.js    (121 KB) ← UI libraries
│   └── store-vendor-BQJXsbZG.js (87 B)   ← State management
└── [3 other HTML files from public/]
```

---

## 🔍 Troubleshooting

| Problem | Solution |
|---------|----------|
| Routes show homepage | Check vercel.json rewrites (HTML-only) |
| CSS/JS not loading | Check Network tab for 404s, verify /assets/ paths |
| 404 on routes | Check AppRouter.tsx has Route definitions |
| Dev works, prod fails | Check deployment config (vercel.json, _redirects) |
| No cache on assets | Verify vite.config.ts has hash in filenames |

---

## 🌐 Deployment Platforms

### Vercel (Recommended)
- **Config:** vercel.json
- **Command:** `vercel deploy --prod`
- **Status:** ✅ Configured & ready

### Netlify
- **Config:** _redirects
- **Command:** `netlify deploy --prod`
- **Status:** ✅ Configured & ready

### Apache (Self-hosted)
- **Config:** .htaccess
- **Requires:** mod_rewrite enabled
- **Status:** ✅ Configured & ready

### Nginx (Self-hosted)
- **Config:** nginx.conf
- **Requires:** Copy to /etc/nginx/sites-available/
- **Status:** ✅ Configured & ready

---

## 🔐 Security Headers

All deployments include:
- ✅ HTTPS enforcement (HSTS)
- ✅ Clickjacking protection (X-Frame-Options)
- ✅ MIME type protection (X-Content-Type-Options)
- ✅ XSS protection (X-XSS-Protection)
- ✅ Privacy protection (Referrer-Policy)

---

## 💾 Caching Strategy

| Type | Cache Duration | Policy |
|------|---|---------|
| Static Assets | 1 year | Immutable (hashed filenames) |
| HTML | No cache | Always revalidate |
| API | Per route | Usually no-cache |

---

## 📈 Performance Metrics

- **Build time:** < 30 seconds
- **Bundle size:** 867 KB (main JS)
- **Total assets:** 11 files
- **Largest chunk:** main.js (867 KB)
- **Smallest chunk:** store-vendor.js (87 B)

---

## 🧪 Testing Routes

```bash
# Test via curl
curl -I http://localhost:3002/solutions/finance
curl -I http://localhost:3002/company/about
curl -I http://localhost:3002/contact/sales

# Test cache headers
curl -I http://localhost:3002/assets/main-*.js
curl -I http://localhost:3002/index.html

# Verify security headers
curl -I http://localhost:3002/ | grep -E 'X-|Strict'
```

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| [ROUTING_DEPLOYMENT_GUIDE.md](ROUTING_DEPLOYMENT_GUIDE.md) | Comprehensive technical guide |
| [ROUTING_DIAGNOSTICS.md](ROUTING_DIAGNOSTICS.md) | Troubleshooting & diagnostics |
| [TECHNICAL_UPDATES_SUMMARY.md](TECHNICAL_UPDATES_SUMMARY.md) | Summary of all changes |

---

## 🔄 Deployment Checklist

```
Before Production Deploy:
□ Run: bash verify-routing.sh (all pass)
□ Test locally: npm run dev
□ Build: pnpm run build:marketing
□ Check dist/ folder (single index.html)
□ Test routes in browser
□ Check Network tab for 404s
□ Review Security tab for headers
□ Deploy to Vercel/Netlify
□ Test production URLs
□ Verify caching headers
□ Monitor error tracking
```

---

## 🆘 Get Help

1. **View diagnostic guide:** `cat ROUTING_DIAGNOSTICS.md`
2. **Run verification:** `bash verify-routing.sh`
3. **Check browser console:** F12 → Console tab
4. **Check Network tab:** F12 → Network tab
5. **View deployment logs:** Check Vercel/Netlify dashboard

---

## 📞 Quick Commands Reference

```bash
# Setup
npm install -g vercel        # Install Vercel CLI
npm install -g netlify-cli   # Install Netlify CLI

# Development
npm run dev                   # Start dev server
npm run build                 # Build for production
npm run preview              # Preview production build

# Testing
npm test                      # Run tests
npm run lint                  # Lint code

# Deployment
vercel deploy                 # Deploy to Vercel (staging)
vercel deploy --prod         # Deploy to Vercel (production)
netlify deploy               # Deploy to Netlify (staging)
netlify deploy --prod        # Deploy to Netlify (production)

# Verification
bash verify-routing.sh       # Run full verification
bash quickstart-setup.sh     # Run setup script
```

---

## 🎯 Key Achievements

✅ **46 routes** registered and configured  
✅ **9 solution pages** for different industries  
✅ **8 resource pages** for documentation and training  
✅ **7 platform pages** for user dashboard  
✅ **Single HTML build** for true SPA  
✅ **Hash-based caching** for optimal performance  
✅ **Security headers** on all responses  
✅ **4 deployment options** (Vercel, Netlify, Apache, Nginx)  
✅ **Comprehensive documentation** and verification tools  
✅ **Production-ready** configuration  

---

## 📅 Last Updated

**Date:** January 8, 2026  
**Status:** ✅ Complete & Verified  
**Version:** 1.0  

For full details, see [TECHNICAL_UPDATES_SUMMARY.md](TECHNICAL_UPDATES_SUMMARY.md)
