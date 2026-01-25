# GitHub Copilot Instructions for Cyrenza Platform

## Project Overview
This is the Cyrenza Platform - a comprehensive AI Employee platform for Task Management & Executions as well as for Projects. This is a sophisticated platform following minimal design from its Marketing site all the way to the Workspace platform.

### Monorepo Structure
```
Cyrenza-Platform-Vite/
├── apps/
│   ├── workspace/     # Main AI workspace application (Vite + React)
│   ├── marketing/     # Marketing website (Next.js)
│   └── admin/         # Admin dashboard
├── src/               # Shared components (legacy, being migrated)
├── public/            # Static assets, gradients, images
└── scripts/           # Build and utility scripts
```

### Cyrenza Workspace — Central Organizing Principle
- Everything revolves around Conversations and AI Knowledge Workers
- Focus + Modularity: Clean chat interface with streaming AI responses
- Conversation-first design with real-time streaming

## Core UI/UX Principles

### 1. Minimalist Design Philosophy
- Minimalist, frictionless interface
- White canvas, few distractions
- Every action feels lightweight (drag, drop, inline menus)
- Everything must be clean and not crowded
- Never overdo UI/UX components, keep them simple and focused
- Keep things simple
- **UI must be**:
  - **Minimal by default** (no overwhelming dashboards)
  - **Contextual** (commands appear only when needed)
  - **Modular** (tasks/workflows can be rearranged)

### 2. Contextual Interaction Patterns
- **Contextual tools, not crowded toolbars**: Instead of a ribbon like Microsoft Word, Cyrenza surfaces actions when you need them (hover, "/" command, right-click)
- **Inline context menus**: Instead of side panels, most editing happens inline → keeps focus on content
- **Streaming indicators**: Subtle thinking/routing states during AI responses

### 3. Component Design Standards
- Always use & make components slim, compact, clean. They must never be big and bulky
- Always make sure of proper sizing
- **ALL components must be compact** - whether cards, panels, modals, or any UI element
- **Component Colors**: Components themselves must be white or light gray backgrounds
- **Text & Icons**: All text and icons must be black or light gray(s) only
- **Main colours for Workspace**: Black/White/Grays/Light Grays - strictly enforced
- Only use colour accents when needed: Tags, highlights, database properties, etc.
- **Never use blue**: We hate blue. If this is a strict CSS styling, remove it. Stop using blue accent and colour in implementations unless specifically instructed
- **No borders or boxes around text areas**: Text inputs and editable areas should be borderless and clean. Never add borders, boxes, or visual containers around text areas
- Always use the same font/typography across workspace and all components - we have a dedicated system font/typography
- Always be consistent with all implementations and check other components for clarity
- **Main Content Layout**: Content should only use 80% of available width and height, centered/middle-aligned in the workspace area. Never leave breathing room

### 4. Workspace Structure & Hierarchy
The Cyrenza Workspace is built around these core areas:

```
Workspace (Company/Team/Personal space)
├── Home (AI Chat Interface - Session.tsx)
│   └── Conversations with AI Knowledge Workers
│       ├── Streaming responses with typewriter effect
│       ├── Thinking/routing indicators (minimal)
│       ├── Agent avatars (static, per-agent gradients)
│       ├── Message editing and refinement
│       └── Model selector (connected to API)
├── Vault (Secure Document Storage)
│   └── Folders (organized file storage)
│       ├── Drag-and-drop file uploads
│       ├── Folder creation and management
│       └── Document organization
├── Records (Central Knowledge Hub)
│   ├── Artifacts (AI-generated outputs)
│   ├── Encyclopedia (curated knowledge reference)
│   └── Sources (raw input data & references)
├── Settings
│   ├── Connections (integrations configuration)
│   └── User preferences
└── Import/Export functionality
```

### 5. Workspace Design Philosophy
- **Conversation-First**: Home is an AI chat interface for natural interaction with Knowledge Workers
- **Vault = Secure Storage**: Folder-based document organization with drag-and-drop
- **Records = Knowledge Hub**: Three-section repository for Artifacts, Encyclopedia, and Sources
- **Minimal sidebar**: Just essential navigation - New Session, Vault, Records

## Technical Architecture

### Backend API Integration
The workspace connects to a Python FastAPI backend at `http://localhost:8000` (dev) or production URL.

**Key API Endpoints:**
```
Authentication:
  POST /v1/auth/dev-token     # Dev mode token
  POST /v1/auth/login         # Production login
  GET  /v1/auth/me            # Current user

Chat/Streaming:
  POST /v1/chat               # Streaming chat (SSE)
  GET  /v1/conversations      # List conversations
  POST /v1/conversations      # Create conversation

Models:
  GET  /v1/models/models      # Available LLM models

LLM Providers:
  GET  /v1/llm/status         # Provider status
  POST /v1/llm/test           # Test provider

Vault:
  GET  /v1/vault/folders      # List folders
  POST /v1/vault/folders      # Create folder
  POST /v1/vault/upload       # Upload file

Agents:
  GET  /v1/agents             # List AI agents
```

### Streaming Architecture (SSE)
Chat responses use Server-Sent Events for real-time streaming:

**SSE Event Types:**
```typescript
- 'start'           → { conversation_id }
- 'routing'         → { step: "Analyzing message..." }
- 'agent_selected'  → { agent_id, agent_name, agent_type, confidence }
- 'token'           → { content: "word" }
- 'thinking'        → { status, text }
- 'tool_start'      → { tool_id, tool_name, status: 'start' }
- 'tool_end'        → { tool_id, tool_name, status: 'end', output }
- 'artifact_start'  → { artifact_id, type, title }
- 'artifact_token'  → { artifact_id, content }
- 'artifact_done'   → { artifact_id, content }
- 'citation'        → { text, source_id, source_title }
- 'done'            → { message_id, tokens_used }
- 'error'           → { code, message }
```

**Streaming Text Component:**
Located at `components/ui/streaming-text.tsx` - typewriter effect at configurable chars/second (default 45).

### State Management (Zustand)
All state is managed via Zustand stores in `stores/`:

```
stores/
├── auth/        # Authentication state, user, tokens
├── chat/        # Conversations, messages, streaming state
├── agents/      # AI agent registry
├── models/      # LLM models from API
├── vault/       # Folders, files
├── artifacts/   # AI-generated documents
├── sources/     # Reference materials
├── ui/          # Theme, panels, modals
├── workspaces/  # Workspace management
└── index.ts     # Unified exports
```

**Key Chat Store State:**
```typescript
interface StreamingState {
  isStreaming: boolean;
  currentMessageId: string | null;
  streamedContent: string;
  thinking: string | null;
  toolCalls: ToolCall[];
  artifacts: StreamingArtifact[];
  agentRouting: AgentRouting | null;
}
```

### API Layer
Located in `lib/api/`:
- `client.ts` - Axios instance with interceptors
- `interceptors.ts` - Auth token injection, tenant/workspace headers
- `endpoints.ts` - API endpoint constants

**Auth Headers (auto-injected):**
```
Authorization: Bearer <access_token>
X-Tenant-ID: <tenant_id>
X-Workspace-ID: <workspace_id>
```

## AI Knowledge Workers System

### Agent Avatar System
Each of the 80 AI agents has a **unique gradient avatar** - NO animation.

**Data file:** `data/agentGradients.ts`
```typescript
getAgentGradient(agentName: string): string      // Get specific agent gradient
getAgentGradientByIndustry(industry: string): string  // Fallback by industry
defaultAgentGradient: string                     // Default fallback
```

**AgentAvatar Component Usage:**
```tsx
<AgentAvatar 
  agentName={msg.metadata?.agent_name}
  agentType={agentRouting?.selectedAgent?.agent_type}
  className="w-7 h-7" 
/>
```

### Complete AI Employee Roster (80 Total — 10 per Industry)

**Industries:** Business, Consulting, Finance, Insurance, Residential Real Estate, Commercial Real Estate, Legal, Marketing

**Naming Convention:** "Cy [Function] & [Function] Agent"

Each agent has:
- Unique ID (1-80)
- Unique gradient avatar from `/gradients/` folder
- Industry classification
- Specialized capabilities

### AI Employee Integration Guidelines
- Each AI employee follows the pattern: **Input Documents** → **Core Functions** → **Predictive/Simulation Capabilities**
- When implementing AI features, reference the appropriate AI employee's capabilities
- Agent selection happens server-side via routing events
- Display agent info from `agentRouting.selectedAgent` or message `metadata.agent_name`

## Component Patterns

### Session Component (Home Chat)
Main chat interface at `components/workspace/Session.tsx`:

**Structure:**
- Welcome view (no messages) - greeting + chat input
- Conversation view - messages + streaming indicators
- User messages: Right-aligned with avatar, "Refine Instructions" button
- Assistant messages: Left-aligned with agent avatar + streaming text
- Thinking indicator: Agent avatar (60% opacity) + pulsing dot + italic text
- Agent selected: Agent avatar + name

### Streaming Text Pattern
```tsx
<StreamingText 
  content={msg.content}
  isStreaming={isStreaming && msg.status === 'streaming'}
  charsPerSecond={45}  // Readable typing speed
/>
```

### Chat Input Component
Located at `components/ui/chat-input.tsx`:
- Model selector dropdown (fetches from `/v1/models/models`)
- File attachment support
- Agent mention support (`@`)
- Keyboard shortcuts

## General Guidelines

### Code Standards
- Use TypeScript for all new code
- Follow React best practices and hooks patterns
- Use Tailwind CSS for styling
- Use Zustand for state management (NOT Redux, NOT Context for global state)
- Use the SSE client in `lib/streaming/sse.ts` for streaming

### File Naming Conventions
- Components: PascalCase (e.g., `Session.tsx`, `StreamingText.tsx`)
- Hooks: camelCase starting with 'use' (e.g., `useChat.ts`)
- Stores: camelCase with 'Store' suffix (e.g., `chatStore.ts`)
- Types: in `types.ts` files within each module
- Data files: camelCase (e.g., `agentGradients.ts`)

### Architecture Principles
- Follow component-based architecture
- Separate concerns: stores for state, lib for utilities, components for UI
- Use custom hooks for reusable logic
- Implement proper error handling and loading states
- Keep components focused and small

### API Integration Rules
- Always use the centralized API client from `lib/api/client.ts`
- Auth tokens are auto-injected via interceptors
- Use TypeScript interfaces for API responses (in `types.ts` files)
- Handle loading/error states properly
- For streaming: use `lib/streaming/sse.ts`

### Streaming Implementation
When working with streaming responses:
1. Use `useChatStore().sendMessage()` - handles SSE internally
2. Access streaming state via `useChatStore().streaming`
3. Display with `<StreamingText>` component
4. Show thinking/routing states from `streaming.thinking` and `streaming.agentRouting`

### Authentication
- Dev mode: Uses `/v1/auth/dev-token` endpoint
- Production: Standard OAuth flow
- Tokens stored in `authStore`
- Headers auto-injected by interceptors

### Do NOT Do
- Don't use blue colors anywhere
- Don't add demo/mock functionality unless explicitly requested
- Don't make avatars animate - each agent has a static gradient
- Don't use full width/height - use 80% with breathing room
- Don't add borders around text inputs
- Don't create bulky/heavy components

## Development Workflow
- Backend runs on `http://localhost:8000`
- Frontend runs on `http://localhost:5173` (Vite)
- Use `pnpm` for package management
- Run `pnpm dev` from workspace root or `apps/workspace`

## Testing Requirements
- Write unit tests for utility functions
- Test streaming edge cases
- Ensure proper error handling

---

*These instructions should be followed for all code generation, suggestions, and modifications within the Cyrenza Platform project.*
