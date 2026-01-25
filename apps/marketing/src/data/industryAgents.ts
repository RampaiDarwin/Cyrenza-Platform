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
  { id: 1, name: 'Cy Business Intelligence & Ops Agent', industry: 'Business', gradient: gradients[0], description: 'Transforms raw business data into executive dashboards and KPI tracking systems that drive strategic decisions.' },
  { id: 2, name: 'Cy Operations Analysis & Execution Agent', industry: 'Business', gradient: gradients[1], description: 'Maps operational workflows, identifies bottlenecks, and executes process improvements across departments.' },
  { id: 3, name: 'Cy Process Improvement & Task Agent', industry: 'Business', gradient: gradients[2], description: 'Analyzes existing SOPs, recommends efficiency gains, and automates repetitive task sequences.' },
  { id: 4, name: 'Cy Compliance Intelligence & Filing Agent', industry: 'Business', gradient: gradients[3], description: 'Monitors regulatory changes, prepares compliance filings, and maintains audit-ready documentation.' },
  { id: 5, name: 'Cy Vendor Risk & Documentation Agent', industry: 'Business', gradient: gradients[4], description: 'Evaluates vendor contracts, assesses third-party risks, and maintains supplier documentation databases.' },
  { id: 6, name: 'Cy Productivity Analysis & Reporting Agent', industry: 'Business', gradient: gradients[5], description: 'Tracks team productivity metrics, generates utilization reports, and identifies resource optimization opportunities.' },
  { id: 7, name: 'Cy Business Research & Output Agent', industry: 'Business', gradient: gradients[6], description: 'Conducts market and competitive research, synthesizes findings into actionable business intelligence reports.' },
  { id: 8, name: 'Cy Client Support Knowledge & Case Agent', industry: 'Business', gradient: gradients[7], description: 'Builds and maintains knowledge bases, routes support tickets, and tracks client case resolutions.' },
  { id: 9, name: 'Cy Procurement Research & Ops Agent', industry: 'Business', gradient: gradients[8], description: 'Researches suppliers, compares pricing and terms, and streamlines purchase order workflows.' },
  { id: 10, name: 'Cy Change Planning & Implementation Agent', industry: 'Business', gradient: gradients[9], description: 'Develops change management plans, tracks implementation milestones, and measures adoption success.' },

  // Consulting (10)
  { id: 11, name: 'Cy Market Research & Ops Agent', industry: 'Consulting', gradient: gradients[10], description: 'Conducts TAM/SAM/SOM analyses, customer segmentation studies, and market entry assessments for clients.' },
  { id: 12, name: 'Cy Competitor Intelligence & Reporting Agent', industry: 'Consulting', gradient: gradients[11], description: 'Monitors competitor activities, pricing strategies, and product launches to inform client positioning.' },
  { id: 13, name: 'Cy Transformation Research & Execution Agent', industry: 'Consulting', gradient: gradients[12], description: 'Designs digital transformation roadmaps and tracks execution progress across workstreams.' },
  { id: 14, name: 'Cy Organizational Planning & Support Agent', industry: 'Consulting', gradient: gradients[13], description: 'Creates org structure recommendations, role definitions, and workforce planning models.' },
  { id: 15, name: 'Cy Benchmark Analysis & Ops Agent', industry: 'Consulting', gradient: gradients[14], description: 'Compares client performance against industry benchmarks and best-in-class peer organizations.' },
  { id: 16, name: 'Cy Stakeholder Research & Documentation Agent', industry: 'Consulting', gradient: gradients[15], description: 'Maps stakeholder landscapes, documents influence networks, and tracks engagement histories.' },
  { id: 17, name: 'Cy Industry Intelligence & Briefing Agent', industry: 'Consulting', gradient: gradients[16], description: 'Produces sector-specific briefings on trends, regulations, and emerging disruptions.' },
  { id: 18, name: 'Cy Advisory Research & Output Agent', industry: 'Consulting', gradient: gradients[17], description: 'Synthesizes research into client-ready deliverables, presentations, and recommendation memos.' },
  { id: 19, name: 'Cy Strategy Development & Roadmap Agent', industry: 'Consulting', gradient: gradients[18], description: 'Builds strategic frameworks, scenario analyses, and multi-year implementation roadmaps.' },
  { id: 20, name: 'Cy Client Proposal & Engagement Agent', industry: 'Consulting', gradient: gradients[19], description: 'Drafts proposals, scopes engagements, and creates pricing models for new client opportunities.' },

  // Finance (10)
  { id: 21, name: 'Cy Valuation Analysis & Modeling Agent', industry: 'Finance', gradient: gradients[20], description: 'Builds DCF, comparable company, and precedent transaction models for M&A and investment decisions.' },
  { id: 22, name: 'Cy FP&A Research & Reporting Agent', industry: 'Finance', gradient: gradients[21], description: 'Creates budget vs. actual analyses, variance reports, and rolling financial forecasts.' },
  { id: 23, name: 'Cy Portfolio Intelligence & Ops Agent', industry: 'Finance', gradient: gradients[22], description: 'Monitors portfolio performance, rebalancing triggers, and generates investor reporting packages.' },
  { id: 24, name: 'Cy Deal Diligence & Docs Agent', industry: 'Finance', gradient: gradients[23], description: 'Coordinates data room organization, diligence checklists, and transaction documentation workflows.' },
  { id: 25, name: 'Cy Credit Risk & Review Agent', industry: 'Finance', gradient: gradients[24], description: 'Analyzes borrower financials, calculates credit scores, and prepares risk assessment memos.' },
  { id: 26, name: 'Cy Treasury Research & Ops Agent', industry: 'Finance', gradient: gradients[25], description: 'Forecasts cash positions, optimizes working capital, and manages bank relationship documentation.' },
  { id: 27, name: 'Cy Audit Support & Review Agent', industry: 'Finance', gradient: gradients[26], description: 'Prepares audit schedules, reconciles accounts, and tracks management letter responses.' },
  { id: 28, name: 'Cy Cost Analysis & Ops Agent', industry: 'Finance', gradient: gradients[27], description: 'Performs cost allocation studies, margin analyses, and profitability assessments by product line.' },
  { id: 29, name: 'Cy Forecast Modeling & Reporting Agent', industry: 'Finance', gradient: gradients[28], description: 'Builds revenue and expense projection models with sensitivity analyses and scenario planning.' },
  { id: 30, name: 'Cy Financial Reporting & Documentation Agent', industry: 'Finance', gradient: gradients[29], description: 'Prepares GAAP-compliant financial statements, MD&A narratives, and board reporting packages.' },

  // Insurance (10)
  { id: 31, name: 'Cy Claims Review & Processing Agent', industry: 'Insurance', gradient: gradients[30], description: 'Reviews claim submissions, validates coverage, and routes claims through adjudication workflows.' },
  { id: 32, name: 'Cy Underwriting Research & Ops Agent', industry: 'Insurance', gradient: gradients[31], description: 'Gathers risk information, applies underwriting guidelines, and prepares quote recommendations.' },
  { id: 33, name: 'Cy Policy Review & Documentation Agent', industry: 'Insurance', gradient: gradients[32], description: 'Analyzes policy terms, endorsements, and exclusions to ensure accurate coverage documentation.' },
  { id: 34, name: 'Cy Fraud Insights & Investigation Agent', industry: 'Insurance', gradient: gradients[33], description: 'Detects suspicious claim patterns, flags potential fraud indicators, and prepares investigation files.' },
  { id: 35, name: 'Cy Actuarial Modeling & Reporting Agent', industry: 'Insurance', gradient: gradients[34], description: 'Builds loss reserve models, pricing analyses, and regulatory actuarial filing documentation.' },
  { id: 36, name: 'Cy Insurance Risk & Filing Agent', industry: 'Insurance', gradient: gradients[35], description: 'Prepares state filing submissions, tracks approval status, and maintains compliance calendars.' },
  { id: 37, name: 'Cy Claims Analytics & Predictive Insights Agent', industry: 'Insurance', gradient: gradients[36], description: 'Analyzes claims trends, predicts loss development, and identifies cost containment opportunities.' },
  { id: 38, name: 'Cy Coverage Advisory & Client Support Agent', industry: 'Insurance', gradient: gradients[37], description: 'Explains coverage options, compares policy alternatives, and prepares client recommendation summaries.' },
  { id: 39, name: 'Cy Reinsurance Research & Ops Agent', industry: 'Insurance', gradient: gradients[38], description: 'Analyzes treaty structures, tracks ceded premiums, and prepares reinsurance bordereaux reports.' },
  { id: 40, name: 'Cy Policy Renewal & Lifecycle Management Agent', industry: 'Insurance', gradient: gradients[39], description: 'Tracks renewal timelines, prepares retention analyses, and generates renewal quote comparisons.' },

  // Residential Real Estate (10)
  { id: 41, name: 'Cy Property Research & Analysis Agent', industry: 'Residential Real Estate', gradient: gradients[40], description: 'Researches property histories, neighborhood demographics, and comparable sales for buyer guidance.' },
  { id: 42, name: 'Cy Housing Market Intelligence & Ops Agent', industry: 'Residential Real Estate', gradient: gradients[41], description: 'Tracks local market trends, inventory levels, and price movements to inform listing strategies.' },
  { id: 43, name: 'Cy Deal Evaluation & Preparation Agent', industry: 'Residential Real Estate', gradient: gradients[42], description: 'Analyzes offers, prepares net sheets, and coordinates transaction document assembly.' },
  { id: 44, name: 'Cy Buyer Intelligence & Support Agent', industry: 'Residential Real Estate', gradient: gradients[43], description: 'Qualifies buyer preferences, matches properties to criteria, and tracks showing feedback.' },
  { id: 45, name: 'Cy Rental Yield & Report Agent', industry: 'Residential Real Estate', gradient: gradients[44], description: 'Calculates rental income projections, cap rates, and cash flow analyses for investment properties.' },
  { id: 46, name: 'Cy Transaction Research & Docs Agent', industry: 'Residential Real Estate', gradient: gradients[45], description: 'Prepares purchase agreements, disclosure documents, and coordinates title and escrow workflows.' },
  { id: 47, name: 'Cy Property Valuation & Insights Agent', industry: 'Residential Real Estate', gradient: gradients[46], description: 'Develops CMAs, reviews appraisal reports, and identifies valuation adjustment factors.' },
  { id: 48, name: 'Cy Agent Listing & Optimization Agent', industry: 'Residential Real Estate', gradient: gradients[47], description: 'Creates compelling listing descriptions, optimizes MLS entries, and tracks listing performance.' },
  { id: 49, name: 'Cy Client Advisory & Documentation Agent', industry: 'Residential Real Estate', gradient: gradients[48], description: 'Prepares buyer and seller guides, market update reports, and transaction timeline summaries.' },
  { id: 50, name: 'Cy Mortgage Research & Application Support Agent', industry: 'Residential Real Estate', gradient: gradients[49], description: 'Compares loan programs, prepares pre-approval documentation, and tracks mortgage application status.' },

  // Commercial Real Estate (10)
  { id: 51, name: 'Cy Lease Review & Abstraction Agent', industry: 'Commercial Real Estate', gradient: gradients[50], description: 'Extracts key lease terms, critical dates, and financial obligations into structured abstracts.' },
  { id: 52, name: 'Cy CRE Asset Intelligence & Ops Agent', industry: 'Commercial Real Estate', gradient: gradients[51], description: 'Tracks asset performance metrics, NOI trends, and tenant roll schedules across portfolios.' },
  { id: 53, name: 'Cy CRE Underwriting & Docs Agent', industry: 'Commercial Real Estate', gradient: gradients[52], description: 'Builds acquisition pro formas, sensitivity analyses, and investment committee memoranda.' },
  { id: 54, name: 'Cy CRE Capital Markets & Research Agent', industry: 'Commercial Real Estate', gradient: gradients[53], description: 'Monitors debt and equity market conditions, tracks transaction comps, and identifies capital sources.' },
  { id: 55, name: 'Cy Tenant Research & Case Agent', industry: 'Commercial Real Estate', gradient: gradients[54], description: 'Analyzes tenant credit profiles, lease negotiations, and tenant improvement allowance structures.' },
  { id: 56, name: 'Cy CRE Valuation & Reporting Agent', industry: 'Commercial Real Estate', gradient: gradients[55], description: 'Prepares ARGUS models, appraisal reviews, and quarterly valuation mark-to-market reports.' },
  { id: 57, name: 'Cy Investment Memo & Deal Ops Agent', industry: 'Commercial Real Estate', gradient: gradients[56], description: 'Creates investment summaries, deal comparisons, and LP/GP distribution waterfall analyses.' },
  { id: 58, name: 'Cy Portfolio Management & Analytics Agent', industry: 'Commercial Real Estate', gradient: gradients[57], description: 'Generates portfolio performance dashboards, geographic diversification analyses, and hold/sell recommendations.' },
  { id: 59, name: 'Cy Property Acquisition & Pipeline Agent', industry: 'Commercial Real Estate', gradient: gradients[58], description: 'Tracks acquisition pipeline, screens new opportunities, and prepares initial investment screening memos.' },
  { id: 60, name: 'Cy Zoning Research & Compliance Agent', industry: 'Commercial Real Estate', gradient: gradients[59], description: 'Researches zoning ordinances, entitlement requirements, and tracks municipal approval processes.' },

  // Legal / Compliance (10)
  { id: 61, name: 'Cy Contract Review & Drafting Agent', industry: 'Legal', gradient: gradients[60], description: 'Reviews contract redlines, identifies non-standard terms, and drafts amendment language.' },
  { id: 62, name: 'Cy Discovery Research & Case Agent', industry: 'Legal', gradient: gradients[61], description: 'Organizes discovery documents, creates privilege logs, and tracks document production deadlines.' },
  { id: 63, name: 'Cy Case Law Research & Filing Agent', industry: 'Legal', gradient: gradients[62], description: 'Researches relevant precedents, Shepardizes citations, and prepares case law memoranda.' },
  { id: 64, name: 'Cy Compliance Advisory & Docs Agent', industry: 'Legal', gradient: gradients[63], description: 'Develops compliance policies, training materials, and regulatory response documentation.' },
  { id: 65, name: 'Cy Legal Document & Review Agent', industry: 'Legal', gradient: gradients[64], description: 'Proofreads legal filings, checks citation formats, and ensures document consistency standards.' },
  { id: 66, name: 'Cy Regulatory Research & Summary Agent', industry: 'Legal', gradient: gradients[65], description: 'Monitors regulatory developments, summarizes rule changes, and assesses business impact.' },
  { id: 67, name: 'Cy Contract Tracking & Management Agent', industry: 'Legal', gradient: gradients[66], description: 'Maintains contract repositories, tracks renewal dates, and generates expiration alerts.' },
  { id: 68, name: 'Cy Governance Risk & Policy Agent', industry: 'Legal', gradient: gradients[67], description: 'Develops corporate governance frameworks, board policies, and risk committee materials.' },
  { id: 69, name: 'Cy Legal Knowledgebase & Support Agent', industry: 'Legal', gradient: gradients[68], description: 'Builds searchable legal precedent databases and answers routine legal research queries.' },
  { id: 70, name: 'Cy Litigation Support & Insights Agent', industry: 'Legal', gradient: gradients[69], description: 'Prepares litigation timelines, witness outlines, and trial preparation checklists.' },

  // Marketing (10)
  { id: 71, name: 'Cy Brand Strategy & Research Agent', industry: 'Marketing', gradient: gradients[70], description: 'Conducts brand perception research, competitive positioning analyses, and messaging framework development.' },
  { id: 72, name: 'Cy Content Analysis & Drafting Agent', industry: 'Marketing', gradient: gradients[71], description: 'Analyzes content performance, identifies gaps, and drafts SEO-optimized copy and blog posts.' },
  { id: 73, name: 'Cy Growth Intelligence & Ops Agent', industry: 'Marketing', gradient: gradients[72], description: 'Tracks growth metrics, funnel conversion rates, and identifies customer acquisition opportunities.' },
  { id: 74, name: 'Cy Positioning Analysis & Docs Agent', industry: 'Marketing', gradient: gradients[73], description: 'Develops positioning statements, value proposition frameworks, and competitive differentiation documents.' },
  { id: 75, name: 'Cy Performance Insights & Reporting Agent', industry: 'Marketing', gradient: gradients[74], description: 'Builds marketing dashboards, attribution models, and weekly/monthly performance reports.' },
  { id: 76, name: 'Cy Trend Intelligence & Monitoring Agent', industry: 'Marketing', gradient: gradients[75], description: 'Monitors social trends, viral content patterns, and emerging platform opportunities.' },
  { id: 77, name: 'Cy Segmentation Research & Output Agent', industry: 'Marketing', gradient: gradients[76], description: 'Develops customer personas, behavioral segments, and targeted messaging recommendations.' },
  { id: 78, name: 'Cy Campaign Planning & Optimization Agent', industry: 'Marketing', gradient: gradients[77], description: 'Creates campaign calendars, A/B test plans, and real-time optimization recommendations.' },
  { id: 79, name: 'Cy Media Spend & ROI Analysis Agent', industry: 'Marketing', gradient: gradients[78], description: 'Allocates media budgets, tracks ROAS by channel, and recommends spend reallocation strategies.' },
  { id: 80, name: 'Cy Customer Journey & Conversion Insights Agent', industry: 'Marketing', gradient: gradients[79], description: 'Maps customer journeys, identifies drop-off points, and recommends conversion optimization tactics.' },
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
