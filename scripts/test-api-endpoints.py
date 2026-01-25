#!/usr/bin/env python3
"""
Test all frontend API endpoints against the backend.
Run this script when the backend is running at localhost:8000
"""

import requests
import json
from typing import Dict, List, Tuple

BASE_URL = "http://localhost:8000"

# All endpoints the frontend expects to call
ENDPOINTS: List[Tuple[str, str, str]] = [
    # Auth
    ("GET", "/v1/auth/me", "auth.ts"),
    ("POST", "/v1/auth/login", "auth.ts"),
    ("POST", "/v1/auth/register", "auth.ts"),
    ("POST", "/v1/auth/logout", "auth.ts"),
    ("POST", "/v1/auth/refresh", "auth.ts"),
    ("POST", "/v1/auth/forgot-password", "auth.ts"),
    ("POST", "/v1/auth/verify-email", "auth.ts"),
    ("GET", "/v1/auth/dev-token", "devAuth.ts"),
    
    # Chat
    ("GET", "/v1/chat/conversations", "chat.ts"),
    ("POST", "/v1/chat", "chat.ts"),
    ("GET", "/v1/chat/{id}", "chat.ts"),
    ("DELETE", "/v1/chat/{id}", "chat.ts"),
    
    # Agents
    ("GET", "/v1/agents/catalog", "agents.ts"),
    ("GET", "/v1/agents/industries", "agents.ts"),
    ("GET", "/v1/agents/{id}", "agents.ts"),
    ("POST", "/v1/agents/{id}/execute", "agents.ts"),
    ("GET", "/v1/agents/async/{job_id}", "agents.ts"),
    
    # Vault (Files only - folders don't exist on backend)
    ("GET", "/v1/vault/files", "vault.ts"),
    ("GET", "/v1/vault/files/{id}", "vault.ts"),
    ("POST", "/v1/vault/files", "vault.ts"),
    ("DELETE", "/v1/vault/files/{id}", "vault.ts"),
    ("GET", "/v1/vault/folders", "vault.ts - EXPECTED TO FAIL"),
    
    # Artifacts
    ("GET", "/v1/artifacts", "artifacts.ts"),
    ("GET", "/v1/artifacts/{id}", "artifacts.ts"),
    ("POST", "/v1/artifacts", "artifacts.ts"),
    ("DELETE", "/v1/artifacts/{id}", "artifacts.ts"),
    ("GET", "/v1/artifacts/{id}/download", "artifacts.ts"),
    ("POST", "/v1/artifacts/{id}/pin", "artifacts.ts"),
    ("DELETE", "/v1/artifacts/{id}/pin", "artifacts.ts"),
    
    # Sources
    ("GET", "/v1/sources", "sources.ts"),
    ("GET", "/v1/sources/{id}", "sources.ts"),
    ("POST", "/v1/sources", "sources.ts"),
    ("PUT", "/v1/sources/{id}", "sources.ts"),
    ("DELETE", "/v1/sources/{id}", "sources.ts"),
    
    # Knowledge
    ("GET", "/v1/knowledge/patterns", "knowledge.ts"),
    ("GET", "/v1/knowledge/patterns/{id}", "knowledge.ts"),
    ("POST", "/v1/knowledge/extract", "knowledge.ts"),
    ("GET", "/v1/knowledge/stats", "knowledge.ts"),
    
    # Integrations/Connections
    ("GET", "/v1/integrations", "connections.ts"),
    ("GET", "/v1/integrations/available", "connections.ts"),
    ("GET", "/v1/integrations/{provider}", "connections.ts"),
    ("POST", "/v1/integrations/{provider}/connect", "connections.ts"),
    ("DELETE", "/v1/integrations/{provider}", "connections.ts"),
    
    # Workspaces
    ("GET", "/v1/workspaces", "workspaces.ts"),
    ("GET", "/v1/workspaces/{id}", "workspaces.ts"),
    ("POST", "/v1/workspaces", "workspaces.ts"),
    ("PATCH", "/v1/workspaces/{id}", "workspaces.ts"),
    ("DELETE", "/v1/workspaces/{id}", "workspaces.ts"),
    
    # Billing
    ("GET", "/v1/billing/usage", "billing.ts"),
    ("GET", "/v1/billing/subscription", "billing.ts"),
    ("GET", "/v1/billing/invoices", "billing.ts"),
    
    # Models
    ("GET", "/v1/models/models", "models.ts"),
    ("GET", "/v1/models/models/{id}", "models.ts"),
    
    # Workflows
    ("GET", "/v1/workflows", "workflows.ts"),
    ("GET", "/v1/workflows/{id}", "workflows.ts"),
    ("POST", "/v1/workflows", "workflows.ts"),
    
    # Triggers
    ("GET", "/v1/triggers", "triggers.ts"),
    ("POST", "/v1/triggers", "triggers.ts"),
    
    # Documents
    ("GET", "/v1/documents", "documents.ts"),
    ("POST", "/v1/documents", "documents.ts"),
]


def get_dev_token() -> str:
    """Get a dev token from the backend"""
    try:
        resp = requests.get(f"{BASE_URL}/v1/auth/dev-token", timeout=5)
        if resp.status_code == 200:
            return resp.json()["access_token"]
    except Exception as e:
        print(f"❌ Failed to get dev token: {e}")
    return ""


def test_endpoint(method: str, path: str, token: str) -> Tuple[int, str]:
    """Test a single endpoint and return status code and result"""
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Replace path parameters with dummy values
    url = f"{BASE_URL}{path}"
    url = url.replace("{id}", "test-id-123")
    url = url.replace("{job_id}", "test-job-123")
    url = url.replace("{provider}", "github")
    
    try:
        if method == "GET":
            resp = requests.get(url, headers=headers, timeout=5)
        elif method == "POST":
            resp = requests.post(url, headers=headers, json={}, timeout=5)
        elif method == "PUT":
            resp = requests.put(url, headers=headers, json={}, timeout=5)
        elif method == "PATCH":
            resp = requests.patch(url, headers=headers, json={}, timeout=5)
        elif method == "DELETE":
            resp = requests.delete(url, headers=headers, timeout=5)
        else:
            return -1, f"Unknown method: {method}"
        
        return resp.status_code, resp.text[:100] if resp.text else ""
    except requests.exceptions.ConnectionError:
        return -1, "Connection refused"
    except Exception as e:
        return -1, str(e)


def main():
    print("=" * 60)
    print("CYRENZA API ENDPOINT TEST")
    print("=" * 60)
    
    # Check if backend is running
    try:
        resp = requests.get(f"{BASE_URL}/health", timeout=2)
        print(f"✅ Backend is running (health: {resp.status_code})")
    except:
        print("❌ Backend is NOT running at localhost:8000")
        print("   Please start the backend first!")
        return
    
    # Get dev token
    token = get_dev_token()
    if not token:
        print("❌ Could not get dev token")
        return
    print(f"✅ Got dev token: {token[:20]}...")
    print()
    
    # Test all endpoints
    results: Dict[str, List] = {
        "success": [],  # 200, 201
        "validation": [],  # 422 (endpoint exists but needs data)
        "not_found": [],  # 404
        "not_allowed": [],  # 405
        "other": [],
    }
    
    for method, path, source in ENDPOINTS:
        status, detail = test_endpoint(method, path, token)
        
        if status in [200, 201]:
            results["success"].append((method, path, source))
            print(f"✅ {method:6} {path}")
        elif status == 422:
            results["validation"].append((method, path, source))
            print(f"⚠️  {method:6} {path} → 422 (needs valid data)")
        elif status == 404:
            results["not_found"].append((method, path, source))
            print(f"❌ {method:6} {path} → 404 NOT FOUND")
        elif status == 405:
            results["not_allowed"].append((method, path, source))
            print(f"⛔ {method:6} {path} → 405 METHOD NOT ALLOWED")
        else:
            results["other"].append((method, path, source, status))
            print(f"❓ {method:6} {path} → {status}")
    
    # Summary
    print()
    print("=" * 60)
    print("SUMMARY")
    print("=" * 60)
    print(f"✅ Working:     {len(results['success'])}")
    print(f"⚠️  Validation:  {len(results['validation'])} (endpoint exists, needs valid request data)")
    print(f"❌ Not Found:   {len(results['not_found'])}")
    print(f"⛔ Not Allowed: {len(results['not_allowed'])}")
    print(f"❓ Other:       {len(results['other'])}")
    
    if results["not_found"]:
        print()
        print("ENDPOINTS THAT NEED FIXING (404):")
        for method, path, source in results["not_found"]:
            print(f"  {method:6} {path}  (from {source})")
    
    if results["not_allowed"]:
        print()
        print("ENDPOINTS WITH WRONG METHOD (405):")
        for method, path, source in results["not_allowed"]:
            print(f"  {method:6} {path}  (from {source})")


if __name__ == "__main__":
    main()
