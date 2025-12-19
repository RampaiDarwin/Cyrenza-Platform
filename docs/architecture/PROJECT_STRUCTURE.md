# Cyrenza Platform - Complete Project Structure

> **Generated:** October 30, 2025  
> **Architecture:** pnpm Workspace Monorepo with Turbo  
> **Applications:** 3 Independent Apps (Marketing, Workspace, Admin)

---

## 📁 Root Level Structure

```
Cyrenza-Platform-Vite/
│
├── 🏢 apps/                           # Three independent applications
│   ├── marketing/                     # cyrenza.com - Public site
│   ├── workspace/                     # app.cyrenza.com - Main AI platform ⭐
│   └── admin/                         # admin.cyrenza.com - Admin panel
│
├── 📚 docs/                           # Architecture Decision Records (ADRs)
├── 🛠️ scripts/                        # Build & deployment utilities
├── 📄 public/                         # Shared static assets
├── 📝 src/                            # Legacy/shared source (being phased out)
│
├── 📋 Configuration Files
│   ├── package.json                   # Root workspace config
│   ├── pnpm-workspace.yaml            # pnpm workspace definition
│   ├── turbo.json                     # Turbo build orchestration
│   ├── tsconfig.json                  # Root TypeScript config
│   ├── tailwind.config.js             # Shared Tailwind config
│   ├── vite.config.ts                 # Vite configuration
│   ├── vercel.json                    # Vercel deployment config
│   └── eslint.config.js               # ESLint configuration
│
├── 🔐 Environment Files
│   ├── .env                           # Environment variables
│   ├── .env.local                     # Local overrides
│   ├── .env.production                # Production config
│   └── .env.example                   # Example template
│
└── 📖 Documentation Files
    ├── README.md                      # Main project documentation
    ├── CHANGELOG.md                   # Version history
    ├── STYLE_GUIDE.md                 # UI/UX standards
    ├── TROUBLESHOOTING.md             # Common issues
    ├── DEPLOYMENT.md                  # Deployment guide
    ├── BACKEND_INTEGRATION_*.md       # Backend integration docs
    └── .github/copilot-instructions.md # AI coding guidelines
```

---

## 🎯 Application 1: Marketing (`apps/marketing/`)

**Domain:** cyrenza.com  
**Purpose:** Public marketing website, landing pages, legal documentation  
**Tech Stack:** React 19.1.1, Vite 7, Tailwind CSS 3.4.17

```
apps/marketing/
│
├── 📁 src/
│   ├── components/              # Marketing-specific components
│   │   ├── landing/            # Landing page sections
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   ├── AIEmployeesSection.tsx
│   │   │   ├── SolutionsSection.tsx
│   │   │   ├── CTASection.tsx
│   │   │   └── FAQSection.tsx
│   │   ├── layout/             # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── LandingHeader.tsx
│   │   ├── ui/                 # Shared UI components
│   │   └── seo/                # SEO components
│   │       ├── SEOHead.tsx
│   │       └── Breadcrumbs.tsx
│   │
│   ├── pages/                  # Marketing pages
│   │   ├── Landing.tsx         # Home page
│   │   ├── Features.tsx        # Features overview
│   │   ├── Pricing.tsx         # Pricing page
│   │   ├── Solutions.tsx       # Solutions overview
│   │   ├── About.tsx           # Company info
│   │   ├── Blogs.tsx           # Blog listing
│   │   ├── MeetAIEmployees.tsx # AI Employees showcase
│   │   ├── TalkToSales.tsx     # Contact sales
│   │   ├── PrivacyPolicy.tsx   # Legal: Privacy
│   │   ├── TermsOfUse.tsx      # Legal: Terms
│   │   ├── CookiePolicy.tsx    # Legal: Cookies
│   │   └── blog/               # Blog posts
│   │       ├── WhatIsCyrenza.tsx
│   │       ├── FutureOfWork.tsx
│   │       ├── AIInFinance.tsx
│   │       └── [11 more blog posts]
│   │
│   ├── services/               # API services
│   ├── stores/                 # Zustand state stores
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # TypeScript definitions
│   ├── utils/                  # Utility functions
│   ├── router/                 # React Router setup
│   └── App.tsx                 # Main app component
│
├── 📁 public/                  # Static assets
│   ├── images/                 # Image assets
│   ├── blog-images/            # Blog post images
│   ├── mockups/                # Product mockups
│   ├── sitemap.xml             # SEO sitemap
│   ├── robots.txt              # SEO robots
│   └── [SEO & meta files]
│
└── 📋 Config Files
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    └── vercel.json
```

---

## ⭐ Application 2: Workspace (`apps/workspace/`)

**Domain:** app.cyrenza.com  
**Purpose:** Main AI Employee platform - Core product  
**Tech Stack:** React 19.1.1, Vite 7, React Query 5, Zustand 5

### 📂 Complete Workspace Structure

```
apps/workspace/
│
├── 📁 src/
│   │
│   ├── 🎨 components/                    # All UI components (239 files)
│   │   │
│   │   ├── ai-employee/                  # AI Employee Components (17 files)
│   │   │   ├── AIEmployeeInterface.tsx   # Main AI interface
│   │   │   ├── AIEmployeeSidebar.tsx     # AI sidebar
│   │   │   ├── TaskViewPanel.tsx         # Task view for AI
│   │   │   ├── EnhancedChatInterface.tsx # Chat with AI
│   │   │   ├── ModernChatInterface.tsx   # Modern chat UI
│   │   │   ├── AIChatBar.tsx             # Chat bar
│   │   │   ├── TaskManagement.tsx        # Task management
│   │   │   ├── TaskDashboard.tsx         # Task dashboard
│   │   │   ├── CompactTaskManagement.tsx # Compact task view
│   │   │   ├── Analytics.tsx             # AI analytics
│   │   │   ├── FilesDocuments.tsx        # File management
│   │   │   ├── OutputResultsPanel.tsx    # Output display
│   │   │   ├── DedicatedOutputsSection.tsx
│   │   │   ├── DataManagementDashboard.tsx
│   │   │   ├── EmployeeDashboard.tsx
│   │   │   └── TaskFeedbackModal.tsx
│   │   │
│   │   ├── workspace/                    # Core Workspace Components (50+ files)
│   │   │   ├── WorkspaceLayout.tsx       # Main layout
│   │   │   ├── WorkspaceHeader.tsx       # Top header
│   │   │   ├── WorkspaceSidebar.tsx      # Left sidebar
│   │   │   ├── WorkspaceContent.tsx      # Main content area
│   │   │   ├── WorkspaceHome.tsx         # Home dashboard
│   │   │   ├── Home.tsx                  # Alternative home
│   │   │   │
│   │   │   ├── 📊 Canvas Components
│   │   │   ├── Canvas.tsx                # Base canvas
│   │   │   ├── BlankCanvas.tsx           # Blank canvas
│   │   │   ├── DocumentCanvas.tsx        # Document editor
│   │   │   ├── TableCanvas.tsx           # Spreadsheet view
│   │   │   ├── BlockEditor.tsx           # Block-based editor
│   │   │   │
│   │   │   ├── 🤖 AI Features
│   │   │   ├── AIPanel.tsx               # AI side panel
│   │   │   ├── AIChatSidePeek.tsx        # Chat peek panel
│   │   │   ├── AIChatFloatingButton.tsx  # Floating AI button
│   │   │   ├── FloatingAIAssistant.tsx   # Floating assistant
│   │   │   ├── AIEmployeeDocumentCreationSidePeek.tsx
│   │   │   │
│   │   │   ├── 📈 Analytics & Insights
│   │   │   ├── Insights.tsx              # Insights dashboard
│   │   │   ├── InsightsPeek.tsx          # Insights peek
│   │   │   ├── InsightsFilterButton.tsx  # Filter controls
│   │   │   ├── DashboardWidgets.tsx      # Widget system
│   │   │   │
│   │   │   ├── 📋 Task Management
│   │   │   ├── TaskExecution.tsx         # Task execution
│   │   │   ├── TaskCarousel.tsx          # Task carousel
│   │   │   ├── KanbanBoard.tsx           # Kanban view
│   │   │   │
│   │   │   ├── 🔧 Project Management
│   │   │   ├── ProjectPage.tsx           # Project page
│   │   │   ├── ProjectPageNew.tsx        # New project UI
│   │   │   ├── WorkspaceProjectOverview.tsx
│   │   │   │
│   │   │   ├── ⚙️ Settings & Modals
│   │   │   ├── SettingsModal.tsx         # Settings panel
│   │   │   ├── AnalyticsModal.tsx        # Analytics modal
│   │   │   ├── ConnectionsModal.tsx      # Integrations
│   │   │   ├── NotificationsModal.tsx    # Notifications
│   │   │   ├── BillingModal.tsx          # Billing
│   │   │   ├── ArchiveModal.tsx          # Archive
│   │   │   ├── ExportModal.tsx           # Export data
│   │   │   ├── ImportModal.tsx           # Import data
│   │   │   ├── CreatePageModal.tsx       # Create page
│   │   │   ├── TeamspacesModal.tsx       # Teams
│   │   │   ├── UploadContextModal.tsx    # Upload files
│   │   │   ├── VersionHistoryModal.tsx   # Version control
│   │   │   │
│   │   │   ├── 🛠️ Workflows
│   │   │   ├── WorkflowBuilder.tsx       # Workflow builder
│   │   │   ├── WorkflowBuilderFlow.tsx   # Flow-based builder
│   │   │   ├── WorkflowBuilderReactFlow.tsx
│   │   │   │
│   │   │   ├── 🎯 Utilities
│   │   │   ├── CommandMenu.tsx           # Command palette
│   │   │   ├── SidePeek.tsx              # Side peek panel
│   │   │   ├── ViewModeToggle.tsx        # View switcher
│   │   │   ├── WorkspaceChat.tsx         # Workspace chat
│   │   │   ├── WorkspaceActionsPanel.tsx # Actions panel
│   │   │   ├── WorkspaceTabs.tsx         # Tab system
│   │   │   ├── WorkspaceTopbar.tsx       # Top toolbar
│   │   │   ├── WorkWithButton.tsx        # Quick actions
│   │   │   └── Resources.tsx             # Resources view
│   │   │   │
│   │   │   └── views/                    # Workspace Views (8 files)
│   │   │       ├── DefaultView.tsx       # Default view
│   │   │       ├── AIEmployeesTable.tsx  # Table view
│   │   │       ├── AIEmployeesKanban.tsx # Kanban view
│   │   │       ├── AIEmployeesAnalytics.tsx # Analytics view
│   │   │       ├── AIEmployeesSettings.tsx  # Settings view
│   │   │       ├── DashboardAnalytics.tsx
│   │   │       ├── WorkflowsModule.tsx
│   │   │       └── index.tsx
│   │   │
│   │   ├── projects/                     # Project Components (20 files)
│   │   │   ├── Projects.tsx              # Projects list
│   │   │   ├── ProjectCanvas.tsx         # Project canvas
│   │   │   ├── ProjectDetailView.tsx     # Project details
│   │   │   ├── ProjectDetailHeader.tsx   # Project header
│   │   │   ├── ProjectDocumentsView.tsx  # Document view
│   │   │   ├── EnhancedProjectsView.tsx  # Enhanced view
│   │   │   ├── CreateProjectModal.tsx    # Create project
│   │   │   │
│   │   │   ├── Canvas Features
│   │   │   ├── CanvasOrchestrator.tsx    # Canvas orchestration
│   │   │   ├── PreCanvas.tsx             # Canvas preview
│   │   │   ├── DocumentOutline.tsx       # Document outline
│   │   │   ├── EditableContent.tsx       # Editable content
│   │   │   ├── RichContentEditor.tsx     # Rich text editor
│   │   │   ├── FormattingToolbar.tsx     # Formatting tools
│   │   │   ├── StylePanel.tsx            # Style panel
│   │   │   ├── KeyboardNavigation.tsx    # Keyboard shortcuts
│   │   │   │
│   │   │   ├── Advanced Features
│   │   │   ├── AIEmployeePanelSystem.tsx # AI panel system
│   │   │   ├── LiveDataFields.tsx        # Live data
│   │   │   ├── WorkflowVisualization.tsx # Workflow viz
│   │   │   │
│   │   │   └── blocks/                   # Canvas Blocks
│   │   │       └── BlockComponents.tsx
│   │   │
│   │   ├── tasks/                        # Task Components
│   │   │   └── Tasks.tsx
│   │   │
│   │   ├── insights/                     # Analytics Components (7 files)
│   │   │   ├── AnalyticsChart.tsx        # Analytics charts
│   │   │   ├── InsightChart.tsx          # Insight charts
│   │   │   ├── MetricChart.tsx           # Metric charts
│   │   │   ├── RecommendationChart.tsx   # Recommendations
│   │   │   ├── enhanced-charts.tsx       # Enhanced charts
│   │   │   └── index.ts
│   │   │
│   │   ├── integrations/                 # Integration Components (5 files)
│   │   │   ├── IntegrationsModule.tsx    # Main integrations
│   │   │   ├── AvailableIntegrations.tsx # Available list
│   │   │   ├── ConnectedIntegrations.tsx # Connected list
│   │   │   ├── IntegrationSettings.tsx   # Settings
│   │   │   └── index.ts
│   │   │
│   │   ├── workflow/                     # Workflow Components (4 files)
│   │   │   ├── AutomationTemplates.tsx   # Templates
│   │   │   ├── EnhancedToolIntegrations.tsx
│   │   │   ├── ProgressVisualization.tsx
│   │   │   └── WorkflowReplay.tsx
│   │   │
│   │   ├── ui/                           # Shared UI Primitives (80+ files)
│   │   │   ├── Radix UI Components
│   │   │   ├── accordion.tsx
│   │   │   ├── alert-dialog.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── select.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── tooltip.tsx
│   │   │   │
│   │   │   ├── Custom Components
│   │   │   ├── AIEmployeeCard.tsx        # AI card
│   │   │   ├── AIEmployeeModal.tsx       # AI modal
│   │   │   ├── CreateProjectModal.tsx    # Create project
│   │   │   ├── CreateTaskModal.tsx       # Create task
│   │   │   ├── FileUpload.tsx            # File upload
│   │   │   ├── DashboardSearch.tsx       # Search
│   │   │   ├── NotificationSystem.tsx    # Notifications
│   │   │   ├── Command.tsx               # Command menu
│   │   │   │
│   │   │   ├── Animated Components
│   │   │   ├── animated-ai-chat.tsx      # Animated chat
│   │   │   ├── animated-card.tsx         # Animated cards
│   │   │   ├── animated-link.tsx         # Animated links
│   │   │   ├── bento-grid.tsx            # Bento grid
│   │   │   ├── cosmo-spectrum.tsx        # Cosmo effect
│   │   │   ├── dot-flow.tsx              # Dot animation
│   │   │   ├── dot-loader.tsx            # Loading dots
│   │   │   ├── typewriter.tsx            # Typewriter effect
│   │   │   │
│   │   │   └── Utility Components
│   │   │       ├── GlobalKeyboardHandler.tsx
│   │   │       ├── InlineAIHandler.tsx
│   │   │       ├── ScreenshotShowcase.tsx
│   │   │       └── [50+ more components]
│   │   │
│   │   ├── layout/                       # Layout Components (14 files)
│   │   │   ├── Header.tsx                # Main header
│   │   │   ├── Footer.tsx                # Main footer
│   │   │   ├── Sidebar.tsx               # Sidebar
│   │   │   ├── MainLayout.tsx            # Main layout
│   │   │   ├── AuthLayout.tsx            # Auth layout
│   │   │   ├── DashboardFooter.tsx       # Dashboard footer
│   │   │   ├── TopToolbar.tsx            # Top toolbar
│   │   │   ├── LandingHeader.tsx         # Landing header
│   │   │   └── [6 more layouts]
│   │   │
│   │   ├── auth/                         # Authentication (2 files)
│   │   │   ├── AuthProvider.tsx          # Auth context
│   │   │   └── ProtectedRoute.tsx        # Route guard
│   │   │
│   │   ├── analytics/                    # Analytics (1 file)
│   │   │   └── CookieConsent.tsx
│   │   │
│   │   ├── connections/                  # Connections (1 file)
│   │   │   └── Connections.tsx
│   │   │
│   │   ├── outputs/                      # Outputs (1 file)
│   │   │   └── Outputs.tsx
│   │   │
│   │   ├── seo/                          # SEO Components (5 files)
│   │   │   ├── SEOHead.tsx
│   │   │   ├── SEODashboard.tsx
│   │   │   ├── Breadcrumbs.tsx
│   │   │   ├── RedirectHandler.tsx
│   │   │   └── RelatedContent.tsx
│   │   │
│   │   ├── transitions/                  # Transitions (3 files)
│   │   │   ├── PageTransition.tsx
│   │   │   ├── RouteTransitionWrapper.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── landing/                      # Landing Components (9 files)
│   │   ├── demo/                         # Demo Components (1 file)
│   │   ├── demos/                        # Demos (1 file)
│   │   ├── examples/                     # Examples (2 files)
│   │   ├── utils/                        # Utility Components (2 files)
│   │   ├── admin/                        # Admin (1 file)
│   │   ├── ai/                           # AI (1 file)
│   │   │
│   │   └── Root Level Components (10 files)
│   │       ├── BackendConnectionStatus.tsx
│   │       ├── ChatMessageCards.tsx
│   │       ├── CompactCalendar.tsx
│   │       ├── InsightFilterPanel.tsx
│   │       ├── RedirectManager.tsx
│   │       ├── SEO.tsx
│   │       ├── TaskExecutionBlock.tsx
│   │       ├── TextShimmer.tsx
│   │       └── index.ts
│   │
│   ├── 📄 pages/                         # All Route Pages (74 files)
│   │   │
│   │   ├── Main Pages
│   │   ├── Landing.tsx                   # Landing page
│   │   ├── Workspace.tsx                 # Main workspace
│   │   ├── Dashboard.tsx                 # Dashboard
│   │   ├── AIEmployees.tsx               # AI Employees list
│   │   ├── AIEmployeeDetail.tsx          # Employee detail
│   │   ├── AIEmployeeWorkspace.tsx       # Employee workspace
│   │   ├── Tasks.tsx                     # Tasks page
│   │   ├── TaskDetail.tsx                # Task detail
│   │   ├── TaskManagement.tsx            # Task management
│   │   ├── Analytics.tsx                 # Analytics
│   │   ├── Workflows.tsx                 # Workflows
│   │   ├── Integrations.tsx              # Integrations
│   │   ├── Calendar.tsx                  # Calendar
│   │   ├── Messages.tsx                  # Messages
│   │   ├── Conversations.tsx             # Conversations
│   │   ├── FilesDocuments.tsx            # Files
│   │   │
│   │   ├── Authentication
│   │   ├── LoginNew.tsx                  # Login
│   │   ├── RegisterNew.tsx               # Register
│   │   ├── ForgotPassword.tsx            # Password reset
│   │   ├── ResetPassword.tsx             # Reset password
│   │   ├── VerifyEmail.tsx               # Email verification
│   │   ├── AuthCallback.tsx              # OAuth callback
│   │   │
│   │   ├── User Management
│   │   ├── Profile.tsx                   # User profile
│   │   ├── Settings.tsx                  # User settings
│   │   ├── Onboarding.tsx                # Onboarding flow
│   │   ├── ProductTour.tsx               # Product tour
│   │   │
│   │   ├── Additional Pages
│   │   ├── Features.tsx                  # Features page
│   │   ├── Pricing.tsx                   # Pricing page
│   │   ├── Solutions.tsx                 # Solutions
│   │   ├── Resources.tsx                 # Resources
│   │   ├── Documentation.tsx             # Docs
│   │   ├── About.tsx                     # About
│   │   ├── NotFound.tsx                  # 404 page
│   │   ├── Archive.tsx                   # Archive
│   │   │
│   │   ├── Legal Pages
│   │   ├── PrivacyPolicy.tsx             # Privacy
│   │   ├── TermsOfUse.tsx                # Terms
│   │   ├── CookiePolicy.tsx              # Cookies
│   │   ├── CookieSettings.tsx            # Cookie settings
│   │   ├── SecurityPolicy.tsx            # Security
│   │   │
│   │   ├── Marketing Pages
│   │   ├── MeetAIEmployees.tsx           # AI showcase
│   │   ├── TalkToSales.tsx               # Sales contact
│   │   ├── Blogs.tsx                     # Blog listing
│   │   ├── KnowledgeWorkers.tsx          # Knowledge workers
│   │   │
│   │   ├── Special Pages
│   │   ├── AIActivityDashboard.tsx       # Activity dashboard
│   │   ├── NotionDashboard.tsx           # Notion-like UI
│   │   ├── EmployeeWorkspaceIntegration.tsx
│   │   ├── EmployeeWorkspaceOutput.tsx
│   │   │
│   │   ├── 📁 blog/                      # Blog Posts (11 files)
│   │   │   ├── WhatIsCyrenza.tsx
│   │   │   ├── FutureOfWork.tsx
│   │   │   ├── AIInFinance.tsx
│   │   │   ├── AIEthics.tsx
│   │   │   ├── FiveSignsReady.tsx
│   │   │   ├── PrepareBusinessAI.tsx
│   │   │   ├── BiggestAIGaps.tsx
│   │   │   ├── CyrenzaPlatform.tsx
│   │   │   ├── FutureAILeadership.tsx
│   │   │   ├── HowAIEmployeesTransformWork.tsx
│   │   │   └── WhyBusinessesReplaceTeams.tsx
│   │   │
│   │   ├── 📁 company/                   # Company Pages (1 file)
│   │   │   └── About.tsx
│   │   │
│   │   ├── 📁 solutions/                 # Solution Pages (4 files)
│   │   │   ├── Startups.tsx
│   │   │   ├── Enterprises.tsx
│   │   │   ├── Agencies.tsx
│   │   │   └── ECommerce.tsx
│   │   │
│   │   ├── 📁 industries/                # Industry Pages
│   │   │   └── index.ts
│   │   │
│   │   ├── 📁 AIActivityDashboard/       # Dashboard Module
│   │   │   └── index.ts
│   │   │
│   │   └── index.ts                      # Page exports
│   │
│   ├── 🔧 services/                      # Backend Services (36 files)
│   │   ├── API Services
│   │   ├── apiClient.ts                  # Main API client
│   │   ├── agents.service.ts             # AI agents
│   │   ├── chat.service.ts               # Chat service
│   │   ├── projects.service.ts           # Projects
│   │   ├── documents.service.ts          # Documents
│   │   ├── outputs.service.ts            # Task outputs
│   │   ├── insights.service.ts           # Analytics insights
│   │   ├── workspace.service.ts          # Workspace
│   │   ├── home.service.ts               # Home dashboard
│   │   ├── settings.service.ts           # Settings
│   │   │
│   │   ├── Specialized Services
│   │   ├── multi-agent.service.ts        # Multi-agent system
│   │   ├── ensemble.service.ts           # Ensemble AI
│   │   ├── builder.service.ts            # Workflow builder
│   │   ├── wiki.service.ts               # Wiki/docs
│   │   ├── airtable.service.ts           # Airtable integration
│   │   │
│   │   ├── Canvas Services
│   │   ├── aiCanvasService.ts            # AI canvas
│   │   ├── autoSave.service.ts           # Auto-save
│   │   │
│   │   ├── Data Services
│   │   ├── dataExportService.ts          # Data export
│   │   ├── workspaceExportService.ts     # Workspace export
│   │   ├── finetuningDataCollection.ts   # Fine-tuning
│   │   │
│   │   ├── Auth & OAuth
│   │   ├── productionAuth.ts             # Production auth
│   │   ├── oauth.ts                      # OAuth flow
│   │   │
│   │   ├── Real-time & WebSocket
│   │   ├── websocket.ts                  # WebSocket client
│   │   │
│   │   ├── Backend Integration
│   │   ├── backend-ui-actions.ts         # Backend UI actions
│   │   ├── ui-action-dispatcher.ts       # Action dispatcher
│   │   ├── unified-service.ts            # Unified service layer
│   │   │
│   │   └── index.ts                      # Service exports
│   │
│   ├── 🗃️ stores/                        # Zustand State Stores (3 files)
│   │   ├── workspaceStore.ts             # Workspace state
│   │   ├── canvasStore.ts                # Canvas state
│   │   └── taskStore.ts                  # Task state
│   │
│   ├── 🪝 hooks/                         # Custom React Hooks (8 files)
│   │   ├── useHomeQueries.ts             # Home queries
│   │   ├── useService.ts                 # Service hook
│   │   ├── useForm.ts                    # Form handling
│   │   ├── useAutoSave.ts                # Auto-save
│   │   ├── useNavigationTransition.ts    # Navigation
│   │   ├── useBackendUIActions.ts        # Backend actions
│   │   ├── useUIActions.ts               # UI actions
│   │   └── useDocumentCreationDetection.ts
│   │
│   ├── 📊 data/                          # Static Data (2 files)
│   │   ├── aiEmployees.ts                # 62 AI Employees ⭐
│   │   └── sampleTasks.ts                # Sample tasks
│   │
│   ├── 🎯 types/                         # TypeScript Types (11 files)
│   │   ├── index.ts                      # Main types
│   │   ├── workspace.ts                  # Workspace types
│   │   ├── canvas.ts                     # Canvas types
│   │   ├── chat.ts                       # Chat types
│   │   ├── enhanced.ts                   # Enhanced types
│   │   ├── api.types.ts                  # API types
│   │   ├── services.types.ts             # Service types
│   │   ├── ui-actions.ts                 # UI action types
│   │   ├── canvas-ui-actions.ts          # Canvas action types
│   │   └── gtag.d.ts                     # Google Analytics types
│   │
│   ├── 🛠️ utils/                         # Utility Functions
│   │   └── [Helper functions]
│   │
│   ├── 🎨 styles/                        # Global Styles
│   │   └── [Style files]
│   │
│   ├── ⚙️ config/                        # Configuration
│   │   └── [Config files]
│   │
│   ├── 🧪 __tests__/                     # Test Files
│   │   └── navigation.test.tsx
│   │
│   ├── 🖼️ assets/                        # Static Assets
│   │   ├── cyrenza-logo.svg
│   │   ├── favicon.svg
│   │   └── zapier-logo.svg
│   │
│   ├── 🚦 router/                        # React Router Setup
│   │   └── [Router config]
│   │
│   ├── 📝 contexts/                      # React Contexts
│   │   └── [Context providers]
│   │
│   ├── 📚 examples/                      # Example Code
│   │   └── [Examples]
│   │
│   ├── App.tsx                           # Main App Component
│   ├── main.tsx                          # Entry Point
│   ├── index.css                         # Global CSS
│   ├── App.css                           # App CSS
│   └── vite-env.d.ts                     # Vite types
│
├── 📁 public/                            # Static Public Assets
│   ├── images/                           # Industry images
│   ├── blog-images/                      # Blog images
│   ├── documents/demo/                   # Demo documents (20 PDFs)
│   ├── gradients/                        # Gradient backgrounds
│   ├── mockups/                          # Product mockups
│   ├── Screenshots/                      # Screenshots
│   ├── sitemap.xml                       # SEO sitemap
│   ├── robots.txt                        # SEO robots
│   ├── favicon.ico                       # Favicon
│   ├── cyrenza-logo.svg                  # Logo
│   └── [SEO & meta files]
│
└── 📋 Configuration Files
    ├── package.json                      # Workspace package config
    ├── vite.config.ts                    # Vite configuration
    ├── tailwind.config.js                # Tailwind CSS config
    ├── tsconfig.json                     # TypeScript config
    ├── tsconfig.node.json                # Node TypeScript config
    ├── postcss.config.js                 # PostCSS config
    ├── vercel.json                       # Vercel deployment
    ├── Dockerfile                        # Docker config
    └── .env.local                        # Local environment
```

---

## 🔧 Application 3: Admin (`apps/admin/`)

**Domain:** admin.cyrenza.com  
**Purpose:** Platform administration and management  
**Tech Stack:** React 19.1.1, Vite 5.2.0, React Query, Axios

```
apps/admin/
│
├── 📁 src/
│   ├── components/           # Admin-specific components
│   ├── pages/               # Admin pages
│   ├── services/            # Admin API services
│   ├── store/               # Admin state
│   ├── hooks/               # Admin hooks
│   ├── types/               # Admin types
│   ├── config/              # Admin config
│   └── App.tsx              # Admin app
│
├── 📁 public/
│   ├── cyrenza-favicon.svg
│   └── cyrenza-logo.svg
│
└── 📋 Config Files
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    └── vercel.json
```

---

## 📚 Documentation (`docs/`)

```
docs/
├── ADR-001-Workspace-Only-Production-Surface.md
├── BUTTON_STANDARDS.md
└── WORKSPACE_COMPONENT_BACKEND_INTEGRATION.md
```

---

## 🛠️ Scripts (`scripts/`)

```
scripts/
├── generate-seo.js
├── generate-sitemap.js
├── generate-sitemap.mjs
├── generate-sitemap.cjs
└── generate-sitemap-seo.mjs
```

---

## 🌍 Shared Public Assets (`public/`)

```
public/
├── 📁 blog-images/           # Blog post images (7 files)
│   ├── Analytics.jpg
│   ├── Integrations.jpg
│   ├── TaskExecution.jpg
│   └── Workspace.jpg
│
├── 📁 documents/demo/        # Demo Documents (20 files)
│   ├── Finance_Annual_Report_*.pdf
│   ├── Legal_NDA_*.pdf
│   ├── RE_Lease_Agreement_*.pdf
│   ├── Insurance_Claim_Form_*.pdf
│   ├── Marketing_Campaign_Brief_*.pdf
│   └── [15+ more demo docs]
│
├── 📁 gradients/             # Background gradients (12 files)
│   ├── 003-desktop.jpg
│   ├── 024-desktop.jpg
│   └── [10 more gradients]
│
├── 📁 images/                # Industry images (8 files)
│   ├── Finance.jpeg
│   ├── Business.jpeg
│   ├── Consulting.jpeg
│   ├── Insurance.jpeg
│   ├── Law:Legal.jpeg
│   ├── Marketing.jpeg
│   └── RealEstate.jpeg
│
├── 📁 mockups/               # Product mockups (4 files)
│   ├── MacBook Pro16.png
│   ├── iMac 24.png
│   ├── Studio Display.png
│   └── Studio Display XDR.png
│
├── 📁 Screenshots/           # App screenshots
│   └── Canvas.jpeg
│
└── SEO & Meta Files
    ├── sitemap.xml
    ├── sitemap-blog.xml
    ├── sitemap-images.xml
    ├── robots.txt
    ├── humans.txt
    ├── ads.txt
    ├── security.txt
    ├── organization.json
    ├── 404.html
    ├── favicon.ico
    ├── favicon-32x32.png
    ├── cyrenza-favicon.svg
    └── cyrenza-logo.svg
```

---

## 🤖 AI Employee System

**Location:** `apps/workspace/src/data/aiEmployees.ts`

### 62 Specialized AI Employees Across 8 Business Domains

```typescript
// File: apps/workspace/src/data/aiEmployees.ts

export const AI_EMPLOYEES = {
  // 📊 Finance & Investment (12 employees)
  CY_FINANCIAL_ACCOUNTANT: { ... },
  CY_AUDITOR: { ... },
  CY_TREASURY_SPECIALIST: { ... },
  CY_FINANCIAL_PLANNER: { ... },
  CY_RISK_MANAGEMENT_ANALYST: { ... },
  CY_TAX_ADVISOR: { ... },
  CY_INVESTMENT_ANALYST: { ... },
  CY_PRIVATE_EQUITY_ANALYST: { ... },
  CY_PORTFOLIO_FORECASTER: { ... },
  CY_INVESTMENT_RISK_FORECASTER: { ... },
  CY_FINANCIAL_REPORTING_EMPLOYEE: { ... },
  CY_FINANCIAL_RESEARCH_EMPLOYEE: { ... },

  // 🏗️ Real Estate Operations (8 employees)
  CY_CRE_ASSET_MANAGER: { ... },
  CY_PROPERTY_MANAGER: { ... },
  CY_LEASING_RENT_AGENT: { ... },
  CY_DEVELOPMENT_ANALYST: { ... },
  CY_CRE_INVESTMENT_ANALYST: { ... },
  CY_CRE_VALUATION_EMPLOYEE: { ... },
  CY_CRE_MARKET_RESEARCH_EMPLOYEE: { ... },
  CY_PROPERTY_PORTFOLIO_REPORTS_EMPLOYEE: { ... },

  // ⚖️ Legal & Compliance (8 employees)
  CY_CONTRACT_ANALYST: { ... },
  CY_LITIGATION_ANALYST: { ... },
  CY_CORPORATE_LAWYER: { ... },
  CY_EMPLOYMENT_LAWYER: { ... },
  CY_LEGAL_RESEARCH_EMPLOYEE: { ... },
  CY_RE_COMPLIANCE_OFFICER: { ... },
  CY_REGULATORY_COUNSEL: { ... },
  CY_REGULATORY_RESEARCH_EMPLOYEE: { ... },

  // 🛡️ Insurance Operations (6 employees)
  CY_POLICY_COMPLIANCE_OFFICER: { ... },
  CY_UNDERWRITER: { ... },
  CY_AD_STANDARDS_COMPLIANCE_EMPLOYEE: { ... },
  CY_CLAIMS_SPECIALIST: { ... },
  CY_ACTUARY: { ... },
  CY_CLAIMS_COORDINATOR: { ... },

  // 📈 Consulting Services (6 employees)
  CY_STRATEGY_CONSULTANT: { ... },
  CY_MANAGEMENT_CONSULTANT: { ... },
  CY_BUSINESS_INTELLIGENCE_ANALYST: { ... },
  CY_INDUSTRY_KNOWLEDGE_ANALYST: { ... },
  CY_HEDGE_FUND_ANALYST: { ... },
  CY_VENTURE_CAPITAL_ANALYST: { ... },

  // 📢 Marketing Operations (6 employees)
  CY_MARKETING_DATA_ANALYST: { ... },
  CY_DIGITAL_MARKETING_STRATEGIST: { ... },
  CY_CAMPAIGN_PERFORMANCE_FORECASTER: { ... },
  CY_CAMPAIGN_REPORTING_EMPLOYEE: { ... },
  CY_MARKETING_RESEARCH_EMPLOYEE: { ... },
  CY_CAMPAIGN_OPS_PILOT: { ... },

  // 🏢 Business Operations (9 employees)
  CY_HR_ANALYST: { ... },
  CY_SUPPLY_CHAIN_ANALYST: { ... },
  CY_PRICING_STRATEGIST: { ... },
  CY_BUSINESS_OPERATIONS_ANALYST: { ... },
  CY_QUALITY_ASSURANCE_SPECIALIST: { ... },
  CY_PERFORMANCE_MONITORING_SPECIALIST: { ... },
  CY_CLIENT_INSIGHTS_EMPLOYEE: { ... },
  CY_REVENUE_KPI_FORECASTER: { ... },
  CY_FINANCIAL_PLANNER_MODELING: { ... },

  // 🎯 Project Management (7 employees)
  CY_FINANCIAL_PILOT: { ... },
  CY_PROPERTY_OPS_PILOT: { ... },
  CY_CASE_MANAGER_PILOT: { ... },
  CY_CONSULTING_PROJECT_PILOT: { ... },
  CY_TASK_MANAGEMENT_PILOT: { ... },
  CY_TREASURY_SPECIALIST_MODELING: { ... },
  CY_AUDIT_EMPLOYEE: { ... },
};
```

---

## 📦 Package Management

### Root `package.json`

```json
{
  "name": "cyrenza-platform-monorepo",
  "private": true,
  "version": "1.0.0",
  "packageManager": "pnpm@10.18.3",
  "engines": {
    "node": ">=20.0.0",
    "pnpm": ">=10.0.0"
  },
  "scripts": {
    "dev": "turbo run dev",
    "dev:marketing": "turbo run dev --filter=@cyrenza/marketing",
    "dev:workspace": "turbo run dev --filter=@cyrenza/workspace",
    "dev:admin": "turbo run dev --filter=@cyrenza/admin",
    "build": "turbo run build",
    "build:marketing": "turbo run build --filter=@cyrenza/marketing",
    "build:workspace": "turbo run build --filter=@cyrenza/workspace",
    "build:admin": "turbo run build --filter=@cyrenza/admin"
  }
}
```

### Workspace Configuration

**File:** `pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
```

### Turbo Configuration

**File:** `turbo.json`

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {},
    "type-check": {}
  }
}
```

---

## 🚀 Development Commands

### Starting Development Servers

```bash
# Run all apps simultaneously
pnpm dev

# Run individual apps
pnpm dev:marketing      # Start marketing site
pnpm dev:workspace      # Start workspace app (main platform)
pnpm dev:admin          # Start admin panel

# Build all apps
pnpm build

# Build individual apps
pnpm build:marketing
pnpm build:workspace
pnpm build:admin

# Linting & Type Checking
pnpm lint              # Lint all apps
pnpm type-check        # Type check all apps

# Formatting
pnpm format            # Format all code
pnpm format:check      # Check formatting

# Clean all builds
pnpm clean
```

---

## 📊 Project Statistics

### File Counts by Category

- **Total Apps:** 3 (Marketing, Workspace, Admin)
- **Workspace Components:** 239 files
- **Workspace Pages:** 74 files
- **Workspace Services:** 36 files
- **Workspace Stores:** 3 files
- **Workspace Hooks:** 8 files
- **Workspace Types:** 11 files
- **AI Employees:** 62 (across 8 domains)
- **Demo Documents:** 20 PDFs with text versions
- **Blog Posts:** 11 articles
- **Documentation Files:** 30+ markdown files

### Component Breakdown (Workspace App)

| Category | Files | Description |
|----------|-------|-------------|
| **ai-employee/** | 17 | AI Employee interfaces & dashboards |
| **workspace/** | 50+ | Core workspace components & views |
| **projects/** | 20 | Project management & canvas |
| **ui/** | 80+ | Shared UI primitives & components |
| **layout/** | 14 | Layout & structural components |
| **insights/** | 7 | Analytics & charts |
| **integrations/** | 5 | Third-party integrations |
| **workflow/** | 4 | Workflow & automation |
| **tasks/** | 1 | Task components |
| **Other** | 41 | Miscellaneous components |

---

## 🎨 Design System

### Color Scheme
- **Primary Colors:** Black, White, Grays
- **Accent Colors:** Used sparingly for tags, highlights
- **Forbidden:** Blue (strictly avoided)

### Typography
- **System Font:** Consistent across all components
- **Sizing:** Compact, minimal, clean

### Layout Principles
- **Content Width:** 80% of viewport (centered)
- **Spacing:** Generous white space
- **Borders:** Minimal, avoid boxes around text
- **Components:** Slim, compact, never bulky

---

## 🔗 Key Integrations

### Current Integrations
- Google OAuth
- WebSocket (Real-time)
- Airtable
- Various third-party APIs

### Integration Components
- `components/integrations/IntegrationsModule.tsx`
- `components/integrations/AvailableIntegrations.tsx`
- `components/integrations/ConnectedIntegrations.tsx`
- `components/connections/Connections.tsx`

---

## 🧪 Testing

### Test Files
- `src/__tests__/navigation.test.tsx`
- Additional test files in component directories

---

## 🚢 Deployment

### Deployment Targets
- **Marketing:** cyrenza.com (Vercel)
- **Workspace:** app.cyrenza.com (Vercel)
- **Admin:** admin.cyrenza.com (Vercel)

### Deployment Files
- `vercel.json` - Vercel configuration
- `Dockerfile` - Docker configuration
- `cloudbuild.yaml` - Google Cloud Build
- `railway.json` - Railway deployment
- `nixpacks.toml` - Nixpacks configuration

### Deployment Scripts
- `deploy-gcp.sh`
- `deploy-verify.sh`
- `audit-platform.sh`

---

## 📖 Documentation

### Main Documentation
- `README.md` - Project overview
- `STYLE_GUIDE.md` - UI/UX standards
- `TROUBLESHOOTING.md` - Common issues
- `DEPLOYMENT.md` - Deployment guide
- `CHANGELOG.md` - Version history
- `.github/copilot-instructions.md` - AI coding guidelines

### Feature-Specific Docs
- `BACKEND_INTEGRATION_COMPLETE.md`
- `GOOGLE_OAUTH_INTEGRATION_COMPLETE.md`
- `HOME_COMPONENT_UNIFICATION_COMPLETE.md`
- `PRODUCTION_READY_SUMMARY.md`
- `CHAT_INTERFACE_BACKEND_INTEGRATION.md`

### Architecture Docs
- `docs/ADR-001-Workspace-Only-Production-Surface.md`
- `docs/BUTTON_STANDARDS.md`
- `docs/WORKSPACE_COMPONENT_BACKEND_INTEGRATION.md`

---

## 🎯 Core Features

### Workspace App Features

1. **Canvas-Based Workspace**
   - Document Canvas
   - Spreadsheet/Table Canvas
   - Block-based Editor
   - Rich Text Editor

2. **62 AI Employees**
   - Specialized across 8 domains
   - Task execution & management
   - Chat interface
   - Analytics & insights

3. **Project Management**
   - Projects & folders
   - Live data fields
   - Workflow visualization
   - Version history

4. **Task Management**
   - Task creation & execution
   - Kanban boards
   - Task carousel
   - Task feedback

5. **Analytics & Insights**
   - Dashboard widgets
   - Charts & visualizations
   - Performance metrics
   - Recommendations

6. **Integrations**
   - Third-party tools
   - OAuth connections
   - WebSocket real-time
   - API integrations

7. **Collaboration**
   - Team spaces
   - Messages & conversations
   - Shared resources
   - Comments & feedback

---

## 🔑 Key Technologies Summary

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.1.1 | UI framework |
| **TypeScript** | 5.8.3 | Type safety |
| **Vite** | 7.1.10 | Build tool |
| **pnpm** | 10.18.3 | Package manager |
| **Turbo** | 2.5.8 | Monorepo orchestration |
| **Tailwind CSS** | 3.4.17 | Styling |
| **Zustand** | 5.0.6 | State management |
| **React Query** | 5.90.5 | Server state |
| **React Router** | 7.7.1 | Routing |
| **Radix UI** | Latest | UI primitives |
| **Framer Motion** | 12.23.12 | Animations |
| **Lucide React** | 0.545.0 | Icons |

---

## 📞 Support & Resources

- **Repository:** RampaiDarwin/Cyrenza-Platform-Vite
- **Branch:** Cyrenza-Platform-Vite
- **Package Manager:** pnpm 10.18.3
- **Node Version:** >=20.0.0

---

**This structure represents a production-ready, enterprise-grade AI Employee platform with 62 specialized AI knowledge workers, canvas-based workspaces, and comprehensive project & task management capabilities.**

---

*Last Updated: October 30, 2025*
*Document Generated Automatically*
