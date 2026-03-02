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

const BusinessPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that maps your value stream,<br />
                <span className="text-gray-400">not just your tasks</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#f59e0b' }}
              >
                10 Knowledge Workers engineered for business operations — from Lean Six Sigma process analysis to vendor risk scoring and procurement strategy. They understand how businesses actually run because that&apos;s what they were built to analyze.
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
              title="Business Intelligence & Performance Analysis"
              description="Revenue driver decomposition by product, region, channel, and customer with variance analysis. Customer segmentation using RFM, behavioral clustering, and LTV modeling. Leading indicator tracking with unit economics and percentile benchmarking."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Operations Analysis & Process Improvement"
              description="End-to-end value stream mapping with cycle time, handoff, and bottleneck analysis using Theory of Constraints. Seven-waste identification, 5-Why root cause depth, and capacity planning targeting 70–85% utilization."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Compliance & Regulatory Intelligence"
              description="Real-time regulatory monitoring across federal, state, and international jurisdictions. Compliance gap identification with remediation roadmaps, maturity assessments, and control testing frameworks."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Vendor Risk & Third-Party Management"
              description="Weighted vendor risk scoring across data security, financial stability, operational capability, and compliance. Full-lifecycle third-party risk management aligned to OCC and FFIEC guidance with three-tier vendor classification."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Procurement & Supply Chain"
              description="Kraljic portfolio analysis and category strategy covering top 80% of spend. Total cost of ownership modeling, six-dimension supplier qualification, and should-cost analysis targeting >10% savings on addressable spend."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Business Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Business Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Operations-Aware Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Operations-Aware<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The business RAG profile understands that KPI means key performance indicator, that ROI means return on investment, and that compliance means regulatory governance — not just the word &ldquo;compliance.&rdquo; Operational documents older than 2 years are deprioritized. Contracts must be active to be retrieved. Source preferences are tuned for operations: business policies, KPI definitions, compliance documentation, vendor contracts, and process documents weighted 1.3× higher than general content.
              </p>
            </div>
            {/* Frameworks */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Frameworks That<br />
                <span className="text-gray-400">Operations Teams Use</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Built on APQC Process Classification Framework, Balanced Scorecard, OKR methodology, Six Sigma DMAIC, Lean Kaizen, TQM, and ITIL. Document types include SOPs, corporate policies, vendor agreements (MSA, SLA), and RFP/RFI/RFQ templates. This isn&apos;t a list of buzzwords — it&apos;s the organizational structure the agents use to classify and reason about business processes.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Operations</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                These agents cannot execute financial transactions, approve contracts, submit regulatory filings, or make vendor decisions autonomously. Recommendations capped at $1M; human review required above $100K. Vendor contract recommendations require competitive analysis and are capped at $500K. Source documents cannot be deleted. Audit logs cannot be modified. If confidence drops below 0.6, the system escalates to a human.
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
              { name: 'Gmail', domain: 'gmail.com', logo: '/Logos/gmail.svg', category: 'Google Workspace', description: 'Agents triage team emails, extract action items from client messages, and draft response templates.', tags: ['Email', 'Communication'] },
              { name: 'Google Drive', domain: 'drive.google.com', logo: '/Logos/drive.svg', category: 'Google Workspace', description: 'Agents organize SOPs, business documents, and shared resources for cross-team discovery.', tags: ['Cloud Storage', 'Collaboration'] },
              { name: 'Google Docs', domain: 'docs.google.com', logo: '/Logos/google-docs.png', category: 'Google Workspace', description: 'Agents draft proposals, format SOPs, and prepare business documentation collaboratively.', tags: ['Documents', 'Collaboration'] },
              { name: 'Google Sheets', domain: 'sheets.google.com', logo: '/Logos/google-sheets.png', category: 'Google Workspace', description: 'Agents build OKR trackers, manage budgets, and compile operational metrics dashboards.', tags: ['Spreadsheets', 'Tracking'] },
              { name: 'Google Calendar', domain: 'calendar.google.com', logo: '/Logos/google-calendar.png', category: 'Google Workspace', description: 'Agents schedule team meetings, set milestone reminders, and coordinate resource availability.', tags: ['Scheduling', 'Calendar'] },
              { name: 'Google Slides', domain: 'slides.google.com', logo: '/Logos/google-slides.png', category: 'Google Workspace', description: 'Agents assemble quarterly reviews, format stakeholder updates, and build strategy presentations.', tags: ['Presentations', 'Reviews'] },
              { name: 'Microsoft Word', domain: 'microsoft.com', logo: '/Logos/microsoft-word.svg', category: 'Microsoft 365', description: 'Agents draft business reports, prepare RFP responses, and format formal documentation.', tags: ['Documents', 'Reports'] },
              { name: 'Microsoft Excel', domain: 'microsoft.com', logo: '/Logos/microsoft-excel.svg', category: 'Microsoft 365', description: 'Agents run financial forecasts, model scenarios, and analyze operational data for planning.', tags: ['Analysis', 'Planning'] },
              { name: 'Microsoft PowerPoint', domain: 'microsoft.com', logo: '/Logos/microsoft-powerpoint.svg', category: 'Microsoft 365', description: 'Agents compile board decks, format strategy presentations, and prepare investor updates.', tags: ['Presentations', 'Strategy'] },
              { name: 'Microsoft Outlook', domain: 'outlook.com', logo: '/Logos/microsoft-outlook.svg', category: 'Microsoft 365', description: 'Agents manage calendars, triage priority email, and route communications across teams.', tags: ['Email', 'Calendar'] },
              { name: 'Microsoft SharePoint', domain: 'sharepoint.com', logo: '/Logos/microsoft-sharepoint.svg', category: 'Microsoft 365', description: 'Agents power intranet search, index document libraries, and maintain team collaboration sites.', tags: ['Intranet', 'Document Mgmt'] },
              { name: 'Microsoft Teams', domain: 'teams.microsoft.com', logo: '/Logos/microsoft-teams.svg', category: 'Microsoft 365', description: 'Agents facilitate project standups, take meeting notes, and coordinate cross-functional updates.', tags: ['Collaboration', 'Meetings'] },
              { name: 'Microsoft OneDrive', domain: 'onedrive.com', logo: '/Logos/microsoft-onedrive.svg', category: 'Microsoft 365', description: 'Agents sync documents across devices, ensuring on-the-go access to the latest business files.', tags: ['Cloud Storage', 'Sync'] },
              { name: 'Slack', domain: 'slack.com', category: 'Communication', description: 'Agents post project updates, route cross-functional alerts, and summarize key channel discussions.', tags: ['Messaging', 'Channels'] },
              { name: 'Salesforce', domain: 'salesforce.com', logo: '/Logos/salesforce.svg', category: 'CRM', description: 'Agents track pipeline stages, surface deal insights, and generate sales forecasting reports.', tags: ['CRM', 'Pipeline'] },
              { name: 'HubSpot', domain: 'hubspot.com', category: 'CRM & Marketing', description: 'Agents nurture inbound leads, score prospects, and automate CRM and marketing workflows.', tags: ['Marketing', 'CRM'] },
              { name: 'Jira', domain: 'atlassian.com', category: 'Project Management', description: 'Agents manage sprint backlogs, track cross-team issues, and surface blockers for resolution.', tags: ['Agile', 'Issue Tracking'] },
              { name: 'Notion', domain: 'notion.so', category: 'Knowledge Management', description: 'Agents maintain company wikis, organize project docs, and curate team knowledge bases.', tags: ['Wiki', 'Knowledge Base'] },
              { name: 'Airtable', domain: 'airtable.com', logo: '/Logos/airtable.svg', category: 'Data Management', description: 'Agents build flexible project databases, track operations, and power custom CRM views.', tags: ['Databases', 'Operations'] },
              { name: 'Asana', domain: 'asana.com', category: 'Project Management', description: 'Agents assign tasks, track project milestones, and coordinate work across distributed teams.', tags: ['Task Mgmt', 'Coordination'] },
              { name: 'Monday.com', domain: 'monday.com', category: 'Project Management', description: 'Agents manage visual workflows, update team dashboards, and track project delivery progress.', tags: ['Work Mgmt', 'Workflows'] },
              { name: 'Trello', domain: 'trello.com', category: 'Project Management', description: 'Agents organize tasks on kanban boards, prioritize backlogs, and track lightweight projects.', tags: ['Kanban', 'Task Boards'] },
              { name: 'ClickUp', domain: 'clickup.com', category: 'Project Management', description: 'Agents centralize task, document, and goal management in a single productivity workspace.', tags: ['Productivity', 'Projects'] },
              { name: 'Smartsheet', domain: 'smartsheet.com', category: 'Project Management', description: 'Agents coordinate enterprise projects, allocate resources, and manage portfolio-level timelines.', tags: ['Work Execution', 'Portfolio'] },
              { name: 'Confluence', domain: 'confluence.atlassian.com', category: 'Knowledge Management', description: 'Agents publish team documentation, maintain decision logs, and centralize knowledge sharing.', tags: ['Documentation', 'Knowledge'] },
              { name: 'Miro', domain: 'miro.com', category: 'Collaboration', description: 'Agents facilitate virtual whiteboarding for workshops, brainstorms, and strategy planning sessions.', tags: ['Whiteboard', 'Strategy'] },
              { name: 'Workday', domain: 'workday.com', category: 'HCM', description: 'Agents analyze workforce data, support headcount planning, and surface people analytics insights.', tags: ['HCM', 'Workforce'] },
              { name: 'BambooHR', domain: 'bamboohr.com', category: 'HR', description: 'Agents process onboarding workflows, manage employee records, and track HR program metrics.', tags: ['HR', 'Onboarding'] },
              { name: 'Gusto', domain: 'gusto.com', category: 'HR & Payroll', description: 'Agents run payroll calculations, administer benefits, and monitor HR compliance requirements.', tags: ['Payroll', 'Benefits'] },
              { name: 'ADP', domain: 'adp.com', category: 'HR & Payroll', description: 'Agents process enterprise payroll, manage tax compliance, and generate workforce reports.', tags: ['Payroll', 'Workforce'] },
              { name: 'QuickBooks', domain: 'quickbooks.intuit.com', category: 'Accounting', description: 'Agents reconcile accounts, generate financial reports, and manage invoicing workflows.', tags: ['Accounting', 'Finance'] },
              { name: 'Xero', domain: 'xero.com', category: 'Accounting', description: 'Agents connect live bank feeds, reconcile transactions, and provide real-time financial visibility.', tags: ['Accounting', 'Cloud'] },
              { name: 'NetSuite', domain: 'netsuite.com', category: 'ERP', description: 'Agents pull consolidated financials, manage multi-entity reporting, and coordinate ERP operations.', tags: ['ERP', 'Consolidation'] },
              { name: 'Tableau', domain: 'tableau.com', category: 'Analytics', description: 'Agents build operational dashboards, visualize business trends, and surface data anomalies.', tags: ['Visualization', 'Dashboards'] },
              { name: 'Power BI', domain: 'powerbi.microsoft.com', logo: '/Logos/powerbi.svg', category: 'Analytics', description: 'Agents generate performance scorecards, automate reporting, and deliver data-driven business insights.', tags: ['BI', 'Reporting'] },
              { name: 'Zendesk', domain: 'zendesk.com', category: 'Customer Support', description: 'Agents triage support tickets, automate responses, and track customer satisfaction metrics.', tags: ['Support', 'Ticketing'] },
              { name: 'ServiceNow', domain: 'servicenow.com', category: 'IT Service Management', description: 'Agents manage IT service requests, automate digital workflows, and coordinate operations.', tags: ['ITSM', 'Workflows'] },
              { name: 'Zapier', domain: 'zapier.com', category: 'Automation', description: 'Agents connect business apps, automate repetitive workflows, and sync data across platforms.', tags: ['Automation', 'No-Code'] },
              { name: 'DocuSign', domain: 'docusign.com', category: 'E-Signature', description: 'Agents route contracts for e-signature, track approval status, and archive executed agreements.', tags: ['E-Signature', 'Contracts'] },
              { name: 'Zoom', domain: 'zoom.us', category: 'Communication', description: 'Agents schedule meetings, capture call notes, and summarize action items from video conferences.', tags: ['Video', 'Meetings'] },
              { name: 'Dropbox', domain: 'dropbox.com', logo: '/Logos/dropbox.svg', category: 'Storage', description: 'Agents share business files securely, organize shared folders, and sync documents across teams.', tags: ['File Sharing', 'Storage'] },
              { name: 'Box', domain: 'box.com', category: 'Storage', description: 'Agents enforce security controls, manage content governance, and maintain compliance audit trails.', tags: ['Content Mgmt', 'Security'] },
            ].map((tool, index) => (
              <motion.div
                key={tool.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: index * 0.02 }}
                viewport={{ once: true }}
                className="w-full p-4 border aspect-square flex flex-col bg-[#F5F5F5] border-[#F5F5F5] group transition-colors"
              >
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
                <p className="mt-4 text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                  {tool.description}
                </p>
                <div className="flex-1" />
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {tool.tags.map((tag) => (
                    <span key={tag} className="text-[10px] font-normal tracking-[-0.07em] text-gray-400 bg-white px-2 py-0.5">
                      {tag}
                    </span>
                  ))}
                </div>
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
        industry="Business" 
        title="Your Business Operations Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Operations intelligence that goes beyond dashboards"
        description="From value stream mapping to vendor risk scoring, Cyrenza's business agents analyze your operations the way a management consulting team would — with the frameworks, metrics, and rigor your leadership expects."
        industry="Business"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default BusinessPage;
