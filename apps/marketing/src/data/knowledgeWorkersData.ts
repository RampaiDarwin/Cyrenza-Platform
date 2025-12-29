export interface AIEmployee {
  id: number;
  name: string;
  industry: string;
  description: string;
  specialties: string[];
}

// Available Japanese gradient avatars - solid gradients only (square format)
export const gradientAvatars = [
  // Solid gradients A-Z (1-26)
  '/gradients/japanese-solid/A.png',
  '/gradients/japanese-solid/B.png',
  '/gradients/japanese-solid/C.png',
  '/gradients/japanese-solid/D.png',
  '/gradients/japanese-solid/E.png',
  '/gradients/japanese-solid/F.png',
  '/gradients/japanese-solid/G.png',
  '/gradients/japanese-solid/H.png',
  '/gradients/japanese-solid/I.png',
  '/gradients/japanese-solid/J.png',
  '/gradients/japanese-solid/K.png',
  '/gradients/japanese-solid/L.png',
  '/gradients/japanese-solid/M.png',
  '/gradients/japanese-solid/N.png',
  '/gradients/japanese-solid/O.png',
  '/gradients/japanese-solid/P.png',
  '/gradients/japanese-solid/Q.png',
  '/gradients/japanese-solid/R.png',
  '/gradients/japanese-solid/S.png',
  '/gradients/japanese-solid/T.png',
  '/gradients/japanese-solid/U.png',
  '/gradients/japanese-solid/V.png',
  '/gradients/japanese-solid/W.png',
  '/gradients/japanese-solid/X.png',
  '/gradients/japanese-solid/Y.png',
  '/gradients/japanese-solid/Z.png',
  // Solid gradients - Japanese hiragana (27-43)
  '/gradients/japanese-solid/あ.png',
  '/gradients/japanese-solid/い.png',
  '/gradients/japanese-solid/う.png',
  '/gradients/japanese-solid/え.png',
  '/gradients/japanese-solid/お.png',
  '/gradients/japanese-solid/か.png',
  '/gradients/japanese-solid/き.png',
  '/gradients/japanese-solid/く.png',
  '/gradients/japanese-solid/け.png',
  '/gradients/japanese-solid/こ.png',
  '/gradients/japanese-solid/さ.png',
  '/gradients/japanese-solid/し.png',
  '/gradients/japanese-solid/つ.png',
  '/gradients/japanese-solid/て.png',
  '/gradients/japanese-solid/と.png',
  '/gradients/japanese-solid/は.png',
  '/gradients/japanese-solid/ひ.png',
  // Desktop gradients (44-55)
  '/gradients/003-desktop.jpg',
  '/gradients/004-desktop.jpg',
  '/gradients/006-desktop.jpg',
  '/gradients/010-desktop.jpg',
  '/gradients/024-desktop.jpg',
  '/gradients/029-desktop.jpg',
  '/gradients/030-desktop.jpg',
  '/gradients/047-desktop.jpg',
  '/gradients/058-desktop.jpg',
  '/gradients/061-desktop.jpg',
  '/gradients/071-desktop.jpg',
  '/gradients/097-desktop.jpg',
];

// Helper function to get gradient for agent ID
export const getGradientForAgent = (id: number): string => {
  return gradientAvatars[(id - 1) % gradientAvatars.length];
};

export const aiEmployees: AIEmployee[] = [
  // Finance (12 employees)
  { id: 1, name: "Cy Financial Accountant", industry: "Finance", description: "Manages balance sheets, financial statements, and forecasts cash flows with advanced modeling capabilities.", specialties: ["Financial Modeling", "Cash Flow Analysis", "Budget Forecasting"] },
  { id: 2, name: "Cy Auditor", industry: "Finance", description: "Reviews compliance, critiques controls, and conducts risk scoring with audit simulations.", specialties: ["Compliance Review", "Risk Scoring", "Audit Simulations"] },
  { id: 3, name: "Cy Treasury Specialist", industry: "Finance", description: "Analyzes liquidity, optimizes cash management, and forecasts currency risks.", specialties: ["Liquidity Analysis", "Cash Optimization", "Currency Risk"] },
  { id: 4, name: "Cy Financial Planner", industry: "Finance", description: "Creates comprehensive financial plans and analyzes investment projections with predictive modeling.", specialties: ["Financial Planning", "Investment Analysis", "ROI Simulations"] },
  { id: 5, name: "Cy Risk Management Analyst", industry: "Finance", description: "Identifies risks, analyzes impact, and simulates risk scenarios for adverse event prediction.", specialties: ["Risk Analysis", "Impact Assessment", "Scenario Modeling"] },
  { id: 6, name: "Cy Tax Advisor", industry: "Finance", description: "Validates tax calculations, ensures compliance, and optimizes tax strategies.", specialties: ["Tax Optimization", "Compliance Management", "Strategy Planning"] },
  { id: 7, name: "Cy Investment Analyst", industry: "Finance", description: "Evaluates investments, generates valuation models, and predicts returns with portfolio optimization.", specialties: ["Investment Evaluation", "Valuation Models", "Portfolio Optimization"] },
  { id: 8, name: "Cy Private Equity Analyst", industry: "Finance", description: "Analyzes deals, critiques LBO models, and forecasts IRR with scenario simulations.", specialties: ["Deal Analysis", "LBO Modeling", "IRR Forecasting"] },
  { id: 9, name: "Cy Portfolio Forecaster", industry: "Finance", description: "Analyzes portfolio performance, validates models, and simulates investment allocations.", specialties: ["Portfolio Analysis", "Model Validation", "Investment Simulation"] },
  { id: 10, name: "Cy Investment Risk Forecaster", industry: "Finance", description: "Analyzes risk data, proposes mitigation strategies, and simulates adverse scenarios.", specialties: ["Risk Forecasting", "Mitigation Planning", "Scenario Analysis"] },
  { id: 11, name: "Cy Financial Reporting Employee", industry: "Finance", description: "Extracts financial data, validates reports, and generates executive dashboards with trend forecasting.", specialties: ["Financial Reporting", "Data Validation", "Executive Dashboards"] },
  { id: 12, name: "Cy Financial Research Employee", industry: "Finance", description: "Extracts financial intelligence, conducts market research, and forecasts economic trends.", specialties: ["Financial Research", "Market Intelligence", "Economic Forecasting"] },
  
  // Real Estate (8 employees)
  { id: 13, name: "Cy Property Manager", industry: "Real Estate", description: "Tracks operations, reviews efficiency, and predicts occupancy with maintenance optimization.", specialties: ["Operations Management", "Efficiency Analysis", "Occupancy Prediction"] },
  { id: 14, name: "Cy Leasing Rent Agent", industry: "Real Estate", description: "Evaluates leases, screens tenants, and forecasts income with occupancy simulations.", specialties: ["Lease Evaluation", "Tenant Screening", "Income Forecasting"] },
  { id: 15, name: "Cy Development Analyst", industry: "Real Estate", description: "Analyzes development projects, reviews permits, and conducts cost simulations with risk modeling.", specialties: ["Development Analysis", "Permit Review", "Cost Modeling"] },
  { id: 16, name: "Cy CRE Asset Manager", industry: "Real Estate", description: "Analyzes property performance, validates data, and simulates growth with yield forecasting.", specialties: ["Asset Management", "Performance Analysis", "Yield Forecasting"] },
  { id: 17, name: "Cy CRE Investment Analyst", industry: "Real Estate", description: "Evaluates real estate investments, parses REIT data, and optimizes portfolios.", specialties: ["Investment Analysis", "REIT Evaluation", "Portfolio Optimization"] },
  { id: 18, name: "Cy CRE Valuation Employee", industry: "Real Estate", description: "Validates property valuations, detects discrepancies, and simulates price sensitivities.", specialties: ["Property Valuation", "Market Analysis", "Price Sensitivity"] },
  { id: 19, name: "Cy CRE Market Research Employee", industry: "Real Estate", description: "Extracts market intelligence, analyzes trends, and predicts market shifts.", specialties: ["Market Research", "Trend Analysis", "Market Prediction"] },
  { id: 20, name: "Cy Property Portfolio Reports Employee", industry: "Real Estate", description: "Summarizes property data, validates metrics, and forecasts occupancy trends.", specialties: ["Portfolio Reporting", "Metrics Validation", "Occupancy Forecasting"] },

  // Legal (8 employees)
  { id: 21, name: "Cy Contract Analyst", industry: "Legal", description: "Parses contract clauses, identifies risks, and proposes revisions with outcome simulations.", specialties: ["Contract Analysis", "Risk Assessment", "Legal Review"] },
  { id: 22, name: "Cy Litigation Analyst", industry: "Legal", description: "Extracts case facts, validates documents, and predicts case outcomes.", specialties: ["Case Analysis", "Document Review", "Outcome Prediction"] },
  { id: 23, name: "Cy Corporate Lawyer", industry: "Legal", description: "Analyzes governance documents, validates compliance, and simulates regulatory outcomes.", specialties: ["Corporate Law", "Compliance Analysis", "Regulatory Simulation"] },
  { id: 24, name: "Cy Employment Lawyer", industry: "Legal", description: "Reviews HR compliance, proposes policy improvements, and simulates dispute outcomes.", specialties: ["Employment Law", "HR Compliance", "Dispute Analysis"] },
  { id: 25, name: "Cy Legal Research Employee", industry: "Legal", description: "Extracts legal information, generates research, and forecasts legal trends.", specialties: ["Legal Research", "Case Law Analysis", "Trend Forecasting"] },
  { id: 26, name: "Cy RE Compliance Officer", industry: "Legal", description: "Reviews property licensing, flags compliance issues, and predicts regulatory risks.", specialties: ["Property Compliance", "Licensing Review", "Risk Prediction"] },
  { id: 27, name: "Cy Regulatory Counsel", industry: "Legal", description: "Extracts regulatory requirements, validates compliance, and forecasts regulatory changes.", specialties: ["Regulatory Analysis", "Compliance Validation", "Change Forecasting"] },
  { id: 28, name: "Cy Regulatory Research Employee", industry: "Legal", description: "Researches regulatory information and predicts compliance risks.", specialties: ["Regulatory Research", "Compliance Monitoring", "Risk Assessment"] },

  // Insurance (6 employees)
  { id: 29, name: "Cy Policy Compliance Officer", industry: "Insurance", description: "Extracts policy information, flags violations, and simulates compliance risks.", specialties: ["Policy Compliance", "Violation Detection", "Risk Simulation"] },
  { id: 30, name: "Cy Underwriter", industry: "Insurance", description: "Analyzes risk assessments, validates coverage, and simulates claim scenarios.", specialties: ["Risk Assessment", "Coverage Analysis", "Claim Prediction"] },
  { id: 31, name: "Cy Ad Standards Compliance Employee", industry: "Insurance", description: "Reviews advertising content, ensures compliance, and predicts regulatory issues.", specialties: ["Ad Compliance", "Content Review", "Regulatory Prediction"] },
  { id: 32, name: "Cy Claims Specialist", industry: "Insurance", description: "Extracts claim information, analyzes patterns, and predicts claim likelihoods.", specialties: ["Claims Processing", "Pattern Analysis", "Likelihood Prediction"] },
  { id: 33, name: "Cy Actuary", industry: "Insurance", description: "Analyzes actuarial data, validates models, and runs exposure simulations.", specialties: ["Actuarial Analysis", "Model Validation", "Risk Modeling"] },
  { id: 34, name: "Cy Claims Coordinator", industry: "Insurance", description: "Tracks claims workflows, coordinates stakeholders, and forecasts processing times.", specialties: ["Claims Coordination", "Workflow Management", "Process Optimization"] },

  // Consulting (6 employees)
  { id: 35, name: "Cy Strategy Consultant", industry: "Consulting", description: "Extracts strategic insights, critiques strategies, and simulates market entry scenarios.", specialties: ["Strategic Planning", "Market Analysis", "Entry Simulation"] },
  { id: 36, name: "Cy Management Consultant", industry: "Consulting", description: "Analyzes operations, proposes improvements, and simulates process changes.", specialties: ["Operations Analysis", "Process Improvement", "Change Management"] },
  { id: 37, name: "Cy Business Intelligence Analyst", industry: "Consulting", description: "Extracts business data, generates insights, and forecasts industry trends.", specialties: ["Business Intelligence", "Data Analysis", "Trend Forecasting"] },
  { id: 38, name: "Cy Industry Knowledge Analyst", industry: "Consulting", description: "Extracts market intelligence, critiques findings, and predicts industry shifts.", specialties: ["Market Intelligence", "Industry Analysis", "Shift Prediction"] },
  { id: 39, name: "Cy Hedge Fund Analyst", industry: "Consulting", description: "Extracts financial data, analyzes risk/return, and simulates investment portfolios.", specialties: ["Financial Analysis", "Risk Assessment", "Portfolio Simulation"] },
  { id: 40, name: "Cy Venture Capital Analyst", industry: "Consulting", description: "Extracts startup data, evaluates potential, and simulates exit scenarios.", specialties: ["Startup Analysis", "Potential Evaluation", "Exit Modeling"] },

  // Marketing (6 employees)
  { id: 41, name: "Cy Marketing Data Analyst", industry: "Marketing", description: "Extracts campaign data, analyzes performance, and forecasts campaign ROI.", specialties: ["Campaign Analysis", "Performance Metrics", "ROI Forecasting"] },
  { id: 42, name: "Cy Digital Marketing Strategist", industry: "Marketing", description: "Analyzes digital channels, proposes improvements, and simulates channel performance.", specialties: ["Digital Strategy", "Channel Analysis", "Performance Simulation"] },
  { id: 43, name: "Cy Campaign Performance Forecaster", industry: "Marketing", description: "Analyzes campaign data, validates forecasts, and simulates marketing campaigns.", specialties: ["Campaign Forecasting", "Data Validation", "Marketing Simulation"] },
  { id: 44, name: "Cy Campaign Reporting Employee", industry: "Marketing", description: "Summarizes campaign performance, generates reports, and forecasts marketing trends.", specialties: ["Performance Reporting", "Trend Analysis", "Marketing Insights"] },
  { id: 45, name: "Cy Marketing Research Employee", industry: "Marketing", description: "Extracts consumer data, generates insights, and predicts market trends.", specialties: ["Consumer Research", "Market Insights", "Trend Prediction"] },
  { id: 46, name: "Cy Campaign Ops Pilot", industry: "Marketing", description: "Tracks campaign execution, optimizes workflows, and simulates project timelines.", specialties: ["Campaign Operations", "Workflow Optimization", "Timeline Management"] },

  // Business (9 employees)
  { id: 47, name: "Cy Business Operations Analyst", industry: "Business", description: "Analyzes operations, identifies inefficiencies, and optimizes business processes for improved performance.", specialties: ["Operations Analysis", "Process Optimization", "Efficiency Improvement"] },
  { id: 48, name: "Cy HR Analyst", industry: "Business", description: "Analyzes workforce data, tracks performance metrics, and optimizes human resource strategies.", specialties: ["HR Analytics", "Employee Retention", "Performance Management"] },
  { id: 49, name: "Cy Quality Assurance Specialist", industry: "Business", description: "Monitors quality standards, validates processes, and ensures compliance with business requirements.", specialties: ["Quality Assurance", "Testing Protocols", "Compliance Validation"] },
  { id: 50, name: "Cy Performance Monitoring Specialist", industry: "Business", description: "Tracks KPIs, monitors business performance, and provides insights for strategic decision-making.", specialties: ["Performance Monitoring", "KPI Tracking", "Alert Management"] },
  { id: 51, name: "Cy Supply Chain Analyst", industry: "Business", description: "Analyzes supply chain efficiency, proposes improvements, and conducts cost simulations.", specialties: ["Supply Chain Analysis", "Process Improvement", "Cost Optimization"] },
  { id: 52, name: "Cy Pricing Strategist", industry: "Business", description: "Extracts pricing data, analyzes competitiveness, and predicts market response.", specialties: ["Pricing Strategy", "Market Analysis", "Response Prediction"] },
  { id: 53, name: "Cy Client Insights Employee", industry: "Business", description: "Analyzes customer behavior, generates insights, and predicts customer churn.", specialties: ["Customer Analytics", "Behavioral Analysis", "Churn Prediction"] },
  { id: 54, name: "Cy Revenue KPI Forecaster", industry: "Business", description: "Extracts revenue data, analyzes KPIs, and forecasts business performance.", specialties: ["Revenue Analysis", "KPI Forecasting", "Performance Prediction"] },
  { id: 55, name: "Cy Financial Planner Modeling", industry: "Business", description: "Validates financial models, proposes changes, and simulates business scenarios.", specialties: ["Financial Modeling", "Scenario Planning", "Model Validation"] },

  // Additional Specialists (7 employees)
  { id: 56, name: "Cy Financial Pilot", industry: "CRE", description: "Tracks project finances, analyzes budgets, and simulates resource allocation for optimal outcomes.", specialties: ["Financial Workflows", "Budget Analysis", "Resource Optimization"] },
  { id: 57, name: "Cy Property Ops Pilot", industry: "CRE", description: "Tracks property projects, validates tasks, and predicts project delays with workflow optimization.", specialties: ["Property Operations", "Task Validation", "Timeline Prediction"] },
  { id: 58, name: "Cy Case Manager Pilot", industry: "Legal", description: "Tracks legal progress, validates deadlines, and simulates case outcomes with workflow management.", specialties: ["Case Management", "Deadline Tracking", "Outcome Simulation"] },
  { id: 59, name: "Cy Consulting Project Pilot", industry: "Consulting", description: "Tracks deliverables, validates milestones, and simulates project timelines for consulting engagements.", specialties: ["Project Management", "Milestone Validation", "Timeline Simulation"] },
  { id: 60, name: "Cy Task Management Pilot", industry: "Business", description: "Automates tasks, tracks progress, and simulates workflow optimization for enhanced productivity.", specialties: ["Task Automation", "Progress Tracking", "Workflow Optimization"] },
  { id: 61, name: "Cy Treasury Specialist Modeling", industry: "Finance", description: "Validates treasury models, proposes changes, and simulates financial scenarios.", specialties: ["Treasury Modeling", "Model Validation", "Scenario Simulation"] },
  { id: 62, name: "Cy Market Trend Analyst", industry: "CRE", description: "Extracts market intelligence, validates trends, and predicts market shifts with comprehensive analysis.", specialties: ["Market Intelligence", "Trend Validation", "Market Prediction"] },

  // New Additions to reach 80 (18 employees)
  { id: 63, name: "Cy Mergers & Acquisitions Analyst", industry: "Finance", description: "Analyzes M&A opportunities, conducts due diligence, and models synergy scenarios.", specialties: ["M&A Analysis", "Due Diligence", "Synergy Modeling"] },
  { id: 64, name: "Cy Credit Risk Analyst", industry: "Finance", description: "Evaluates creditworthiness, analyzes loan portfolios, and predicts default risks.", specialties: ["Credit Analysis", "Risk Assessment", "Default Prediction"] },
  { id: 65, name: "Cy Forex Trader", industry: "Finance", description: "Monitors currency markets, executes trades, and hedges against foreign exchange risks.", specialties: ["Forex Trading", "Market Monitoring", "Risk Hedging"] },
  
  { id: 66, name: "Cy Real Estate Appraiser", industry: "Real Estate", description: "Determines property values, analyzes market comparables, and prepares appraisal reports.", specialties: ["Property Appraisal", "Market Analysis", "Report Generation"] },
  { id: 67, name: "Cy Tenant Relations Manager", industry: "Real Estate", description: "Manages tenant communications, resolves disputes, and improves tenant retention rates.", specialties: ["Tenant Relations", "Dispute Resolution", "Retention Strategy"] },
  { id: 68, name: "Cy Urban Planner", industry: "Real Estate", description: "Designs land use plans, analyzes zoning regulations, and simulates urban development scenarios.", specialties: ["Urban Planning", "Zoning Analysis", "Development Simulation"] },
  
  { id: 69, name: "Cy Intellectual Property Lawyer", industry: "Legal", description: "Protects IP assets, manages patent filings, and enforces trademark rights.", specialties: ["IP Protection", "Patent Management", "Trademark Enforcement"] },
  { id: 70, name: "Cy Data Privacy Officer", industry: "Legal", description: "Ensures data privacy compliance, manages data breaches, and implements privacy policies.", specialties: ["Data Privacy", "Compliance Management", "Policy Implementation"] },
  { id: 71, name: "Cy Environmental Lawyer", industry: "Legal", description: "Advises on environmental regulations, manages compliance audits, and mitigates environmental risks.", specialties: ["Environmental Law", "Compliance Audits", "Risk Mitigation"] },
  
  { id: 72, name: "Cy Health Insurance Specialist", industry: "Insurance", description: "Analyzes health plans, processes claims, and ensures compliance with healthcare regulations.", specialties: ["Health Insurance", "Claims Processing", "Regulatory Compliance"] },
  { id: 73, name: "Cy Reinsurance Analyst", industry: "Insurance", description: "Evaluates reinsurance contracts, analyzes risk transfer, and optimizes reinsurance programs.", specialties: ["Reinsurance Analysis", "Risk Transfer", "Program Optimization"] },
  { id: 74, name: "Cy Cyber Insurance Underwriter", industry: "Insurance", description: "Assesses cyber risks, underwrites cyber policies, and simulates cyber attack scenarios.", specialties: ["Cyber Risk", "Underwriting", "Attack Simulation"] },
  
  { id: 75, name: "Cy IT Consultant", industry: "Consulting", description: "Advises on IT strategy, implements technology solutions, and optimizes IT infrastructure.", specialties: ["IT Strategy", "Tech Implementation", "Infrastructure Optimization"] },
  { id: 76, name: "Cy Change Management Consultant", industry: "Consulting", description: "Guides organizations through change, manages stakeholder resistance, and ensures successful adoption.", specialties: ["Change Management", "Stakeholder Management", "Adoption Strategy"] },
  
  { id: 77, name: "Cy Brand Manager", industry: "Marketing", description: "Develops brand strategies, manages brand identity, and monitors brand health.", specialties: ["Brand Strategy", "Identity Management", "Brand Monitoring"] },
  { id: 78, name: "Cy Social Media Manager", industry: "Marketing", description: "Manages social media accounts, creates content, and analyzes social engagement metrics.", specialties: ["Social Media", "Content Creation", "Engagement Analysis"] },
  
  { id: 79, name: "Cy Logistics Coordinator", industry: "Business", description: "Manages logistics operations, coordinates shipments, and optimizes transportation routes.", specialties: ["Logistics Management", "Shipment Coordination", "Route Optimization"] },
  { id: 80, name: "Cy Procurement Specialist", industry: "Business", description: "Sources suppliers, negotiates contracts, and manages procurement processes.", specialties: ["Procurement", "Supplier Sourcing", "Contract Negotiation"] },
];
