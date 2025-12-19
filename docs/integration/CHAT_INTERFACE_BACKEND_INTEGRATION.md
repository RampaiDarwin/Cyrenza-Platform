# Chat Interface Backend Integration Documentation

## Overview

This document explains how our AI Chat Interface communicates with the backend API, including all endpoints, request/response structures, and authentication flow.

---

## 🎯 Chat Flow Architecture

```
User Types Message
    ↓
animated-ai-chat.tsx (UI Component)
    ↓
handleSendMessage()
    ↓
homeService.createTaskFromChat()
    ↓
callService('home', 'create_task_from_chat', {...})
    ↓
unifiedServiceClient.call()
    ↓
api.post('/service/home', {...})
    ↓
Axios Instance (apiClient.ts)
    ↓
POST https://api.cyrenza.com/api/v1/service/home
    ↓
Backend Processes Request
    ↓
Response Returns to Frontend
```

---

## 📁 File Structure

### 1. **Chat UI Component**
**File:** `apps/workspace/src/components/ui/animated-ai-chat.tsx`

This is the main chat interface where users interact with AI Employees.

**Key Functions:**
- `handleSendMessage()` - Triggered when user sends a message
- `handleAttachFile()` - Handles file attachments
- `createTaskFromChat()` - Creates local task representation

### 2. **Home Service**
**File:** `apps/workspace/src/services/home.service.ts`

Contains all AI chat-related backend API calls.

**Key Methods:**
- `createTaskFromChat()` - Creates task from chat message
- `sendMessageToAgent()` - Sends message to specific AI employee
- `askAgent()` - Quick question to AI without full execution

### 3. **Unified Service Client**
**File:** `apps/workspace/src/services/unified-service.ts`

Handles all backend service calls with unified pattern.

**Pattern:** `POST /service/{service_name}`

### 4. **API Client**
**File:** `apps/workspace/src/services/apiClient.ts`

Axios-based HTTP client with authentication and interceptors.

**Base URL:** `https://api.cyrenza.com/api/v1`

---

## 🔐 Authentication & Headers

### Request Headers (Automatic)

Every request includes these headers via Axios interceptors:

```typescript
{
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'Authorization': 'Bearer <token_from_localStorage>',
  'X-Workspace-ID': '<current_workspace_id>',
  'X-Tenant-ID': '<tenant_id>',
  'X-Request-ID': 'req_1234567890_abc123',
  'X-Client-Version': '2.1.0',
  'X-Client-Type': 'workspace-app',
}
```

### Authentication Flow

1. **Token Storage:** `localStorage.getItem('cyrenza_token')`
2. **Request Interceptor:** Adds `Authorization: Bearer <token>` to all requests
3. **Credentials:** `withCredentials: true` for CORS with cookies

**Code Location:** `apps/workspace/src/services/apiClient.ts` (lines 51-81)

---

## 💬 Chat Message Flow - Step by Step

### Step 1: User Types Message

**File:** `animated-ai-chat.tsx` (line 497)

```typescript
const handleSendMessage = async () => {
  if (value.trim()) {
    try {
      setIsTyping(true);
      
      console.log('💬 Sending message to backend:', value.trim());
      console.log('👤 Current AI Employee:', currentEmployee?.name, currentEmployee?.id);
      console.log('📎 Attachments:', attachments);
      
      // Call backend API
      const response = await homeService.createTaskFromChat({
        content: value.trim(),
        workspace_id: 'default_workspace',
        attachments: attachments,
      });
```

**Input:**
- `value.trim()` - User's message text
- `currentEmployee` - Selected AI Employee (optional)
- `attachments` - Array of file attachments (optional)

---

### Step 2: Call Home Service

**File:** `home.service.ts` (line 161)

```typescript
async createTaskFromChat(data: { 
  content: string; 
  workspace_id: string;
  attachments?: any[];
  conversation_id?: string;
}): Promise<any> {
  return (await callService('home', 'create_task_from_chat', {
    title: data.content,
    description: data.content,
    workspace_id: data.workspace_id,
    attachments: data.attachments || [],
    conversation_id: data.conversation_id,
  })).data;
}
```

**Request Payload:**
```json
{
  "title": "User's message",
  "description": "User's message",
  "workspace_id": "default_workspace",
  "attachments": [],
  "conversation_id": "optional_conversation_id"
}
```

---

### Step 3: Unified Service Call

**File:** `unified-service.ts` (line 129)

```typescript
export async function callService<TReq = any, TRes = any>(
  serviceName: ServiceName,
  actionOrRequest: string | ServiceRequest,
  data?: TReq
): Promise<ServiceResponse<TRes>> {
  // Handle old 3-parameter pattern
  if (typeof actionOrRequest === 'string') {
    const request: ServiceRequest = {
      action: actionOrRequest,
      data: data,
    };
    return unifiedServiceClient.call<TRes>(serviceName, request);
  }
  
  return unifiedServiceClient.call<TRes>(serviceName, actionOrRequest);
}
```

**Transforms to:**
```json
{
  "action": "create_task_from_chat",
  "data": {
    "title": "User's message",
    "description": "User's message",
    "workspace_id": "default_workspace",
    "attachments": [],
    "conversation_id": "optional_conversation_id"
  }
}
```

---

### Step 4: HTTP Request via Axios

**File:** `unified-service.ts` (line 68)

```typescript
async call<T = any>(
  serviceName: ServiceName,
  request: ServiceRequest
): Promise<ServiceResponse<T>> {
  try {
    if (import.meta.env.DEV) {
      logger.service('request', `Service: ${serviceName}, Action: ${request.action}`, request.data);
    }

    // Use cookie-based API client with Bearer token
    const response = await api.post<ServiceResponse<T>>(
      `/service/${serviceName}`,
      request
    );

    if (import.meta.env.DEV) {
      logger.service('response', 'Success', response.data);
    }

    return response.data!;
  } catch (error: any) {
    logger.error(`[Service ${serviceName}] Error`, error.response?.data || error.message);
    
    return {
      success: false,
      action: request.action,
      message: error.response?.data?.message || error.message || 'Service call failed',
      errors: error.response?.data?.errors,
    };
  }
}
```

**Actual HTTP Request:**
```http
POST https://api.cyrenza.com/api/v1/service/home
Content-Type: application/json
Authorization: Bearer <token>
X-Workspace-ID: <workspace_id>
X-Request-ID: req_1234567890_abc123
X-Client-Version: 2.1.0
X-Client-Type: workspace-app

{
  "action": "create_task_from_chat",
  "data": {
    "title": "Analyze Q4 financial reports",
    "description": "Analyze Q4 financial reports",
    "workspace_id": "default_workspace",
    "attachments": ["q4_report.pdf"],
    "conversation_id": "conv_123"
  }
}
```

---

### Step 5: Backend Response

**Expected Response Structure:**

```typescript
interface ServiceResponse<T> {
  success: boolean;
  action: string;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
  metadata?: {
    page?: number;
    limit?: number;
    total?: number;
    has_more?: boolean;
  };
}
```

**Success Response Example:**
```json
{
  "success": true,
  "action": "create_task_from_chat",
  "data": {
    "task_id": "task_abc123",
    "task_created": true,
    "content": "I'll analyze the Q4 financial reports for you.",
    "agent_assigned": "cy-financial-accountant",
    "execution_status": "pending"
  },
  "message": "Task created successfully"
}
```

**Error Response Example:**
```json
{
  "success": false,
  "action": "create_task_from_chat",
  "message": "Failed to create task",
  "errors": {
    "workspace_id": ["Workspace not found"],
    "content": ["Message is required"]
  }
}
```

---

### Step 6: Handle Response in UI

**File:** `animated-ai-chat.tsx` (line 527)

```typescript
if (response.task_created && response.task_id) {
  console.log('✅ Task created by backend with ID:', response.task_id);
  
  // Clear the input
  setValue("");
  setAttachments([]);
  
  // Navigate to task view
  navigateToTaskView(response.task_id);
} else {
  // No task created, show AI response
  console.log('💬 AI Response (no task):', response.content);
  
  setValue("");
  setAttachments([]);
}

setIsTyping(false);
```

---

## 🔄 Other AI Chat Endpoints

### 1. Send Message to Specific Agent

**Method:** `sendMessageToAgent()`  
**Endpoint:** `POST /service/home`  
**Action:** `send_message_to_agent`

**Request:**
```json
{
  "action": "send_message_to_agent",
  "data": {
    "agent_id": "cy-financial-accountant",
    "message": "Review this contract",
    "context": {
      "workspace_id": "ws_123",
      "project_id": "proj_456",
      "canvas_id": "canvas_789",
      "conversation_id": "conv_abc"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "action": "send_message_to_agent",
  "data": {
    "message_id": "msg_xyz789",
    "execution_id": "exec_def456",
    "agent_name": "Financial Accountant",
    "status": "executing"
  }
}
```

**Code Location:** `home.service.ts` (line 187)

---

### 2. Ask Agent (Quick Query)

**Method:** `askAgent()`  
**Endpoint:** `POST /service/home`  
**Action:** `ask_agent`

**Request:**
```json
{
  "action": "ask_agent",
  "data": {
    "agent_id": "cy-financial-accountant",
    "question": "What's the current cash flow status?",
    "context": {
      "workspace_id": "ws_123"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "action": "ask_agent",
  "data": {
    "answer": "Based on latest data, cash flow is positive at $2.5M...",
    "agent_name": "Financial Accountant",
    "confidence": 0.95,
    "sources": [
      {"type": "document", "id": "doc_123", "title": "Q4 Report"}
    ]
  }
}
```

**Code Location:** `home.service.ts` (line 213)

---

## 🛡️ Error Handling

### Frontend Error Handling

**File:** `animated-ai-chat.tsx` (line 557)

```typescript
try {
  // Send message to backend
  const response = await homeService.createTaskFromChat({...});
  
  // Handle success
  if (response.task_created && response.task_id) {
    navigateToTaskView(response.task_id);
  }
} catch (error) {
  console.error('❌ Failed to send message to backend:', error);
  
  // Fallback: Create local task if backend fails
  console.warn('⚠️ Falling back to local task creation');
  try {
    const taskId = await createTaskFromChat(value.trim(), currentEmployee?.id, attachments);
    navigateToTaskView(taskId);
  } catch (fallbackError) {
    console.error('❌ Fallback task creation also failed:', fallbackError);
  }
  
  setIsTyping(false);
  setValue("");
  setAttachments([]);
}
```

### Backend Error Responses

**Unified Service Client Handles:**
1. Network errors
2. HTTP status errors (4xx, 5xx)
3. Malformed responses
4. Timeout errors

**Error Format:**
```typescript
{
  success: false,
  action: 'create_task_from_chat',
  message: 'Service call failed',
  errors: {
    field_name: ['Error message 1', 'Error message 2']
  }
}
```

---

## 📊 API Configuration

### Base Configuration

**File:** `apiClient.ts`

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.cyrenza.com/api/v1';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // ✅ Required for CORS with credentials
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Client-Version': import.meta.env.VITE_APP_VERSION || '2.1.0',
    'X-Client-Type': 'workspace-app',
  },
});
```

### Environment Variables

**Development (`.env`):**
```bash
VITE_API_BASE_URL=https://api.cyrenza.com/api/v1
```

**Production (`.env.production`):**
```bash
VITE_API_BASE_URL=https://api.cyrenza.com/api/v1
```

---

## 🔍 Request/Response Logging

### Development Logs

**Enabled in:** `import.meta.env.DEV`

**Request Logs:**
```
[API Request] POST /service/home
[Headers] {Authorization: "Bearer ...", X-Workspace-ID: "..."}
[Body] {action: "create_task_from_chat", data: {...}}
```

**Response Logs:**
```
[API Response] 200 OK
[Data] {success: true, action: "create_task_from_chat", data: {...}}
```

**Service Logs:**
```
🔵 [Service request] Service: home, Action: create_task_from_chat
🟢 [Service response] Success
```

---

## 📋 Complete API Endpoint Reference

### Chat & AI Endpoints

| Endpoint | Action | Method | Description |
|----------|--------|--------|-------------|
| `/service/home` | `create_task_from_chat` | POST | Create task from chat message |
| `/service/home` | `send_message_to_agent` | POST | Send message to specific AI employee |
| `/service/home` | `ask_agent` | POST | Quick question to AI employee |
| `/service/home` | `get_welcome` | POST | Get welcome message |
| `/service/home` | `get_conversation` | POST | Get conversation history |
| `/service/home` | `clear_conversation` | POST | Clear conversation |
| `/service/home` | `get_workspace_context` | POST | Get workspace context |
| `/service/home` | `get_task_panel` | POST | Get task panel data |

### Authentication Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/google/url` | GET | Get Google OAuth URL |
| `/auth/google/callback` | GET | Handle Google OAuth callback |
| `/auth/login` | POST | Email/password login |
| `/auth/register` | POST | User registration |
| `/auth/logout` | POST | User logout |
| `/users/me` | GET | Get current user |

---

## 🎯 Key Takeaways

### ✅ What We Use
1. **Axios HTTP Client** - Modern, feature-rich
2. **Bearer Token Authentication** - Stored in localStorage
3. **Unified Service Pattern** - Single endpoint per service
4. **Automatic Headers** - Interceptors add auth/context
5. **Error Handling** - Comprehensive with fallbacks
6. **CORS with Credentials** - `withCredentials: true`

### ❌ What We DON'T Use
1. ❌ Native fetch API (replaced with Axios)
2. ❌ Multiple REST endpoints (replaced with unified services)
3. ❌ Manual token management (interceptors handle it)
4. ❌ Hard-coded URLs (environment variables)

### 🔐 Security Features
1. ✅ Bearer token in Authorization header
2. ✅ HTTP-only cookies for session
3. ✅ CORS with credentials
4. ✅ Request ID tracking
5. ✅ Workspace/tenant isolation
6. ✅ Client version tracking

---

## 📝 Code File References

### Core Files
1. **Chat UI**: `/apps/workspace/src/components/ui/animated-ai-chat.tsx`
   - Lines 497-610: `handleSendMessage()` function

2. **Home Service**: `/apps/workspace/src/services/home.service.ts`
   - Lines 161-174: `createTaskFromChat()`
   - Lines 187-211: `sendMessageToAgent()`
   - Lines 213-233: `askAgent()`

3. **Unified Service**: `/apps/workspace/src/services/unified-service.ts`
   - Lines 62-97: `UnifiedServiceClient.call()`
   - Lines 129-146: `callService()` function

4. **API Client**: `/apps/workspace/src/services/apiClient.ts`
   - Lines 13-44: Axios instance configuration
   - Lines 51-81: Request interceptor with auth

### Configuration Files
1. **Environment**: `/.env` and `/.env.production`
2. **TypeScript Config**: `/tsconfig.json`
3. **Vite Config**: `/vite.config.ts`

---

## 🚀 Backend Requirements

For the chat interface to work, backend must provide:

### Required Endpoints
✅ `POST /service/home` - Unified home service endpoint

### Required Actions
✅ `create_task_from_chat` - Create task from message  
✅ `send_message_to_agent` - Send message to AI employee  
✅ `ask_agent` - Quick AI query  

### Required Response Format
```typescript
{
  success: boolean,
  action: string,
  data?: any,
  message?: string,
  errors?: Record<string, string[]>
}
```

### Authentication
✅ Bearer token validation  
✅ HTTP-only session cookies  
✅ Workspace/tenant context headers  

---

**Last Updated:** October 26, 2025  
**Version:** 2.1.0  
**Status:** ✅ Production Ready  
**Backend Integration:** Server-side with Bearer token auth
