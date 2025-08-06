# Cyrenza Platform - Deployment Guide

## 🚀 Quick Deploy

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Environment variables configured

### Production Build
```bash
# Install dependencies
npm ci

# Run production build with all checks
npm run build:prod

# Preview the production build
npm run serve
```

## 📋 Pre-Deployment Checklist

### ✅ Code Quality
- [ ] All TypeScript types are properly defined
- [ ] ESLint passes without errors (`npm run lint:check`)
- [ ] Prettier formatting is applied (`npm run format:check`)
- [ ] No console.log statements in production code
- [ ] All TODO comments are addressed or documented

### ✅ Environment Configuration
- [ ] `.env.production` file is configured
- [ ] API endpoints are set to production URLs
- [ ] Third-party service keys are configured
- [ ] Analytics and monitoring are enabled

### ✅ Performance
- [ ] Bundle size is optimized
- [ ] Images are optimized for web
- [ ] Lazy loading is implemented where appropriate
- [ ] Code splitting is configured

### ✅ Security
- [ ] No sensitive data in client-side code
- [ ] Environment variables are properly secured
- [ ] HTTPS is enforced in production
- [ ] CSP headers are configured

## 🌐 Deployment Options

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Netlify
```bash
# Build command: npm run build:prod
# Publish directory: dist
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build:prod
EXPOSE 4173
CMD ["npm", "run", "serve"]
```

## 📊 Post-Deployment

### Monitoring
- [ ] Error tracking (Sentry) is working
- [ ] Analytics (Google Analytics) is tracking
- [ ] Performance metrics are being collected
- [ ] Uptime monitoring is configured

### Testing
- [ ] All critical user flows work
- [ ] Authentication is working
- [ ] API connections are stable
- [ ] Mobile responsiveness is verified

## 🔧 Troubleshooting

### Common Issues
1. **Build fails**: Check TypeScript errors with `npm run type-check`
2. **404 on routes**: Ensure SPA fallback is configured on your hosting
3. **Environment variables not working**: Make sure they start with `VITE_`
4. **Large bundle size**: Run `npm run analyze` to identify heavy dependencies

### Support
- Check the [GitHub Issues](https://github.com/RampaiDarwin/Cyrenza-Platform-Vite/issues)
- Review deployment logs for specific errors
- Verify all environment variables are set correctly
