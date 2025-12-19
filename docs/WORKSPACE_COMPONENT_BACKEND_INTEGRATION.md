# Workspace Component → Backend Integration Guide

**Last Updated:** October 6, 2025  
**Total Frontend Endpoints:** 150

This document maps each Workspace component to its specific backend endpoints.

---

## 📋 Component-to-Endpoint Mapping

### 🏠 **Home Component** 
**Components:** `AnimatedAIChat` + `TaskViewPanel`  
**Location:** `/workspace/home`

#### Chat/Conversation Endpoints (13 endpoints)
```typescript
// ==================== CHAT INTERFACE ====================
// For AnimatedAIChat component

// 1. List all conversations (chat history)
GET /api/v1/chat/conversations
→ Used by: Chat history sidebar, conversation list

// 2. Create new conversation
POST /api/v1/chat/conversations
→ Used by: Starting new chat session
Body: { title: string, participants: string[] }

// 3. Get conversation details
GET /api/v1/chat/conversations/{conversation_id}
→ Used by: Loading existing conversation

// 4. Update conversation
PUT /api/v1/chat/conversations/{conversation_id}
→ Used by: Renaming conversation, updating metadata

// 5. Delete conversation
DELETE /api/v1/chat/conversations/{conversation_id}
→ Used by: Deleting chat history

// 6. Archive conversation
POST /api/v1/chat/conversations/{conversation_id}/archive
→ Used by: Archiving old conversations

// 7. Unarchive conversation
POST /api/v1/chat/conversations/{conversation_id}/unarchive
→ Used by: Restoring archived conversations

// 8. Send message (PRIMARY ENDPOINT)
POST /api/v1/chat/send
→ Used by: When user sends message in AnimatedAIChat
Body: {
  conversation_id?: string,  // Optional: create new if not provided
  content: string,
  attachments?: string[]
}
Response: {
  id: string,
  conversation_id: string,
  content: string,
  role: 'assistant',
  created_at: string,
  task_created?: boolean,  // If task was created
  task_id?: string         // Task ID for TaskViewPanel
}

// 9. List messages in conversation
GET /api/v1/chat/conversations/{conversation_id}/messages
→ Used by: Loading chat history

// 10. Get specific message
GET /api/v1/chat/messages/{message_id}
→ Used by: Viewing message details

// 11. Delete message
DELETE /api/v1/chat/messages/{message_id}
→ Used by: Removing messages

// 12. Search conversations
POST /api/v1/chat/search
Body: { query: string }
→ Used by: Searching chat history

// 13. Get chat statistics
GET /api/v1/chat/stats
→ Used by: Dashboard analytics
```

#### AI Agent Endpoints (10 endpoints)
```typescript
// ==================== AI AGENTS ====================
// For selecting which AI Employee to chat with

// 1. List all 62 AI agents
GET /cy-agents/
→ Used by: AI Employee selector in AnimatedAIChat

// 2. Get specific agent details
GET /cy-agents/agent/{agent_type}
→ Used by: Showing agent capabilities, description

// 3. Process task with agent (used by TaskViewPanel)
POST /cy-agents/agent/{agent_type}/process
Body: {
  task_type: string,
  data: any,
  context?: string
}
→ Used by: TaskViewPanel executing tasks

// 4-10. Agent discovery endpoints
GET /cy-agents/capabilities
GET /cy-agents/industries
GET /cy-agents/workflows
GET /cy-agents/by-industry/{industry}
GET /cy-agents/by-workflow/{workflow_type}
GET /cy-agents/stats
```

#### Task Endpoints (13 endpoints)
```typescript
// ==================== TASKS ====================
// For TaskViewPanel component

// 1. List all tasks
GET /tasks
→ Used by: Task list, task history

// 2. Create task
POST /tasks
Body: {
  title: string,
  description?: string,
  assigned_to?: string,  // AI agent type
  priority?: 'low' | 'medium' | 'high',
  project_id?: string
}
→ Used by: Creating task from chat conversation

// 3. Get task details
GET /tasks/{task_id}
→ Used by: TaskViewPanel showing task progress

// 4. Start task execution
POST /tasks/{task_id}/start
→ Used by: TaskViewPanel starting task

// 5. Complete task
POST /tasks/{task_id}/complete
→ Used by: TaskViewPanel marking task done

// 6. Cancel task
POST /tasks/{task_id}/cancel
→ Used by: Canceling task execution

// 7. Update task progress
PUT /api/tasks/{task_id}/progress
Body: { progress: number }  // 0-100
→ Used by: TaskViewPanel showing real-time progress

// 8. Update task status
PUT /api/tasks/{task_id}/status
Body: { status: 'pending' | 'in-progress' | 'completed' | 'cancelled' }
→ Used by: Task status updates

// 9. Get task statistics
GET /api/tasks/{task_id}/stats
→ Used by: Task analytics in TaskViewPanel
```

---

### 📋 **Projects Component**
**Components:** `Projects` + `TableCanvas` + `DocumentCanvas`  
**Location:** `/workspace/projects`

#### Project Endpoints (13 endpoints)
```typescript
// 1-8. Project CRUD & lifecycle
GET    /projects
POST   /projects
GET    /projects/{project_id}
PATCH  /projects/{project_id}
GET    /projects/code/{project_code}
POST   /projects/{project_id}/start
POST   /projects/{project_id}/complete
GET    /projects/{project_id}/statistics

// 9-11. Project structure
POST   /projects/{project_id}/phases
POST   /projects/{project_id}/milestones
POST   /projects/{project_id}/tasks

// 12-13. Canvas integration
GET    /api/v1/projects/{project_id}/canvases
POST   /api/v1/projects/{project_id}/canvases
```

#### Canvas Endpoints (8 endpoints)
```typescript
// For TableCanvas and DocumentCanvas components

POST   /api/v1/canvases/from-document
GET    /api/v1/canvases/{canvas_id}
PUT    /api/v1/canvases/{canvas_id}/cells
POST   /api/v1/canvases/{canvas_id}/rows
POST   /api/v1/canvases/{canvas_id}/columns
POST   /api/v1/canvases/{canvas_id}/ai-populate
POST   /api/v1/canvases/{canvas_id}/extract-properties
GET    /api/v1/canvases/{canvas_id}/analytics
```

---

### 📚 **Wiki Component**
**Components:** `Wiki` + `WikiEditor`  
**Location:** `/workspace/wiki`

#### Wiki Endpoints (12 endpoints)
```typescript
// Wiki creation
POST   /api/v1/wiki/generate
POST   /api/v1/wiki/from-document

// Wiki CRUD
GET    /api/v1/wiki/id/{page_id}
GET    /api/v1/wiki/{slug}
PUT    /api/v1/wiki/{page_id}
DELETE /api/v1/wiki/{page_id}

// Wiki features
POST   /api/v1/wiki/{page_id}/publish
POST   /api/v1/wiki/{page_id}/link-related
POST   /api/v1/wiki/{page_id}/extract-properties

// Discovery
GET    /api/v1/wiki/search
GET    /api/v1/wiki/encyclopedia/{industry}
GET    /api/v1/wiki/analytics
```

---

### 💡 **Insights Component**
**Components:** `Insights` with 6 types (Finding, Recommendation, Report, Alert, Prediction, Anomaly)  
**Location:** `/workspace/insights`

#### Insights Endpoints (12 endpoints)
```typescript
// Insights CRUD
GET    /api/v1/insights/{insight_id}
DELETE /api/v1/insights/{insight_id}
PATCH  /api/v1/insights/{insight_id}/status

// Insights discovery
GET    /api/v1/insights/high-priority
GET    /api/v1/insights/project/{project_id}
GET    /api/v1/insights/workspace/{page_type}

// Recommendations
GET    /api/v1/insights/{insight_id}/recommendations
POST   /api/v1/insights/{insight_id}/recommendations
POST   /api/v1/insights/recommendations/{recommendation_id}/implement
POST   /api/v1/insights/extract-from-analysis

// Analytics
GET    /api/v1/insights/analytics/overview
GET    /api/v1/insights/analytics/agent/{agent_type}
```

---

### ⚙️ **Settings Component**
**Components:** `Settings` with integrations, user profile, preferences  
**Location:** `/workspace/settings`

#### Integration Endpoints (15 endpoints)
```typescript
GET    /api/v1/integrations/
POST   /api/v1/integrations/
GET    /api/v1/integrations/{integration_id}
GET    /api/v1/integrations/status
GET    /api/v1/integrations/providers
GET    /api/v1/integrations/providers/{provider_type}
POST   /api/v1/integrations/test-connection
POST   /api/v1/integrations/{integration_id}/test
POST   /api/v1/integrations/{integration_id}/sync
POST   /api/v1/integrations/sync-data
GET    /api/v1/integrations/{integration_id}/sync-jobs
GET    /api/v1/integrations/ai-agents/capabilities
POST   /api/v1/integrations/ai-agent-prompt
POST   /api/v1/integrations/ai-agent-workflow
POST   /api/v1/integrations/{integration_id}/webhooks/{event_type}
```

#### User Endpoints (3 endpoints)
```typescript
GET    /api/users/{user_id}
PUT    /api/users/{user_id}
POST   /api/users/{user_id}/change-password
```

---

## 🔄 Real-Time Flow Examples

### Example 1: User Sends Message in AnimatedAIChat

```typescript
// Step 1: User types message and clicks send
const userMessage = "Analyze our Q3 financial performance";

// Step 2: Send message to backend
POST /api/v1/chat/send
Body: {
  content: userMessage,
  conversation_id: currentConversationId || undefined
}

// Step 3: Backend response
Response: {
  id: "msg_123",
  conversation_id: "conv_456",
  content: "I'll analyze Q3 financial performance. Creating task...",
  role: "assistant",
  task_created: true,
  task_id: "task_789"
}

// Step 4: Show TaskViewPanel with task_id
<TaskViewPanel taskId="task_789" />

// Step 5: TaskViewPanel polls task status
GET /tasks/task_789
Response: {
  id: "task_789",
  status: "in-progress",
  progress: 45,
  assigned_to: "CY_FINANCIAL_ACCOUNTANT"
}

// Step 6: Task completes
GET /tasks/task_789
Response: {
  id: "task_789",
  status: "completed",
  progress: 100,
  result: {
    analysis: "...",
    insights: [...],
    recommendations: [...]
  }
}
```

### Example 2: Loading Chat History

```typescript
// Step 1: Load conversation list
GET /api/v1/chat/conversations
Response: [
  {
    id: "conv_1",
    title: "Financial Analysis Discussion",
    updated_at: "2025-10-06T10:30:00Z"
  },
  {
    id: "conv_2",
    title: "Legal Contract Review",
    updated_at: "2025-10-05T14:20:00Z"
  }
]

// Step 2: User clicks conversation
GET /api/v1/chat/conversations/conv_1/messages
Response: [
  {
    id: "msg_1",
    role: "user",
    content: "Analyze Q3 performance",
    created_at: "2025-10-06T10:25:00Z"
  },
  {
    id: "msg_2",
    role: "assistant",
    content: "Starting analysis...",
    created_at: "2025-10-06T10:25:30Z"
  }
]
```

### Example 3: Creating Project with Canvas

```typescript
// Step 1: Create project
POST /projects
Body: {
  name: "Q4 Budget Planning",
  industry: "Finance",
  status: "active"
}
Response: {
  id: "proj_123",
  name: "Q4 Budget Planning",
  code: "BUDGET-Q4-2025"
}

// Step 2: Create canvas for project
POST /api/v1/projects/proj_123/canvases
Body: {
  type: "spreadsheet",
  name: "Budget Breakdown"
}
Response: {
  id: "canvas_456",
  type: "spreadsheet",
  project_id: "proj_123"
}

// Step 3: AI populate canvas
POST /api/v1/canvases/canvas_456/ai-populate
Body: {
  columns: ["department", "budget", "actual", "variance"],
  context: "Q4 budget vs actual spending"
}
```

---

## 🎯 Implementation Checklist

### Home Component (AnimatedAIChat + TaskViewPanel)
- [ ] Connect AnimatedAIChat to `POST /api/v1/chat/send`
- [ ] Handle conversation creation/loading
- [ ] Show task creation indicator
- [ ] Pass `task_id` to TaskViewPanel
- [ ] Poll task status with `GET /tasks/{task_id}`
- [ ] Display task progress bar
- [ ] Handle task completion
- [ ] Show task results/deliverables

### Projects Component
- [ ] Load projects with `GET /projects`
- [ ] Create projects with `POST /projects`
- [ ] Load project canvases
- [ ] Create new canvas from UI
- [ ] Connect TableCanvas to canvas endpoints
- [ ] Enable AI populate feature
- [ ] Show canvas analytics

### Wiki Component
- [ ] Generate wiki pages with AI
- [ ] Load wiki by slug
- [ ] Search wiki content
- [ ] Load industry encyclopedia
- [ ] Enable wiki editing
- [ ] Link related pages

### Insights Component
- [ ] Load high priority insights
- [ ] Filter by type (Finding, Recommendation, Report, Alert, Prediction, Anomaly)
- [ ] Load insights by workspace context
- [ ] Create recommendations
- [ ] Implement recommendations
- [ ] Show analytics dashboard

### Settings Component
- [ ] List available integrations
- [ ] Connect new integrations
- [ ] Test integration connections
- [ ] Sync integration data
- [ ] Manage user profile
- [ ] Change password

---

## 📝 Code Examples

### AnimatedAIChat Integration

```typescript
// src/components/ui/animated-ai-chat.tsx

import { workspaceAPI } from '@/services/workspace-api';

const handleSendMessage = async (message: string) => {
  try {
    // Send message to backend
    const response = await workspaceAPI.chat.sendMessage({
      conversation_id: currentConversationId,
      content: message,
      attachments: attachments
    });

    // Add AI response to chat
    addMessage({
      role: 'assistant',
      content: response.content,
      timestamp: new Date(response.created_at)
    });

    // If task was created, show TaskViewPanel
    if (response.task_created && response.task_id) {
      setActiveTaskId(response.task_id);
      setShowTaskView(true);
    }
  } catch (error) {
    console.error('Failed to send message:', error);
    showError('Failed to send message');
  }
};
```

### TaskViewPanel Integration

```typescript
// src/components/ai-employee/TaskViewPanel.tsx

import { workspaceAPI } from '@/services/workspace-api';

const TaskViewPanel = ({ taskId }: { taskId: string }) => {
  const [task, setTask] = useState<Task | null>(null);

  useEffect(() => {
    // Poll task status every 2 seconds
    const interval = setInterval(async () => {
      const taskData = await workspaceAPI.tasks.get(taskId);
      setTask(taskData);

      // Stop polling when complete
      if (taskData.status === 'completed' || taskData.status === 'cancelled') {
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [taskId]);

  return (
    <div>
      <h3>{task?.title}</h3>
      <ProgressBar value={task?.progress || 0} />
      <p>Status: {task?.status}</p>
    </div>
  );
};
```

### Projects Component Integration

```typescript
// src/components/workspace/Projects.tsx

import { workspaceAPI } from '@/services/workspace-api';

const Projects = () => {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    const data = await workspaceAPI.projects.list();
    setProjects(data);
  };

  const createProject = async (projectData: CreateProjectData) => {
    const newProject = await workspaceAPI.projects.create(projectData);
    setProjects([...projects, newProject]);
  };

  return (
    <div>
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
};
```

---

## 🚀 Next Steps

1. **Install axios** (if not already): `npm install axios`
2. **Update apiClient.ts** to fix TypeScript errors
3. **Fix workspace-api.ts** endpoint name mismatches
4. **Connect AnimatedAIChat** to chat endpoints
5. **Connect TaskViewPanel** to task endpoints
6. **Test full flow**: message → task creation → task execution → completion
7. **Implement remaining components** (Projects, Wiki, Insights, Settings)

---

**Priority:** 🔴 **CRITICAL** - AnimatedAIChat + TaskViewPanel (Home)  
These are the core user interaction components and must be connected first.
