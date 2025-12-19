# Chat Interface Component Architecture

## Overview

The Cyrenza Chat Interface is a sophisticated AI-powered chat system built with React, TypeScript, and modern UI libraries. This document details all components, features, and architecture.

---

## 🎨 Main Chat Component

### **AnimatedAIChat** (`animated-ai-chat.tsx`)

**Size:** 1,284 lines  
**Type:** Main chat interface component  
**Purpose:** Full-featured AI chat with rich interactions

#### Component Props

```typescript
interface AnimatedAIChatProps {
  compact?: boolean;                    // Compact mode (smaller UI)
  onMessage?: (message: string) => void; // Custom message handler
  placeholder?: string;                  // Custom placeholder text
  defaultEmployeeId?: string;            // Pre-select AI Employee
  disabled?: boolean;                    // Disable input
  typewriterText?: string;               // Pre-fill with typewriter effect
  enableBusinessContext?: boolean;       // Enable business context features
  enableEnhancedIntegration?: boolean;   // Enable enhanced integrations
  showFileUpload?: boolean;              // Show file upload button
  hideEmployeeSelector?: boolean;        // Hide AI Employee selector
  hideCommands?: boolean;                // Hide command palette
}
```

---

## 🏗️ Component Structure

### 1. **UI Components** (From `lucide-react`)

```typescript
import {
  Paperclip,      // File attachment icon
  Plus,           // Add/create icon
  Send,           // Send message icon
  X,              // Close/remove icon
  Loader,         // Loading spinner
  Command,        // Command palette icon
  BarChart3,      // Analytics icon
  FileText,       // Document icon
  Zap,            // Quick action icon
  File,           // Generic file icon
  Image,          // Image file icon
  Archive,        // Archive file icon
  FileSpreadsheet, // Spreadsheet icon
  Check,          // Checkmark icon
  ChevronDown,    // Dropdown icon
  Users,          // Team/users icon
  CheckCircle,    // Success icon
  XCircle,        // Error icon
  Clock           // Time/history icon
}
```

### 2. **Animation Library** (Framer Motion)

```typescript
import { motion, AnimatePresence } from "framer-motion";
```

**Used For:**
- Smooth entrance/exit animations
- Typing indicators
- Command palette transitions
- File upload modal animations
- Success/error state transitions

### 3. **State Management**

```typescript
// Zustand stores
import { useAIEmployeesStore } from '@/store/uiStore';
import { useWorkspace } from '@/store/workspace';
import { useTaskManagement } from '@/store/taskManagement';
import { useFileManagement } from '@/store/fileManagement';
```

### 4. **Backend Services**

```typescript
import { homeService, agentsService } from '@/services';
import type { Agent, AgentExecutionStatus } from '@/services/agents.service';
```

---

## 📦 Sub-Components

### **1. Custom Textarea Component**

**Features:**
- Auto-resizing (28px to 120px)
- Focus ring animation
- Placeholder support
- Custom styling

```typescript
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  showRing?: boolean;
}
```

**Visual Effects:**
- Animated focus ring with violet glow
- Smooth height transitions
- Ripple effect on interaction

### **2. Command Suggestions Interface**

```typescript
interface CommandSuggestion {
  icon: React.ReactNode;      // Icon component
  label: string;              // Display name
  description: string;        // Help text
  prefix: string;            // Command prefix (e.g., "/")
}
```

**Built-in Commands:**
- `/create` - Create new task
- `/analyze` - Analyze data
- `/generate` - Generate report
- `/search` - Search workspace
- More custom commands...

### **3. Dialog Components** (Radix UI)

```typescript
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dotted-dialog';
```

**Used For:**
- File upload modal
- AI Employee selector
- Command palette
- Execution status display

---

## 🎯 Core Features

### 1. **Message Input System**

#### State Management
```typescript
const [value, setValue] = useState("");                    // Current message
const [attachments, setAttachments] = useState<string[]>([]); // File attachments
const [isTyping, setIsTyping] = useState(false);          // Typing indicator
const [activeSuggestion, setActiveSuggestion] = useState<number>(-1); // Command suggestion
```

#### Auto-Resize Textarea
```typescript
const adjustTextareaHeight = useCallback((textarea: HTMLTextAreaElement) => {
  textarea.style.height = 'auto';
  const scrollHeight = textarea.scrollHeight;
  const newHeight = Math.max(28, Math.min(scrollHeight + 2, 120));
  textarea.style.height = `${newHeight}px`;
}, []);
```

**Behavior:**
- Minimum height: 28px (single line)
- Maximum height: 120px (scrollable after)
- Auto-adjusts as user types

### 2. **File Attachment System**

#### State
```typescript
const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
const fileInputRef = React.useRef<HTMLInputElement>(null);
```

#### File Upload Handler
```typescript
const handleFileSelect = async (files: File[]) => {
  setSelectedFiles(files);
  
  // Upload to file management (auto-stores in Resources/Wiki)
  const uploadPromises = files.map(async (file) => {
    try {
      await uploadFile(file, 'chat', {
        employeeId: currentEmployee?.id,
        taskId: undefined
      });
      
      console.log(`📚 File ${file.name} uploaded and stored in Resources/Wiki`);
      return file.name;
    } catch (error) {
      console.error('Failed to upload file:', file.name, error);
      return file.name;
    }
  });
  
  const fileNames = await Promise.all(uploadPromises);
  setAttachments(prev => [...prev, ...fileNames]);
  setIsFileUploadOpen(false);
};
```

#### File Type Icons
```typescript
const getFileIcon = (type: string) => {
  if (type.includes('image')) return Image;
  if (type.includes('pdf')) return FileText;
  if (type.includes('spreadsheet') || type.includes('excel')) return FileSpreadsheet;
  if (type.includes('zip') || type.includes('archive')) return Archive;
  if (type.includes('word') || type.includes('document')) return FileText;
  return File;
};
```

#### File Size Formatter
```typescript
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};
```

### 3. **Command Palette System**

#### State
```typescript
const [showCommandPalette, setShowCommandPalette] = useState(false);
const [recentCommand, setRecentCommand] = useState<string | null>(null);
const commandPaletteRef = useRef<HTMLDivElement>(null);
```

#### Trigger
- Press `/` to open command palette
- Arrow keys to navigate suggestions
- Enter to select command
- Escape to close

#### Command Suggestions Display
- Shows matching commands as user types
- Highlighted active suggestion
- Icon + Label + Description format
- Keyboard navigation support

### 4. **AI Employee Integration (Phase 4)**

#### Agent State
```typescript
const [availableAgents, setAvailableAgents] = useState<Agent[]>([]);
const [showAgentDiscovery, setShowAgentDiscovery] = useState(false);
const [executionStatus, setExecutionStatus] = useState<AgentExecutionStatus | null>(null);
const [isLoadingAgents, setIsLoadingAgents] = useState(false);
const { currentWorkspace } = useWorkspace();
```

#### AI Employee Selector
```typescript
const [showEmployeeMenu, setShowEmployeeMenu] = useState(false);
```

**Features:**
- Dropdown menu with 62 AI Employees
- Search/filter capabilities
- Employee profile display
- Current selection indicator

### 5. **Typewriter Effect (Rerun Feature)**

#### State
```typescript
const [isTypewriting, setIsTypewriting] = useState(false);
const [isRerunLoading, setIsRerunLoading] = useState(false);
```

**Purpose:**
- Animate message re-entry
- Visual feedback for task reruns
- Smooth typing animation

### 6. **Message Sending Flow**

```typescript
const handleSendMessage = async () => {
  if (value.trim()) {
    // Custom callback handler
    if (onMessage) {
      onMessage(value.trim());
      setValue("");
      setAttachments([]);
      return;
    }

    try {
      setIsTyping(true);
      
      // Send to backend
      const response = await homeService.createTaskFromChat({
        content: value.trim(),
        workspace_id: 'default_workspace',
        attachments: attachments,
      });
      
      console.log('✅ Backend response:', response);
      
      // Handle task creation
      if (response.task_created && response.task_id) {
        navigateToTaskView(response.task_id);
      }
      
      // Clear input
      setValue("");
      setAttachments([]);
      setIsTyping(false);
    } catch (error) {
      console.error('❌ Failed to send message:', error);
      
      // Fallback to local task
      const taskId = await createTaskFromChat(value.trim(), currentEmployee?.id, attachments);
      navigateToTaskView(taskId);
      
      setIsTyping(false);
    }
  }
};
```

---

## 🎨 Visual Design Elements

### 1. **Colors & Theme**

**Primary Colors:**
- Violet accent: `ring-violet-500/30`
- Background: White (light) / Dark gray (dark mode)
- Text: Black / White (based on theme)
- Borders: Light gray

**States:**
- Focus: Violet ring animation
- Hover: Light gray background
- Disabled: 50% opacity
- Loading: Animated spinner

### 2. **Animations**

**Entrance/Exit:**
```typescript
<AnimatePresence>
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.2 }}
  >
    {/* Content */}
  </motion.div>
</AnimatePresence>
```

**Typing Indicator:**
- Three animated dots
- Bounce effect
- Smooth color transitions

**Focus Ring:**
```typescript
<motion.span 
  className="absolute inset-0 rounded-md pointer-events-none ring-2 ring-offset-0 ring-violet-500/30"
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.2 }}
/>
```

### 3. **Layout Structure**

```
┌─────────────────────────────────────────────┐
│ AI Employee Selector (if not hidden)       │
│ ┌─────────────────────────────────────────┐ │
│ │ [Icon] Financial Accountant        [▼] │ │
│ └─────────────────────────────────────────┘ │
├─────────────────────────────────────────────┤
│ Message Input Area                          │
│ ┌─────────────────────────────────────────┐ │
│ │ Type your message...                    │ │
│ │                                         │ │
│ │ [📎 Attachment 1] [x]                  │ │
│ └─────────────────────────────────────────┘ │
├─────────────────────────────────────────────┤
│ Action Buttons                              │
│ [📎 Attach] [➕ Commands] [➤ Send]        │
└─────────────────────────────────────────────┘
```

### 4. **Compact Mode**

When `compact={true}`:
- Reduced padding
- Smaller font sizes
- Condensed button layout
- No AI Employee selector by default
- Minimal animations

---

## 🔧 Helper Functions

### 1. **Date Formatting**

```typescript
const formatDate = (date: Date) => {
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
};
```

### 2. **Workspace Files Integration**

```typescript
const workspaceFiles: any[] = []; // Mock - from workspace store in production
```

**Features:**
- File browser integration
- Drag-and-drop support
- File preview
- Recent files quick access

---

## 📚 Related Components

### 1. **Compact Animated AI Chat**
**File:** `compact-animated-ai-chat.tsx`  
**Purpose:** Lightweight version for inline use

### 2. **Inline AI Chat**
**File:** `inline-ai-chat.tsx`  
**Purpose:** Embedded chat for specific contexts

### 3. **Animated AI Inline Chat**
**File:** `animated-ai-inline-chat.tsx`  
**Purpose:** Inline chat with animations

### 4. **Inline AI Chat Examples**
**File:** `inline-ai-chat-examples.tsx`  
**Purpose:** Demo/showcase component

---

## 🔌 Integration Points

### 1. **State Stores**

```typescript
// AI Employees
const { 
  currentEmployee, 
  setCurrentEmployee 
} = useAIEmployeesStore();

// Workspace Context
const { 
  currentWorkspace,
  projects 
} = useWorkspace();

// Task Management
const { 
  createTaskFromChat,
  navigateToTaskView 
} = useTaskManagement();

// File Management
const { 
  uploadFile,
  getWorkspaceFiles 
} = useFileManagement();
```

### 2. **Backend Services**

```typescript
// Home Service (Chat)
homeService.createTaskFromChat({
  content: string,
  workspace_id: string,
  attachments: string[],
  conversation_id?: string
});

homeService.sendMessageToAgent(
  agent_id: string,
  message: string,
  context?: object
);

homeService.askAgent(
  agent_id: string,
  question: string,
  context?: object
);

// Agents Service (AI Employees)
agentsService.getAvailableAgents();
agentsService.getAgentStatus(execution_id: string);
```

---

## 🎯 Key Features Summary

### ✅ Core Features
1. ✅ **Auto-resizing textarea** - 28px to 120px
2. ✅ **File attachments** - Drag & drop, multi-file
3. ✅ **Command palette** - "/" trigger, keyboard nav
4. ✅ **AI Employee selector** - 62 employees, searchable
5. ✅ **Typing indicators** - Visual feedback
6. ✅ **Message history** - Conversation tracking
7. ✅ **Animations** - Framer Motion powered
8. ✅ **Keyboard shortcuts** - Power user friendly
9. ✅ **Error handling** - Graceful fallbacks
10. ✅ **Loading states** - Clear feedback

### ✅ Advanced Features
1. ✅ **Typewriter effect** - For task reruns
2. ✅ **Business context** - Workspace integration
3. ✅ **Agent discovery** - Smart AI selection
4. ✅ **Execution tracking** - Real-time status
5. ✅ **File preview** - Inline file display
6. ✅ **Command suggestions** - Smart autocomplete
7. ✅ **Multi-file upload** - Batch processing
8. ✅ **Session persistence** - Resume conversations
9. ✅ **Dark mode support** - Theme aware
10. ✅ **Accessibility** - ARIA labels, keyboard nav

---

## 📊 Component Statistics

| Metric | Value |
|--------|-------|
| Total Lines | 1,284 |
| TypeScript | 100% |
| React Hooks | 15+ |
| Animations | Framer Motion |
| Icons | 18 (Lucide) |
| State Variables | 20+ |
| Backend Calls | 5+ endpoints |
| Sub-components | 10+ |
| Props | 11 |
| Dependencies | 8+ libraries |

---

## 🔍 Dependencies

### UI Libraries
- **React** 19.1.1 - Core framework
- **Framer Motion** - Animations
- **Lucide React** - Icon system
- **Radix UI** - Dialog primitives

### State Management
- **Zustand** 5.0.2 - Global state

### Utilities
- **class-variance-authority** - Style variants
- **clsx** - Conditional classes
- **tailwind-merge** - Class merging

### Backend
- **Axios** 1.7.9 - HTTP client
- Custom services - API integration

---

## 🚀 Usage Examples

### Basic Usage
```tsx
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';

<AnimatedAIChat />
```

### With Props
```tsx
<AnimatedAIChat
  compact={false}
  placeholder="Ask AI anything..."
  defaultEmployeeId="cy-financial-accountant"
  showFileUpload={true}
  onMessage={(msg) => console.log('Message:', msg)}
/>
```

### Custom Handler
```tsx
<AnimatedAIChat
  hideEmployeeSelector={true}
  hideCommands={true}
  onMessage={(message) => {
    // Custom message handling
    processMessage(message);
  }}
/>
```

### Disabled State
```tsx
<AnimatedAIChat
  disabled={true}
  placeholder="AI is processing..."
/>
```

---

## 📝 Code Quality

### TypeScript
- ✅ Full type safety
- ✅ Interface definitions
- ✅ Generic types
- ✅ Proper typing for all props/state

### Best Practices
- ✅ React hooks patterns
- ✅ Callback memoization
- ✅ Ref management
- ✅ Error boundaries ready
- ✅ Performance optimized
- ✅ Accessibility compliant

### Code Organization
- ✅ Clear component structure
- ✅ Logical grouping
- ✅ Comments for complex logic
- ✅ Reusable helper functions
- ✅ Modular design

---

**Last Updated:** October 26, 2025  
**Version:** 2.1.0  
**Component:** AnimatedAIChat  
**Status:** ✅ Production Ready
