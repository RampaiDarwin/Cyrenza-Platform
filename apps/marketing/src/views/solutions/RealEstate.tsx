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

const RealEstatePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that builds the CMA,<br />
                <span className="text-gray-400">not just the comp list</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#ea580c' }}
              >
                10 Knowledge Workers engineered for residential real estate &mdash; from adjustment-grid valuations to rental yield analysis and market cycle classification. They understand DOM, list-to-sale ratios, and months of inventory because that&apos;s how they were built to evaluate properties.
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
              title="Property Research & Valuation"
              description="Comparative market analysis with structured adjustment grids for size, condition, age, upgrades, and location. Dollar and percentage adjustments documented per line item. Red flag identification for pricing anomalies, flood zones, unpermitted work, and title encumbrances."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Housing Market Intelligence"
              description="Market cycle classification using months of inventory, list-to-sale ratio, and DOM trending at MSA, county, ZIP, and submarket levels. Supply/demand analysis tracking listings, permits, absorption rates, and seasonal patterns."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Deal Evaluation & Investment Analysis"
              description="True total cost modeling at 110–115% of purchase price including closing, inspection, title insurance, and repair estimates. Affordability analysis using DTI ratios, PMI thresholds, and reserve requirements. Cash flow waterfall from Gross Scheduled Income through NOI to Before-Tax Cash Flow, with GRM, cash-on-cash, and cap rate benchmarks."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Rental Yield & Portfolio Analysis"
              description="Market rent validation with adjustments for unit type, condition, and location. Expense ratio benchmarking and rent growth projections tied to wage growth, population trends, and supply pipeline. Portfolio-level analysis with equity tracking and 1031 exchange planning."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Transaction Support & Documentation"
              description="Transaction timeline management from offer through closing with milestone tracking and contingency deadlines. Document preparation for purchase agreements, counteroffers, and disclosures. Post-closing support including tax monitoring and refinance timing analysis."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Residential RE Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Residential RE Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Market-Aware Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Market-Aware<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The residential RAG profile operates at 0.75 similarity with 620-token chunks and 1.32&times; domain boost. Recency weighting at 0.22 reflects the pace of residential markets &mdash; last month&apos;s comps matter more than last year&apos;s. The system understands that &ldquo;DOM&rdquo; means days on market, that &ldquo;contingent&rdquo; means under contract with conditions, and that &ldquo;pending&rdquo; means awaiting close. Source preferences weight MLS data, public records, and tax assessor information above general real estate commentary.
              </p>
            </div>
            {/* Residential Taxonomies */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Residential Taxonomies<br />
                <span className="text-gray-400">and Standards</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The agents classify using RESO Data Dictionary (Real Estate Standards Organization) and MLS-RETS standards for property data interoperability. Property types: SFR, Condo, Townhouse, Multi-Family (2&ndash;4 units), Manufactured, and Vacant Land. Financing classifications: Conventional, FHA, VA, USDA, Jumbo, ARM, and Seller Financing. Regulatory awareness spans RESPA, TILA, Fair Housing Act, and state-specific disclosure requirements.
              </p>
            </div>
            {/* Fair Housing Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Fair Housing Guardrails<br />
                <span className="text-gray-400">&mdash; The Most Critical Constraint</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                This is the most important guardrail in the entire Cyrenza platform. The residential agents enforce Fair Housing Act compliance at every level. Language patterns are actively blocked for familial status, race, religion, national origin, disability, sex, and color. Steering, blockbusting, and redlining patterns are prohibited and detected. Every listing-related output includes Equal Housing Opportunity language. Statistical analyses are presented at aggregate market level only &mdash; never in ways that could enable discriminatory steering. Audit retention is 5 years. Violations trigger immediate escalation. This isn&apos;t a checkbox &mdash; it&apos;s architecturally enforced.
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
              { name: 'Gmail', domain: 'gmail.com', logo: '/Logos/gmail.svg', category: 'Google Workspace', description: 'Agents manage client correspondence, confirm showing schedules, and coordinate agent communications.', tags: ['Email', 'Communication'] },
              { name: 'Google Drive', domain: 'drive.google.com', logo: '/Logos/drive.svg', category: 'Google Workspace', description: 'Agents organize listing photos, store contracts, and distribute transaction documents across teams.', tags: ['Cloud Storage', 'Collaboration'] },
              { name: 'Google Docs', domain: 'docs.google.com', logo: '/Logos/google-docs.png', category: 'Google Workspace', description: 'Agents draft property descriptions, prepare market reports, and format buyer presentation materials.', tags: ['Documents', 'Collaboration'] },
              { name: 'Google Sheets', domain: 'sheets.google.com', logo: '/Logos/google-sheets.png', category: 'Google Workspace', description: 'Agents run CMA comparisons, track transactions, and calculate commission projections.', tags: ['Spreadsheets', 'CMAs'] },
              { name: 'Google Calendar', domain: 'calendar.google.com', logo: '/Logos/google-calendar.png', category: 'Google Workspace', description: 'Agents schedule open houses, coordinate showings, and manage closing timeline milestones.', tags: ['Scheduling', 'Showings'] },
              { name: 'Google Slides', domain: 'slides.google.com', logo: '/Logos/google-slides.png', category: 'Google Workspace', description: 'Agents build listing presentations, prepare buyer consultation decks, and format market overviews.', tags: ['Presentations', 'Listings'] },
              { name: 'Microsoft Word', domain: 'microsoft.com', logo: '/Logos/microsoft-word.svg', category: 'Microsoft 365', description: 'Agents draft purchase agreements, prepare disclosure documents, and format client correspondence.', tags: ['Documents', 'Contracts'] },
              { name: 'Microsoft Excel', domain: 'microsoft.com', logo: '/Logos/microsoft-excel.svg', category: 'Microsoft 365', description: 'Agents build CMAs, model investment returns, and track pipeline performance metrics.', tags: ['Analysis', 'CMAs'] },
              { name: 'Microsoft PowerPoint', domain: 'microsoft.com', logo: '/Logos/microsoft-powerpoint.svg', category: 'Microsoft 365', description: 'Agents create listing presentations, design neighborhood guides, and compile team marketing decks.', tags: ['Presentations', 'Marketing'] },
              { name: 'Microsoft Outlook', domain: 'outlook.com', logo: '/Logos/microsoft-outlook.svg', category: 'Microsoft 365', description: 'Agents manage client email, schedule appointments, and organize contacts by transaction stage.', tags: ['Email', 'Calendar'] },
              { name: 'Microsoft SharePoint', domain: 'sharepoint.com', logo: '/Logos/microsoft-sharepoint.svg', category: 'Microsoft 365', description: 'Agents index brokerage resources, distribute training materials, and maintain team document libraries.', tags: ['Document Mgmt', 'Resources'] },
              { name: 'Microsoft Teams', domain: 'teams.microsoft.com', logo: '/Logos/microsoft-teams.svg', category: 'Microsoft 365', description: 'Agents facilitate virtual showings, host client consultations, and coordinate brokerage team updates.', tags: ['Collaboration', 'Meetings'] },
              { name: 'Microsoft OneDrive', domain: 'onedrive.com', logo: '/Logos/microsoft-onedrive.svg', category: 'Microsoft 365', description: 'Agents sync active listing documents and transaction files across devices for field access.', tags: ['Cloud Storage', 'Sync'] },
              { name: 'Slack', domain: 'slack.com', category: 'Communication', description: 'Agents post listing updates, route market alerts, and coordinate team activity in real time.', tags: ['Messaging', 'Channels'] },
              { name: 'DocuSign', domain: 'docusign.com', category: 'E-Signature', description: 'Agents route purchase agreements and disclosures for e-signature and track contract execution status.', tags: ['E-Signature', 'Contracts'] },
              { name: 'Notion', domain: 'notion.so', category: 'Knowledge Management', description: 'Agents maintain transaction checklists, organize market research, and document team process workflows.', tags: ['Wiki', 'Checklists'] },
              { name: 'Zoom', domain: 'zoom.us', category: 'Communication', description: 'Agents conduct virtual property tours, host buyer consultations, and facilitate remote closing meetings.', tags: ['Video', 'Virtual Tours'] },
              { name: 'Mailchimp', domain: 'mailchimp.com', category: 'Email Marketing', description: 'Agents distribute property newsletters, send market updates, and automate lead nurturing drip campaigns.', tags: ['Email Marketing', 'Campaigns'] },
              { name: 'Canva', domain: 'canva.com', category: 'Design', description: 'Agents design listing flyers, create social media graphics, and produce property marketing materials.', tags: ['Design', 'Marketing'] },
              { name: 'Calendly', domain: 'calendly.com', category: 'Scheduling', description: 'Agents automate client scheduling for showings, consultations, and inspection coordination.', tags: ['Scheduling', 'Appointments'] },
              { name: 'Typeform', domain: 'typeform.com', category: 'Forms', description: 'Agents collect buyer questionnaires, process seller intake forms, and gather property preference surveys.', tags: ['Forms', 'Intake'] },
              { name: 'SurveyMonkey', domain: 'surveymonkey.com', category: 'Feedback', description: 'Agents send client satisfaction surveys, collect showing feedback, and run market research polls.', tags: ['Surveys', 'Feedback'] },
              { name: 'Dropbox', domain: 'dropbox.com', logo: '/Logos/dropbox.svg', category: 'Storage', description: 'Agents share property photos, distribute inspection reports, and organize closing document packages.', tags: ['File Sharing', 'Storage'] },
              { name: 'Box', domain: 'box.com', category: 'Storage', description: 'Agents manage transaction files with enterprise security and maintain compliance record archives.', tags: ['Content Mgmt', 'Security'] },
              { name: 'Airtable', domain: 'airtable.com', logo: '/Logos/airtable.svg', category: 'Data Management', description: 'Agents track listing pipelines, manage client databases, and coordinate transaction milestones.', tags: ['Databases', 'Pipeline'] },
              { name: 'HubSpot', domain: 'hubspot.com', category: 'CRM', description: 'Agents nurture leads, manage client relationships, and automate marketing follow-up sequences.', tags: ['CRM', 'Lead Nurturing'] },
              { name: 'Salesforce', domain: 'salesforce.com', logo: '/Logos/salesforce.svg', category: 'CRM', description: 'Agents track brokerage pipeline, manage client accounts, and surface relationship insights.', tags: ['CRM', 'Pipeline'] },
              { name: 'Adobe Sign', domain: 'adobe.com', category: 'E-Signature', description: 'Agents route contracts and addendums for PDF-native e-signature and track document approvals.', tags: ['E-Signature', 'PDF'] },
              { name: 'PandaDoc', domain: 'pandadoc.com', category: 'Document Automation', description: 'Agents generate listing agreements and buyer contracts from templates with automated approval workflows.', tags: ['Templates', 'Automation'] },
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
        industry="Residential Real Estate" 
        title="Your Residential RE Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Residential intelligence that speaks your market's language"
        description="From adjustment-grid CMAs to rental yield analysis, Cyrenza's residential agents evaluate properties the way top-producing agents and investors do — with the comps, market data, and Fair Housing compliance your business requires."
        industry="Residential Real Estate"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default RealEstatePage;
