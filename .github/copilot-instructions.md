# GitHub Copilot Instructions for Cyrenza Platform

## Project Overview
This is the Cyrenza Platform - a comprehensive AI Employee platform for Task Management & Executions as well as for Projects. This is a sophisticated platform following minimal design from its Marketing site all the way to the Workspace platform.

### Cyrenza Workspace — Central Organizing Principle
- Everything revolves around Projects
- Everything is organised under Projects
- Focus + Modularity: Make one simple core idea (Canvas Based Workspace and Projects) and scale it across every use case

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
- **Infinite nesting**: Pages/Projects inside pages/projects inside databases/canvases — no hard boundaries, creating endless flexibility
- **Consistency across views**: All views show the same underlying data, just different UI renderings
- **Inline context menus**: Instead of side panels, most editing happens inline → keeps focus on content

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
- **Main Content Layout**: Content should only use 80% of available width and height, centered/middle-aligned in the workspace area. Never use full width/height - always leave breathing room

### 4. Workspace Structure & Hierarchy
```
Workspace (Company/Project-specific environment/Team/Personal space)
├── Sections/Teams (Finance, Legal, Real Estate, Marketing, Business, Consulting, CRE, Insurance)
│   ├── Projects/Folders (Group related tasks, documents, campaigns)
│   │   ├── Canvases (The Heart of Cyrenza)
│   │   │   ├── Spreadsheet Canvas/Table Canvas
│   │   │   └── Document Canvas
│   │   └── Items/Rows/Documents (actual data, documents, tasks)
```

### 5. Canvas-Centered Design
- **Anchor Object = Page**: Everything lives inside pages → notes, docs, tables, embeds
- **Anchor Object = Dataset**: Everything lives inside datasets → images, labels, annotations
- **Canvases = "desks"** where AI Employees actually do their work
- Pages can nest infinitely, creating flexible second brain experience
- **Organizing principle**: Pages (hierarchical + flexible)

### 6. AI-Human Collaboration Design
- Design for both AI and human users
- Each box should hold a function: text, files, documents, options, images, data or code
- When AI completes a task, indicate with different colour lights
- Every interaction should be mapped to keyboard for power-user experience
- Panels should be rearrangeable and movable by users
- Projects are alive, always updating data fields when entities change state

## AI Knowledge Workers System

### Complete AI Employee Roster (62 Total)

#### 📊 FINANCE & INVESTMENT (12 Specialists)
- **CY_FINANCIAL_ACCOUNTANT** - Balance sheets, financial statements → Extract data, validate calculations → Forecast cash flows, simulate budgets
- **CY_AUDITOR** - Audit reports, SOX 404/ICFR → Review compliance, critique controls → Risk scoring, audit simulations
- **CY_TREASURY_SPECIALIST** - Cash flow statements, bank statements → Analyze liquidity, optimize cash → Cash flow simulations, currency risk forecasting
- **CY_FINANCIAL_PLANNER** - Budget forecasts, scenario models → Create plans, analyze projections → Predictive modeling, ROI simulations
- **CY_RISK_MANAGEMENT_ANALYST** - Risk registers, stress testing → Identify risks, analyze impact → Simulate risk scenarios, predict adverse events
- **CY_TAX_ADVISOR** - Tax returns, VAT filings → Validate calculations, ensure compliance → Tax optimization simulations
- **CY_INVESTMENT_ANALYST** - Investment memos, valuation reports → Evaluate investments, generate models → Predict returns, optimize portfolios
- **CY_PRIVATE_EQUITY_ANALYST** - Deal memos, LBO models → Analyze deals, critique models → Scenario simulations, forecast IRR
- **CY_PORTFOLIO_FORECASTER** - Portfolio reports, performance dashboards → Analyze performance, validate models → Simulate allocations
- **CY_INVESTMENT_RISK_FORECASTER** - Risk forecast reports, stress tests → Analyze risk data, propose mitigation → Simulate adverse scenarios
- **CY_FINANCIAL_REPORTING_EMPLOYEE** - Financial reports, executive dashboards → Extract, validate, generate reports → Forecast trends
- **CY_FINANCIAL_RESEARCH_EMPLOYEE** - Market research, economic forecasts → Extract financial intelligence → Forecast market trends

#### 🏗️ REAL ESTATE OPERATIONS (8 Specialists)
- **CY_CRE_ASSET_MANAGER** - Lease agreements, rent rolls → Analyze performance, validate data → Simulate growth, forecast yields
- **CY_PROPERTY_MANAGER** - Tenant applications, maintenance reports → Track operations, review efficiency → Predict occupancy, optimize maintenance
- **CY_LEASING_RENT_AGENT** - Lease agreements, screening reports → Evaluate leases, screen tenants → Forecast income, simulate occupancy
- **CY_DEVELOPMENT_ANALYST** - Feasibility studies, construction contracts → Analyze projects, review permits → Cost simulations, risk modeling
- **CY_CRE_INVESTMENT_ANALYST** - Market research, REIT filings → Evaluate investments, parse data → Portfolio optimization, scenario simulations
- **CY_CRE_VALUATION_EMPLOYEE** - Appraisal reports, valuation models → Validate valuations, detect discrepancies → Simulate price sensitivities
- **CY_CRE_MARKET_RESEARCH_EMPLOYEE** - Demographics, market trends → Extract intelligence, analyze trends → Predict market shifts
- **CY_PROPERTY_PORTFOLIO_REPORTS_EMPLOYEE** - Occupancy reports, revenue dashboards → Summarize data, validate metrics → Forecast occupancy

#### ⚖️ LEGAL & COMPLIANCE (8 Specialists)
- **CY_CONTRACT_ANALYST** - Employment contracts, NDAs → Parse clauses, identify risks → Propose revisions, simulate outcomes
- **CY_LITIGATION_ANALYST** - Court filings, discovery docs → Extract facts, validate documents → Predict case outcomes
- **CY_CORPORATE_LAWYER** - Articles of incorporation, M&A contracts → Analyze governance, validate compliance → Simulate regulatory outcomes
- **CY_EMPLOYMENT_LAWYER** - HR policies, employment contracts → Review compliance, propose improvements → Simulate dispute outcomes
- **CY_LEGAL_RESEARCH_EMPLOYEE** - Case law summaries, legal precedents → Extract legal info, generate research → Forecast legal trends
- **CY_RE_COMPLIANCE_OFFICER** - Property licensing, compliance reports → Review compliance, flag issues → Predict compliance risks
- **CY_REGULATORY_COUNSEL** - Regulatory filings, policy analysis → Extract requirements, validate compliance → Forecast regulatory changes
- **CY_REGULATORY_RESEARCH_EMPLOYEE** - Compliance monitoring, policy research → Research regulatory info → Predict regulatory risks

#### 🛡️ INSURANCE OPERATIONS (6 Specialists)  
- **CY_POLICY_COMPLIANCE_OFFICER** - Policy manuals, compliance audits → Extract policy info, flag violations → Simulate compliance risk
- **CY_UNDERWRITER** - Risk assessment forms, insurance applications → Analyze risk, validate coverage → Simulate claim scenarios
- **CY_AD_STANDARDS_COMPLIANCE_EMPLOYEE** - Ad submissions, regulatory approvals → Review content, ensure compliance → Predict compliance issues
- **CY_CLAIMS_SPECIALIST** - Claim forms, loss adjustment reports → Extract info, analyze patterns → Predict claim likelihoods
- **CY_ACTUARY** - Actuarial models, risk quantification → Analyze data, validate models → Run simulations, forecast exposure
- **CY_CLAIMS_COORDINATOR** - Claims workflow, communication logs → Track claims, coordinate stakeholders → Forecast processing times

#### 📈 CONSULTING SERVICES (6 Specialists)
- **CY_STRATEGY_CONSULTANT** - Strategic plans, SWOT analyses → Extract insights, critique strategies → Simulate market entry
- **CY_MANAGEMENT_CONSULTANT** - SOPs, process audits → Analyze operations, propose improvements → Simulate process changes
- **CY_BUSINESS_INTELLIGENCE_ANALYST** - KPI dashboards, BI datasets → Extract business data, generate insights → Forecast trends
- **CY_INDUSTRY_KNOWLEDGE_ANALYST** - Industry reports, competitive analyses → Extract intelligence, critique findings → Predict industry shifts
- **CY_HEDGE_FUND_ANALYST** - Investment models, risk analyses → Extract financial data, analyze risk/return → Simulate portfolios
- **CY_VENTURE_CAPITAL_ANALYST** - Due diligence reports, pitch decks → Extract startup data, evaluate potential → Simulate exit scenarios

#### 📢 MARKETING OPERATIONS (6 Specialists)
- **CY_MARKETING_DATA_ANALYST** - Campaign reports, ROI dashboards → Extract campaign data, analyze performance → Forecast campaign ROI
- **CY_DIGITAL_MARKETING_STRATEGIST** - Media plans, channel strategies → Analyze channels, propose improvements → Simulate channel performance
- **CY_CAMPAIGN_PERFORMANCE_FORECASTER** - Forecast models, budget allocations → Analyze data, validate forecasts → Simulate campaigns
- **CY_CAMPAIGN_REPORTING_EMPLOYEE** - Campaign reports, performance dashboards → Summarize performance, generate reports → Forecast trends
- **CY_MARKETING_RESEARCH_EMPLOYEE** - Consumer research, focus groups → Extract consumer data, generate insights → Predict trends
- **CY_CAMPAIGN_OPS_PILOT** - Execution plans, workflow docs → Track execution, optimize workflow → Simulate timelines

#### 🏢 BUSINESS OPERATIONS (9 Specialists)
- **CY_HR_ANALYST** - Workforce analytics, performance dashboards → Extract HR data, analyze trends → Simulate staffing changes
- **CY_SUPPLY_CHAIN_ANALYST** - Vendor contracts, procurement records → Analyze efficiency, propose improvements → Cost simulations
- **CY_PRICING_STRATEGIST** - Pricing models, competitive analyses → Extract pricing data, analyze competitiveness → Predict market response
- **CY_BUSINESS_OPERATIONS_ANALYST** - Operations reports, process data → Analyze operations, identify inefficiencies → Optimize business processes
- **CY_QUALITY_ASSURANCE_SPECIALIST** - Quality reports, testing data → Monitor quality standards, validate processes → Ensure compliance
- **CY_PERFORMANCE_MONITORING_SPECIALIST** - Performance reports, KPI dashboards → Track KPIs, monitor performance → Provide strategic insights
- **CY_CLIENT_INSIGHTS_EMPLOYEE** - Customer segmentation, survey results → Analyze behavior, generate insights → Predict churn
- **CY_REVENUE_KPI_FORECASTER** - Revenue dashboards, KPI models → Extract revenue data, analyze KPIs → Forecast revenue
- **CY_FINANCIAL_PLANNER_MODELING** - Financial models, scenario analyses → Validate models, propose changes → Simulate scenarios

#### 🎯 PROJECT MANAGEMENT (7 Specialists)
- **CY_FINANCIAL_PILOT** - Budget reports, resource allocation → Track finances, analyze budgets → Simulate resource allocation
- **CY_PROPERTY_OPS_PILOT** - Vendor contracts, construction schedules → Track projects, validate tasks → Predict project delays
- **CY_CASE_MANAGER_PILOT** - Legal timelines, court filings → Track progress, validate deadlines → Simulate case outcomes
- **CY_CONSULTING_PROJECT_PILOT** - Project plans, deliverable checklists → Track deliverables, validate milestones → Simulate timelines
- **CY_TASK_MANAGEMENT_PILOT** - Task lists, workflow sheets → Automate tasks, track progress → Simulate workflow optimization
- **CY_TREASURY_SPECIALIST_MODELING** - Liquidity models, investment optimization → Validate models, propose changes → Simulate scenarios
- **CY_AUDIT_EMPLOYEE** - Audit findings, compliance reports → Summarize audits, validate issues → Predict compliance risks

#### 📊 RESEARCH & ANALYSIS (Additional Specialists)
- **CY_MARKET_TREND_ANALYST** - Market trend reports, predictive analyses → Extract intelligence, validate trends → Predict market shifts
- **CY_CLAIM_RISK_PREDICTOR** - Claims data, risk models → Extract data, validate models → Predict claims risk
- **CY_POLICY_CLAIMS_EMPLOYEE** - Policy contracts, claim validation → Cross-reference policies, analyze gaps → Simulate claim scenarios

### AI Employee Integration Guidelines
- Each AI employee follows the pattern: **Input Documents** → **Core Functions** → **Predictive/Simulation Capabilities**
- AI employees are organized into 8 specialized business workflows covering all major enterprise functions
- When implementing AI features, reference the appropriate AI employee's capabilities and workflow
- AI employees work within the canvas-based workspace structure and project organization
- Task execution should leverage the specific AI employee's expertise area and simulation capabilities

## General Guidelines

### Code Standards
- Use TypeScript for all new code
- Follow React best practices and hooks patterns
- Use Tailwind CSS for styling
- Maintain consistent file and folder structure
- Write clear, self-documenting code with appropriate comments

### Architecture Principles
- Follow component-based architecture
- Separate concerns between UI, business logic, and data
- Use custom hooks for reusable logic
- Implement proper error handling and loading states
- Ensure responsive design across all components

### File Naming Conventions
- Components: PascalCase (e.g., `TaskExecutionBlock.tsx`)
- Hooks: camelCase starting with 'use' (e.g., `useTaskManager.ts`)
- Utilities: camelCase (e.g., `apiHelpers.ts`)
- Types: PascalCase with descriptive names (e.g., `TaskExecutionTypes.ts`)

### Code Quality
- Always include proper TypeScript types
- Write unit tests for complex logic
- Use proper error boundaries
- Implement accessibility features (ARIA labels, keyboard navigation)
- Optimize for performance (memoization, lazy loading)

## Specific Instructions

### AI Components
- When working with AI features, ensure proper context management
- Implement fallback states for AI service failures
- Use proper loading and error states for AI operations

### Authentication
- Always check authentication state before accessing protected routes
- Implement proper session management
- Handle token refresh scenarios

### API Integration
- Use proper error handling for all API calls
- Implement retry logic for failed requests
- Use TypeScript interfaces for API responses
- Include proper loading states

### Workspace Features
- Maintain consistency with existing workspace UI patterns
- Ensure all workspace components are responsive
- Implement proper state management for workspace data

### Task Management
- Follow existing task execution patterns
- Ensure task state is properly synchronized
- Implement proper validation for task inputs

### AI Employee TaskViewPanel Foundation
- **Build for production, not demos**: TaskViewPanel must be a proper foundation for real AI Employee interactions with backend systems
- **No demo functionality by default**: Never add demo, mock, or placeholder functionality unless explicitly requested
- **Real backend integration**: Components should be designed to interact with actual AI Employee backend systems
- **Clear user-AI interaction**: Users must be able to see and interact with AI Employees clearly through the interface
- **Production-ready foundation**: All implementations should be production-ready, not temporary or demonstration code
- **Backend compatibility**: Design UI/UX so backend AI Employee systems can seamlessly integrate and operate
- **Clean interfaces only**: Focus on essential functionality without unnecessary extras or features

## Development Workflow
- Always run tests before committing changes
- Use the existing build and dev scripts
- Follow the established folder structure in `src/`
- Update documentation when adding new features

## Performance Considerations
- Use React.memo for expensive components
- Implement proper code splitting
- Optimize bundle size
- Use proper image optimization
- Implement proper caching strategies

## Security Guidelines
- Sanitize all user inputs
- Use proper CORS configuration
- Implement proper authentication checks
- Secure API endpoints
- Handle sensitive data appropriately

## Testing Requirements
- Write unit tests for utility functions
- Include integration tests for complex workflows
- Test error scenarios and edge cases
- Ensure proper accessibility testing

## Documentation Standards
- Update README.md for new features
- Document complex algorithms and business logic
- Maintain API documentation
- Include inline comments for complex code sections

---

*These instructions should be followed for all code generation, suggestions, and modifications within the Cyrenza Platform project.*
