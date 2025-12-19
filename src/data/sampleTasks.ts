// Sample task data for TaskManagement component
export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high';
  category: 'data-processing' | 'content-creation' | 'integration' | 'analysis' | 'automation';
  toolsUsed: string[];
  estimatedTime: string;
  completedTime?: string;
  createdAt: string;
  dueDate?: string;
  assignedAI: string;
  outputFormat: string;
  lastUpdated: string;
  userNotes?: string;
  archived?: boolean;
  archivedDate?: string;
  // Conversation and History Fields
  conversationId?: string;
  promptHistory: PromptHistoryEntry[];
  conversationCount: number;
  lastConversationAt?: string;
}

export interface PromptHistoryEntry {
  id: string;
  timestamp: string;
  userPrompt: string;
  aiResponse: string;
  aiEmployee: string;
  context?: string;
  executionTime?: number;
  status: 'success' | 'error' | 'pending';
}

// Reduced sample task data to prevent memory issues during build
export const sampleTasks: Task[] = [
  // Cy Strategic Analyst Tasks
  {
    id: 'global-expansion-risk-report',
    title: 'Global Expansion Risk Report',
    description: 'Analyze regulatory, economic, and competitive risks for entering a new international market. Comprehensive assessment of legal frameworks, tax implications, cultural barriers, and competitive landscape across target regions.',
    status: 'completed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Market Intelligence', 'Regulatory Analysis', 'Economic Modeling', 'Risk Assessment'],
    estimatedTime: '6 hours',
    completedTime: '5.8 hours',
    createdAt: '2025-08-10',
    lastUpdated: '2025-08-11T16:30:00Z',
    assignedAI: 'Cy Strategic Analyst',
    outputFormat: 'Executive Report PDF',
    conversationId: 'conv-strategic-001',
    conversationCount: 4,
    lastConversationAt: '2025-08-11T15:45:00Z',
    promptHistory: [
      {
        id: 'prompt-strategic-001',
        timestamp: '2025-08-10T09:00:00Z',
        userPrompt: 'Analyze global expansion risks for entering European and Asian markets',
        aiResponse: 'I\'ll conduct a comprehensive risk analysis covering regulatory frameworks, economic conditions, and competitive landscape across your target markets...',
        aiEmployee: 'Cy Strategic Analyst',
        context: 'International expansion planning',
        executionTime: 210,
        status: 'success'
      }
    ]
  },
  {
    id: 'competitive-moat-analysis',
    title: 'Competitive Moat Analysis',
    description: 'Benchmark against top 10 global competitors with SWOT analysis and strategic positioning. Deep dive into competitive advantages, market share analysis, and strategic positioning recommendations.',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Competitive Intelligence', 'SWOT Analysis', 'Market Research', 'Strategic Planning'],
    estimatedTime: '8 hours',
    createdAt: '2025-08-12',
    lastUpdated: '2025-08-12T14:22:00Z',
    assignedAI: 'Cy Strategic Analyst',
    outputFormat: 'Strategic Analysis Dashboard',
    conversationId: 'conv-strategic-002',
    conversationCount: 2,
    lastConversationAt: '2025-08-12T13:30:00Z',
    promptHistory: [
      {
        id: 'prompt-strategic-002',
        timestamp: '2025-08-12T10:00:00Z',
        userPrompt: 'Conduct competitive moat analysis against top 10 global competitors in our industry',
        aiResponse: 'I\'ll analyze your competitive positioning, identify sustainable advantages, and benchmark against industry leaders...',
        aiEmployee: 'Cy Strategic Analyst',
        context: 'Competitive strategy development',
        executionTime: 180,
        status: 'success'
      }
    ]
  },
  {
    id: 'ma-opportunity-scan',
    title: 'M&A Opportunity Scan',
    description: 'Identify high-value acquisition targets in an emerging sector, with valuation analysis, synergies assessment, and integration risk evaluation.',
    status: 'not-started',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Financial Analysis', 'Valuation Models', 'Due Diligence', 'Integration Planning'],
    estimatedTime: '12 hours',
    createdAt: '2025-08-13',
    lastUpdated: '2025-08-13T08:00:00Z',
    dueDate: '2025-08-18',
    assignedAI: 'Cy Strategic Analyst',
    outputFormat: 'M&A Analysis Report',
    conversationCount: 0,
    promptHistory: []
  },

  // Cy Innovations Tasks
  {
    id: 'next-gen-product-roadmap',
    title: 'AI-Powered Product Innovation Roadmap',
    description: 'Develop comprehensive innovation strategy for Fortune 500 enterprise exploring next-generation AI-powered business models. Multi-year roadmap with technology assessment, market validation, and competitive positioning for $500M+ revenue streams.',
    status: 'completed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Innovation Framework', 'Technology Assessment', 'Market Analysis', 'Product Strategy', 'Competitive Intelligence', 'Revenue Modeling'],
    estimatedTime: '10 hours',
    completedTime: '9.5 hours',
    createdAt: '2025-08-08',
    lastUpdated: '2025-08-09T18:00:00Z',
    assignedAI: 'Cy Innovations',
    outputFormat: 'Strategic Innovation Blueprint',
    conversationId: 'conv-innovation-001',
    conversationCount: 5,
    lastConversationAt: '2025-08-09T17:30:00Z',
    promptHistory: [
      {
        id: 'prompt-innovation-001',
        timestamp: '2025-08-08T11:00:00Z',
        userPrompt: 'Develop next-generation product roadmap focusing on AI-powered business models for Fortune 500 enterprise transformation',
        aiResponse: 'I\'ll create a comprehensive innovation strategy covering emerging AI technologies, market opportunities, and business model innovation for enterprise-scale transformation...',
        aiEmployee: 'Cy Innovations',
        context: 'Enterprise product innovation strategy',
        executionTime: 240,
        status: 'success'
      }
    ]
  },
  {
    id: 'industry-disruption-scenarios',
    title: 'Quantum Computing & Autonomous Systems Disruption Analysis',
    description: 'Model enterprise-scale disruption scenarios from quantum computing, autonomous systems, and AGI on Fortune 500 operations. Comprehensive threat assessment with counter-innovation strategies and technological moat development.',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Quantum Technology Analysis', 'Autonomous Systems Modeling', 'Disruption Forecasting', 'Strategic Defense Planning', 'Innovation Labs Integration'],
    estimatedTime: '8 hours',
    createdAt: '2025-08-11',
    lastUpdated: '2025-08-12T16:00:00Z',
    assignedAI: 'Cy Innovations',
    outputFormat: 'Enterprise Disruption Defense Strategy',
    conversationId: 'conv-innovation-002',
    conversationCount: 3,
    lastConversationAt: '2025-08-12T15:15:00Z',
    promptHistory: [
      {
        id: 'prompt-innovation-002',
        timestamp: '2025-08-11T14:00:00Z',
        userPrompt: 'Model Fortune 500 industry disruption scenarios from quantum computing, autonomous systems, and analyze strategic defense requirements',
        aiResponse: 'I\'ll analyze potential disruption patterns across quantum computing applications, autonomous system deployment, and develop strategic counter-innovation recommendations for enterprise resilience...',
        aiEmployee: 'Cy Innovations',
        context: 'Enterprise disruption resilience planning',
        executionTime: 195,
        status: 'success'
      }
    ]
  },
  {
    id: 'new-revenue-stream-identification',
    title: 'Adjacent Market Expansion Strategy ($1B+ Opportunity)',
    description: 'Identify and evaluate 5-7 adjacent markets for Fortune 500 expansion with $1B+ total addressable market potential. Complete with regulatory analysis, competitive landscape, and phased entry strategies.',
    status: 'not-started',
    priority: 'medium',
    category: 'analysis',
    toolsUsed: ['Market Intelligence', 'Revenue Modeling', 'Regulatory Analysis', 'Growth Strategy', 'Market Entry Planning', 'TAM Assessment'],
    estimatedTime: '6 hours',
    createdAt: '2025-08-13',
    lastUpdated: '2025-08-13T09:00:00Z',
    dueDate: '2025-08-16',
    assignedAI: 'Cy Innovations',
    outputFormat: 'Strategic Market Expansion Plan',
    conversationCount: 0,
    promptHistory: []
  },

  // Cy Data Analyst Tasks
  {
    id: 'global-sales-forecast',
    title: 'Enterprise Global Sales Forecasting ($10B+ Revenue)',
    description: 'Process 10 years of Fortune 500 worldwide sales data across 50+ markets and produce predictive demand curves by region with advanced statistical modeling. Multi-billion dollar revenue forecasting with Monte Carlo simulations.',
    status: 'completed',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Advanced Statistical Modeling', 'Predictive Analytics', 'Monte Carlo Simulation', 'Regional Economic Analysis', 'Currency Risk Modeling'],
    estimatedTime: '7 hours',
    completedTime: '6.8 hours',
    createdAt: '2025-08-07',
    lastUpdated: '2025-08-08T17:30:00Z',
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'Executive Revenue Forecasting Dashboard',
    conversationId: 'conv-data-001',
    conversationCount: 4,
    lastConversationAt: '2025-08-08T16:45:00Z',
    promptHistory: [
      {
        id: 'prompt-data-001',
        timestamp: '2025-08-07T10:30:00Z',
        userPrompt: 'Create Fortune 500 global sales forecast using 10 years of historical data across all regions with enterprise-grade predictive modeling',
        aiResponse: 'I\'ll process the historical sales data and build sophisticated predictive models for regional demand forecasting with executive-level insights...',
        aiEmployee: 'Cy Data Analyst',
        context: 'Enterprise sales forecasting and strategic planning',
        executionTime: 220,
        status: 'success'
      }
    ]
  },
  {
    id: 'churn-retention-modeling',
    title: 'Enterprise Customer Churn Prevention ($100M+ Risk Analysis)',
    description: 'Identify enterprise customer churn drivers, high-value client risk segments, and projected revenue loss scenarios for next 90 days. Machine learning models for Fortune 500 client retention with $100M+ revenue at stake.',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Advanced Machine Learning', 'Enterprise Churn Analysis', 'Risk Stratification', 'Customer Lifetime Value', 'Predictive Intervention Models'],
    estimatedTime: '5 hours',
    createdAt: '2025-08-10',
    lastUpdated: '2025-08-12T14:00:00Z',
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'Executive Risk Dashboard + ML Models',
    conversationId: 'conv-data-002',
    conversationCount: 3,
    lastConversationAt: '2025-08-12T13:30:00Z',
    promptHistory: [
      {
        id: 'prompt-data-002',
        timestamp: '2025-08-10T11:00:00Z',
        userPrompt: 'Build enterprise churn prediction model to identify Fortune 500 clients at risk and quantify revenue impact with intervention strategies',
        aiResponse: 'I\'ll develop sophisticated ML models to predict churn probability for enterprise clients and quantify revenue risk with targeted retention strategies...',
        aiEmployee: 'Cy Data Analyst',
        context: 'Enterprise customer retention analytics',
        executionTime: 185,
        status: 'success'
      }
    ]
  },
  {
    id: 'cfo-dashboard',
    title: 'CFO Executive Dashboard (Real-time $10B+ Operations)',
    description: 'Build real-time financial command center for Fortune 500 CFO with live P&L, cash flow forecasting, profitability simulations, and board-ready executive decision-making analytics.',
    status: 'not-started',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Real-time Financial Modeling', 'Executive Analytics', 'Board Reporting', 'Cash Flow Optimization', 'Enterprise Risk Dashboards'],
    estimatedTime: '8 hours',
    createdAt: '2025-08-13',
    lastUpdated: '2025-08-13T10:00:00Z',
    dueDate: '2025-08-17',
    assignedAI: 'Cy Data Analyst',
    outputFormat: 'CFO Command Center Dashboard',
    conversationCount: 0,
    promptHistory: []
  },

  // Cy Operations Tasks
  {
    id: 'process-automation-mapping',
    title: 'Global Enterprise Process Automation ($500M+ Cost Savings)',
    description: 'Map and redesign Fortune 500 global procurement workflow across 200+ suppliers in 50+ regions, integrating SAP, Oracle, and enterprise systems. Automated workflow targeting $500M annual cost savings through process optimization.',
    status: 'completed',
    priority: 'high',
    category: 'automation',
    toolsUsed: ['Enterprise Process Mapping', 'SAP Integration', 'Oracle ERP Integration', 'Workflow Automation', 'Global Change Management', 'Cost Optimization'],
    estimatedTime: '12 hours',
    completedTime: '11.5 hours',
    createdAt: '2025-08-05',
    lastUpdated: '2025-08-07T19:00:00Z',
    assignedAI: 'Cy Operations',
    outputFormat: 'Enterprise Automation Blueprint + Implementation Guide',
    conversationId: 'conv-ops-001',
    conversationCount: 6,
    lastConversationAt: '2025-08-07T18:30:00Z',
    promptHistory: [
      {
        id: 'prompt-ops-001',
        timestamp: '2025-08-05T09:00:00Z',
        userPrompt: 'Map and automate Fortune 500 global procurement workflow across all regions with enterprise system integration targeting $500M cost savings',
        aiResponse: 'I\'ll analyze the current procurement ecosystem, identify automation opportunities, and design an integrated workflow for enterprise-scale cost optimization...',
        aiEmployee: 'Cy Operations',
        context: 'Global enterprise process automation',
        executionTime: 280,
        status: 'success'
      }
    ]
  },
  {
    id: 'supply-chain-risk-mapping',
    title: 'Fortune 500 Supply Chain Resilience ($2B+ Operations)',
    description: 'Identify critical vulnerabilities in $2B+ Fortune 500 supply chain across 500+ suppliers and 50+ countries. Simulate geopolitical, climate, and economic disruption scenarios with automated mitigation strategies.',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Enterprise Risk Analysis', 'Global Supply Chain Modeling', 'Geopolitical Risk Assessment', 'Climate Impact Analysis', 'Automated Mitigation Systems'],
    estimatedTime: '9 hours',
    createdAt: '2025-08-09',
    lastUpdated: '2025-08-12T15:30:00Z',
    assignedAI: 'Cy Operations',
    outputFormat: 'Enterprise Risk Resilience Plan',
    conversationId: 'conv-ops-002',
    conversationCount: 3,
    lastConversationAt: '2025-08-12T14:45:00Z',
    promptHistory: [
      {
        id: 'prompt-ops-002',
        timestamp: '2025-08-09T13:00:00Z',
        userPrompt: 'Map Fortune 500 supply chain risks across global operations and create comprehensive disruption scenario simulations with automated response protocols',
        aiResponse: 'I\'ll analyze supply chain vulnerabilities across global operations and model various disruption scenarios with enterprise-scale response strategies...',
        aiEmployee: 'Cy Operations',
        context: 'Enterprise supply chain risk management',
        executionTime: 195,
        status: 'success'
      }
    ]
  },
  {
    id: 'sop-standardization',
    title: 'Global SOP Automation (50,000+ Procedures)',
    description: 'Convert 50,000+ departmental SOPs across Fortune 500 global operations into an AI-powered knowledge system with live compliance monitoring, automated triggers, and regulatory compliance tracking.',
    status: 'not-started',
    priority: 'medium',
    category: 'automation',
    toolsUsed: ['AI Knowledge Management', 'Automated SOP Systems', 'Global Compliance Monitoring', 'Regulatory Tracking', 'Enterprise Process Standardization'],
    estimatedTime: '15 hours',
    createdAt: '2025-08-13',
    lastUpdated: '2025-08-13T11:00:00Z',
    dueDate: '2025-08-20',
    assignedAI: 'Cy Operations',
    outputFormat: 'AI-Powered Global Knowledge System',
    conversationCount: 0,
    promptHistory: []
  },

  // Cy Marketing Tasks
  {
    id: 'multi-region-campaign',
    title: 'Global Brand Campaign Strategy ($500M Investment)',
    description: 'Design Fortune 500 global brand campaign with $500M budget allocation across 50+ markets, localized for 25+ languages, including omnichannel strategy, media planning, and ROI optimization for enterprise brand transformation.',
    status: 'completed',
    priority: 'high',
    category: 'content-creation',
    toolsUsed: ['Global Campaign Strategy', 'Multi-market Localization', 'Omnichannel Planning', 'Enterprise Media Optimization', 'ROI Analytics', 'Brand Transformation'],
    estimatedTime: '14 hours',
    completedTime: '13.2 hours',
    createdAt: '2025-08-03',
    lastUpdated: '2025-08-05T20:00:00Z',
    assignedAI: 'Cy Marketing Specialist',
    outputFormat: 'Global Campaign Playbook + Implementation Guide',
    conversationId: 'conv-marketing-001',
    conversationCount: 7,
    lastConversationAt: '2025-08-05T19:15:00Z',
    promptHistory: [
      {
        id: 'prompt-marketing-001',
        timestamp: '2025-08-03T10:00:00Z',
        userPrompt: 'Create Fortune 500 global campaign strategy with $500M budget allocation and localization across 50 markets for enterprise brand transformation',
        aiResponse: 'I\'ll develop a comprehensive global campaign strategy with regional localization, optimal budget allocation, and enterprise-scale brand transformation planning...',
        aiEmployee: 'Cy Marketing Specialist',
        context: 'Global enterprise brand campaign development',
        executionTime: 320,
        status: 'success'
      }
    ]
  },
  {
    id: 'competitor-share-voice',
    title: 'Fortune 500 Competitive Intelligence Analysis',
    description: 'Comprehensive competitive intelligence across Fortune 500 rivals analyzing market share, brand presence, and strategic positioning across digital, traditional, influencer, and emerging channels in 50+ global markets.',
    status: 'in-progress',
    priority: 'high',
    category: 'analysis',
    toolsUsed: ['Enterprise Social Listening', 'Global Media Monitoring', 'Fortune 500 Competitive Analysis', 'Market Share Analytics', 'Strategic Intelligence'],
    estimatedTime: '6 hours',
    createdAt: '2025-08-08',
    lastUpdated: '2025-08-12T16:30:00Z',
    assignedAI: 'Cy Marketing Specialist',
    outputFormat: 'Executive Competitive Intelligence Report',
    conversationId: 'conv-marketing-002',
    conversationCount: 4,
    lastConversationAt: '2025-08-12T15:45:00Z',
    promptHistory: [
      {
        id: 'prompt-marketing-002',
        timestamp: '2025-08-08T14:00:00Z',
        userPrompt: 'Analyze Fortune 500 competitor presence and market share across all marketing channels with strategic intelligence insights',
        aiResponse: 'I\'ll monitor Fortune 500 competitor presence across digital, traditional, and emerging channels to benchmark market positioning and strategic opportunities...',
        aiEmployee: 'Cy Marketing Specialist',
        context: 'Enterprise competitive marketing intelligence',
        executionTime: 165,
        status: 'success'
      }
    ]
  },
  {
    id: 'content-repurposing-scale',
    title: 'Global Content Ecosystem (500+ Enterprise Assets)',
    description: 'Transform single executive keynote or brand message into 500+ localized campaign assets across 25+ channels, 20+ languages, and multiple formats optimized for Fortune 500 global market penetration.',
    status: 'not-started',
    priority: 'medium',
    category: 'content-creation',
    toolsUsed: ['AI Content Generation', 'Multi-Asset Creation', 'Global Channel Adaptation', 'Enterprise Localization', 'Brand Consistency Management'],
    estimatedTime: '8 hours',
    createdAt: '2025-08-13',
    lastUpdated: '2025-08-13T12:00:00Z',
    dueDate: '2025-08-16',
    assignedAI: 'Cy Marketing Specialist',
    outputFormat: 'Global Content Asset Ecosystem',
    conversationCount: 0,
    promptHistory: []
  },

  // Cy Marketing Specialist Tasks (PR, Comms, Demand Gen)
  {
    id: 'crisis-comms-simulation',
    title: 'Fortune 500 Crisis Communications Protocol',
    description: 'Develop comprehensive crisis management framework for Fortune 500 enterprise including cybersecurity incidents, regulatory investigations, and ESG controversies. Global stakeholder communication protocols for board, regulators, media, and investors.',
    status: 'completed',
    priority: 'high',
    category: 'content-creation',
    toolsUsed: ['Enterprise Crisis Management', 'Regulatory Communications', 'ESG Risk Management', 'Global Stakeholder Engagement', 'Executive Coaching', 'Media Relations'],
    estimatedTime: '4 hours',
    completedTime: '3.8 hours',
    createdAt: '2025-08-06',
    lastUpdated: '2025-08-07T14:00:00Z',
    assignedAI: 'Cy Marketing Specialist',
    outputFormat: 'Enterprise Crisis Management Playbook',
    conversationId: 'conv-marketing-specialist-001',
    conversationCount: 3,
    lastConversationAt: '2025-08-07T13:30:00Z',
    promptHistory: [
      {
        id: 'prompt-marketing-specialist-001',
        timestamp: '2025-08-06T09:00:00Z',
        userPrompt: 'Create comprehensive Fortune 500 crisis communications framework for cybersecurity, regulatory, and ESG crisis scenarios',
        aiResponse: 'I\'ll develop a complete enterprise crisis response framework including stakeholder protocols, regulatory requirements, and executive guidance for Fortune 500 scale incidents...',
        aiEmployee: 'Cy Marketing Specialist',
        context: 'Enterprise crisis communications preparedness',
        executionTime: 190,
        status: 'success'
      }
    ]
  },
  {
    id: 'enterprise-abm-campaign',
    title: 'Fortune 500 ABM Campaign (500+ Target Accounts)',
    description: 'Create hyper-personalized Fortune 500 account-based marketing campaign targeting 500+ enterprise accounts with $10M+ deal potential. Multi-touch orchestration across C-suite decision-makers with industry-specific messaging and executive engagement protocols.',
    status: 'in-progress',
    priority: 'high',
    category: 'content-creation',
    toolsUsed: ['Enterprise Account-Based Marketing', 'C-Suite Personalization', 'Multi-Touch Orchestration', 'Sales-Marketing Alignment', 'Executive Engagement', 'Deal Acceleration'],
    estimatedTime: '10 hours',
    createdAt: '2025-08-10',
    lastUpdated: '2025-08-12T17:00:00Z',
    assignedAI: 'Cy Marketing Specialist',
    outputFormat: 'Enterprise ABM Campaign Orchestration',
    conversationId: 'conv-marketing-specialist-002',
    conversationCount: 4,
    lastConversationAt: '2025-08-12T16:15:00Z',
    promptHistory: [
      {
        id: 'prompt-marketing-specialist-002',
        timestamp: '2025-08-10T12:00:00Z',
        userPrompt: 'Design Fortune 500 ABM campaign for 500 target accounts with $10M+ deal potential and C-suite personalized outreach',
        aiResponse: 'I\'ll create a sophisticated ABM campaign with account-specific messaging, multi-touchpoint orchestration, and executive engagement strategies for enterprise deal acceleration...',
        aiEmployee: 'Cy Marketing Specialist',
        context: 'Enterprise account acquisition and expansion',
        executionTime: 245,
        status: 'success'
      }
    ]
  },
  {
    id: 'stakeholder-engagement-pack',
    title: 'Global Stakeholder Engagement (IPO/M&A Ready)',
    description: 'Auto-generate enterprise-grade outreach materials for regulators, institutional investors, global media, and government relations ahead of major corporate actions (IPO, M&A, strategic partnerships). SEC-compliant and internationally coordinated.',
    status: 'not-started',
    priority: 'high',
    category: 'content-creation',
    toolsUsed: ['Regulatory Communications', 'Investor Relations', 'Government Affairs', 'International Media Relations', 'SEC Compliance', 'Corporate Development'],
    estimatedTime: '6 hours',
    createdAt: '2025-08-13',
    lastUpdated: '2025-08-13T13:00:00Z',
    dueDate: '2025-08-17',
    assignedAI: 'Cy Marketing Specialist',
    outputFormat: 'Global Stakeholder Engagement Suite',
    conversationCount: 0,
    promptHistory: []
  }
];
