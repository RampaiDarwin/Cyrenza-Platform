#!/bin/bash

# Cyrenza Platform - Deployment Verification Script

echo "🚀 Cyrenza Platform - Deployment Verification"
echo "============================================="

# Check Node version
echo "📦 Node.js Version:"
node --version
echo ""

# Check npm version
echo "📦 npm Version:"
npm --version
echo ""

# Clean previous builds
echo "🧹 Cleaning previous builds..."
npm run clean
echo ""

# Type check
echo "🔍 Running TypeScript checks..."
if npm run type-check; then
    echo "✅ TypeScript checks passed"
else
    echo "❌ TypeScript checks failed"
    exit 1
fi
echo ""

# Format check
echo "💅 Checking code formatting..."
if npm run format:check; then
    echo "✅ Code formatting is correct"
else
    echo "⚠️  Code formatting issues found, auto-fixing..."
    npm run format
fi
echo ""

# Build for production
echo "🏗️  Building for production..."
if npm run build:prod; then
    echo "✅ Production build successful"
else
    echo "❌ Production build failed"
    exit 1
fi
echo ""

# Check build output
echo "📊 Build Output Analysis:"
echo "------------------------"
ls -la dist/
echo ""

# Check bundle sizes
echo "📈 Bundle Size Analysis:"
echo "----------------------"
find dist -name "*.js" -exec du -h {} \; | sort -hr
echo ""

echo "🎉 Deployment verification completed successfully!"
echo ""
echo "Next steps:"
echo "- Upload dist/ folder to your hosting provider"
echo "- Configure environment variables"
echo "- Set up routing for SPA"
echo "- Monitor performance and errors"
