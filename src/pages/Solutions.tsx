import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import LandingHeader from '@/components/layout/LandingHeader'
import Footer from '@/components/layout/Footer'
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button'
import { Badge } from '@/components/ui/badge'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import cyrenzaLogo from '@/assets/cyrenza-logo.svg'
import { SEO } from '@/components/SEO'
import { getPageSEO } from '@/config/seoConfig'

interface AIEmployee {
  id: number;
  name: string;
  industry: string;
  description: string;
  specialties: string[];
}

// AI Employees data mapped to solution categories
const aiEmployees: AIEmployee[] = [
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
  { id: 15, name: "Cy Development Analyst", industry: "Real Estate", description: "Analyzes projects, reviews permits, and conducts cost simulations with risk modeling.", specialties: ["Project Analysis", "Permit Review", "Cost Simulation"] },
  { id: 16, name: "Cy CRE Investment Analyst", industry: "Real Estate", description: "Evaluates investments, parses REIT data, and optimizes portfolios with scenario simulations.", specialties: ["Investment Evaluation", "REIT Analysis", "Portfolio Optimization"] },
  { id: 17, name: "Cy CRE Valuation Employee", industry: "Real Estate", description: "Validates valuations, detects discrepancies, and simulates price sensitivities.", specialties: ["Valuation Analysis", "Discrepancy Detection", "Price Sensitivity"] },
  { id: 18, name: "Cy CRE Market Research Employee", industry: "Real Estate", description: "Extracts intelligence, analyzes trends, and predicts market shifts.", specialties: ["Market Intelligence", "Trend Analysis", "Market Prediction"] },
  { id: 19, name: "Cy Property Portfolio Reports Employee", industry: "Real Estate", description: "Summarizes data, validates metrics, and forecasts occupancy trends.", specialties: ["Data Summarization", "Metric Validation", "Occupancy Forecasting"] },
  { id: 20, name: "Cy CRE Asset Manager", industry: "Real Estate", description: "Analyzes performance, validates data, and simulates growth with yield forecasting.", specialties: ["Performance Analysis", "Data Validation", "Yield Forecasting"] },

  // Legal (8 employees)
    { id: 21, name: "Cy Contract Analyst", industry: "Legal", description: "Parses clauses, identifies risks, and proposes revisions with outcome simulations.", specialties: ["Contract Analysis", "Risk Identification", "Legal Revisions"] },
  { id: 22, name: "Cy Litigation Analyst", industry: "Legal", description: "Extracts facts, validates documents, and predicts case outcomes.", specialties: ["Fact Extraction", "Document Validation", "Case Prediction"] },
  { id: 23, name: "Cy Corporate Lawyer", industry: "Legal", description: "Analyzes governance, validates compliance, and simulates regulatory outcomes.", specialties: ["Corporate Governance", "Compliance Validation", "Regulatory Simulation"] },
  { id: 24, name: "Cy Employment Lawyer", industry: "Legal", description: "Reviews compliance, proposes improvements, and simulates dispute outcomes.", specialties: ["Employment Compliance", "Policy Improvement", "Dispute Simulation"] },
  { id: 25, name: "Cy Legal Research Employee", industry: "Legal", description: "Extracts legal info, generates research, and forecasts legal trends.", specialties: ["Legal Research", "Case Law Analysis", "Legal Forecasting"] },
  { id: 26, name: "Cy RE Compliance Officer", industry: "Legal", description: "Reviews compliance, flags issues, and predicts compliance risks.", specialties: ["Compliance Review", "Issue Identification", "Risk Prediction"] },
  { id: 27, name: "Cy Regulatory Counsel", industry: "Legal", description: "Extracts requirements, validates compliance, and forecasts regulatory changes.", specialties: ["Regulatory Analysis", "Compliance Validation", "Change Forecasting"] },
  { id: 28, name: "Cy Regulatory Research Employee", industry: "Legal", description: "Researches regulatory info and predicts regulatory risks.", specialties: ["Regulatory Research", "Policy Analysis", "Risk Prediction"] },

  // Insurance (6 employees)
    { id: 29, name: "Cy Policy Compliance Officer", industry: "Insurance", description: "Extracts policy info, flags violations, and simulates compliance risk.", specialties: ["Policy Analysis", "Violation Detection", "Compliance Simulation"] },
  { id: 30, name: "Cy Underwriter", industry: "Insurance", description: "Analyzes risk, validates coverage, and simulates claim scenarios.", specialties: ["Risk Analysis", "Coverage Validation", "Claim Simulation"] },
  { id: 31, name: "Cy Ad Standards Compliance Employee", industry: "Insurance", description: "Reviews content, ensures compliance, and predicts compliance issues.", specialties: ["Content Review", "Compliance Assurance", "Issue Prediction"] },
  { id: 32, name: "Cy Claims Specialist", industry: "Insurance", description: "Extracts info, analyzes patterns, and predicts claim likelihoods.", specialties: ["Information Extraction", "Pattern Analysis", "Claim Prediction"] },
  { id: 33, name: "Cy Actuary", industry: "Insurance", description: "Analyzes data, validates models, and runs simulations to forecast exposure.", specialties: ["Actuarial Analysis", "Model Validation", "Exposure Forecasting"] },
  { id: 34, name: "Cy Claims Coordinator", industry: "Insurance", description: "Tracks claims, coordinates stakeholders, and forecasts processing times.", specialties: ["Claims Tracking", "Stakeholder Coordination", "Processing Forecasting"] },

  // Consulting (6 employees)
    { id: 41, name: "Cy Strategy Consultant", industry: "Consulting", description: "Extracts insights, critiques strategies, and simulates market entry.", specialties: ["Strategic Insights", "Strategy Critique", "Market Simulation"] },
  { id: 42, name: "Cy Management Consultant", industry: "Consulting", description: "Analyzes operations, proposes improvements, and simulates process changes.", specialties: ["Operations Analysis", "Process Improvement", "Change Simulation"] },
  { id: 43, name: "Cy Business Intelligence Analyst", industry: "Consulting", description: "Extracts business data, generates insights, and forecasts trends.", specialties: ["Business Intelligence", "Data Insights", "Trend Forecasting"] },
  { id: 44, name: "Cy Industry Knowledge Analyst", industry: "Consulting", description: "Extracts intelligence, critiques findings, and predicts industry shifts.", specialties: ["Industry Intelligence", "Analysis Critique", "Shift Prediction"] },
  { id: 45, name: "Cy Hedge Fund Analyst", industry: "Consulting", description: "Extracts financial data, analyzes risk/return, and simulates portfolios.", specialties: ["Financial Analysis", "Risk Assessment", "Portfolio Simulation"] },
  { id: 46, name: "Cy Venture Capital Analyst", industry: "Consulting", description: "Extracts startup data, evaluates potential, and simulates exit scenarios.", specialties: ["Startup Analysis", "Potential Evaluation", "Exit Simulation"] },

  // Marketing (6 employees)
  { id: 35, name: "Cy Marketing Data Analyst", industry: "Marketing", description: "Extracts campaign data, analyzes performance, and forecasts campaign ROI.", specialties: ["Campaign Analytics", "Performance Analysis", "ROI Forecasting"] },
  { id: 36, name: "Cy Digital Marketing Strategist", industry: "Marketing", description: "Analyzes channels, proposes improvements, and simulates channel performance.", specialties: ["Channel Analysis", "Strategy Improvement", "Performance Simulation"] },
  { id: 37, name: "Cy Campaign Performance Forecaster", industry: "Marketing", description: "Analyzes data, validates forecasts, and simulates campaigns.", specialties: ["Data Analysis", "Forecast Validation", "Campaign Simulation"] },
  { id: 38, name: "Cy Campaign Reporting Employee", industry: "Marketing", description: "Summarizes performance, generates reports, and forecasts trends.", specialties: ["Performance Reporting", "Report Generation", "Trend Forecasting"] },
  { id: 39, name: "Cy Marketing Research Employee", industry: "Marketing", description: "Extracts consumer data, generates insights, and predicts trends.", specialties: ["Consumer Research", "Insight Generation", "Trend Prediction"] },
  { id: 40, name: "Cy Campaign Ops Pilot", industry: "Marketing", description: "Tracks execution, optimizes workflow, and simulates timelines.", specialties: ["Execution Tracking", "Workflow Optimization", "Timeline Simulation"] },

  // Consulting (6 employees)
  { id: 41, name: "Cy Strategy Consultant", industry: "Consulting", description: "Extracts insights, critiques strategies, and simulates market entry.", specialties: ["Strategic Insights", "Strategy Critique", "Market Simulation"] },
  { id: 42, name: "Cy Management Consultant", industry: "Consulting", description: "Analyzes operations, proposes improvements, and simulates process changes.", specialties: ["Operations Analysis", "Process Improvement", "Change Simulation"] },
  { id: 43, name: "Cy Business Intelligence Analyst", industry: "Consulting", description: "Extracts business data, generates insights, and forecasts trends.", specialties: ["Business Intelligence", "Data Insights", "Trend Forecasting"] },
  { id: 44, name: "Cy Industry Knowledge Analyst", industry: "Consulting", description: "Extracts intelligence, critiques findings, and predicts industry shifts.", specialties: ["Industry Intelligence", "Analysis Critique", "Shift Prediction"] },
  { id: 45, name: "Cy Hedge Fund Analyst", industry: "Consulting", description: "Extracts financial data, analyzes risk/return, and simulates portfolios.", specialties: ["Financial Analysis", "Risk Assessment", "Portfolio Simulation"] },
  { id: 46, name: "Cy Venture Capital Analyst", industry: "Consulting", description: "Extracts startup data, evaluates potential, and simulates exit scenarios.", specialties: ["Startup Analysis", "Potential Evaluation", "Exit Simulation"] },

  // Business (9 employees)
  { id: 47, name: "Cy HR Analyst", industry: "Business", description: "Extracts HR data, analyzes trends, and simulates staffing changes.", specialties: ["HR Analytics", "Trend Analysis", "Staffing Simulation"] },
  { id: 48, name: "Cy Supply Chain Analyst", industry: "Business", description: "Analyzes efficiency, proposes improvements, and conducts cost simulations.", specialties: ["Efficiency Analysis", "Process Improvement", "Cost Simulation"] },
  { id: 49, name: "Cy Pricing Strategist", industry: "Business", description: "Extracts pricing data, analyzes competitiveness, and predicts market response.", specialties: ["Pricing Analysis", "Competitive Analysis", "Market Prediction"] },
  { id: 50, name: "Cy Business Operations Analyst", industry: "Business", description: "Analyzes operations, identifies inefficiencies, and optimizes business processes.", specialties: ["Operations Analysis", "Inefficiency Detection", "Process Optimization"] },
  { id: 51, name: "Cy Quality Assurance Specialist", industry: "Business", description: "Monitors quality standards, validates processes, and ensures compliance.", specialties: ["Quality Monitoring", "Process Validation", "Compliance Assurance"] },
  { id: 52, name: "Cy Performance Monitoring Specialist", industry: "Business", description: "Tracks KPIs, monitors performance, and provides strategic insights.", specialties: ["KPI Tracking", "Performance Monitoring", "Strategic Insights"] },
  { id: 53, name: "Cy Client Insights Employee", industry: "Business", description: "Analyzes behavior, generates insights, and predicts churn.", specialties: ["Behavior Analysis", "Insight Generation", "Churn Prediction"] },
  { id: 54, name: "Cy Revenue KPI Forecaster", industry: "Business", description: "Extracts revenue data, analyzes KPIs, and forecasts revenue.", specialties: ["Revenue Analysis", "KPI Analysis", "Revenue Forecasting"] },
  { id: 55, name: "Cy Financial Planner Modeling", industry: "Business", description: "Validates models, proposes changes, and simulates scenarios.", specialties: ["Model Validation", "Change Proposals", "Scenario Simulation"] },
];

const Solutions = () => {
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'business')

  useEffect(() => {
    const tabParam = searchParams.get('tab')
    if (tabParam && ['business', 'consulting', 'finance', 'insurance', 'legal', 'realestate', 'marketing'].includes(tabParam)) {
      setActiveTab(tabParam)
    }
  }, [searchParams])

  const tabs = [
    { id: 'business', label: 'Business' },
    { id: 'consulting', label: 'Consulting' },
    { id: 'finance', label: 'Finance' },
    { id: 'insurance', label: 'Insurance' },
    { id: 'legal', label: 'Legal' },
    { id: 'realestate', label: 'Real Estate & CRE' },
    { id: 'marketing', label: 'Marketing' }
  ]

  const solutionData = {
    business: {
      title: "Amplify Business Operations with AI-Powered Intelligence",
      readTime: "8 min read", 
      content: {
        intro: "Business operations teams struggle with data silos, inefficient processes, and the need for real-time insights across multiple departments. Traditional business intelligence often lacks the speed and depth needed for competitive advantage in today's fast-paced market. Cyrenza empowers business teams with 9 specialized AI Knowledge Workers that transform operations across all business functions.",
        amplification: "The Cyrenza platform transforms business operations by creating an intelligent ecosystem that connects all critical business functions. Rather than treating each department as an isolated unit, our system establishes seamless data flow and automated decision-making processes that work around the clock to optimize your entire organization. At the strategic level, Cyrenza continuously analyzes workforce data, identifies efficiency gaps, and predicts staffing needs across your organization. The platform simulates organizational changes before implementation, reducing costly trial-and-error approaches by an impressive 70%. The platform's supply chain intelligence continuously monitors vendor performance, predicts supply disruptions, and optimizes procurement strategies across your entire network, actively analyzing contracts and simulating cost scenarios to reduce operational expenses by up to 35%.\n\nCyrenza's revenue optimization capabilities analyze market conditions, competitor pricing, and customer behavior patterns to optimize pricing models across all product lines and services. The system simulates market responses to price changes, helping businesses increase profit margins by 15-25% while finding the optimal balance between value delivery and profitability. The platform's quality and compliance systems monitor all processes in real-time, detect anomalies, and ensure compliance standards are maintained across every department. It predicts potential issues before they occur, reducing quality incidents by 60% while maintaining strict regulatory compliance, ensuring problems are solved before they become expensive failures that could impact your entire operation.",
        results: "Organizations using Cyrenza's Business AI Knowledge Workers report 40% faster decision-making, 30% reduction in operational costs, and 50% improvement in process efficiency within the first 90 days."
      }
    },
    consulting: {
      title: "Accelerate Consulting Excellence with AI Knowledge Workers",
      readTime: "7 min read",
      content: {
        intro: "Consulting firms face increasing pressure to deliver faster insights, more accurate analyses, and innovative solutions while managing multiple client projects simultaneously. Traditional research and analysis methods often can't keep pace with client expectations and competitive pressures. Cyrenza transforms consulting practices with 6 specialized AI Knowledge Workers that accelerate research, enhance analysis quality, and deliver exceptional client value.",
        amplification: "The Cyrenza platform revolutionizes consulting practices by creating an integrated intelligence system that processes vast amounts of market data, competitive intelligence, and industry trends in real-time. This comprehensive system generates strategic analyses, market entry strategies, and competitive positioning recommendations with 95% accuracy, enabling consulting firms to deliver insights at unprecedented speed and scale. The platform's management and operations capabilities analyze client operations holistically, identifying inefficiencies and optimization opportunities across entire business ecosystems while simulating process changes and developing implementation roadmaps that reduce client operational costs by 20-40%.\n\nCyrenza transforms raw client data into actionable business intelligence through advanced predictive modeling and automated dashboard generation, identifying hidden patterns and opportunities that traditional analysis might miss to increase client revenue potential by 25%. The platform's investment and financial advisory capabilities evaluate opportunities, perform comprehensive due diligence, and create sophisticated financial models across multiple scenarios. Cyrenza simulates market conditions, assesses risks systematically, and provides investment recommendations with institutional-grade accuracy, enabling consulting firms to offer comprehensive advisory services with confidence and precision.",
        results: "Consulting firms using Cyrenza report 60% faster project delivery, 45% improvement in client satisfaction scores, and 35% increase in project profitability through enhanced efficiency and accuracy."
      }
    },
    finance: {
      title: "Transform Finance Operations with AI-Driven Analysis",
      readTime: "9 min read",
      content: {
        intro: "Finance teams are overwhelmed by complex regulations, massive data volumes, and the demand for real-time financial insights. Traditional financial analysis often lacks the speed and accuracy needed for modern business decisions, while regulatory compliance becomes increasingly complex. Cyrenza revolutionizes finance with 12 specialized AI Knowledge Workers that automate complex calculations, predict market trends, and ensure regulatory compliance.",
        amplification: "The Cyrenza platform transforms financial operations through an integrated system that processes financial statements, validates calculations, and generates comprehensive reports with 99.9% accuracy. The platform automates month-end closings, detects discrepancies in real-time, and ensures GAAP compliance across all financial processes, reducing reporting time by 75%. Cyrenza's risk management and compliance capabilities continuously monitor financial controls across the entire organization, assess compliance risks systematically, and simulate stress scenarios to predict potential vulnerabilities, reducing compliance violations by 85% and audit findings by 70%.\n\nThe platform's treasury and cash flow optimization systems analyze cash flows across all business units, optimize liquidity management strategies, and predict funding needs with precision, improving cash efficiency by 30-45%. Cyrenza's investment analysis and portfolio management capabilities evaluate opportunities systematically, create sophisticated valuation models, and simulate multiple market scenarios simultaneously with institutional-grade precision. The platform's tax strategy and planning system analyzes complex tax regulations across multiple jurisdictions, optimizes tax strategies holistically, and simulates tax implications of business decisions before implementation, reducing tax liability by 15-25% while maintaining full regulatory compliance.",
        results: "Finance teams using Cyrenza achieve 80% faster financial close processes, 90% reduction in manual errors, 50% improvement in forecast accuracy, and 100% regulatory compliance rates."
      }
    },
    insurance: {
      title: "Revolutionize Insurance Operations with AI Specialists", 
      readTime: "7 min read",
      content: {
        intro: "Insurance companies face increasing claims complexity, evolving regulatory requirements, and the need for accurate risk assessment while maintaining customer satisfaction. Traditional underwriting and claims processing often lack the precision and speed needed for competitive advantage. Cyrenza empowers insurance teams with 6 specialized AI Knowledge Workers that streamline operations, improve risk assessment, and enhance customer service delivery.",
        amplification: "The Cyrenza platform revolutionizes insurance operations through intelligent underwriting and risk assessment systems that analyze risk profiles, process applications, and make coverage decisions in real-time. The platform evaluates complex risk factors systematically, predicts claim probabilities with precision, and optimizes pricing strategies across all product lines, improving underwriting accuracy by 65% while reducing processing time by 80%. Cyrenza's claims processing and investigation capabilities streamline entire claims workflows, detect fraud patterns automatically, and coordinate seamlessly with all stakeholders, reducing claims processing time by 70% and fraud losses by 45%.\n\nThe platform's compliance and regulatory management system continuously monitors regulatory changes across all jurisdictions, ensures policy compliance organization-wide, and validates marketing materials automatically. Cyrenza predicts regulatory risks before they impact operations and automates compliance reporting processes while maintaining adherence to industry standards. The platform's actuarial analysis and modeling capabilities analyze vast amounts of historical data, create sophisticated predictive models, and simulate complex risk scenarios across multiple variables, calculating reserves accurately and setting optimal premium rates to improve pricing accuracy by 40% while ensuring long-term profitability.",
        results: "Insurance companies using Cyrenza report 60% faster claims processing, 35% reduction in operational costs, 50% improvement in customer satisfaction, and 25% increase in underwriting profitability."
      }
    },
    legal: {
      title: "Enhance Legal Practice with AI-Powered Expertise",
      readTime: "8 min read",
      content: {
        intro: "Legal professionals struggle with document review, case research, compliance monitoring, and client communication while managing heavy caseloads and tight deadlines. Traditional legal research and document analysis often lack the thoroughness and efficiency needed for modern practice. Cyrenza transforms legal practice with 8 specialized AI Knowledge Workers that accelerate document review, enhance research quality, and improve client outcomes.",
        amplification: "The Cyrenza platform transforms legal practice through comprehensive contract analysis and risk assessment systems that review agreements systematically, identify risk clauses automatically, and propose revisions with legal precision. The platform analyzes employment contracts, NDAs, and commercial agreements across the entire organization, detecting potential issues and suggesting improvements that reduce contract disputes by 60%. Cyrenza's litigation support and case management capabilities process discovery documents at scale, extract key facts systematically, and predict case outcomes based on comprehensive legal precedent analysis, reducing document review time by 85% while significantly improving case preparation quality.\n\nThe platform's corporate legal and governance systems analyze governance documents, M&A contracts, and regulatory filings comprehensively across all business units, ensuring compliance with corporate law and reducing legal risks by 50% through proactive risk management. Cyrenza's employment law and HR compliance capabilities review HR policies and workplace procedures organization-wide, predicting dispute outcomes and recommending policy improvements that reduce employment-related legal issues by 70%. The platform's legal research and regulatory intelligence system continuously analyzes case law, monitors regulatory changes across all relevant jurisdictions, tracks legal precedents, and predicts regulatory shifts before they occur, ensuring ongoing compliance across all practice areas.",
        results: "Law firms using Cyrenza achieve 75% faster document review, 90% improvement in legal research efficiency, 40% reduction in case preparation time, and 55% increase in billable hour utilization."
      }
    },
    realestate: {
      title: "Optimize Real Estate Operations with AI Intelligence",
      readTime: "8 min read", 
      content: {
        intro: "Real estate professionals face complex market analysis, property valuation challenges, and the need for accurate investment decisions while managing multiple properties and clients. Traditional property analysis often lacks the depth and speed needed for competitive advantage in dynamic markets. Cyrenza empowers real estate teams with 8 specialized AI Knowledge Workers that optimize portfolios, predict market trends, and maximize property returns.",
        amplification: "The Cyrenza platform optimizes real estate operations through comprehensive asset management and portfolio optimization systems that analyze property performance across entire portfolios, optimize rent rolls systematically, and maximize NOI through data-driven strategies. The platform evaluates lease agreements continuously, predicts tenant behavior patterns, and simulates market scenarios to increase property values by 20-35%. Cyrenza's property operations and management capabilities streamline all operational processes, coordinate maintenance activities intelligently, and optimize tenant relations across all properties, predicting maintenance needs before issues arise and reducing operational costs by 25% while improving tenant satisfaction.\n\nThe platform's leasing and revenue optimization systems analyze market rates continuously, screen tenants comprehensively, and optimize lease terms across all properties simultaneously, maximizing revenue while minimizing vacancy periods. Cyrenza's investment analysis and development capabilities evaluate acquisition opportunities systematically, analyze feasibility studies comprehensively, and optimize development projects from conception to completion with institutional-grade accuracy. The platform's market intelligence and valuation systems analyze market trends continuously, monitor demographic shifts systematically, validate property valuations automatically, and predict price movements to inform strategic investment decisions across entire real estate portfolios.",
        results: "Real estate firms using Cyrenza report 45% improvement in investment returns, 60% faster property analysis, 30% reduction in vacancy rates, and 50% more accurate market predictions."
      }
    },
    marketing: {
      title: "Amplify Marketing Impact with AI-Driven Insights",
      readTime: "7 min read",
      content: {
        intro: "Marketing teams face the challenge of analyzing multiple data sources, optimizing campaigns across channels, and demonstrating ROI while managing tight budgets and timelines. Traditional marketing analysis often lacks the depth and speed needed for competitive advantage in rapidly evolving digital landscapes. Cyrenza empowers marketing teams with 6 specialized AI Knowledge Workers that provide real-time insights, optimize campaign performance, and drive measurable marketing results.",
        amplification: "The Cyrenza platform revolutionizes marketing operations through comprehensive campaign performance and analytics systems that process multi-channel campaign data simultaneously, identify optimization opportunities in real-time, and predict campaign outcomes with precision. The platform analyzes customer journeys holistically, evaluates attribution models across all touchpoints, and identifies conversion patterns to improve ROI by 40-60%. Cyrenza's digital strategy and channel optimization capabilities analyze channel performance across all marketing channels, optimize media spend allocation dynamically, simulate multiple campaign scenarios simultaneously, and recommend budget reallocation strategies to maximize reach and engagement.\n\nThe platform's market research and consumer insights systems analyze consumer behavior comprehensively, monitor market trends continuously, and evaluate competitive landscapes in real-time, processing survey data and social listening insights to identify emerging opportunities and predict market shifts with 85% accuracy. Cyrenza's campaign operations and execution capabilities streamline all marketing workflows, coordinate cross-functional teams seamlessly, optimize campaign timelines across all marketing initiatives, automate routine tasks, and ensure campaign deliverables are met on time and within budget through intelligent project management and resource allocation.",
        results: "Marketing teams using Cyrenza achieve 55% improvement in campaign ROI, 70% faster campaign optimization, 40% better audience targeting accuracy, and 65% reduction in campaign setup time."
      }
    }
  }

  const currentSolution = solutionData[activeTab as keyof typeof solutionData]
  
  // Map tab IDs to industry names
  const tabToIndustryMap: Record<string, string> = {
    'business': 'Business',
    'consulting': 'Consulting', 
    'finance': 'Finance',
    'insurance': 'Insurance',
    'legal': 'Legal',
    'realestate': 'Real Estate',
    'marketing': 'Marketing'
  }
  
  // Get AI employees for the current industry
  const currentEmployees = aiEmployees.filter(employee => employee.industry === tabToIndustryMap[activeTab])

  const solutionsSEO = getPageSEO('solutions');

  return (
    <div className="min-h-screen bg-white">
      <SEO {...solutionsSEO} />
      {/* Navigation Header */}
      <LandingHeader />
      
      {/* Header Section */}
      <div className="w-full py-16 bg-white">
        <div className="container px-4 max-w-6xl">
          <div className="text-left mb-12">
            <h1 className="heading-primary text-black mb-4">
              AI {tabs.find(t => t.id === activeTab)?.label} Solutions
            </h1>
            <p className="text-body-large text-secondary-content max-w-3xl">
              {(() => {
                const industryDescriptions = {
                  business: "Optimize your business operations with AI employees that streamline HR, supply chain, pricing strategy, and performance monitoring. Drive operational excellence with intelligent automation and data-driven insights.",
                  consulting: "Accelerate your consulting practice with AI employees specializing in strategy, market intelligence, and client insights. Deliver faster, more accurate analyses while focusing on high-value strategic thinking.",
                  finance: "Transform your financial operations with AI employees handling accounting, risk management, investment analysis, and regulatory compliance. Achieve precision, speed, and regulatory adherence at enterprise scale.",
                  insurance: "Revolutionize your insurance operations with AI employees managing underwriting, claims processing, actuarial analysis, and compliance. Improve accuracy, reduce processing time, and enhance customer satisfaction.",
                  legal: "Enhance your legal practice with AI employees specializing in contract analysis, litigation support, legal research, and compliance monitoring. Accelerate document review and improve case outcomes.",
                  realestate: "Optimize your real estate operations with AI employees managing asset portfolios, market analysis, property valuation, and investment decisions. Maximize returns with intelligent property intelligence.",
                  marketing: "Amplify your marketing impact with AI employees analyzing campaign performance, optimizing digital strategies, and providing consumer insights. Drive measurable results across all marketing channels."
                };
                return industryDescriptions[activeTab as keyof typeof industryDescriptions] || industryDescriptions.business;
              })()}
            </p>
          </div>

          {/* Industry Tabs */}
          <div className="mb-12">
            <div className="flex flex-wrap justify-start gap-8 border-b border-gray-200">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-body-small transition-all duration-200 relative ${
                    activeTab === tab.id
                      ? 'text-black font-medium'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Solution Content */}
      <div className="w-full pb-20">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Solution Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-normal text-black mb-4 tracking-tighter">
              {currentSolution.title}
            </h2>

            {/* Featured Image */}
            <div className="w-full h-64 bg-gradient-to-r from-gray-50 to-gray-100 flex items-center justify-center mb-8">
              <div className="text-center">
                <img 
                  src={cyrenzaLogo} 
                  alt="Cyrenza Logo" 
                  className="w-16 h-16 mx-auto"
                />
              </div>
            </div>
          </div>

          {/* Solution Content */}
          <div className="max-w-none mb-12">
            <p className="text-body-medium text-primary-content mb-10 leading-relaxed">
              {currentSolution.content.intro}
            </p>

            {/* Amplification Details */}
            {currentSolution.content.amplification && (
              <div className="mt-12 mb-10">
                <h3 className="heading-tertiary text-black mb-8">
                  How Our AI Knowledge Workers Amplify Your {tabs.find(t => t.id === activeTab)?.label} Operations
                </h3>
                
                <div className="space-y-6">
                  {Array.isArray(currentSolution.content.amplification) ? (
                    currentSolution.content.amplification.map((item, index) => (
                      <div key={index}>
                        <p className="text-body-medium text-primary-content leading-relaxed">
                          <strong className="text-black font-medium">{item.title}:</strong> {item.description}
                        </p>
                      </div>
                    ))
                  ) : (
                    currentSolution.content.amplification.split('\n\n').map((paragraph, index) => (
                      <p key={index} className="text-body-medium text-primary-content leading-relaxed">
                        {paragraph}
                      </p>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Results */}
            {currentSolution.content.results && (
              <p className="text-body-medium text-primary-content mt-10 leading-relaxed">
                {currentSolution.content.results}
              </p>
            )}

            {/* Industry-Specific Image */}
            {activeTab === 'business' && (
              <div className="mt-12 mb-8">
                <div className="grid md:grid-cols-2 gap-1">
                {/* Business Image */}
                <div className="relative w-full h-[36rem] overflow-hidden">
                  <img 
                    src="/images/Business.jpeg"
                    alt="Business Operations"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20"></div>
                </div>                  {/* Business Card */}
                  <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
                    {/* Content for Business Card */}
                    <div className="mb-4 flex-1">
                      <h3 className="heading-secondary text-black mb-4">
                        Transform Your Business Operations
                      </h3>
                      <p className="text-body-medium text-gray-700">
                        Cyrenza's AI-powered platform connects all critical business functions into one intelligent ecosystem. From workforce optimization to supply chain management, our system works around the clock to drive operational excellence and strategic growth.
                      </p>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        9 AI Specialists
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        24/7 Operations
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        70% Efficiency Gain
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Finance Image and Card */}
            {activeTab === 'finance' && (
              <div className="mt-12 mb-8">
                <div className="grid md:grid-cols-2 gap-1">
                  {/* Finance Image */}
                  <div className="relative w-full h-[36rem] overflow-hidden">
                    <img 
                      src="/images/Finance.jpeg"
                      alt="Finance Operations"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20"></div>
                  </div>
                  
                  {/* Finance Card */}
                  <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
                    <div className="mb-4 flex-1">
                      <h3 className="heading-secondary text-black mb-4">
                        Advanced Financial Intelligence
                      </h3>
                      <p className="text-body-medium text-gray-700">
                        Transform your financial operations with AI-powered analysis, forecasting, and risk management. Our specialized team provides comprehensive financial intelligence across all critical areas.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        12 AI Specialists
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Real-time Analysis
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Risk Management
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Consulting Image and Card */}
            {activeTab === 'consulting' && (
              <div className="mt-12 mb-8">
                <div className="grid md:grid-cols-2 gap-1">
                  {/* Consulting Image */}
                  <div className="relative w-full h-[36rem] overflow-hidden">
                    <img 
                      src="/images/Consulting.jpeg"
                      alt="Consulting Services"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20"></div>
                  </div>
                  
                  {/* Consulting Card */}
                  <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
                    <div className="mb-4 flex-1">
                      <h3 className="heading-secondary text-black mb-4">
                        Strategic Consulting Excellence
                      </h3>
                      <p className="text-body-medium text-gray-700">
                        Elevate your strategic initiatives with AI-powered consulting expertise. Our team provides deep industry insights, competitive analysis, and strategic recommendations.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        6 AI Specialists
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Strategic Planning
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Market Analysis
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Insurance Image and Card */}
            {activeTab === 'insurance' && (
              <div className="mt-12 mb-8">
                <div className="grid md:grid-cols-2 gap-1">
                  {/* Insurance Image */}
                  <div className="relative w-full h-[36rem] overflow-hidden">
                    <img 
                      src="/images/Insurance.jpeg"
                      alt="Insurance Operations"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20"></div>
                  </div>
                  
                  {/* Insurance Card */}
                  <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
                    <div className="mb-4 flex-1">
                      <h3 className="heading-secondary text-black mb-4">
                        Comprehensive Insurance Solutions
                      </h3>
                      <p className="text-body-medium text-gray-700">
                        Streamline your insurance operations with AI-powered underwriting, claims processing, and risk assessment. Our team ensures compliance and optimal coverage decisions.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        6 AI Specialists
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Risk Assessment
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Claims Processing
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Legal Image and Card */}
            {activeTab === 'legal' && (
              <div className="mt-12 mb-8">
                <div className="grid md:grid-cols-2 gap-1">
                  {/* Legal Image */}
                  <div className="relative w-full h-[36rem] overflow-hidden">
                    <img 
                      src="/images/Law:Legal.jpeg"
                      alt="Legal Services"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20"></div>
                  </div>
                  
                  {/* Legal Card */}
                  <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
                    <div className="mb-4 flex-1">
                      <h3 className="heading-secondary text-black mb-4">
                        Legal Intelligence & Compliance
                      </h3>
                      <p className="text-body-medium text-gray-700">
                        Navigate complex legal landscapes with AI-powered contract analysis, compliance monitoring, and regulatory intelligence. Our team ensures legal precision and risk mitigation.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        8 AI Specialists
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Contract Analysis
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Compliance Monitoring
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Real Estate Image and Card */}
            {activeTab === 'realestate' && (
              <div className="mt-12 mb-8">
                <div className="grid md:grid-cols-2 gap-1">
                  {/* Real Estate Image */}
                  <div className="relative w-full h-[36rem] overflow-hidden">
                    <img 
                      src="/images/RealEstate.jpeg"
                      alt="Real Estate Operations"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20"></div>
                  </div>
                  
                  {/* Real Estate Card */}
                  <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
                    <div className="mb-4 flex-1">
                      <h3 className="heading-secondary text-black mb-4">
                        Real Estate & CRE Excellence
                      </h3>
                      <p className="text-body-medium text-gray-700">
                        Optimize your real estate portfolio with AI-powered market analysis, property valuation, and investment insights. Our team delivers comprehensive CRE intelligence and management.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        8 AI Specialists
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Market Analysis
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Portfolio Management
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Marketing Image and Card */}
            {activeTab === 'marketing' && (
              <div className="mt-12 mb-8">
                <div className="grid md:grid-cols-2 gap-1">
                  {/* Marketing Image */}
                  <div className="relative w-full h-[36rem] overflow-hidden">
                    <img 
                      src="/images/Marketing.jpeg"
                      alt="Marketing Operations"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20"></div>
                  </div>
                  
                  {/* Marketing Card */}
                  <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
                    <div className="mb-4 flex-1">
                      <h3 className="heading-secondary text-black mb-4">
                        Marketing Intelligence & ROI
                      </h3>
                      <p className="text-body-medium text-gray-700">
                        Accelerate your marketing performance with AI-powered campaign optimization, audience insights, and ROI forecasting. Our team maximizes marketing effectiveness across all channels.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        6 AI Specialists
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        Campaign Optimization
                      </span>
                      <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                        ROI Forecasting
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* AI Employees Grid */}
          {currentEmployees.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-200 mb-12">
              <div className="mb-8">
                <h3 className="heading-tertiary text-black mb-3">
                  Meet Your AI {tabs.find(t => t.id === activeTab)?.label} Team
                </h3>
                <p className="text-body-medium text-secondary-content">
                  Specialized AI employees designed to handle your {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} operations with expertise and precision.
                </p>
              </div>

              <Carousel
                opts={{
                  align: "start",
                  loop: false,
                }}
                className="w-full max-w-full"
              >
                {/* Navigation Buttons - Top Right */}
                <div className="flex items-center gap-2 justify-end mb-4">
                  <CarouselPrevious className="relative top-0 left-0 translate-y-0 h-8 w-8 rounded-none border-gray-300" />
                  <CarouselNext className="relative top-0 left-0 translate-y-0 h-8 w-8 rounded-none border-gray-300" />
                </div>

                <CarouselContent className="-ml-1">
                  {currentEmployees.map((employee) => (
                    <CarouselItem key={employee.id} className="pl-1 basis-full md:basis-1/2">
                      <div
                        className="relative p-4 border h-48 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] transition-all duration-300 hover:shadow-lg cursor-pointer rounded-none"
                      >
                        {/* Industry Badge */}
                        <div className="flex items-start justify-between mb-3">
                          <Badge variant="outline" className="text-body-small text-black border-white bg-white">
                            {employee.industry.toUpperCase()}
                          </Badge>
                        </div>

                        {/* Employee Info */}
                        <div className="mb-3 flex-1">
                          <h3 className="heading-quaternary text-black mb-1">
                            {employee.name}
                          </h3>
                          <p className="text-body-small text-gray-700 line-clamp-3">
                            {employee.description}
                          </p>
                        </div>

                        {/* Specialties */}
                        <div className="flex flex-wrap gap-1 mt-auto">
                          {employee.specialties.slice(0, 3).map((specialty, index) => (
                            <span
                              key={index}
                              className="px-2 py-0.5 text-caption bg-white text-gray-600 border border-white"
                            >
                              {specialty}
                            </span>
                          ))}
                        </div>

                        {/* Subtle gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent pointer-events-none" />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>
          )}

          {/* Solution Navigation */}
          <div className="mt-16 pt-12 border-t border-gray-200">
            <div className="mb-8">
              <h3 className="heading-tertiary text-black mb-3">
                Explore Other Industry Solutions
              </h3>
              <p className="text-body-medium text-secondary-content">
                Discover how Cyrenza transforms operations across different industries with specialized AI Knowledge Workers.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {tabs.filter(tab => tab.id !== activeTab).map((tab) => {
                const getIndustryHoverColor = (industryId: string) => {
                  switch (industryId) {
                    case 'business':
                      return '#E1B84B' // Lively Mustard
                    case 'consulting':
                      return '#E67E22' // Vibrant Orange
                    case 'finance':
                      return '#1E4E8C' // Bright Navy
                    case 'insurance':
                      return '#A5A249' // Golden Olive
                    case 'legal':
                      return '#2E8B57' // Sea Green
                    case 'realestate':
                      return '#3B7A57' // Vibrant Forest Green
                    case 'marketing':
                      return '#B22222' // Fire Brick Red
                    default:
                      return '#F5F5F5'
                  }
                }

                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group p-4 bg-[#F5F5F5] border border-[#F5F5F5] transition-all duration-200 text-left"
                    onMouseEnter={(e) => {
                      const hoverColor = getIndustryHoverColor(tab.id);
                      e.currentTarget.style.backgroundColor = hoverColor;
                      e.currentTarget.style.borderColor = hoverColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#F5F5F5';
                      e.currentTarget.style.borderColor = '#F5F5F5';
                    }}
                  >
                    <div className="flex flex-col h-full">
                      <h4 className="heading-quaternary text-black mb-2 group-hover:text-white transition-colors duration-200">
                        {tab.label}
                      </h4>
                      <p className="text-caption text-secondary-content group-hover:text-white transition-colors duration-200">
                        {tab.id === 'business' && '9 AI Specialists'}
                        {tab.id === 'consulting' && '6 AI Specialists'}
                        {tab.id === 'finance' && '12 AI Specialists'}
                        {tab.id === 'insurance' && '6 AI Specialists'}
                        {tab.id === 'legal' && '8 AI Specialists'}
                        {tab.id === 'realestate' && '8 AI Specialists'}
                        {tab.id === 'marketing' && '6 AI Specialists'}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-left pt-8">
            <TalkToSalesButtonCompact href="/contact/sales" />
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  )
}

export default Solutions
