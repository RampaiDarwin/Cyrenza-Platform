# Cyrenza Platform

> **AI Employee Platform for Task Management, Execution & Project Operations**

Cyrenza is a comprehensive AI-powered workspace platform featuring 62 specialized AI Employees across 8 business domains. Built with a canvas-based, minimalist design philosophy, Cyrenza enables organizations to collaborate with AI knowledge workers for complex business tasks.

[![React 19](https://img.shields.io/badge/React-19.1.1-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7.1.10-646CFF?logo=vite)](https://vitejs.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-10.18.3-F69220?logo=pnpm)](https://pnpm.io/)

---

## 🏗️ Monorepo Architecture

This is a **pnpm workspace monorepo** containing 3 independent applications:

```
Cyrenza-Platform-Vite/
├── apps/
│   ├── marketing/       # cyrenza.com - Public marketing site
│   ├── workspace/       # app.cyrenza.com - Main AI Employee platform
│   └── admin/           # admin.cyrenza.com - Admin management panel
├── docs/                # Documentation
└── scripts/             # Build and deployment utilities
```

### Applications

| Application | Domain | Tech Stack | Purpose |
|------------|--------|-----------|---------|
| **Marketing** | `cyrenza.com` | React 19, Vite 7, Tailwind 3 | Public website, landing pages, legal docs |
| **Workspace** | `app.cyrenza.com` | React 19, Vite 7, React Query, Zustand | Main platform with AI Employees, tasks, analytics |
| **Admin** | `admin.cyrenza.com` | React 19, Vite 5, React Query, Axios | User management, tenant management, analytics |

---

## 🤖 AI Employee System

### 62 Specialized AI Employees Across 8 Domains

The platform includes 62 pre-configured AI Employee profiles with specialized capabilities:

#### 📊 Finance & Investment (12)
Financial Accountant, Auditor, Treasury Specialist, Financial Planner, Risk Management Analyst, Tax Advisor, Investment Analyst, Private Equity Analyst, Portfolio Forecaster, Investment Risk Forecaster, Financial Reporting Employee, Financial Research Employee

#### 🏗️ Real Estate Operations (8)
CRE Asset Manager, Property Manager, Leasing/Rent Agent, Development Analyst, CRE Investment Analyst, CRE Valuation Employee, CRE Market Research Employee, Property Portfolio Reports Employee

#### ⚖️ Legal & Compliance (8)
Contract Analyst, Litigation Analyst, Corporate Lawyer, Employment Lawyer, Legal Research Employee, RE Compliance Officer, Regulatory Counsel, Regulatory Research Employee

#### 🛡️ Insurance Operations (6)
Policy Compliance Officer, Underwriter, Ad Standards Compliance Employee, Claims Specialist, Actuary, Claims Coordinator

#### 📈 Consulting Services (6)
Strategy Consultant, Management Consultant, Business Intelligence Analyst, Industry Knowledge Analyst, Hedge Fund Analyst, Venture Capital Analyst

#### 📢 Marketing Operations (6)
Marketing Data Analyst, Digital Marketing Strategist, Campaign Performance Forecaster, Campaign Reporting Employee, Marketing Research Employee, Campaign Ops Pilot

#### 🏢 Business Operations (9)
HR Analyst, Supply Chain Analyst, Pricing Strategist, Business Operations Analyst, Quality Assurance Specialist, Performance Monitoring Specialist, Client Insights Employee, Revenue KPI Forecaster, Financial Planner Modeling

#### 🎯 Project Management (7)
Financial Pilot, Property Ops Pilot, Case Manager Pilot, Consulting Project Pilot, Task Management Pilot, Treasury Specialist Modeling, Audit Employee

**Location:** `apps/workspace/src/data/aiEmployees.ts`

---

## 🚀 Tech Stack

### Frontend Core
- **React 19.1.1** - Latest React with concurrent features
- **TypeScript 5.8.3** - Type-safe development
- **Vite 7.1.10** - Lightning-fast build tool (Marketing & Workspace)
- **Vite 5.2.0** - Build tool (Admin app)
- **Tailwind CSS 3.4.17** - Utility-first styling
- **pnpm 10.18.3** - Fast, efficient package manager

### State Management
- **Zustand 5.0.2** (Marketing/Workspace) / 4.5.0 (Admin) - Lightweight state management
- **React Query 5.90.5** (Workspace/Admin) - Server state management with caching
- **Axios 1.7.9** (Marketing/Workspace) / 1.6.7 (Admin) - HTTP client

### Routing
- **React Router DOM 7.1.3** (Marketing/Workspace)
- **React Router DOM 6.22.0** (Admin)

### UI Components
- **Radix UI** - Unstyled, accessible component primitives
- **Headless UI 2.2.6** - Additional accessible components
- **Lucide React 0.469.0** - Icon library (Marketing/Workspace)
- **Lucide React 0.344.0** - Icon library (Admin)
- **Framer Motion 11.0.5** (Admin) / 12.23.12 (Workspace) - Animations

### Forms & Validation
- **React Hook Form 7.61.1** (Workspace) / 7.50.1 (Admin)
- **Zod 4.0.10** (Workspace) / 3.22.4 (Admin) - Schema validation

### Data Visualization
- **Recharts 2.12.0** (Admin) / 3.1.0 (Workspace) - Charts and analytics
- **React Flow (@xyflow/react) 12.8.6** - Workflow visualization

### Build System
- **Turborepo 2.5.8** - Monorepo build orchestration

---

## 📁 Project Structure

### Workspace App (`apps/workspace/`)

The main application where users interact with AI Employees:

```
apps/workspace/src/
├── components/
│   ├── ai-employee/        # AI Employee UI components
│   ├── analytics/          # Analytics dashboards
│   ├── auth/               # Authentication components
│   ├── connections/        # Integration connections
│   ├── insights/           # Business insights UI
│   ├── integrations/       # Third-party integrations
│   ├── layout/             # App layout (MainLayout, headers, sidebars)
│   ├── outputs/            # AI output displays
│   ├── projects/           # Project management UI
│   ├── tasks/              # Task execution components
│   ├── ui/                 # Reusable UI components
│   ├── workflow/           # Workflow builder
│   └── workspace/          # Workspace canvas components
├── pages/
│   ├── AIEmployees.tsx            # AI Employee directory
│   ├── AIEmployeeDetail.tsx      # Individual AI Employee pages
│   ├── AIActivityDashboard.tsx   # Activity monitoring
│   ├── Analytics.tsx              # Analytics dashboard
│   ├── TaskManagement.tsx        # Task management
│   ├── Workspace.tsx              # Main workspace canvas
│   ├── Conversations.tsx          # Chat history
│   ├── FilesDocuments.tsx        # File management
│   ├── LoginNew.tsx               # Login page
│   ├── RegisterNew.tsx            # Registration
│   └── Settings.tsx               # User settings
├── hooks/
│   ├── useHomeQueries.ts          # React Query hooks for Home/Chat service
│   └── (other custom hooks)
├── services/
│   ├── apiClient.ts               # Axios HTTP client with interceptors
│   ├── home.service.ts            # Home/Chat API endpoints
│   ├── insights.service.ts        # Insights API endpoints
│   ├── integrations.service.ts    # Integrations API
│   ├── workspace.service.ts       # Workspace API
│   └── (other services)
├── lib/
│   └── react-query.ts             # React Query configuration
├── store/
│   └── uiStore.ts                 # Zustand stores
├── data/
│   ├── aiEmployees.ts             # 62 AI Employee definitions
│   └── sampleTasks.ts             # Sample task data
├── router/
│   ├── AppRouter.tsx              # Main routing configuration
│   └── routes.ts                  # Route constants
└── types/                         # TypeScript type definitions
```

### Marketing App (`apps/marketing/`)

Public-facing website:

```
apps/marketing/src/
├── components/
│   ├── layout/            # Header, Footer, AuthLayout
│   ├── sections/          # Hero, Features, Pricing sections
│   └── ui/                # Reusable UI components
├── pages/
│   ├── Landing.tsx        # Homepage
│   ├── About.tsx          # About page
│   ├── Pricing.tsx        # Pricing page
│   ├── Features.tsx       # Features showcase
│   ├── PrivacyPolicy.tsx  # Privacy policy
│   ├── CookiePolicy.tsx   # Cookie policy
│   ├── SecurityPolicy.tsx # Security policy
│   └── TermsOfUse.tsx     # Terms of use
├── services/
│   └── apiClient.ts       # API integration
└── config/
    └── api-config.ts      # API configuration
```

### Admin App (`apps/admin/`)

Administrative panel for user and tenant management:

```
apps/admin/src/
├── components/            # Admin UI components
├── pages/
│   ├── AdminLogin.tsx     # Admin authentication
│   └── VerifyEmail.tsx    # Email verification
├── hooks/
│   ├── useUserQueries.ts      # User management hooks
│   ├── useTenantQueries.ts    # Tenant management hooks
│   └── useAnalyticsQueries.ts # Analytics hooks
├── services/
│   └── adminApi.ts        # Admin API client
├── lib/
│   └── react-query.ts     # React Query configuration
└── store/
    └── useAdminAuth.ts    # Admin authentication store
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 20+** (specified in package.json engines)
- **pnpm 10.0.0+** (specified in package.json engines)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/RampaiDarwin/Cyrenza-Platform-Vite.git
   cd Cyrenza-Platform-Vite
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   Create `.env` files in each app directory:

   **Marketing** (`apps/marketing/.env`)
   ```env
   VITE_API_BASE_URL=https://api.cyrenza.com
   VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
   ```

   **Workspace** (`apps/workspace/.env`)
   ```env
   VITE_API_BASE_URL=https://api.cyrenza.com
   VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
   VITE_APP_VERSION=2.1.0
   ```

   **Admin** (`apps/admin/.env`)
   ```env
   VITE_API_BASE_URL=https://api.cyrenza.com
   ```

4. **Start development servers**

   **All apps** (uses Turborepo):
   ```bash
   pnpm dev
   ```

   **Individual apps**:
   ```bash
   # Marketing site (port 3000)
   pnpm dev:marketing

   # Workspace platform (port 3001)
   pnpm dev:workspace

   # Admin panel (port 3010)
   pnpm dev:admin
   ```

5. **Access the applications**
   - Marketing: http://localhost:3000
   - Workspace: http://localhost:3001
   - Admin: http://localhost:3010

---

## 📜 Available Scripts

### Root Level (All Apps)

```bash
pnpm dev              # Start all apps in development mode
pnpm build            # Build all apps for production
pnpm lint             # Lint all apps
pnpm type-check       # TypeScript type checking for all apps
pnpm clean            # Clean all node_modules and build artifacts
pnpm format           # Format all code with Prettier
pnpm format:check     # Check code formatting
```

### Individual Apps

```bash
# Marketing
pnpm --filter @cyrenza/marketing dev
pnpm --filter @cyrenza/marketing build

# Workspace
pnpm --filter @cyrenza/workspace dev
pnpm --filter @cyrenza/workspace build

# Admin
pnpm --filter @cyrenza/admin dev
pnpm --filter @cyrenza/admin build
```

---

## 🎨 Design System

### Minimalist Design Philosophy

Cyrenza follows a **minimal, canvas-based design** inspired by Notion and Linear:

- **White canvas** with minimal distractions
- **Black/Gray text** (`#000000`, `#6B7280`, `#9CA3AF`, `#D1D5DB`)
- **No blue accents** (strictly avoided unless specifically required)
- **Compact components** - never big and bulky
- **80% content width** - centered with breathing room
- **Borderless inputs** - clean text areas without boxes
- **Contextual menus** - tools appear when needed (hover, `/` command, right-click)

### Typography

- **System Font Stack**: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Consistent across all apps**

### Component Standards

- White or light gray backgrounds
- Black/gray text and icons only
- Slim, compact sizing
- Inline Tailwind classes (minimal custom CSS)

---

## 🔧 Development

### Code Standards

- **TypeScript** for all new code
- **React functional components** with hooks
- **Tailwind CSS** for styling (utility-first)
- **ESLint** for linting
- **Prettier** for formatting
- **Conventional Commits** for commit messages

### State Management

**UI State (Zustand)**
- Authentication state
- UI preferences
- Workspace context
- AI Employee selection

**Server State (React Query)**
- API data with caching (5-10 minute TTL)
- Automatic background refetching
- Optimistic updates
- Polling for real-time data (2s-60s intervals)

### API Integration

**Axios Client** (`apps/workspace/src/services/apiClient.ts`)
- Base URL: `https://api.cyrenza.com/api/v1`
- Automatic Bearer token injection
- Request/response interceptors
- 401 redirect to login
- Error logging
- Request tracking with unique IDs

**React Query Hooks** (`apps/workspace/src/hooks/useHomeQueries.ts`)
- 15 hooks for Home/Chat service
- Automatic caching and invalidation
- Real-time polling support
- Optimistic updates

**Admin API** (`apps/admin/src/services/adminApi.ts`)
- User management endpoints
- Tenant management
- Analytics and activity logs
- Full CRUD operations

---

## 🧪 Testing

See [TESTING.md](./TESTING.md) for testing guidelines.

---

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment procedures.

### Quick Deploy

**Build all apps**:
```bash
pnpm build
```

Outputs:
- `apps/marketing/dist/`
- `apps/workspace/dist/`
- `apps/admin/dist/`

**Vercel** (Current hosting):
- Marketing: `cyrenza.com`
- Workspace: `app.cyrenza.com`
- Admin: `admin.cyrenza.com`

---

## 🔒 Security

See [SECURITY.md](./SECURITY.md) for security practices.

- Full TypeScript type safety
- Zod schema validation
- CORS with credentials (`withCredentials: true`)
- Secure token management (localStorage)
- CSP headers
- Input sanitization

---

## 📚 Documentation

- [CONTRIBUTING.md](./CONTRIBUTING.md) - How to contribute
- [CHANGELOG.md](./CHANGELOG.md) - Version history
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) - Community guidelines
- [STYLE_GUIDE.md](./STYLE_GUIDE.md) - Coding conventions
- [COMPONENTS.md](./COMPONENTS.md) - Component catalog
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [INSTALLATION.md](./INSTALLATION.md) - Detailed setup
- [TESTING.md](./TESTING.md) - Testing guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide
- [SECURITY.md](./SECURITY.md) - Security practices
- [BRANDING_GUIDELINES.md](./BRANDING_GUIDELINES.md) - Brand assets
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for:

- Branching strategy
- Code review process
- Commit conventions
- Pull request guidelines

---

## 📄 License

This project is proprietary software. All rights reserved.

**Copyright © 2025 Cyrenza Technologies**

---

## 📞 Support

- **Website**: https://cyrenza.com
- **Platform**: https://app.cyrenza.com
- **Email**: support@cyrenza.com

---

**Built with ❤️ for the future of work**

*Last updated: October 26, 2025*
