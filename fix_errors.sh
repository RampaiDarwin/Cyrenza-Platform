#!/bin/bash

echo "🔧 Fixing TypeScript errors in migrated components..."
echo ""

# Fix 1: animated-ai-chat.tsx - sendMessage doesn't exist on homeService
echo "1️⃣ Fixing animated-ai-chat.tsx (sendMessage method)..."
python3 << 'PYEOF'
import re

file_path = "src/components/ui/animated-ai-chat.tsx"
with open(file_path, 'r') as f:
    content = f.read()

# The issue is homeService.sendMessage doesn't exist
# We need to check what method should be used or add it to home.service.ts
# Looking at line 432, find the usage
lines = content.split('\n')
for i, line in enumerate(lines[425:435], start=426):
    print(f"Line {i}: {line}")

PYEOF

# Fix 2: Canvas.tsx - Multiple issues
echo ""
echo "2️⃣ Fixing Canvas.tsx (canvasAPI import and type mismatches)..."
python3 << 'PYEOF'
import re

file_path = "src/components/workspace/Canvas.tsx"
with open(file_path, 'r') as f:
    content = f.read()

# Fix 2a: Remove canvasAPI import (line 6)
content = re.sub(
    r'import \{ canvasAPI \} from ["\']@/services["\']\;?\n',
    '',
    content
)

# Fix 2b: Find the projectFilter.status usage around line 50
lines = content.split('\n')
print("Lines 45-60:")
for i, line in enumerate(lines[44:60], start=45):
    print(f"Line {i}: {line}")

with open(file_path, 'w') as f:
    f.write(content)

print("✅ Removed canvasAPI import")

PYEOF

# Fix 3: Resources.tsx - activeWorkspace undefined
echo ""
echo "3️⃣ Fixing Resources.tsx (activeWorkspace reference)..."
python3 << 'PYEOF'
file_path = "src/components/workspace/Resources.tsx"
with open(file_path, 'r') as f:
    lines = f.readlines()

print("Lines 1220-1230:")
for i, line in enumerate(lines[1219:1230], start=1220):
    print(f"Line {i}: {line.rstrip()}")

PYEOF

# Fix 4: WorkflowBuilderFlow.tsx - Multiple issues
echo ""
echo "4️⃣ Fixing WorkflowBuilderFlow.tsx (duplicate imports and type issues)..."
python3 << 'PYEOF'
file_path = "src/components/workspace/WorkflowBuilderFlow.tsx"
with open(file_path, 'r') as f:
    lines = f.readlines()

print("Lines 65-75 (duplicate useWorkspace):")
for i, line in enumerate(lines[64:75], start=65):
    print(f"Line {i}: {line.rstrip()}")

print("\nLines 525-535 (activeWorkspace usage):")
for i, line in enumerate(lines[524:535], start=525):
    print(f"Line {i}: {line.rstrip()}")

print("\nLines 700-710 (createWorkflow call):")
for i, line in enumerate(lines[699:710], start=700):
    print(f"Line {i}: {line.rstrip()}")

print("\nLines 715-725 (startWorkflow call):")
for i, line in enumerate(lines[714:725], start=715):
    print(f"Line {i}: {line.rstrip()}")

PYEOF

echo ""
echo "🔍 Analysis complete. Now applying fixes..."

