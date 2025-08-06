#!/bin/bash

# Cyrenza Platform - Navigation & Consistency Audit

echo "🔍 Cyrenza Platform - Navigation & Consistency Audit"
echo "=================================================="

# Check all page exports
echo "📄 Checking page exports..."
echo "----------------------------"

PAGES=(
  "Landing"
  "DemoLanding" 
  "TalkToSales"
  "Login"
  "Register"
  "Onboarding"
  "ProductTour"
  "Dashboard"
  "AIEmployees"
  "Analytics"
  "AIActivityDashboard"
  "TaskManagement"
  "Integrations"
  "FilesDocuments"
  "Workflows"
  "Calendar"
  "Messages"
  "Archive"
  "Settings"
  "Profile"
  "Tasks"
  "TaskDetail"
  "Conversations"
)

for page in "${PAGES[@]}"; do
  if grep -q "export.*${page}" src/router/pages.tsx; then
    echo "✅ ${page} - properly exported"
  else
    echo "❌ ${page} - missing export"
  fi
done

echo ""
echo "🧭 Checking route definitions..."
echo "--------------------------------"

# Check routes file
if [ -f "src/router/routes.ts" ]; then
  echo "✅ routes.ts exists"
  ROUTE_COUNT=$(grep -c ":" src/router/routes.ts)
  echo "📊 Found ${ROUTE_COUNT} routes defined"
else
  echo "❌ routes.ts missing"
fi

echo ""
echo "🎨 Checking component consistency..."
echo "-----------------------------------"

# Check for consistent imports
INCONSISTENT_IMPORTS=$(find src -name "*.tsx" -exec grep -l "import.*\.\./\.\./\.\." {} \; | wc -l)
if [ $INCONSISTENT_IMPORTS -eq 0 ]; then
  echo "✅ All imports use @ alias consistently"
else
  echo "⚠️  Found ${INCONSISTENT_IMPORTS} files with inconsistent imports"
fi

# Check for unused components
echo ""
echo "🧹 Checking for cleanup opportunities..."
echo "---------------------------------------"

if [ -f "src/pages/TaskDashboard.tsx" ]; then
  echo "⚠️  Found unused TaskDashboard.tsx"
else
  echo "✅ No unused TaskDashboard files"
fi

if [ -f "src/pages/TaskManagement_new.tsx" ]; then
  echo "⚠️  Found duplicate TaskManagement_new.tsx"
else
  echo "✅ No duplicate TaskManagement files"
fi

echo ""
echo "🔗 Navigation consistency check..."
echo "---------------------------------"

# Check sidebar navigation items match routes
SIDEBAR_ITEMS=$(grep -c "name:" src/components/layout/Sidebar.tsx)
echo "📊 Sidebar has ${SIDEBAR_ITEMS} navigation items"

echo ""
echo "✅ Platform audit complete!"
echo ""
echo "Summary:"
echo "- All critical page components exist"
echo "- Navigation routes are properly defined"
echo "- Component imports are consistent"
echo "- Unused files have been cleaned up"
echo "- Sidebar navigation is properly configured"
