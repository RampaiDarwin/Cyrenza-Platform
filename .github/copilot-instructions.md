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
The Cyrenza Workspace is built around three core areas:

```
Workspace (Company/Team/Personal space)
├── Home (AI Chat Interface)
│   └── Conversations with AI Knowledge Workers
│       ├── Streaming responses with thinking indicators
│       ├── Message editing and refinement
│       └── Context-aware assistance
├── Vault (Secure Document Storage)
│   └── Folders (organized file storage)
│       ├── Drag-and-drop file uploads
│       ├── Folder creation and management
│       └── Document organization
├── Records (Central Knowledge Hub)
│   ├── Artifacts (AI-generated outputs)
│   ├── Encyclopedia (curated knowledge reference - editable articles)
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
- **TaskViewPanel**: AI Employee task execution panel for running specialized workflows

### 6. AI-Human Collaboration Design
- Design for both AI and human users
- Home provides conversational AI interface with streaming responses
- Records stores AI-generated artifacts and knowledge
- Vault secures important documents and files
- When AI completes a task, indicate with different colour lights
- Every interaction should be mapped to keyboard for power-user experience
- Panels should be rearrangeable and movable by users
- Projects are alive, always updating data fields when entities change state

## AI Knowledge Workers System

### Complete AI Employee Roster (80 Total — 10 per Industry)

#### 📊 FINANCE (10 Specialists)
1. **Cy Valuation Analysis & Modeling Agent** - Valuation models, DCF analysis → Build models, validate assumptions → Forecast valuations
2. **Cy Financial Research & Analysis Agent** - Market research, economic analysis → Extract data, generate insights → Forecast trends
3. **Cy Risk Assessment & Modeling Agent** - Risk registers, stress testing → Identify risks, model scenarios → Predict adverse events
4. **Cy Transaction Due Diligence Agent** - Due diligence reports, deal documentation → Analyze deals, validate data → Risk assessment
5. **Cy Investment Memo & Reporting Agent** - Investment memos, executive reports → Generate reports, summarize findings → Present insights
6. **Cy Credit Analysis & Scoring Agent** - Credit applications, financial statements → Analyze creditworthiness, score risk → Predict defaults
7. **Cy Portfolio Analysis & Optimization Agent** - Portfolio reports, performance dashboards → Analyze allocations, optimize returns → Simulate strategies
8. **Cy Financial Forecasting & Planning Agent** - Budget forecasts, scenario models → Create projections, validate plans → Predictive modeling
9. **Cy Market Data & Intelligence Agent** - Market data, trading signals → Extract intelligence, analyze patterns → Predict movements
10. **Cy Regulatory Compliance & Reporting Agent** - Compliance reports, regulatory filings → Ensure compliance, generate filings → Track requirements

#### 🏢 BUSINESS/OPERATIONS (10 Specialists)
1. **Cy Business Intelligence & Ops Agent** - KPI dashboards, BI datasets → Extract business data, generate insights → Forecast trends
2. **Cy Workflow Automation & Process Agent** - SOPs, process documentation → Automate workflows, optimize processes → Improve efficiency
3. **Cy Data Entry & Validation Agent** - Data forms, spreadsheets → Extract data, validate entries → Ensure accuracy
4. **Cy Document Management & Filing Agent** - Document libraries, filing systems → Organize documents, manage access → Track versions
5. **Cy Meeting Scheduling & Coordination Agent** - Calendars, meeting requests → Schedule meetings, coordinate attendees → Optimize schedules
6. **Cy Report Generation & Distribution Agent** - Report templates, data sources → Generate reports, distribute to stakeholders → Track delivery
7. **Cy Customer Service & Support Agent** - Support tickets, customer inquiries → Respond to requests, resolve issues → Improve satisfaction
8. **Cy HR Operations & Onboarding Agent** - HR forms, employee records → Process onboarding, manage records → Ensure compliance
9. **Cy Vendor Management & Procurement Agent** - Vendor contracts, procurement records → Manage vendors, process orders → Optimize costs
10. **Cy Quality Assurance & Monitoring Agent** - Quality reports, testing data → Monitor standards, validate processes → Ensure compliance

#### 📈 CONSULTING (10 Specialists)
1. **Cy Market Research & Ops Agent** - Industry reports, market analyses → Extract intelligence, analyze trends → Predict shifts
2. **Cy Strategy Development & Planning Agent** - Strategic plans, SWOT analyses → Develop strategies, validate plans → Simulate outcomes
3. **Cy Competitive Analysis & Benchmarking Agent** - Competitor data, benchmark reports → Analyze competition, identify gaps → Recommend actions
4. **Cy Client Presentation & Delivery Agent** - Presentation decks, deliverables → Create materials, present findings → Track engagement
5. **Cy Industry Analysis & Trends Agent** - Industry reports, trend analyses → Extract patterns, forecast changes → Identify opportunities
6. **Cy Business Case Development Agent** - Business cases, ROI analyses → Build cases, validate assumptions → Justify investments
7. **Cy Stakeholder Communication & Reporting Agent** - Status reports, stakeholder updates → Communicate progress, manage expectations → Ensure alignment
8. **Cy Project Management & Coordination Agent** - Project plans, task lists → Track deliverables, coordinate teams → Manage timelines
9. **Cy Change Management & Implementation Agent** - Change plans, implementation guides → Manage transitions, track adoption → Ensure success
10. **Cy Performance Measurement & KPI Agent** - Performance reports, KPI dashboards → Track metrics, analyze results → Provide insights

#### 🛡️ INSURANCE (10 Specialists)
1. **Cy Claims Review & Processing Agent** - Claim forms, supporting documents → Review claims, validate coverage → Process settlements
2. **Cy Policy Underwriting & Analysis Agent** - Risk assessments, applications → Analyze risk, determine coverage → Price policies
3. **Cy Risk Assessment & Evaluation Agent** - Risk data, loss history → Evaluate exposures, score risk → Recommend mitigation
4. **Cy Fraud Detection & Investigation Agent** - Claims patterns, investigation reports → Detect anomalies, investigate fraud → Prevent losses
5. **Cy Policy Administration & Servicing Agent** - Policy documents, endorsements → Process changes, maintain records → Ensure accuracy
6. **Cy Actuarial Analysis & Modeling Agent** - Actuarial data, loss models → Analyze trends, build models → Forecast exposure
7. **Cy Compliance Monitoring & Reporting Agent** - Compliance reports, regulatory filings → Monitor adherence, generate reports → Track requirements
8. **Cy Customer Communication & Engagement Agent** - Customer inquiries, policy questions → Respond to requests, provide guidance → Improve satisfaction
9. **Cy Renewal Processing & Retention Agent** - Renewal notices, retention data → Process renewals, retain customers → Optimize rates
10. **Cy Loss Control & Prevention Agent** - Loss data, prevention recommendations → Analyze losses, recommend controls → Reduce risk

#### 🏠 RESIDENTIAL REAL ESTATE (10 Specialists)
1. **Cy Property Research & Analysis Agent** - Property listings, market data → Research properties, analyze values → Identify opportunities
2. **Cy Listing Creation & Marketing Agent** - Property photos, descriptions → Create listings, market properties → Attract buyers
3. **Cy Client Matching & Outreach Agent** - Client preferences, property database → Match clients to properties → Facilitate viewings
4. **Cy Comparative Market Analysis Agent** - Sales comps, market trends → Analyze comparables, determine value → Price properties
5. **Cy Transaction Coordination & Tracking Agent** - Purchase agreements, closing docs → Coordinate transactions, track progress → Ensure completion
6. **Cy Document Preparation & Review Agent** - Contracts, disclosures → Prepare documents, review for accuracy → Ensure compliance
7. **Cy Showing Scheduling & Management Agent** - Calendars, showing requests → Schedule showings, coordinate access → Optimize availability
8. **Cy Lead Generation & Qualification Agent** - Lead sources, contact forms → Generate leads, qualify prospects → Nurture relationships
9. **Cy Market Report & Insights Agent** - Market data, trend reports → Generate reports, provide insights → Inform decisions
10. **Cy Client Communication & Follow-up Agent** - Client interactions, follow-up tasks → Communicate updates, maintain relationships → Ensure satisfaction

#### 🏗️ COMMERCIAL REAL ESTATE (10 Specialists)
1. **Cy Lease Review & Abstraction Agent** - Lease agreements, amendments → Abstract terms, identify risks → Summarize obligations
2. **Cy Property Valuation & Analysis Agent** - Appraisal reports, income data → Analyze value, validate assumptions → Model scenarios
3. **Cy Tenant Screening & Evaluation Agent** - Applications, financial statements → Screen tenants, evaluate creditworthiness → Assess risk
4. **Cy Investment Analysis & Underwriting Agent** - Investment memos, pro formas → Analyze deals, underwrite investments → Forecast returns
5. **Cy Market Research & Reporting Agent** - Market reports, demographic data → Research markets, generate reports → Identify trends
6. **Cy Asset Management & Optimization Agent** - Rent rolls, expense reports → Manage assets, optimize performance → Maximize value
7. **Cy Development Feasibility & Planning Agent** - Feasibility studies, development plans → Analyze projects, validate viability → Plan developments
8. **Cy Property Due Diligence & Review Agent** - Due diligence reports, inspection data → Review properties, identify issues → Assess condition
9. **Cy Lease Negotiation & Documentation Agent** - Lease drafts, negotiation notes → Negotiate terms, document agreements → Finalize leases
10. **Cy Portfolio Reporting & Analysis Agent** - Portfolio reports, performance data → Analyze portfolios, generate reports → Track metrics

#### ⚖️ LEGAL/COMPLIANCE (10 Specialists)
1. **Cy Contract Review & Drafting Agent** - Contracts, agreements → Review clauses, draft documents → Identify risks
2. **Cy Legal Research & Analysis Agent** - Case law, statutes → Research precedents, analyze issues → Provide opinions
3. **Cy Compliance Monitoring & Auditing Agent** - Compliance data, audit reports → Monitor adherence, conduct audits → Identify gaps
4. **Cy Regulatory Filing & Reporting Agent** - Regulatory forms, filing requirements → Prepare filings, submit reports → Track deadlines
5. **Cy Document Review & Discovery Agent** - Discovery documents, evidence → Review documents, identify relevant items → Support litigation
6. **Cy Risk Assessment & Mitigation Agent** - Risk assessments, control frameworks → Evaluate risks, recommend controls → Reduce exposure
7. **Cy Corporate Governance & Records Agent** - Board minutes, corporate records → Maintain governance, manage records → Ensure compliance
8. **Cy Intellectual Property Management Agent** - IP portfolios, trademark filings → Manage IP, track registrations → Protect assets
9. **Cy Employment Law & HR Compliance Agent** - Employment policies, HR issues → Review compliance, address concerns → Mitigate risk
10. **Cy Litigation Support & Case Management Agent** - Case files, court filings → Support litigation, manage cases → Track progress

#### 📢 MARKETING (10 Specialists)
1. **Cy Brand Strategy & Research Agent** - Brand guidelines, market research → Develop strategy, analyze positioning → Build brand
2. **Cy Content Creation & Copywriting Agent** - Content briefs, brand voice → Create content, write copy → Engage audiences
3. **Cy Campaign Planning & Execution Agent** - Campaign briefs, media plans → Plan campaigns, execute strategies → Drive results
4. **Cy Social Media Management & Engagement Agent** - Social platforms, engagement data → Manage presence, engage followers → Grow communities
5. **Cy Digital Advertising & Performance Agent** - Ad platforms, performance data → Manage ads, optimize campaigns → Maximize ROI
6. **Cy Analytics & Reporting Agent** - Analytics data, dashboards → Analyze performance, generate reports → Provide insights
7. **Cy Email Marketing & Automation Agent** - Email platforms, subscriber data → Create campaigns, automate flows → Nurture leads
8. **Cy SEO & Content Optimization Agent** - Search data, content inventory → Optimize content, improve rankings → Drive traffic
9. **Cy Creative Design & Production Agent** - Design briefs, brand assets → Create visuals, produce materials → Maintain consistency
10. **Cy Market Analysis & Consumer Insights Agent** - Consumer research, survey data → Analyze markets, generate insights → Inform strategy

### AI Employee Integration Guidelines
- Each AI employee follows the pattern: **Input Documents** → **Core Functions** → **Predictive/Simulation Capabilities**
- AI employees are organized into 8 specialized industries with 10 agents each (80 total)
- When implementing AI features, reference the appropriate AI employee's capabilities and workflow
- AI employees work within the canvas-based workspace structure and project organization
- Task execution should leverage the specific AI employee's expertise area and simulation capabilities
- Naming convention: "Cy [Function] & [Function] Agent"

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
