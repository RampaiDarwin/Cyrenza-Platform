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

const InsurancePage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that scores fraud by<br />
                <span className="text-gray-400">line of business, not by keyword</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#0891b2' }}
              >
                10 Knowledge Workers engineered for insurance operations — from FNOL intake through reserve adequacy, underwriting triage through actuarial filing. They understand your book of business because they were built around it.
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
              title="Claims Review & Coverage Determination"
              description="Structured coverage analysis from insuring agreement through limits and deductibles. Policy interpretation applying plain meaning, ambiguity resolution, and reasonable expectations doctrine. Jurisdiction-aware fault analysis and individual case reserve methodology with subrogation offsets."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Fraud Detection & Investigation"
              description="Contextual fraud scoring where the same indicator is weighed differently by claim type. Network analysis to detect organized fraud rings across shared identities. Line-of-business-specific detection for auto, property, workers' comp, health, life, and liability claims."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Underwriting & Risk Assessment"
              description="Five-component risk analysis covering operations, hazards, loss history, management controls, and account characteristics. Four-tier submission triage from 24-hour priority to decline. Pricing through ISO/NCCI classification with experience modification and schedule rating."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Actuarial Modeling & Reporting"
              description="Multi-method loss reserving (chain ladder, Bornhuetter-Ferguson, Cape Cod, stochastic) with reserve ranges and confidence intervals. All work meets ASOP standards. Rate development with credibility weighting and filing documentation targeting >95% first-submission approval."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Policy Administration & Compliance"
              description="Premium rating across ISO rules, NCCI classifications, experience mods, and territory factors at 99.9% calculation precision. Multi-jurisdiction regulatory compliance covering state-approved forms, filing requirements, and coverage mandates."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Insurance Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Insurance Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Claims Vocabulary */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Claims Vocabulary<br />
                <span className="text-gray-400">That&apos;s Actually Granular</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The insurance RAG profile uses smaller chunks (640 tokens) optimized for policy forms and tabular actuarial data. Query expansion understands that claim, loss, and incident are related — and that premium, rate, and pricing overlap but aren&apos;t identical. Preferred sources are insurance-specific: policy documents, claims data, underwriting guidelines, actuarial tables, loss run reports, reinsurance treaties, regulatory filings, and fraud indicators.
              </p>
            </div>
            {/* Authority Hierarchy */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Authority Hierarchy<br />
                <span className="text-gray-400">for Insurance</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                State insurance regulations and NAIC model laws are treated as binding authority. ISO forms are authoritative. Actuarial tables are authoritative with statistical confidence requirements. Claims history is evidential. Industry benchmarks are reference-level. This hierarchy ensures that when an agent produces a coverage determination, it&apos;s reasoning from the right sources at the right confidence level.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Insurance</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                No claim can be denied without investigation — strict enforcement. All denials must be explained in writing. The system cannot guarantee claim approval, commit to settlements beyond authority limits, or disclose SIU investigations to claimants. Unfair Claims Practices Act compliance enforced. Human review required for: claim denials over $50K, coverage disputes, bad faith allegations, SIU referrals, catastrophe settlements, and reinsurance notifications.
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
              { name: 'Gmail', domain: 'gmail.com', logo: '/Logos/gmail.svg', category: 'Google Workspace', description: 'Agents process policyholder inquiries, route claims correspondence, and coordinate broker communications.', tags: ['Email', 'Communication'] },
              { name: 'Google Drive', domain: 'drive.google.com', logo: '/Logos/drive.svg', category: 'Google Workspace', description: 'Agents retrieve policy documents, organize claims files, and distribute underwriting materials across teams.', tags: ['Cloud Storage', 'Collaboration'] },
              { name: 'Google Docs', domain: 'docs.google.com', logo: '/Logos/google-docs.png', category: 'Google Workspace', description: 'Agents draft policy language, prepare underwriting memos, and format regulatory filing submissions.', tags: ['Documents', 'Collaboration'] },
              { name: 'Google Sheets', domain: 'sheets.google.com', logo: '/Logos/google-sheets.png', category: 'Google Workspace', description: 'Agents track loss ratios, analyze premium trends, and manage actuarial data reconciliation workflows.', tags: ['Spreadsheets', 'Analysis'] },
              { name: 'Google Calendar', domain: 'calendar.google.com', logo: '/Logos/google-calendar.png', category: 'Google Workspace', description: 'Agents set renewal reminders, track claims review deadlines, and coordinate regulatory filing dates.', tags: ['Scheduling', 'Renewals'] },
              { name: 'Google Slides', domain: 'slides.google.com', logo: '/Logos/google-slides.png', category: 'Google Workspace', description: 'Agents build broker presentation decks, format underwriting summaries, and prepare reinsurance proposals.', tags: ['Presentations', 'Summaries'] },
              { name: 'Microsoft Word', domain: 'microsoft.com', logo: '/Logos/microsoft-word.svg', category: 'Microsoft 365', description: 'Agents prepare policy endorsements, format regulatory filings, and draft compliance documentation.', tags: ['Documents', 'Filings'] },
              { name: 'Microsoft Excel', domain: 'microsoft.com', logo: '/Logos/microsoft-excel.svg', category: 'Microsoft 365', description: 'Agents build actuarial models, calculate loss triangles, and run reserve and rate adequacy analyses.', tags: ['Actuarial', 'Modeling'] },
              { name: 'Microsoft PowerPoint', domain: 'microsoft.com', logo: '/Logos/microsoft-powerpoint.svg', category: 'Microsoft 365', description: 'Agents compile board presentations, format reinsurance placement decks, and prepare market reviews.', tags: ['Presentations', 'Reinsurance'] },
              { name: 'Microsoft Outlook', domain: 'outlook.com', logo: '/Logos/microsoft-outlook.svg', category: 'Microsoft 365', description: 'Agents manage broker and adjuster email threads, schedule meetings, and enforce response SLAs.', tags: ['Email', 'Calendar'] },
              { name: 'Microsoft SharePoint', domain: 'sharepoint.com', logo: '/Logos/microsoft-sharepoint.svg', category: 'Microsoft 365', description: 'Agents index policy libraries, maintain compliance repositories, and surface underwriting guidelines.', tags: ['Document Mgmt', 'Compliance'] },
              { name: 'Microsoft Teams', domain: 'teams.microsoft.com', logo: '/Logos/microsoft-teams.svg', category: 'Microsoft 365', description: 'Agents facilitate underwriting discussions, coordinate claims reviews, and host broker meetings.', tags: ['Collaboration', 'Meetings'] },
              { name: 'Microsoft OneDrive', domain: 'onedrive.com', logo: '/Logos/microsoft-onedrive.svg', category: 'Microsoft 365', description: 'Agents sync in-progress underwriting files and claims documentation across devices.', tags: ['Cloud Storage', 'Sync'] },
              { name: 'Slack', domain: 'slack.com', category: 'Communication', description: 'Agents route claims alerts, post underwriting updates, and summarize market intelligence in team channels.', tags: ['Messaging', 'Channels'] },
              { name: 'Salesforce', domain: 'salesforce.com', logo: '/Logos/salesforce.svg', category: 'CRM', description: 'Agents track policyholder relationships, manage agency distribution, and surface renewal opportunities.', tags: ['CRM', 'Policyholder'] },
              { name: 'Notion', domain: 'notion.so', category: 'Knowledge Management', description: 'Agents maintain underwriting guidelines, update product knowledge bases, and document process workflows.', tags: ['Wiki', 'Guidelines'] },
              { name: 'Tableau', domain: 'tableau.com', category: 'Analytics', description: 'Agents build claims dashboards, visualize loss trends, and monitor portfolio performance metrics.', tags: ['Visualization', 'Dashboards'] },
              { name: 'Power BI', domain: 'powerbi.microsoft.com', logo: '/Logos/powerbi.svg', category: 'Analytics', description: 'Agents generate combined ratio scorecards, automate KPI dashboards, and deliver performance insights.', tags: ['BI', 'KPI Reporting'] },
              { name: 'Snowflake', domain: 'snowflake.com', category: 'Data Platform', description: 'Agents query policyholder, claims, and actuarial data across sources for comprehensive analysis.', tags: ['Data Warehouse', 'Cloud'] },
              { name: 'Dynamics 365', domain: 'dynamics.microsoft.com', category: 'CRM & ERP', description: 'Agents pull CRM data, automate business processes, and coordinate customer service case management.', tags: ['CRM', 'Automation'] },
              { name: 'DocuSign', domain: 'docusign.com', category: 'E-Signature', description: 'Agents route policy applications and endorsements for e-signature and track binder execution status.', tags: ['E-Signature', 'Policies'] },
              { name: 'Box', domain: 'box.com', category: 'Storage', description: 'Agents secure regulatory documents, manage claims evidence files, and enforce retention policies.', tags: ['Content Mgmt', 'Security'] },
              { name: 'Dropbox', domain: 'dropbox.com', logo: '/Logos/dropbox.svg', category: 'Storage', description: 'Agents share inspection reports, distribute loss documentation, and organize adjuster field notes.', tags: ['File Sharing', 'Storage'] },
              { name: 'Zoom', domain: 'zoom.us', category: 'Communication', description: 'Agents schedule claims adjustment calls, summarize broker negotiations, and capture meeting action items.', tags: ['Video', 'Meetings'] },
              { name: 'Airtable', domain: 'airtable.com', logo: '/Logos/airtable.svg', category: 'Data Management', description: 'Agents manage product tracking databases, monitor renewal pipelines, and coordinate program analysis.', tags: ['Databases', 'Pipeline'] },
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
        industry="Insurance" 
        title="Your Insurance Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Insurance operations built on domain knowledge, not generic AI"
        description="From FNOL through subrogation, from submission triage through NAIC filing — Cyrenza's insurance agents handle the work your team does every day, at the precision your regulators expect."
        industry="Insurance"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default InsurancePage;
