"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component
interface StackedCardProps {
  number: string;
  title: string;
  description: string;
  index: number;
  totalCards: number;
}

const StackedCard = ({ number, title, description, index, totalCards }: StackedCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.92, 1, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.4, 1, 1, 1, 0.4]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [40, 0, 0, 0, -40]);

  return (
    <motion.div 
      ref={cardRef}
      style={{ opacity, scale, y }}
      className="w-full py-4"
    >
      <div className="min-h-[24rem] md:min-h-[28rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 
            className="mt-4 text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const FinancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that builds DCFs,<br />
                <span className="text-gray-400">not summaries</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#059669' }}
              >
                10 Knowledge Workers engineered for institutional-grade financial analysis. From WACC calculations to QofE bridges, they produce work product your investment committee has actually seen before.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What These Agents Actually Do */}
      <section id="workflows" className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What These Agents<br />
              <span className="text-gray-400">Actually Do</span>
            </h2>
          </div>

          <div>
            <StackedCard
              number="01"
              title="Valuation & Deal Analysis"
              description="Full DCF, comp analysis, precedent transactions, and LBO modeling with detailed revenue builds, margin projections, and terminal value calculations. Every model includes sensitivity tables, return analysis, and adjustment documentation."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Due Diligence & Transaction Support"
              description="Quality of Earnings analysis with full EBITDA bridge construction, pro forma normalization, and accounting policy review. Systematic data room parsing, earnout probability modeling, and ASC 805 fair value treatment."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Credit & Risk Assessment"
              description="Internal credit ratings mapped to probability-of-default ranges across business, financial, and structural risk. Covenant structuring, cash flow waterfall analysis, and debt service coverage modeling."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="FP&A & Forecasting"
              description="Variance decomposition by volume, price, mix, and timing with root cause analysis. Driver-based budgeting, rolling 12–18 month forecasts, and flash reports within days of period close."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Portfolio Intelligence"
              description="Brinson performance attribution and factor-based return decomposition across market, size, value, momentum, and quality. Multi-methodology VaR with stress testing against historical and hypothetical scenarios."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Finance Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Finance Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Domain-Tuned Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Domain-Tuned<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                SEC filings are weighted as binding authority (confidence floor 0.95). Equity research reports are treated as persuasive, not definitive (confidence floor 0.60, corroboration required). Financial statement data older than 5 years is deprioritized. The system understands that DCF means discounted cash flow, and that NPV, IRR, and WACC are related but distinct concepts.
              </p>
            </div>
            {/* Industry-Standard Taxonomies */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Industry-Standard<br />
                <span className="text-gray-400">Taxonomies</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Organized around real classification systems: GICS sectors, SEC filing types (10-K, 10-Q, 8-K, DEF 14A, S-1, 13F), NAICS codes, and financial industry groups — Investment Banking, Asset Management, Private Equity, Venture Capital, Hedge Funds, Commercial Banking, FP&A, Treasury.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Finance</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                These agents cannot execute trades, modify financial statements, approve transactions, or delete audit logs. Human review required above $50,000. Multiple valuation methods mandatory before any conclusion. If MNPI is detected, the system immediately escalates to compliance. All analyses carry a 7-year audit retention.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-16">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Integrations
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1">
            {[
              { name: 'Gmail', domain: 'gmail.com', logo: '/Logos/gmail.svg', category: 'Google Workspace', description: 'Agents monitor deal correspondence, extract key terms from client emails, and draft responses for deal teams.', tags: ['Email', 'Communication'] },
              { name: 'Google Drive', domain: 'drive.google.com', logo: '/Logos/drive.svg', category: 'Google Workspace', description: 'Agents retrieve and organize financial models, pitch books, and deal documents for cross-team analysis.', tags: ['Cloud Storage', 'Collaboration'] },
              { name: 'Google Docs', domain: 'docs.google.com', logo: '/Logos/google-docs.png', category: 'Google Workspace', description: 'Agents draft investment memos, summarize diligence findings, and prepare committee materials collaboratively.', tags: ['Documents', 'Collaboration'] },
              { name: 'Google Sheets', domain: 'sheets.google.com', logo: '/Logos/google-sheets.png', category: 'Google Workspace', description: 'Agents build portfolio trackers, reconcile financial data, and generate real-time valuation summaries.', tags: ['Spreadsheets', 'Analysis'] },
              { name: 'Google Calendar', domain: 'calendar.google.com', logo: '/Logos/google-calendar.png', category: 'Google Workspace', description: 'Agents schedule earnings calls, set deal milestone reminders, and coordinate investor meeting logistics.', tags: ['Scheduling', 'Calendar'] },
              { name: 'Google Slides', domain: 'slides.google.com', logo: '/Logos/google-slides.png', category: 'Google Workspace', description: 'Agents assemble pitch decks, format investor presentations, and update quarterly review materials.', tags: ['Presentations', 'Decks'] },
              { name: 'Microsoft Word', domain: 'microsoft.com', logo: '/Logos/microsoft-word.svg', category: 'Microsoft 365', description: 'Agents draft engagement letters, format investment memos, and prepare regulatory compliance reports.', tags: ['Documents', 'Reports'] },
              { name: 'Microsoft Excel', domain: 'microsoft.com', logo: '/Logos/microsoft-excel.svg', category: 'Microsoft 365', description: 'Agents build and iterate on DCF models, LBO analyses, and multi-scenario valuation workbooks.', tags: ['Modeling', 'Analysis'] },
              { name: 'Microsoft PowerPoint', domain: 'microsoft.com', logo: '/Logos/microsoft-powerpoint.svg', category: 'Microsoft 365', description: 'Agents compile CIMs, structure pitch books, and format board-ready presentations.', tags: ['Presentations', 'Pitch Books'] },
              { name: 'Microsoft Outlook', domain: 'outlook.com', logo: '/Logos/microsoft-outlook.svg', category: 'Microsoft 365', description: 'Agents manage deal communication threads, calendar invites, and priority email triage for bankers.', tags: ['Email', 'Calendar'] },
              { name: 'Microsoft SharePoint', domain: 'sharepoint.com', logo: '/Logos/microsoft-sharepoint.svg', category: 'Microsoft 365', description: 'Agents index deal room documents, surface compliance records, and maintain audit trail libraries.', tags: ['Document Mgmt', 'Compliance'] },
              { name: 'Microsoft Teams', domain: 'teams.microsoft.com', logo: '/Logos/microsoft-teams.svg', category: 'Microsoft 365', description: 'Agents facilitate deal team standups, join client calls for note-taking, and route cross-desk updates.', tags: ['Collaboration', 'Meetings'] },
              { name: 'Microsoft OneDrive', domain: 'onedrive.com', logo: '/Logos/microsoft-onedrive.svg', category: 'Microsoft 365', description: 'Agents sync work-in-progress models and draft deliverables across devices for on-the-go access.', tags: ['Cloud Storage', 'Sync'] },
              { name: 'Slack', domain: 'slack.com', category: 'Communication', description: 'Agents post real-time market updates, route deal alerts, and summarize channel activity for deal teams.', tags: ['Messaging', 'Channels'] },
              { name: 'Salesforce', domain: 'salesforce.com', logo: '/Logos/salesforce.svg', category: 'CRM', description: 'Agents track deal origination, update pipeline stages, and surface relationship insights for coverage teams.', tags: ['CRM', 'Pipeline'] },
              { name: 'Stripe', domain: 'stripe.com', category: 'Payments', description: 'Agents pull payment data and revenue metrics to monitor portfolio company performance in real time.', tags: ['Payments', 'Revenue'] },
              { name: 'Notion', domain: 'notion.so', category: 'Knowledge Management', description: 'Agents maintain deal process wikis, update investment playbooks, and curate team knowledge bases.', tags: ['Wiki', 'Knowledge Base'] },
              { name: 'Airtable', domain: 'airtable.com', logo: '/Logos/airtable.svg', category: 'Data Management', description: 'Agents manage deal tracking databases, update pipeline views, and build portfolio monitoring dashboards.', tags: ['Databases', 'Tracking'] },
              { name: 'QuickBooks', domain: 'quickbooks.intuit.com', category: 'Accounting', description: 'Agents pull small business financials during diligence, flag anomalies, and reconcile transaction records.', tags: ['Accounting', 'Bookkeeping'] },
              { name: 'Xero', domain: 'xero.com', category: 'Accounting', description: 'Agents extract cloud accounting data for financial statement analysis and cross-period reconciliation.', tags: ['Accounting', 'Cloud'] },
              { name: 'FreshBooks', domain: 'freshbooks.com', category: 'Accounting', description: 'Agents aggregate invoicing and expense data for audit preparation and compliance review workflows.', tags: ['Invoicing', 'Expenses'] },
              { name: 'Plaid', domain: 'plaid.com', category: 'Banking', description: 'Agents connect bank accounts, aggregate transaction histories, and enrich financial analysis with live data.', tags: ['Banking API', 'Transactions'] },
              { name: 'Expensify', domain: 'expensify.com', category: 'Expense Management', description: 'Agents process expense reports, flag policy violations, and compile spend analytics for finance teams.', tags: ['Expenses', 'Compliance'] },
              { name: 'Bill.com', domain: 'bill.com', category: 'AP/AR', description: 'Agents automate AP approval routing, track payment status, and surface cash flow insights.', tags: ['AP Automation', 'Payments'] },
              { name: 'NetSuite', domain: 'netsuite.com', category: 'ERP', description: 'Agents pull consolidated financials across entities, generate reports, and flag variance anomalies.', tags: ['Cloud ERP', 'Consolidation'] },
              { name: 'Chargebee', domain: 'chargebee.com', category: 'Billing', description: 'Agents monitor subscription billing, reconcile revenue recognition, and track SaaS portfolio metrics.', tags: ['Subscriptions', 'Revenue'] },
              { name: 'Brex', domain: 'brex.com', category: 'Corporate Cards', description: 'Agents track corporate card spend in real time, enforce policy controls, and compile expense reports.', tags: ['Corp Cards', 'Spend Mgmt'] },
              { name: 'Ramp', domain: 'ramp.com', category: 'Corporate Cards', description: 'Agents surface savings opportunities, automate expense categorization, and generate spend intelligence.', tags: ['Expenses', 'Automation'] },
              { name: 'Carta', domain: 'carta.com', category: 'Equity Management', description: 'Agents pull cap table data, track 409A valuation changes, and model equity plan scenarios.', tags: ['Cap Table', 'Valuations'] },
              { name: 'Workday', domain: 'workday.com', category: 'HCM & Finance', description: 'Agents extract workforce cost data, analyze headcount trends, and support financial planning cycles.', tags: ['HCM', 'Cost Analysis'] },
              { name: 'Tableau', domain: 'tableau.com', category: 'Analytics', description: 'Agents build financial dashboards, visualize portfolio performance, and surface trend anomalies.', tags: ['Visualization', 'Dashboards'] },
              { name: 'Power BI', domain: 'powerbi.microsoft.com', logo: '/Logos/powerbi.svg', category: 'Analytics', description: 'Agents generate KPI scorecards, automate executive dashboards, and deliver financial performance insights.', tags: ['BI', 'KPI Reporting'] },
              { name: 'Looker', domain: 'looker.com', category: 'Analytics', description: 'Agents model financial data relationships, embed analytics in workflows, and power operational reporting.', tags: ['Analytics', 'Data Modeling'] },
              { name: 'Snowflake', domain: 'snowflake.com', category: 'Data Platform', description: 'Agents query aggregated financial data across sources, join datasets, and accelerate cross-entity analysis.', tags: ['Data Warehouse', 'Cloud'] },
              { name: 'DocuSign', domain: 'docusign.com', category: 'E-Signature', description: 'Agents route engagement letters and NDAs for signature, track status, and archive executed documents.', tags: ['E-Signature', 'Contracts'] },
              { name: 'Zoom', domain: 'zoom.us', category: 'Communication', description: 'Agents schedule and summarize investor calls, deal discussions, and client meeting action items.', tags: ['Video', 'Meetings'] },
              { name: 'Dropbox', domain: 'dropbox.com', logo: '/Logos/dropbox.svg', category: 'Storage', description: 'Agents share financial documents securely, organize report libraries, and sync files across deal teams.', tags: ['File Sharing', 'Storage'] },
              { name: 'Box', domain: 'box.com', category: 'Storage', description: 'Agents enforce content governance, manage compliance controls, and maintain enterprise audit trails.', tags: ['Content Mgmt', 'Security'] },
            ].map((tool, index) => (
              <motion.div
                key={tool.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: index * 0.02 }}
                viewport={{ once: true }}
                className="w-full p-4 border aspect-square flex flex-col bg-[#F5F5F5] border-[#F5F5F5] group transition-colors"
              >
                {/* Top — logo + name */}
                <div className="flex items-center gap-3">
                  <img
                    src={tool.logo || `https://www.google.com/s2/favicons?domain=${tool.domain}&sz=128`}
                    alt={tool.name}
                    className="w-8 h-8 object-contain flex-shrink-0"
                    loading="lazy"
                  />
                  <div>
                    <h3 className="text-sm font-normal tracking-[-0.07em] text-black leading-tight">
                      {tool.name}
                    </h3>
                    <span className="text-xs font-normal tracking-[-0.07em] text-gray-400">
                      {tool.category}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="mt-4 text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                  {tool.description}
                </p>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {tool.tags.map((tag) => (
                    <span key={tag} className="text-[10px] font-normal tracking-[-0.07em] text-gray-400 bg-white px-2 py-0.5">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Footer with border */}
                <div className="mt-auto pt-3 border-t border-gray-200">
                  <p className="text-xs font-normal tracking-[-0.07em] text-gray-500">
                    Integration
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <IndustryAgentsSection 
        industry="Finance" 
        title="Your Finance Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Financial analysis that withstands scrutiny"
        description="From DCF models to QofE bridges, Cyrenza's finance agents produce the work product your team already knows how to evaluate. The question isn't whether it's good — it's whether you can tell the difference."
        industry="Finance"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default FinancePage;
