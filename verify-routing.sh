#!/bin/bash

# Cyrenza Marketing App - Build & Deployment Verification Script
# This script validates routing configuration, build output, and deployment readiness

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MARKETING_APP="$SCRIPT_DIR/apps/marketing"
BUILD_OUTPUT="$MARKETING_APP/dist"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0
WARNINGS=0

# Helper functions
print_header() {
  echo -e "\n${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

print_success() {
  echo -e "${GREEN}✓ PASS${NC}: $1"
  ((PASSED++))
}

print_error() {
  echo -e "${RED}✗ FAIL${NC}: $1"
  ((FAILED++))
}

print_warning() {
  echo -e "${YELLOW}⚠ WARN${NC}: $1"
  ((WARNINGS++))
}

# 1. Check TypeScript Configuration
print_header "1. Checking TypeScript Configuration"

if [ -f "$MARKETING_APP/tsconfig.json" ]; then
  print_success "tsconfig.json exists"
  
  # Check for common issues
  if grep -q "strict.*true" "$MARKETING_APP/tsconfig.json"; then
    print_success "Strict mode enabled"
  else
    print_warning "Strict mode not enabled (optional but recommended)"
  fi
else
  print_error "tsconfig.json not found"
fi

# 2. Check Vite Configuration
print_header "2. Checking Vite Configuration"

if [ -f "$MARKETING_APP/vite.config.ts" ]; then
  print_success "vite.config.ts exists"
  
  # Check for build configuration
  if grep -q "rollupOptions" "$MARKETING_APP/vite.config.ts"; then
    print_success "Rollup options configured"
  else
    print_warning "No rollupOptions configuration found"
  fi
  
  # Check for alias configuration
  if grep -q "alias:" "$MARKETING_APP/vite.config.ts"; then
    print_success "Path aliases configured"
  else
    print_error "No path aliases found"
  fi
else
  print_error "vite.config.ts not found"
fi

# 3. Check Package.json Scripts
print_header "3. Checking Package.json Build Scripts"

if [ -f "$MARKETING_APP/package.json" ]; then
  print_success "package.json exists"
  
  if grep -q '"build"' "$MARKETING_APP/package.json"; then
    BUILD_CMD=$(grep -A1 '"build"' "$MARKETING_APP/package.json" | tail -1)
    echo "Build command: $BUILD_CMD"
    print_success "Build script found"
  else
    print_error "Build script not found in package.json"
  fi
  
  if grep -q '"dev"' "$MARKETING_APP/package.json"; then
    print_success "Dev script found"
  else
    print_error "Dev script not found"
  fi
else
  print_error "package.json not found"
fi

# 4. Check Deployment Configuration Files
print_header "4. Checking Deployment Configuration"

if [ -f "$MARKETING_APP/vercel.json" ]; then
  print_success "vercel.json exists"
  
  # Validate JSON
  if jq empty "$MARKETING_APP/vercel.json" 2>/dev/null; then
    print_success "vercel.json is valid JSON"
    
    # Check for required fields
    if jq -e '.buildCommand' "$MARKETING_APP/vercel.json" >/dev/null; then
      print_success "buildCommand configured"
    else
      print_warning "buildCommand not found"
    fi
    
    if jq -e '.outputDirectory' "$MARKETING_APP/vercel.json" >/dev/null; then
      OUTPUT_DIR=$(jq -r '.outputDirectory' "$MARKETING_APP/vercel.json")
      if [ "$OUTPUT_DIR" = "dist" ]; then
        print_success "outputDirectory correctly set to 'dist'"
      else
        print_warning "outputDirectory is '$OUTPUT_DIR' (expected 'dist')"
      fi
    else
      print_error "outputDirectory not configured"
    fi
    
    if jq -e '.rewrites' "$MARKETING_APP/vercel.json" >/dev/null; then
      REWRITE_COUNT=$(jq '.rewrites | length' "$MARKETING_APP/vercel.json")
      print_success "Rewrites configured ($REWRITE_COUNT rule(s))"
    else
      print_warning "No rewrites found (may cause SPA routing issues)"
    fi
  else
    print_error "vercel.json contains invalid JSON"
  fi
else
  print_warning "vercel.json not found (required for Vercel deployment)"
fi

if [ -f "$SCRIPT_DIR/public/_redirects" ]; then
  print_success "_redirects file exists"
  
  # Check for SPA fallback rule
  if grep -q '/index.html' "$SCRIPT_DIR/public/_redirects"; then
    print_success "_redirects has SPA fallback rule"
  else
    print_warning "_redirects missing SPA fallback (/* /index.html 200)"
  fi
else
  print_warning "_redirects not found (needed for Netlify/CDN)"
fi

# 5. Check AppRouter Configuration
print_header "5. Checking Route Configuration"

APPROUTER_FILE="$MARKETING_APP/src/router/AppRouter.tsx"
ROUTES_FILE="$MARKETING_APP/src/router/routes.ts"

if [ -f "$APPROUTER_FILE" ]; then
  print_success "AppRouter.tsx exists"
  
  # Count routes
  ROUTE_COUNT=$(grep -c '<Route' "$APPROUTER_FILE" || echo "0")
  if [ "$ROUTE_COUNT" -gt 10 ]; then
    print_success "Multiple routes configured ($ROUTE_COUNT Route definitions)"
  else
    print_warning "Only $ROUTE_COUNT routes found (might be incomplete)"
  fi
  
  # Check for catch-all route
  if grep -q 'path="\*"' "$APPROUTER_FILE"; then
    print_success "Catch-all route (404) configured"
  else
    print_warning "No catch-all route found for 404 handling"
  fi
else
  print_error "AppRouter.tsx not found"
fi

if [ -f "$ROUTES_FILE" ]; then
  print_success "routes.ts exists"
  
  # Count route definitions
  ROUTE_DEFS=$(grep -c ':.*/.*' "$ROUTES_FILE" || echo "0")
  if [ "$ROUTE_DEFS" -gt 20 ]; then
    print_success "Route constants defined ($ROUTE_DEFS routes)"
  else
    print_warning "Only $ROUTE_DEFS route constants found"
  fi
else
  print_error "routes.ts not found"
fi

# 6. Check Build Output (if exists)
print_header "6. Checking Build Output"

if [ -d "$BUILD_OUTPUT" ]; then
  print_success "Build output directory exists"
  
  # Count HTML files
  HTML_COUNT=$(find "$BUILD_OUTPUT" -name "*.html" | wc -l)
  if [ "$HTML_COUNT" -eq 1 ]; then
    print_success "Exactly one HTML file in dist (correct for SPA)"
  else
    print_error "Found $HTML_COUNT HTML files (should be exactly 1 for SPA)"
  fi
  
  # Check index.html exists
  if [ -f "$BUILD_OUTPUT/index.html" ]; then
    print_success "index.html found in build output"
    
    # Check file size
    FILE_SIZE=$(wc -c < "$BUILD_OUTPUT/index.html")
    if [ "$FILE_SIZE" -lt 50000 ]; then
      print_success "index.html is reasonably sized ($((FILE_SIZE / 1024))KB)"
    else
      print_warning "index.html is large ($((FILE_SIZE / 1024))KB) - might include inline assets"
    fi
  else
    print_error "index.html not found in build output"
  fi
  
  # Check assets directory
  if [ -d "$BUILD_OUTPUT/assets" ]; then
    print_success "assets directory exists"
    
    ASSET_COUNT=$(find "$BUILD_OUTPUT/assets" -type f | wc -l)
    print_success "Found $ASSET_COUNT asset files"
    
    # Check for hashed filenames
    HASHED=$(find "$BUILD_OUTPUT/assets" -type f | grep -E '\.[a-f0-9]{6,}\.' | wc -l)
    if [ "$HASHED" -gt 0 ]; then
      print_success "Assets are hashed for caching ($HASHED files)"
    else
      print_warning "No hashed asset filenames found (caching may not work optimally)"
    fi
  else
    print_warning "assets directory not found in build output"
  fi
  
  # Check total size
  TOTAL_SIZE=$(du -sh "$BUILD_OUTPUT" | cut -f1)
  print_success "Build output total size: $TOTAL_SIZE"
  
else
  print_warning "Build output not found - run 'pnpm run build:marketing' first"
fi

# 7. Check Server Configuration Files
print_header "7. Checking Server Configuration"

if [ -f "$MARKETING_APP/.htaccess" ]; then
  print_success ".htaccess file exists (for Apache)"
  
  if grep -q 'RewriteRule.*index.html' "$MARKETING_APP/.htaccess"; then
    print_success "SPA rewrite rule configured in .htaccess"
  else
    print_warning "No SPA rewrite rule in .htaccess"
  fi
else
  print_warning ".htaccess not found (needed for Apache servers)"
fi

if [ -f "$MARKETING_APP/nginx.conf" ]; then
  print_success "nginx.conf file exists"
  
  if grep -q 'try_files.*index.html' "$MARKETING_APP/nginx.conf"; then
    print_success "SPA rewrite configured in nginx.conf"
  else
    print_warning "No SPA rewrite rule in nginx.conf"
  fi
else
  print_warning "nginx.conf not found (needed for Nginx servers)"
fi

# 8. Check Development Server Setup
print_header "8. Checking Development Setup"

if grep -q "port.*3002" "$MARKETING_APP/vite.config.ts"; then
  print_success "Development server port configured (3002)"
else
  print_warning "Development server port might not be standard (3002)"
fi

# 9. Check Security Configuration
print_header "9. Checking Security Headers Configuration"

SECURITY_HEADERS=("X-Content-Type-Options" "X-Frame-Options" "X-XSS-Protection" "Strict-Transport-Security")

HEADERS_CONFIGURED=0
for HEADER in "${SECURITY_HEADERS[@]}"; do
  if grep -q "$HEADER" "$MARKETING_APP/vercel.json" "$MARKETING_APP/.htaccess" "$SCRIPT_DIR/public/_redirects" 2>/dev/null; then
    ((HEADERS_CONFIGURED++))
  fi
done

if [ "$HEADERS_CONFIGURED" -ge 3 ]; then
  print_success "Multiple security headers configured ($HEADERS_CONFIGURED/$((${#SECURITY_HEADERS[@]}))"
else
  print_warning "Only $HEADERS_CONFIGURED/${#SECURITY_HEADERS[@]} security headers configured"
fi

# 10. Generate Summary
print_header "10. Test Summary"

TOTAL=$((PASSED + FAILED + WARNINGS))
echo -e "Checks run:  $TOTAL"
echo -e "${GREEN}Passed:${NC}   $PASSED"
echo -e "${RED}Failed:${NC}   $FAILED"
echo -e "${YELLOW}Warnings:${NC} $WARNINGS"

if [ "$FAILED" -eq 0 ]; then
  echo -e "\n${GREEN}✓ All critical checks passed!${NC}"
  exit 0
else
  echo -e "\n${RED}✗ Some checks failed. Review above for details.${NC}"
  exit 1
fi
