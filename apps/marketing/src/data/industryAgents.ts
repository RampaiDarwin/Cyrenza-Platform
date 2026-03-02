export interface IndustryAgent {
  id: number;
  name: string;
  industry: string;
  gradient: string;
  description: string;
}

// All 80 unique gradient options using Gradient.v2, japanese-solid, desktop gradients, and japanese
const gradients = [
  // Gradient.v2 (46 gradients) - URL encoded spaces
  '/gradients/Gradient.v2/Alive.jpg',
  '/gradients/Gradient.v2/Azur%20Lane.jpg',
  '/gradients/Gradient.v2/Blue%20Raspberry.jpg',
  '/gradients/Gradient.v2/Blue%20Skies.jpg',
  '/gradients/Gradient.v2/Burning%20Orange.jpg',
  '/gradients/Gradient.v2/Chitty%20Chitty%20Bang%20Bang.jpg',
  '/gradients/Gradient.v2/Cinnamint.jpg',
  '/gradients/Gradient.v2/Citrus%20Peel.jpg',
  '/gradients/Gradient.v2/Coal.jpg',
  '/gradients/Gradient.v2/Compare%20Now.jpg',
  '/gradients/Gradient.v2/Crimson%20Tide.jpg',
  '/gradients/Gradient.v2/Crystal%20Clear.jpg',
  '/gradients/Gradient.v2/Delicate.jpg',
  '/gradients/Gradient.v2/Dull.jpg',
  '/gradients/Gradient.v2/Evening%20Night.jpg',
  '/gradients/Gradient.v2/Flare.jpg',
  '/gradients/Gradient.v2/Kye%20Meh.jpg',
  '/gradients/Gradient.v2/Kyoo%20Tah.jpg',
  '/gradients/Gradient.v2/Lawrencium.jpg',
  '/gradients/Gradient.v2/Lithium.jpg',
  '/gradients/Gradient.v2/Margo.jpg',
  '/gradients/Gradient.v2/Metapolis.jpg',
  '/gradients/Gradient.v2/Mini.jpg',
  '/gradients/Gradient.v2/Ohhappiness.jpg',
  '/gradients/Gradient.v2/Orca.jpg',
  '/gradients/Gradient.v2/Pacific%20Dream.jpg',
  '/gradients/Gradient.v2/Purplepine.jpg',
  '/gradients/Gradient.v2/Quepal.jpg',
  '/gradients/Gradient.v2/Relaxing%20red.jpg',
  '/gradients/Gradient.v2/Sand%20to%20Blue.jpg',
  '/gradients/Gradient.v2/Scooter.jpg',
  '/gradients/Gradient.v2/Shifty.jpg',
  '/gradients/Gradient.v2/Sin%20City%20Red.jpg',
  '/gradients/Gradient.v2/Slight%20Ocean%20View.jpg',
  '/gradients/Gradient.v2/Socialive.jpg',
  '/gradients/Gradient.v2/Subu.jpg',
  '/gradients/Gradient.v2/Sulphur.jpg',
  '/gradients/Gradient.v2/Summer%20Dog.jpg',
  '/gradients/Gradient.v2/Sunkist.jpg',
  '/gradients/Gradient.v2/Telegram.jpg',
  '/gradients/Gradient.v2/Terminal.jpg',
  '/gradients/Gradient.v2/The%20Blue%20Lagoon.jpg',
  '/gradients/Gradient.v2/Venice.jpg',
  '/gradients/Gradient.v2/Very%20Blue.jpg',
  '/gradients/Gradient.v2/Visions%20of%20Grandeur.jpg',
  '/gradients/Gradient.v2/Witching%20Hour.jpg',
  // Desktop gradients (12 - indices 46-57)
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
  // Commercial Real Estate - Cy Property Acquisition & Pipeline Agent (gradients[58])
  '/gradients/Gradient.v2/Bright%20Vault.jpg',
  // Commercial Real Estate - Cy Zoning Research & Compliance Agent (gradients[59])
  '/gradients/Gradient.v2/Solid%20Vault.jpg',
  // Legal Agents (gradients[60-69])
  '/gradients/Gradient.v2/Decent.jpg',
  '/gradients/Gradient.v2/Deep%20Sea%20Space.jpg',
  '/gradients/Gradient.v2/Disco.jpg',
  '/gradients/Gradient.v2/Ed%27s%20Sunset%20Gradient.jpg',
  '/gradients/Gradient.v2/Firewatch.jpg',
  '/gradients/Gradient.v2/Forest.jpg',
  '/gradients/Gradient.v2/Frost.jpg',
  '/gradients/Gradient.v2/Grapefruit%20Sunset.jpg',
  '/gradients/Gradient.v2/IIIT%20Delhi.jpg',
  '/gradients/Gradient.v2/Jupiter.jpg',
  // Marketing Agents (gradients[70-79])
  '/gradients/Gradient.v2/Limeade.jpg',
  '/gradients/Gradient.v2/Love%20Couple.jpg',
  '/gradients/Gradient.v2/Lush.jpg',
  '/gradients/Gradient.v2/Mauve.jpg',
  '/gradients/Gradient.v2/Nepal.jpg',
  '/gradients/Gradient.v2/Nighthawk.jpg',
  '/gradients/Gradient.v2/Purple%20White.jpg',
  '/gradients/Gradient.v2/Royal.jpg',
  '/gradients/Gradient.v2/Sherbert.jpg',
  '/gradients/Gradient.v2/Sweet%20Morning.jpg',
];

// Industry mapping for solution pages
export type IndustryType = 
  | 'Business'
  | 'Consulting'
  | 'Finance'
  | 'Insurance'
  | 'Residential Real Estate'
  | 'Commercial Real Estate'
  | 'Legal'
  | 'Marketing';

// All 80 agents organized by industry with unique gradients
export const industryAgents: IndustryAgent[] = [
  // Business / Operations (10)
  { id: 1, name: 'Cy Business Intelligence & Ops Agent', industry: 'Business', gradient: gradients[0], description: 'Performance analysis, KPIs, and executive reporting. Revenue decomposition · RFM segmentation · Churn prediction (AUC-scored) · Leading/lagging indicator tracking · Percentile benchmarking.' },
  { id: 2, name: 'Cy Operations Analysis & Execution Agent', industry: 'Business', gradient: gradients[1], description: 'Process mapping, bottleneck identification, and improvement. Value stream mapping · Theory of Constraints · TIMWOODS seven-waste analysis · Capacity planning (70–85% optimal).' },
  { id: 3, name: 'Cy Process Improvement & Task Agent', industry: 'Business', gradient: gradients[2], description: 'SOP analysis, efficiency gains, and task automation. SOP review · Efficiency recommendations · Task sequence automation · Continuous improvement tracking.' },
  { id: 4, name: 'Cy Compliance Intelligence & Filing Agent', industry: 'Business', gradient: gradients[3], description: 'Regulatory monitoring, gap analysis, and filing management. Multi-jurisdiction monitoring · 5-point maturity assessment · Filing calendar · Control testing frameworks.' },
  { id: 5, name: 'Cy Vendor Risk & Documentation Agent', industry: 'Business', gradient: gradients[4], description: 'Third-party risk scoring and vendor lifecycle management. 6-domain weighted risk scoring · OCC/FFIEC alignment · Fourth-party risk assessment · Exit planning with transition milestones.' },
  { id: 6, name: 'Cy Productivity Analysis & Reporting Agent', industry: 'Business', gradient: gradients[5], description: 'Utilization tracking and resource optimization. Productivity metrics · Utilization reports · Resource optimization recommendations · Workforce efficiency analysis.' },
  { id: 7, name: 'Cy Business Research & Output Agent', industry: 'Business', gradient: gradients[6], description: 'Market and competitive research synthesis. Market research · Competitive intelligence · Business intelligence reports · Industry trend analysis.' },
  { id: 8, name: 'Cy Client Support Knowledge & Case Agent', industry: 'Business', gradient: gradients[7], description: 'Knowledge base management and case resolution. Knowledge base construction · Ticket routing · Case resolution tracking · Support analytics.' },
  { id: 9, name: 'Cy Procurement Research & Ops Agent', industry: 'Business', gradient: gradients[8], description: 'Supply market analysis and purchasing optimization. Kraljic portfolio analysis · Should-cost modeling · Supplier qualification (6 dimensions) · Category strategy · >10% savings targeting.' },
  { id: 10, name: 'Cy Change Planning & Implementation Agent', industry: 'Business', gradient: gradients[9], description: 'Change management and adoption tracking. Change management plans · Implementation milestones · Adoption measurement · Stakeholder alignment.' },

  // Consulting (10)
  { id: 11, name: 'Cy Market Research & Ops Agent', industry: 'Consulting', gradient: gradients[10], description: 'Market sizing, segmentation, and growth analysis. TAM/SAM/SOM triangulation (top-down + bottom-up, ±15% validation) · PESTEL · Porter\'s Five Forces · Base/bull/bear scenario modeling.' },
  { id: 12, name: 'Cy Competitor Intelligence & Reporting Agent', industry: 'Consulting', gradient: gradients[11], description: 'Competitor profiling, battlecards, and win/loss analysis. 360° profiles · 4-tier source hierarchy · Win/loss analysis (+5–10% win rate improvement) · Market share trending.' },
  { id: 13, name: 'Cy Transformation Research & Execution Agent', industry: 'Consulting', gradient: gradients[12], description: 'Transformation roadmaps and change execution support. Workstream planning · Milestone sequencing · Dependency mapping · Risk registers · Change management integration.' },
  { id: 14, name: 'Cy Organizational Planning & Support Agent', industry: 'Consulting', gradient: gradients[13], description: 'Org design, workforce planning, and capability assessment. Operating model design (people/process/technology/governance) · Capability maturity · RACI matrices.' },
  { id: 15, name: 'Cy Benchmark Analysis & Ops Agent', industry: 'Consulting', gradient: gradients[14], description: 'Peer benchmarking, gap analysis, and performance scoring. 20+ company peer groups · Value-at-stake estimation · Gap quantification · Statistical validation with confidence intervals.' },
  { id: 16, name: 'Cy Stakeholder Research & Documentation Agent', industry: 'Consulting', gradient: gradients[15], description: 'Stakeholder mapping and communication planning. Influence/interest mapping · Communication plans · Stakeholder engagement tracking · Alignment documentation.' },
  { id: 17, name: 'Cy Industry Intelligence & Briefing Agent', industry: 'Consulting', gradient: gradients[16], description: 'Industry trend analysis and sector monitoring. Trend identification · Sector briefings · Regulatory landscape mapping · Disruption tracking · NAICS-5416 classification.' },
  { id: 18, name: 'Cy Advisory Research & Output Agent', industry: 'Consulting', gradient: gradients[17], description: 'Research synthesis and advisory deliverable creation. Research synthesis · Insight extraction · Advisory memo drafting · Evidence compilation with provenance chains.' },
  { id: 19, name: 'Cy Strategy Development & Roadmap Agent', industry: 'Consulting', gradient: gradients[18], description: 'Strategic planning and implementation roadmapping. Where-to-Play/How-to-Win · Ansoff Matrix · MECE decomposition · McKinsey 7-S · Strategy cascades · Implementation roadmaps.' },
  { id: 20, name: 'Cy Client Proposal & Engagement Agent', industry: 'Consulting', gradient: gradients[19], description: 'Proposal writing, pricing, and engagement management. 5 pricing models (fixed-fee/T&M/retainer/success-based/hybrid) · >40% win rate target · RFP response · SOW generation.' },

  // Finance (10)
  { id: 21, name: 'Cy Valuation Analysis & Modeling Agent', industry: 'Finance', gradient: gradients[20], description: 'Institutional-quality valuations across all major methodologies. DCF with WACC/CAPM · Comparable company analysis with size/growth adjustments · Precedent transactions with premium analysis · LBO with return sensitivity · SOTP and NAV.' },
  { id: 22, name: 'Cy FP&A Research & Reporting Agent', industry: 'Finance', gradient: gradients[21], description: 'Financial planning, variance analysis, and management reporting. Driver-based budgeting · Rolling forecasts · Volume/price/mix variance decomposition · Flash reports · Board packages.' },
  { id: 23, name: 'Cy Portfolio Intelligence & Ops Agent', industry: 'Finance', gradient: gradients[22], description: 'Portfolio performance, risk monitoring, and attribution. Brinson attribution · Factor decomposition · VaR (parametric/historical/Monte Carlo) · Currency overlay · Concentration monitoring.' },
  { id: 24, name: 'Cy Deal Diligence & Docs Agent', industry: 'Finance', gradient: gradients[23], description: 'M&A due diligence, QofE, and transaction documentation. EBITDA bridge construction · Data room review · Earnout modeling (Monte Carlo + ASC 805) · Integration planning.' },
  { id: 25, name: 'Cy Credit Risk & Review Agent', industry: 'Finance', gradient: gradients[24], description: 'Credit analysis, covenant monitoring, and risk assessment. Internal credit scoring (1–10 scale) · Covenant structuring · Cash flow waterfall · Financial spreads with trend analysis.' },
  { id: 26, name: 'Cy Treasury Research & Ops Agent', industry: 'Finance', gradient: gradients[25], description: 'Cash management, liquidity analysis, and treasury operations. Cash position forecasting · Working capital optimization · Bank relationship documentation.' },
  { id: 27, name: 'Cy Audit Support & Review Agent', industry: 'Finance', gradient: gradients[26], description: 'Internal audit, control testing, and audit documentation. Audit schedule preparation · Account reconciliation · Management letter tracking · SOX compliance support.' },
  { id: 28, name: 'Cy Cost Analysis & Ops Agent', industry: 'Finance', gradient: gradients[27], description: 'Cost allocation, margin analysis, and profitability assessment. Cost allocation studies · Product-line profitability · Expense optimization.' },
  { id: 29, name: 'Cy Forecast Modeling & Reporting Agent', industry: 'Finance', gradient: gradients[28], description: 'Revenue/expense projections with scenario planning. Projection models · Sensitivity analyses · Bull/base/bear scenarios · Stress testing.' },
  { id: 30, name: 'Cy Financial Reporting & Documentation Agent', industry: 'Finance', gradient: gradients[29], description: 'GAAP-compliant statements and regulatory reporting. Financial statement preparation · MD&A narratives · Board reporting packages · Disclosure management.' },

  // Insurance (10)
  { id: 31, name: 'Cy Claims Review & Processing Agent', industry: 'Insurance', gradient: gradients[30], description: 'Coverage determination, reserves, and settlement. 7-step coverage analysis · Jurisdiction-aware comparative fault · Reserve methodology (Individual Case Basis) · Settlement authority framework.' },
  { id: 32, name: 'Cy Underwriting Research & Ops Agent', industry: 'Insurance', gradient: gradients[31], description: 'Risk assessment, pricing, and submission triage. 5-component risk analysis · ISO/NCCI classification · Experience modification · Loss history trending · 4-tier triage.' },
  { id: 33, name: 'Cy Policy Review & Documentation Agent', industry: 'Insurance', gradient: gradients[32], description: 'Rating accuracy and regulatory compliance. Premium calculation (99.9% precision) · Multi-jurisdiction form compliance · ACORD/AL3 export · Endorsement management.' },
  { id: 34, name: 'Cy Fraud Insights & Investigation Agent', industry: 'Insurance', gradient: gradients[33], description: 'Detection, scoring, and SIU referral. Contextual fraud scoring · Network/ring analysis · Provider peer benchmarking · LOB-specific protocols (Auto/Property/WC/Health/Life/Liability).' },
  { id: 35, name: 'Cy Actuarial Modeling & Reporting Agent', industry: 'Insurance', gradient: gradients[34], description: 'Reserving, rate development, and regulatory filing. Chain ladder · Bornhuetter-Ferguson · Cape Cod · ASOP compliance · Reserve ranges with confidence intervals · >95% filing approval.' },
  { id: 36, name: 'Cy Insurance Risk & Filing Agent', industry: 'Insurance', gradient: gradients[35], description: 'State filing submissions and compliance tracking. Filing preparation · Approval status tracking · Compliance calendar management · Prior-approval vs. file-and-use state rules.' },
  { id: 37, name: 'Cy Claims Analytics & Predictive Insights Agent', industry: 'Insurance', gradient: gradients[36], description: 'Trend analysis and loss development forecasting. Loss development pattern analysis · Cost containment identification · Predictive modeling · Severity/frequency trending.' },
  { id: 38, name: 'Cy Coverage Advisory & Client Support Agent', industry: 'Insurance', gradient: gradients[37], description: 'Coverage comparison and client recommendations. Coverage option analysis · Policy alternative comparison · Client recommendation summaries · Gap identification.' },
  { id: 39, name: 'Cy Reinsurance Research & Ops Agent', industry: 'Insurance', gradient: gradients[38], description: 'Treaty analysis and cession management. Treaty structure analysis · Ceded premium tracking · Bordereaux report preparation · Reinsurance notification workflows.' },
  { id: 40, name: 'Cy Policy Renewal & Lifecycle Management Agent', industry: 'Insurance', gradient: gradients[39], description: 'Renewal management and retention analysis. Renewal timeline tracking · Retention analysis · Renewal quote comparison · Lifecycle documentation.' },

  // Residential Real Estate (10)
  { id: 41, name: 'Cy Property Research & Analysis Agent', industry: 'Residential Real Estate', gradient: gradients[40], description: 'Property valuation, comp analysis, and red flag identification. CMA with adjustment grids (size/condition/lot/garage/age/upgrades/view/location) · Transaction history · Red flag detection (>15% deviation, flood zone, unpermitted) · Pricing confidence ranges.' },
  { id: 42, name: 'Cy Housing Market Intelligence & Ops Agent', industry: 'Residential Real Estate', gradient: gradients[41], description: 'Market cycle classification and trend analysis. Months of inventory (buyer/balanced/seller) · List-to-sale ratio · DOM trending · Submarket analysis at MSA/county/ZIP · Seasonal pattern tracking.' },
  { id: 43, name: 'Cy Deal Evaluation & Preparation Agent', industry: 'Residential Real Estate', gradient: gradients[42], description: 'Total cost modeling and investment analysis. 110–115% true cost modeling · DTI analysis (28%/36%) · Cash flow: GSI→Vacancy→EGI→OpEx→NOI→Debt Service→BTCF · GRM/1% Rule/cash-on-cash/cap rate · Scenario analysis.' },
  { id: 44, name: 'Cy Buyer Intelligence & Support Agent', industry: 'Residential Real Estate', gradient: gradients[43], description: 'Buyer qualification and search optimization. Affordability analysis · Preference matching · Market timing guidance · Offer strategy · PMI threshold analysis · Reserve requirements.' },
  { id: 45, name: 'Cy Rental Yield & Report Agent', industry: 'Residential Real Estate', gradient: gradients[44], description: 'Rental market analysis and portfolio tracking. Market rent validation · Bedroom premium calculations · GRM/cash-on-cash · Expense ratio benchmarking · 1031 exchange feasibility · Portfolio aggregate analysis.' },
  { id: 46, name: 'Cy Transaction Research & Docs Agent', industry: 'Residential Real Estate', gradient: gradients[45], description: 'Transaction management and document support. Timeline tracking (offer→closing) · Contingency management · Closing cost estimation · Lender comparison · Disclosure review · Title/encumbrance identification.' },
  { id: 47, name: 'Cy Property Valuation & Insights Agent', industry: 'Residential Real Estate', gradient: gradients[46], description: 'Detailed property valuation and market positioning. Three-approach valuation · Comp-superior-subtract/comp-inferior-add methodology · Confidence scoring · Tax appeal support · Appraisal review.' },
  { id: 48, name: 'Cy Agent Listing & Optimization Agent', industry: 'Residential Real Estate', gradient: gradients[47], description: 'Listing strategy and marketing optimization. Pricing strategy · Listing presentation · Photo/description optimization · DOM reduction strategies · Market positioning.' },
  { id: 49, name: 'Cy Client Advisory & Documentation Agent', industry: 'Residential Real Estate', gradient: gradients[48], description: 'Client communication and advisory documentation. Buyer/seller guides · Market update reports · Advisory memos · Closing summaries · Post-closing monitoring (tax/insurance/refi timing).' },
  { id: 50, name: 'Cy Mortgage Research & Application Support Agent', industry: 'Residential Real Estate', gradient: gradients[49], description: 'Financing analysis and lender comparison. Rate comparison (Conventional/FHA/VA/USDA/Jumbo/ARM) · Program eligibility · PMI analysis · Refinance timing · Pre-approval support.' },

  // Commercial Real Estate (10)
  { id: 51, name: 'Cy Lease Review & Abstraction Agent', industry: 'Commercial Real Estate', gradient: gradients[50], description: 'Property-type adapted lease abstraction and rent roll analysis. 99%+ accuracy · Office/Retail/Industrial adaptation · WALT/WALE calculations · Estoppel review · Critical date calendars.' },
  { id: 52, name: 'Cy CRE Asset Intelligence & Ops Agent', industry: 'Commercial Real Estate', gradient: gradients[51], description: 'Asset performance tracking and portfolio analytics. Asset-level NOI tracking · Occupancy trending · CapEx monitoring · Hold/sell analysis · Tenant roll schedules.' },
  { id: 53, name: 'Cy CRE Underwriting & Docs Agent', industry: 'Commercial Real Estate', gradient: gradients[52], description: 'Pro forma modeling, waterfall analysis, and debt sizing. Multi-year pro forma ($100 tolerance) · Promote/catch-up/clawback · LTV/DSCR/debt yield sizing · GP/LP allocation.' },
  { id: 54, name: 'Cy CRE Capital Markets & Research Agent', industry: 'Commercial Real Estate', gradient: gradients[53], description: 'Debt and equity capital advisory and market analysis. CMBS/Agency/mezzanine structuring · Term sheet analysis · Rate lock modeling · Defeasance/yield maintenance calculations.' },
  { id: 55, name: 'Cy Tenant Research & Case Agent', industry: 'Commercial Real Estate', gradient: gradients[54], description: 'Tenant credit analysis and leasing intelligence. Tenant credit scoring · Lease comp analysis · Concession benchmarking · TI allowance structuring.' },
  { id: 56, name: 'Cy CRE Valuation & Reporting Agent', industry: 'Commercial Real Estate', gradient: gradients[55], description: 'Three-approach USPAP-compliant valuations. Income/Sales Comparison/Cost approaches · DCF · Portfolio premium/discount · Going concern · Mark-to-market · NAV calculations.' },
  { id: 57, name: 'Cy Investment Memo & Deal Ops Agent', industry: 'Commercial Real Estate', gradient: gradients[56], description: 'IC memoranda and deal pipeline management. IC memo drafting (PE/REIT/pension/SWF/family office) · Deal screening · Exit strategy analysis · Comp transaction analysis.' },
  { id: 58, name: 'Cy Portfolio Management & Analytics Agent', industry: 'Commercial Real Estate', gradient: gradients[57], description: 'Fund-level analytics and reporting. NAV calculation · Attribution analysis · Vintage year comparison · Investor reporting · Geographic diversification analysis.' },
  { id: 59, name: 'Cy Property Acquisition & Pipeline Agent', industry: 'Commercial Real Estate', gradient: gradients[58], description: 'Acquisition sourcing and pipeline management. Deal sourcing · Screening criteria (asset class/geography/size/cap rate) · Pipeline tracking · LOI preparation.' },
  { id: 60, name: 'Cy Zoning Research & Compliance Agent', industry: 'Commercial Real Estate', gradient: gradients[59], description: 'Zoning analysis, entitlement research, and regulatory compliance. Zoning verification · Use restriction analysis · Entitlement timeline · FIRREA compliance.' },

  // Legal / Compliance (10)
  { id: 61, name: 'Cy Contract Review & Drafting Agent', industry: 'Legal', gradient: gradients[60], description: 'Clause-level analysis, risk classification, and redline generation. Playbook deviation tracking · Market-standard benchmarking · Redlines with rationale and fallback positions · Multi-format (SaaS, MSA, licensing, M&A).' },
  { id: 62, name: 'Cy Discovery Research & Case Agent', industry: 'Legal', gradient: gradients[61], description: 'Document review, privilege protection, and case organization. HOT/KEY/REL/NR/PRIV coding · Privilege logs · Case timelines · Evidence mapping · Load file export.' },
  { id: 63, name: 'Cy Case Law Research & Filing Agent', industry: 'Legal', gradient: gradients[62], description: 'Precedent research, citation verification, and memoranda. Shepardize/KeyCite verification · Authority hierarchy ranking · Bluebook citations · Adverse authority identification.' },
  { id: 64, name: 'Cy Compliance Advisory & Docs Agent', industry: 'Legal', gradient: gradients[63], description: 'Multi-framework regulatory analysis and program design. BSA/AML, GDPR, CCPA, HIPAA, FCPA gap analysis · COSO-aligned program design · Examination preparation.' },
  { id: 65, name: 'Cy Legal Document & Review Agent', industry: 'Legal', gradient: gradients[64], description: 'Quality control across legal filings and documents. Citation format checking · Document consistency standards · Proofreading and formatting.' },
  { id: 66, name: 'Cy Regulatory Research & Summary Agent', industry: 'Legal', gradient: gradients[65], description: 'Regulatory monitoring and business impact assessment. Rule change tracking · Impact analysis · Business-friendly summaries.' },
  { id: 67, name: 'Cy Contract Tracking & Management Agent', industry: 'Legal', gradient: gradients[66], description: 'Repository management and obligation monitoring. Renewal date tracking · Expiration alerts · Portfolio-wide obligation dashboards.' },
  { id: 68, name: 'Cy Governance Risk & Policy Agent', industry: 'Legal', gradient: gradients[67], description: 'Corporate governance frameworks and board materials. Board policies · Risk committee materials · Governance framework development.' },
  { id: 69, name: 'Cy Legal Knowledgebase & Support Agent', industry: 'Legal', gradient: gradients[68], description: 'Searchable precedent databases and research routing. Knowledge base construction · Routine legal research · Internal FAQ management.' },
  { id: 70, name: 'Cy Litigation Support & Insights Agent', industry: 'Legal', gradient: gradients[69], description: 'Trial preparation, motion practice, and case strategy. Probability-weighted exposure modeling · Motion brief support · Witness outlines · Trial checklists.' },

  // Marketing (10)
  { id: 71, name: 'Cy Brand Strategy & Research Agent', industry: 'Marketing', gradient: gradients[70], description: 'Brand identity, equity measurement, and architecture. Kapferer\'s Prism · Aaker\'s Model · Keller\'s CBBE pyramid · Brand architecture evaluation · Perceptual mapping · White-space identification.' },
  { id: 72, name: 'Cy Content Analysis & Drafting Agent', industry: 'Marketing', gradient: gradients[71], description: 'Content audit, performance analysis, and optimization. Content Pareto (20/80) · Multi-touch attribution (first/last/linear/time-decay/position) · Content gap analysis · SEO audit · Decay curve analysis.' },
  { id: 73, name: 'Cy Growth Intelligence & Ops Agent', industry: 'Marketing', gradient: gradients[72], description: 'Growth metrics, cohort analysis, and unit economics. AARRR Pirate Metrics · Cohort retention curves · LTV:CAC with payback period · NRR decomposition · Viral coefficient · Growth accounting.' },
  { id: 74, name: 'Cy Positioning Analysis & Docs Agent', industry: 'Marketing', gradient: gradients[73], description: 'Competitive positioning and market perception. Perceptual mapping · White-space analysis · Positioning statements · Messaging hierarchy · Competitive differentiation frameworks.' },
  { id: 75, name: 'Cy Performance Insights & Reporting Agent', industry: 'Marketing', gradient: gradients[74], description: 'Marketing performance tracking and executive reporting. Cross-channel dashboards · KPI tracking · Trend analysis · Executive summaries · Attribution model comparison.' },
  { id: 76, name: 'Cy Trend Intelligence & Monitoring Agent', industry: 'Marketing', gradient: gradients[75], description: 'Market and consumer trend identification. Trend detection · Social listening analysis · Emerging platform evaluation · Cultural signals · Industry shift tracking.' },
  { id: 77, name: 'Cy Segmentation Research & Output Agent', industry: 'Marketing', gradient: gradients[76], description: 'Audience segmentation and persona development. Behavioral segmentation · Persona creation · TAM/SAM/SOM · ABM tier assignment · Targeting parameter definition.' },
  { id: 78, name: 'Cy Campaign Planning & Optimization Agent', industry: 'Marketing', gradient: gradients[77], description: 'Campaign strategy, testing, and optimization. SMART objectives · Channel mix optimization · A/B testing (95% confidence, min sample size) · Performance forecasting · Scenario modeling.' },
  { id: 79, name: 'Cy Media Spend & ROI Analysis Agent', industry: 'Marketing', gradient: gradients[78], description: 'Media-mix modeling, ROAS, and budget optimization. MMM · ROAS by campaign/channel/creative · Incrementality testing · Saturation curves · Marginal ROAS optimization · CAC trending.' },
  { id: 80, name: 'Cy Customer Journey & Conversion Insights Agent', industry: 'Marketing', gradient: gradients[79], description: 'Funnel analysis, CRO, and journey mapping. TOFU/MOFU/BOFU analysis · Conversion optimization · Drop-off identification · Journey mapping · Micro-conversion tracking.' },
];

// Helper to get agents by industry
export const getAgentsByIndustry = (industry: IndustryType): IndustryAgent[] => {
  return industryAgents.filter(agent => agent.industry === industry);
};

// Helper to get gradient for a specific agent
export const getGradientForIndustryAgent = (id: number): string => {
  const agent = industryAgents.find(a => a.id === id);
  return agent?.gradient || gradients[0];
};
