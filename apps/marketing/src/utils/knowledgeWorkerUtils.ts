import { industryAgents, IndustryAgent } from '@/data/industryAgents';

// Convert name to slug
export const nameToSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/cy\s+/i, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

// Find agent by slug
export const findAgentBySlug = (slug: string): IndustryAgent | undefined => {
  return industryAgents.find(agent => nameToSlug(agent.name) === slug);
};

// Get the URL for a knowledge worker
export const getKnowledgeWorkerUrl = (name: string): string => {
  return `/knowledge-workers/${nameToSlug(name)}`;
};

// Extended descriptions for each agent based on their capabilities
const extendedDescriptions: Record<string, string[]> = {
  // FINANCE (10 Specialists)
  'Cy Valuation Analysis & Modeling Agent': [
    'This AI Knowledge Worker specializes in comprehensive valuation analysis, building sophisticated financial models including discounted cash flow (DCF), comparable company analysis, and precedent transactions.',
    'It validates key assumptions, stress-tests scenarios, and provides sensitivity analyses to ensure robust valuation outputs. The agent continuously monitors market conditions to refine forecasts and deliver accurate enterprise valuations.',
    'Ideal for investment banking, private equity, and corporate finance teams requiring precise valuation support for M&A, fundraising, and strategic decision-making.'
  ],
  'Cy Financial Research & Analysis Agent': [
    'This AI Knowledge Worker conducts deep-dive financial research across markets, industries, and economic indicators to generate actionable investment insights.',
    'It extracts and synthesizes data from earnings reports, SEC filings, economic releases, and market feeds to identify trends, risks, and opportunities. The agent produces comprehensive research reports with clear recommendations.',
    'Perfect for asset managers, equity research analysts, and strategic planners who need timely, data-driven market intelligence.'
  ],
  'Cy Risk Assessment & Modeling Agent': [
    'This AI Knowledge Worker identifies, quantifies, and models financial risks across portfolios, transactions, and business operations using advanced statistical methods.',
    'It builds risk registers, performs stress testing and scenario analysis, and monitors key risk indicators to provide early warning signals. The agent delivers probabilistic forecasts of adverse events and recommended mitigation strategies.',
    'Essential for risk management teams, treasury functions, and compliance officers requiring sophisticated risk quantification.'
  ],
  'Cy Transaction Due Diligence Agent': [
    'This AI Knowledge Worker performs comprehensive due diligence on M&A transactions, analyzing financial statements, contracts, and operational data to identify risks and opportunities.',
    'It validates deal assumptions, reviews quality of earnings, assesses working capital requirements, and flags potential deal-breakers. The agent synthesizes findings into clear, actionable due diligence reports.',
    'Indispensable for investment banks, private equity firms, and corporate development teams executing transactions.'
  ],
  'Cy Investment Memo & Reporting Agent': [
    'This AI Knowledge Worker creates professional investment memoranda, executive summaries, and portfolio reports that communicate complex financial analyses clearly.',
    'It synthesizes research, valuation work, and market data into compelling narratives with supporting exhibits. The agent ensures consistency in format, branding, and messaging across all investment communications.',
    'Ideal for investor relations, fundraising teams, and investment committees requiring polished presentation materials.'
  ],
  'Cy Credit Analysis & Scoring Agent': [
    'This AI Knowledge Worker evaluates creditworthiness of borrowers by analyzing financial statements, payment histories, and market conditions to assign risk ratings.',
    'It performs ratio analysis, cash flow modeling, and peer benchmarking to assess default probability and loss given default. The agent monitors credit portfolios and provides early warning on deteriorating credits.',
    'Critical for lending institutions, credit funds, and risk management teams making credit decisions.'
  ],
  'Cy Portfolio Analysis & Optimization Agent': [
    'This AI Knowledge Worker analyzes investment portfolios to optimize risk-adjusted returns through strategic asset allocation and rebalancing recommendations.',
    'It applies modern portfolio theory, factor analysis, and scenario modeling to identify optimal weightings. The agent continuously monitors portfolio drift, concentration risk, and correlation changes.',
    'Essential for wealth managers, institutional investors, and family offices seeking portfolio optimization.'
  ],
  'Cy Financial Forecasting & Planning Agent': [
    'This AI Knowledge Worker builds detailed financial forecasts and budgets using historical analysis, market research, and statistical modeling techniques.',
    'It creates multi-scenario projections, validates planning assumptions, and identifies key drivers of financial performance. The agent integrates with planning systems to provide rolling forecasts and variance analysis.',
    'Perfect for FP&A teams, CFO organizations, and business units requiring robust financial planning.'
  ],
  'Cy Market Data & Intelligence Agent': [
    'This AI Knowledge Worker aggregates, cleanses, and analyzes market data from multiple sources to identify trading signals and market patterns.',
    'It monitors real-time feeds, tracks order flow, and detects anomalies that may indicate market-moving events. The agent provides actionable intelligence on market microstructure and liquidity conditions.',
    'Vital for trading desks, quantitative teams, and market makers requiring timely market intelligence.'
  ],
  'Cy Regulatory Compliance & Reporting Agent': [
    'This AI Knowledge Worker ensures adherence to financial regulations by monitoring requirements, preparing filings, and tracking compliance obligations.',
    'It generates regulatory reports (10-K, 10-Q, Form ADV, etc.), manages filing calendars, and alerts on regulatory changes. The agent maintains audit trails and documentation for examinations.',
    'Essential for compliance departments, legal teams, and regulated financial institutions.'
  ],

  // BUSINESS/OPERATIONS (10 Specialists)
  'Cy Business Intelligence & Ops Agent': [
    'This AI Knowledge Worker transforms raw business data into executive dashboards, KPI tracking systems, and operational intelligence that drive strategic decisions across your organization.',
    'It integrates data from multiple sources including CRM, ERP, and operational systems to provide unified business views. The agent identifies trends, anomalies, and opportunities through advanced analytics and predictive modeling.',
    'It automates report generation, creates interactive visualizations, and delivers real-time alerts on key business metrics. The agent continuously learns from your data to provide increasingly relevant insights.',
    'Perfect for operations leaders, business analysts, and executives who need comprehensive visibility into business performance and actionable intelligence for decision-making.'
  ],
  'Cy Workflow Automation & Process Agent': [
    'This AI Knowledge Worker designs, implements, and optimizes automated workflows that eliminate manual tasks and streamline business processes.',
    'It analyzes existing processes to identify automation opportunities, creates standard operating procedures, and monitors workflow efficiency. The agent integrates with business systems to orchestrate end-to-end process automation.',
    'Ideal for operations teams, process improvement specialists, and digital transformation initiatives.'
  ],
  'Cy Data Entry & Validation Agent': [
    'This AI Knowledge Worker accurately extracts, enters, and validates data from various sources including documents, forms, and digital inputs.',
    'It applies validation rules, identifies discrepancies, and ensures data quality across systems. The agent handles high-volume data processing with consistent accuracy and provides error reports for review.',
    'Essential for back-office operations, data management teams, and organizations requiring reliable data processing.'
  ],
  'Cy Document Management & Filing Agent': [
    'This AI Knowledge Worker organizes, categorizes, and manages documents across digital repositories with intelligent filing and retrieval capabilities.',
    'It applies consistent naming conventions, manages access permissions, and tracks document versions. The agent enables quick search and retrieval while maintaining compliance with retention policies.',
    'Perfect for legal departments, administrative teams, and organizations with complex document management needs.'
  ],
  'Cy Meeting Scheduling & Coordination Agent': [
    'This AI Knowledge Worker manages calendars, coordinates meeting schedules, and optimizes time allocation across teams and stakeholders.',
    'It handles complex scheduling requirements, time zone coordination, and room/resource booking. The agent sends reminders, manages rescheduling, and tracks meeting attendance.',
    'Ideal for executive assistants, project coordinators, and teams requiring efficient meeting management.'
  ],
  'Cy Report Generation & Distribution Agent': [
    'This AI Knowledge Worker creates, formats, and distributes business reports to stakeholders with automated scheduling and personalized delivery.',
    'It pulls data from multiple sources, applies templates, and generates professional reports. The agent manages distribution lists, tracks delivery, and maintains report archives.',
    'Essential for finance teams, operations managers, and executives requiring regular business reporting.'
  ],
  'Cy Customer Service & Support Agent': [
    'This AI Knowledge Worker handles customer inquiries, resolves issues, and provides consistent support experiences across communication channels.',
    'It understands customer needs, accesses knowledge bases, and escalates complex issues appropriately. The agent tracks satisfaction metrics and identifies opportunities to improve service quality.',
    'Perfect for customer success teams, support centers, and organizations focused on customer experience.'
  ],
  'Cy HR Operations & Onboarding Agent': [
    'This AI Knowledge Worker streamlines HR operations including employee onboarding, document processing, and HR record management.',
    'It guides new hires through onboarding workflows, ensures compliance with HR policies, and maintains accurate employee records. The agent handles routine HR inquiries and escalates complex matters.',
    'Ideal for HR departments, people operations teams, and growing organizations scaling their workforce.'
  ],
  'Cy Vendor Management & Procurement Agent': [
    'This AI Knowledge Worker manages vendor relationships, processes procurement requests, and optimizes purchasing decisions.',
    'It evaluates vendors, tracks contracts, and ensures compliance with procurement policies. The agent identifies cost savings opportunities and maintains vendor performance records.',
    'Essential for procurement teams, operations managers, and organizations with complex vendor ecosystems.'
  ],
  'Cy Quality Assurance & Monitoring Agent': [
    'This AI Knowledge Worker monitors quality standards, validates processes, and ensures compliance with quality requirements across operations.',
    'It performs quality checks, tracks defects, and generates quality reports. The agent identifies root causes of quality issues and recommends process improvements.',
    'Perfect for quality teams, manufacturing operations, and organizations committed to operational excellence.'
  ],

  // CONSULTING (10 Specialists)
  'Cy Market Research & Ops Agent': [
    'This AI Knowledge Worker conducts comprehensive market research, analyzing industry trends, competitive landscapes, and market opportunities.',
    'It synthesizes data from multiple sources to produce actionable market intelligence and strategic recommendations. The agent monitors market shifts and provides early warning on emerging trends.',
    'Essential for strategy consultants, market analysts, and business development teams.'
  ],
  'Cy Strategy Development & Planning Agent': [
    'This AI Knowledge Worker develops strategic plans, performs SWOT analyses, and creates actionable roadmaps for business transformation.',
    'It evaluates strategic options, models scenarios, and validates planning assumptions. The agent tracks strategy execution and provides course-correction recommendations.',
    'Ideal for strategy teams, executive leadership, and organizations undergoing strategic change.'
  ],
  'Cy Competitive Analysis & Benchmarking Agent': [
    'This AI Knowledge Worker analyzes competitors, performs benchmarking studies, and identifies competitive advantages and gaps.',
    'It tracks competitor moves, analyzes market positioning, and provides intelligence on competitive threats. The agent creates benchmark reports and recommends competitive responses.',
    'Perfect for competitive intelligence teams, product managers, and strategic planners.'
  ],
  'Cy Client Presentation & Delivery Agent': [
    'This AI Knowledge Worker creates compelling client presentations, manages deliverables, and ensures quality in client-facing materials.',
    'It synthesizes complex analyses into clear narratives, designs professional presentations, and maintains brand consistency. The agent tracks engagement and gathers feedback on deliverables.',
    'Essential for consulting teams, sales organizations, and professional services firms.'
  ],
  'Cy Industry Analysis & Trends Agent': [
    'This AI Knowledge Worker analyzes industry dynamics, tracks sector trends, and identifies emerging opportunities and threats.',
    'It monitors regulatory changes, technological shifts, and market evolution across industries. The agent produces industry reports and forecasts sector developments.',
    'Ideal for industry analysts, investment teams, and strategic planners.'
  ],
  'Cy Business Case Development Agent': [
    'This AI Knowledge Worker builds compelling business cases with financial analyses, ROI calculations, and risk assessments.',
    'It validates assumptions, models scenarios, and creates executive-ready business case documents. The agent tracks actual vs. projected outcomes for continuous improvement.',
    'Perfect for finance teams, project sponsors, and investment committees.'
  ],
  'Cy Stakeholder Communication & Reporting Agent': [
    'This AI Knowledge Worker manages stakeholder communications, creates status reports, and ensures consistent messaging across audiences.',
    'It tailors communications to different stakeholder groups, tracks engagement, and manages expectations. The agent maintains communication calendars and archives.',
    'Essential for project managers, executive communications, and stakeholder management.'
  ],
  'Cy Project Management & Coordination Agent': [
    'This AI Knowledge Worker plans, tracks, and coordinates project activities to ensure successful delivery of initiatives.',
    'It creates project plans, monitors milestones, and identifies risks and dependencies. The agent facilitates team coordination and provides project status reporting.',
    'Ideal for project managers, PMO teams, and organizations running complex initiatives.'
  ],
  'Cy Change Management & Implementation Agent': [
    'This AI Knowledge Worker plans and executes organizational change initiatives, managing adoption and minimizing disruption.',
    'It assesses change readiness, develops communication plans, and tracks adoption metrics. The agent identifies resistance and recommends intervention strategies.',
    'Perfect for transformation teams, HR leaders, and organizations undergoing significant change.'
  ],
  'Cy Performance Measurement & KPI Agent': [
    'This AI Knowledge Worker designs KPI frameworks, tracks performance metrics, and provides insights on organizational effectiveness.',
    'It creates balanced scorecards, monitors leading and lagging indicators, and identifies performance gaps. The agent recommends actions to improve performance.',
    'Essential for operations leaders, strategy teams, and performance management offices.'
  ],

  // INSURANCE (10 Specialists)
  'Cy Claims Review & Processing Agent': [
    'This AI Knowledge Worker reviews insurance claims, validates coverage, and processes settlements efficiently and accurately.',
    'It analyzes claim documentation, applies policy terms, and identifies potential fraud indicators. The agent streamlines claims workflows and improves settlement speed.',
    'Essential for claims departments, adjusters, and insurance operations teams.'
  ],
  'Cy Policy Underwriting & Analysis Agent': [
    'This AI Knowledge Worker evaluates insurance applications, assesses risk factors, and determines appropriate coverage and pricing.',
    'It analyzes applicant data, applies underwriting guidelines, and identifies risks requiring further review. The agent optimizes risk selection and pricing accuracy.',
    'Ideal for underwriting teams, actuaries, and insurance product managers.'
  ],
  'Cy Risk Assessment & Evaluation Agent': [
    'This AI Knowledge Worker evaluates insurance risks, scores exposures, and recommends risk mitigation strategies.',
    'It analyzes loss history, exposure data, and industry benchmarks to quantify risks. The agent monitors risk trends and provides early warning on emerging exposures.',
    'Perfect for risk managers, underwriters, and loss control specialists.'
  ],
  'Cy Fraud Detection & Investigation Agent': [
    'This AI Knowledge Worker identifies potentially fraudulent claims, conducts investigations, and prevents insurance fraud losses.',
    'It applies analytics to detect anomalies, links related claims, and prioritizes investigations. The agent documents findings and supports fraud prosecution.',
    'Essential for special investigations units, claims managers, and fraud prevention teams.'
  ],
  'Cy Policy Administration & Servicing Agent': [
    'This AI Knowledge Worker manages policy lifecycle activities including endorsements, renewals, and customer service.',
    'It processes policy changes, maintains accurate records, and responds to policyholder inquiries. The agent ensures policy data quality and compliance.',
    'Ideal for policy services teams, customer service centers, and insurance operations.'
  ],
  'Cy Actuarial Analysis & Modeling Agent': [
    'This AI Knowledge Worker performs actuarial analyses, builds loss models, and supports reserve and pricing decisions.',
    'It analyzes loss development, projects future claims, and validates actuarial assumptions. The agent produces actuarial reports and supports rate filings.',
    'Essential for actuarial departments, pricing teams, and financial planning.'
  ],
  'Cy Compliance Monitoring & Reporting Agent': [
    'This AI Knowledge Worker monitors insurance regulatory compliance, prepares filings, and tracks regulatory changes.',
    'It ensures adherence to state and federal regulations, manages filing calendars, and maintains compliance documentation. The agent alerts on regulatory developments.',
    'Perfect for compliance teams, legal departments, and regulatory affairs.'
  ],
  'Cy Customer Communication & Engagement Agent': [
    'This AI Knowledge Worker manages policyholder communications, handles inquiries, and improves customer engagement.',
    'It provides policy information, explains coverage, and resolves customer issues. The agent tracks satisfaction and identifies retention opportunities.',
    'Ideal for customer service, retention teams, and agency support.'
  ],
  'Cy Renewal Processing & Retention Agent': [
    'This AI Knowledge Worker manages policy renewals, optimizes retention, and processes renewal transactions.',
    'It identifies at-risk policies, recommends retention strategies, and streamlines renewal workflows. The agent tracks renewal rates and analyzes attrition.',
    'Essential for renewal teams, retention specialists, and underwriting.'
  ],
  'Cy Loss Control & Prevention Agent': [
    'This AI Knowledge Worker analyzes losses, recommends prevention measures, and supports risk improvement programs.',
    'It identifies loss drivers, evaluates control effectiveness, and prioritizes prevention investments. The agent tracks loss trends and measures program impact.',
    'Perfect for loss control teams, safety managers, and risk engineers.'
  ],

  // RESIDENTIAL REAL ESTATE (10 Specialists)
  'Cy Property Research & Analysis Agent': [
    'This AI Knowledge Worker researches residential properties, analyzes market values, and identifies investment opportunities.',
    'It evaluates property characteristics, neighborhood trends, and comparable sales to assess values. The agent monitors market conditions and identifies emerging opportunities.',
    'Essential for real estate agents, investors, and property analysts.'
  ],
  'Cy Listing Creation & Marketing Agent': [
    'This AI Knowledge Worker creates compelling property listings, develops marketing materials, and promotes properties to buyers.',
    'It writes engaging descriptions, optimizes photos, and manages listing distribution. The agent tracks listing performance and recommends marketing adjustments.',
    'Ideal for listing agents, marketing teams, and real estate brokerages.'
  ],
  'Cy Client Matching & Outreach Agent': [
    'This AI Knowledge Worker matches buyers with suitable properties and manages client outreach and nurturing.',
    'It analyzes buyer preferences, identifies matching properties, and facilitates viewings. The agent maintains client relationships and tracks engagement.',
    'Perfect for buyer agents, sales teams, and client relationship managers.'
  ],
  'Cy Comparative Market Analysis Agent': [
    'This AI Knowledge Worker performs comparative market analyses to determine property values and optimal pricing.',
    'It analyzes recent sales, current listings, and market conditions to recommend pricing. The agent tracks market trends and adjusts valuations accordingly.',
    'Essential for listing agents, appraisers, and property valuers.'
  ],
  'Cy Transaction Coordination & Tracking Agent': [
    'This AI Knowledge Worker coordinates real estate transactions, tracks milestones, and ensures timely closings.',
    'It manages transaction documents, monitors contingencies, and facilitates communication between parties. The agent provides status updates and resolves issues.',
    'Ideal for transaction coordinators, escrow teams, and closing departments.'
  ],
  'Cy Document Preparation & Review Agent': [
    'This AI Knowledge Worker prepares and reviews real estate documents including contracts, disclosures, and closing papers.',
    'It ensures document accuracy, compliance with regulations, and completeness. The agent tracks document status and manages signing workflows.',
    'Perfect for legal teams, compliance officers, and transaction support.'
  ],
  'Cy Showing Scheduling & Management Agent': [
    'This AI Knowledge Worker schedules property showings, coordinates access, and manages showing logistics.',
    'It optimizes showing routes, confirms appointments, and gathers feedback. The agent tracks showing activity and reports on buyer interest.',
    'Essential for showing agents, listing coordinators, and buyer agents.'
  ],
  'Cy Lead Generation & Qualification Agent': [
    'This AI Knowledge Worker generates real estate leads, qualifies prospects, and nurtures potential clients.',
    'It identifies lead sources, scores lead quality, and manages follow-up campaigns. The agent tracks conversion rates and optimizes lead generation.',
    'Ideal for marketing teams, inside sales, and lead management.'
  ],
  'Cy Market Report & Insights Agent': [
    'This AI Knowledge Worker produces market reports, analyzes trends, and provides insights on real estate markets.',
    'It tracks sales activity, inventory levels, and pricing trends. The agent creates visualizations and forecasts market direction.',
    'Perfect for market analysts, brokers, and investment teams.'
  ],
  'Cy Client Communication & Follow-up Agent': [
    'This AI Knowledge Worker manages client communications, handles follow-ups, and maintains client relationships.',
    'It sends timely updates, responds to inquiries, and tracks client satisfaction. The agent identifies opportunities for additional service.',
    'Essential for client success, agent support, and relationship management.'
  ],

  // COMMERCIAL REAL ESTATE (10 Specialists)
  'Cy Lease Review & Abstraction Agent': [
    'This AI Knowledge Worker reviews commercial leases, abstracts key terms, and identifies risks and obligations.',
    'It extracts critical provisions, creates lease summaries, and tracks key dates. The agent monitors lease portfolios and alerts on upcoming obligations.',
    'Essential for lease administration, legal teams, and asset managers.'
  ],
  'Cy Property Valuation & Analysis Agent': [
    'This AI Knowledge Worker values commercial properties using income, cost, and market approaches.',
    'It analyzes income streams, cap rates, and comparable sales to determine values. The agent models scenarios and provides valuation ranges.',
    'Ideal for appraisers, investment teams, and acquisition analysts.'
  ],
  'Cy Tenant Screening & Evaluation Agent': [
    'This AI Knowledge Worker screens commercial tenants, evaluates creditworthiness, and assesses lease risk.',
    'It analyzes financial statements, checks references, and scores tenant quality. The agent recommends lease terms based on tenant risk.',
    'Perfect for leasing teams, property managers, and landlords.'
  ],
  'Cy Investment Analysis & Underwriting Agent': [
    'This AI Knowledge Worker underwrites commercial real estate investments, analyzes returns, and assesses risks.',
    'It builds pro formas, models cash flows, and calculates investment metrics. The agent stress-tests assumptions and compares investment opportunities.',
    'Essential for investment teams, acquisitions, and capital markets.'
  ],
  'Cy Market Research & Reporting Agent': [
    'This AI Knowledge Worker researches commercial real estate markets, tracks trends, and produces market reports.',
    'It analyzes supply, demand, and pricing across property types and markets. The agent identifies emerging opportunities and risks.',
    'Ideal for research teams, brokers, and investment strategists.'
  ],
  'Cy Asset Management & Optimization Agent': [
    'This AI Knowledge Worker manages commercial real estate assets, optimizes performance, and maximizes value.',
    'It tracks income and expenses, identifies value-add opportunities, and monitors market conditions. The agent creates asset business plans and reports on performance.',
    'Perfect for asset managers, portfolio managers, and owners.'
  ],
  'Cy Development Feasibility & Planning Agent': [
    'This AI Knowledge Worker analyzes development feasibility, creates project plans, and supports development decisions.',
    'It models development costs, projects returns, and assesses market demand. The agent tracks project progress and manages development timelines.',
    'Essential for developers, project managers, and investment teams.'
  ],
  'Cy Property Due Diligence & Review Agent': [
    'This AI Knowledge Worker performs property due diligence, reviews inspections, and identifies issues.',
    'It analyzes physical, environmental, and legal aspects of properties. The agent creates due diligence reports and recommends negotiations.',
    'Ideal for acquisitions teams, legal counsel, and transaction managers.'
  ],
  'Cy Lease Negotiation & Documentation Agent': [
    'This AI Knowledge Worker supports lease negotiations, drafts documents, and manages lease transactions.',
    'It analyzes market terms, recommends negotiation positions, and prepares lease documents. The agent tracks negotiation progress and manages signing.',
    'Perfect for leasing brokers, tenant reps, and landlord counsel.'
  ],
  'Cy Portfolio Reporting & Analysis Agent': [
    'This AI Knowledge Worker creates portfolio reports, analyzes performance, and provides investor updates.',
    'It tracks portfolio metrics, benchmarks performance, and identifies trends. The agent produces investor communications and board materials.',
    'Essential for portfolio managers, investor relations, and fund managers.'
  ],

  // LEGAL/COMPLIANCE (10 Specialists)
  'Cy Contract Review & Drafting Agent': [
    'This AI Knowledge Worker reviews contracts, identifies risks, and drafts legal documents with precision.',
    'It analyzes contract terms, flags problematic provisions, and suggests revisions. The agent maintains contract templates and ensures consistency.',
    'Essential for legal departments, contract managers, and deal teams.'
  ],
  'Cy Legal Research & Analysis Agent': [
    'This AI Knowledge Worker conducts legal research, analyzes case law, and provides legal opinions.',
    'It searches legal databases, synthesizes precedents, and identifies relevant authorities. The agent produces research memos and supports legal arguments.',
    'Ideal for attorneys, paralegals, and legal research teams.'
  ],
  'Cy Compliance Monitoring & Auditing Agent': [
    'This AI Knowledge Worker monitors regulatory compliance, conducts audits, and identifies gaps.',
    'It tracks compliance requirements, tests controls, and documents findings. The agent recommends remediation and tracks issue resolution.',
    'Perfect for compliance teams, internal audit, and risk management.'
  ],
  'Cy Regulatory Filing & Reporting Agent': [
    'This AI Knowledge Worker prepares regulatory filings, manages submissions, and tracks requirements.',
    'It monitors filing deadlines, gathers required information, and ensures accurate submissions. The agent maintains filing records and tracks acknowledgments.',
    'Essential for regulatory affairs, legal compliance, and corporate secretary.'
  ],
  'Cy Document Review & Discovery Agent': [
    'This AI Knowledge Worker reviews documents for litigation, identifies relevant materials, and supports discovery.',
    'It applies review protocols, codes documents, and identifies privileged materials. The agent produces document sets and tracks review progress.',
    'Ideal for litigation teams, e-discovery, and legal operations.'
  ],
  'Cy Risk Assessment & Mitigation Agent': [
    'This AI Knowledge Worker assesses legal and compliance risks, recommends controls, and monitors exposures.',
    'It identifies risk factors, evaluates likelihood and impact, and prioritizes mitigation. The agent tracks risk trends and reports to stakeholders.',
    'Perfect for risk management, compliance, and legal operations.'
  ],
  'Cy Corporate Governance & Records Agent': [
    'This AI Knowledge Worker maintains corporate records, supports governance, and ensures compliance.',
    'It manages board materials, tracks resolutions, and maintains entity records. The agent supports board meetings and ensures proper documentation.',
    'Essential for corporate secretary, legal departments, and governance teams.'
  ],
  'Cy Intellectual Property Management Agent': [
    'This AI Knowledge Worker manages intellectual property portfolios, tracks registrations, and monitors infringement.',
    'It maintains IP records, manages filing deadlines, and supports enforcement. The agent analyzes IP landscapes and recommends protection strategies.',
    'Ideal for IP counsel, trademark teams, and technology companies.'
  ],
  'Cy Employment Law & HR Compliance Agent': [
    'This AI Knowledge Worker ensures employment law compliance, reviews policies, and supports HR legal matters.',
    'It monitors employment regulations, reviews HR practices, and identifies risks. The agent supports investigations and ensures compliant documentation.',
    'Perfect for employment counsel, HR compliance, and people operations.'
  ],
  'Cy Litigation Support & Case Management Agent': [
    'This AI Knowledge Worker supports litigation activities, manages cases, and tracks deadlines.',
    'It organizes case materials, monitors court dates, and coordinates with counsel. The agent tracks litigation budgets and provides status reporting.',
    'Essential for litigation teams, legal operations, and corporate counsel.'
  ],

  // MARKETING (10 Specialists)
  'Cy Brand Strategy & Research Agent': [
    'This AI Knowledge Worker develops brand strategies, conducts brand research, and guides brand positioning.',
    'It analyzes brand perception, identifies differentiation opportunities, and creates brand guidelines. The agent tracks brand health and recommends adjustments.',
    'Essential for brand managers, marketing leaders, and creative teams.'
  ],
  'Cy Content Creation & Copywriting Agent': [
    'This AI Knowledge Worker creates compelling content, writes engaging copy, and maintains brand voice.',
    'It produces blog posts, social content, and marketing materials aligned with strategy. The agent optimizes content for engagement and conversion.',
    'Ideal for content teams, marketing departments, and creative agencies.'
  ],
  'Cy Campaign Planning & Execution Agent': [
    'This AI Knowledge Worker plans marketing campaigns, coordinates execution, and measures results.',
    'It develops campaign strategies, manages timelines, and coordinates cross-functional teams. The agent tracks performance and optimizes in-flight campaigns.',
    'Perfect for campaign managers, marketing operations, and growth teams.'
  ],
  'Cy Social Media Management & Engagement Agent': [
    'This AI Knowledge Worker manages social media presence, creates content, and engages communities.',
    'It schedules posts, responds to comments, and monitors social sentiment. The agent tracks engagement metrics and recommends content strategies.',
    'Essential for social media teams, community managers, and brand marketing.'
  ],
  'Cy Digital Advertising & Performance Agent': [
    'This AI Knowledge Worker manages digital advertising campaigns, optimizes performance, and maximizes ROI.',
    'It creates ad campaigns, manages bidding strategies, and analyzes performance. The agent A/B tests creative and recommends budget allocation.',
    'Ideal for performance marketing, paid media, and growth teams.'
  ],
  'Cy Analytics & Reporting Agent': [
    'This AI Knowledge Worker analyzes marketing data, creates reports, and provides actionable insights.',
    'It tracks marketing metrics, builds dashboards, and identifies trends. The agent connects data sources and automates reporting.',
    'Perfect for marketing analytics, business intelligence, and marketing operations.'
  ],
  'Cy Email Marketing & Automation Agent': [
    'This AI Knowledge Worker manages email marketing programs, creates campaigns, and automates nurture flows.',
    'It designs email templates, segments audiences, and optimizes delivery. The agent tracks engagement and improves conversion rates.',
    'Essential for email marketing, marketing automation, and demand generation.'
  ],
  'Cy SEO & Content Optimization Agent': [
    'This AI Knowledge Worker optimizes content for search, improves rankings, and drives organic traffic.',
    'It conducts keyword research, optimizes on-page elements, and monitors rankings. The agent identifies content gaps and recommends optimization.',
    'Ideal for SEO teams, content marketing, and digital marketing.'
  ],
  'Cy Creative Design & Production Agent': [
    'This AI Knowledge Worker creates visual designs, produces marketing materials, and maintains brand consistency.',
    'It designs graphics, layouts, and visual assets for campaigns. The agent manages design workflows and ensures brand compliance.',
    'Perfect for creative teams, design departments, and marketing production.'
  ],
  'Cy Market Analysis & Consumer Insights Agent': [
    'This AI Knowledge Worker analyzes markets, researches consumers, and provides strategic insights.',
    'It conducts surveys, analyzes behavior data, and identifies consumer trends. The agent creates insight reports and recommends marketing strategies.',
    'Essential for market research, consumer insights, and strategic marketing.'
  ]
};

// Get extended description for an agent
export const getExtendedDescription = (agent: IndustryAgent): string[] => {
  // Check if we have a specific extended description
  if (extendedDescriptions[agent.name]) {
    return extendedDescriptions[agent.name];
  }
  
  // Generate a default extended description based on the agent's properties
  return [
    `${agent.name} is a specialized AI Knowledge Worker in the ${agent.industry} industry, designed to automate and enhance critical business processes.`,
    `This agent leverages advanced AI capabilities to analyze data, generate insights, and execute tasks with precision and consistency. It integrates seamlessly with existing workflows to augment human expertise.`,
    `By deploying this AI Knowledge Worker, organizations can improve operational efficiency, reduce manual effort, and achieve better outcomes in their ${agent.industry.toLowerCase()} operations.`
  ];
};