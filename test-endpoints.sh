#!/bin/bash
# Test all frontend API endpoints

TOKEN=$(curl -s "http://localhost:8000/v1/auth/dev-token" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])")

echo "=== Testing Frontend API Endpoints ==="

test_endpoint() {
  local name=$1
  local url=$2
  echo -n "$name: "
  curl -s -w "[%{http_code}]" "$url" -H "Authorization: Bearer $TOKEN" | head -c 80
  echo ""
}

test_endpoint "1. Chat conversations" "http://localhost:8000/v1/chat/conversations"
test_endpoint "2. Agents catalog" "http://localhost:8000/v1/agents/catalog"
test_endpoint "3. Models" "http://localhost:8000/v1/models/models"
test_endpoint "4. Vault files" "http://localhost:8000/v1/vault/files"
test_endpoint "5. Artifacts" "http://localhost:8000/v1/artifacts"
test_endpoint "6. Sources" "http://localhost:8000/v1/sources"
test_endpoint "7. Knowledge patterns" "http://localhost:8000/v1/knowledge/patterns"
test_endpoint "8. Workspaces" "http://localhost:8000/v1/workspaces"
test_endpoint "9. Auth me" "http://localhost:8000/v1/auth/me"
test_endpoint "10. Vault folders" "http://localhost:8000/v1/vault/folders"

echo ""
echo "=== Done ==="
