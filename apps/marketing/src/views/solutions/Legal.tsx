"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component - horizontal stacking right to left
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

const LegalPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that reviews clauses,<br />
                <span className="text-gray-400">not just documents</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#1d4ed8' }}
              >
                10 Knowledge Workers engineered for precision legal analysis. From playbook deviation tracking to Shepardized case law research, they produce work product your general counsel can actually use.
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
              title="Contract Review & Risk Analysis"
              description="Clause-level extraction across SaaS, MSA, licensing, procurement, and M&A agreements. Every clause classified by risk severity, compared against your playbook, with deviations flagged against market-standard benchmarks."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Case Law Research & Citation"
              description="Structured research from issue identification through synthesis. Every authority ranked by weight with Shepardize/KeyCite verification. Adverse authority proactively identified with distinguishing arguments. All citations in Bluebook format."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Discovery & Document Review"
              description="Multi-tier document coding with 99%+ relevance accuracy and 100% privilege capture. Case timeline development linking events, documents, and witnesses. QC review with statistical sampling and inter-rater reliability exceeding 85%."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Compliance & Regulatory"
              description="Multi-framework gap analysis spanning financial regulation, data privacy, healthcare compliance, anti-corruption, and sanctions. Covers emerging areas like AI governance and ESG disclosure. Risk-based program design aligned to COSO."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Litigation Strategy & Support"
              description="Probability-weighted case valuation across best, expected, and worst case scenarios. Weighted risk scoring across liability, damages, procedural, and practical factors. Full motion practice support with 24-hour turnaround targets."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Legal Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Legal Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Precision Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Precision Retrieval<br />
                <span className="text-gray-400">for Legal Work</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Faithfulness threshold set at 0.9 — the highest of any vertical. 1,024-token chunks preserve full clause integrity. The system understands that contract, agreement, and covenant are synonyms — and that breach, violation, and default carry different legal weight depending on context.
              </p>
            </div>
            {/* Authority-Weighted Reasoning */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Authority-Weighted<br />
                <span className="text-gray-400">Reasoning</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The legal ontology encodes stare decisis. Supreme Court opinions override Circuit Courts, which override District Courts. Statutes and the CFR are binding. Restatements are persuasive. Law review articles are reference-level only. Every source carries a base weight, confidence floor, and temporal validity.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Legal Practice</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                These agents cannot provide final legal advice, file court documents, or waive privilege. Every analysis requires human review by qualified counsel. Ethical wall enforcement ensures matter separation. All decisions are logged with 7-year retention, immutable and tamper-evident.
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
              { name: 'Gmail', domain: 'gmail.com', logo: '/Logos/gmail.svg', category: 'Google Workspace', description: 'Agents triage matter correspondence, extract deadlines from client emails, and draft response templates.', tags: ['Email', 'Communication'] },
              { name: 'Google Drive', domain: 'drive.google.com', logo: '/Logos/drive.svg', category: 'Google Workspace', description: 'Agents organize case files by matter, retrieve precedent documents, and sync work product across teams.', tags: ['Cloud Storage', 'Collaboration'] },
              { name: 'Google Docs', domain: 'docs.google.com', logo: '/Logos/google-docs.png', category: 'Google Workspace', description: 'Agents draft briefs, redline legal memos, and format engagement letters for partner review.', tags: ['Documents', 'Collaboration'] },
              { name: 'Google Sheets', domain: 'sheets.google.com', logo: '/Logos/google-sheets.png', category: 'Google Workspace', description: 'Agents track matter budgets, reconcile billing data, and manage statute of limitations deadlines.', tags: ['Spreadsheets', 'Tracking'] },
              { name: 'Google Calendar', domain: 'calendar.google.com', logo: '/Logos/google-calendar.png', category: 'Google Workspace', description: 'Agents set court date reminders, track filing deadlines, and coordinate hearing schedules automatically.', tags: ['Scheduling', 'Deadlines'] },
              { name: 'Google Slides', domain: 'slides.google.com', logo: '/Logos/google-slides.png', category: 'Google Workspace', description: 'Agents prepare case strategy decks, format mediation materials, and assemble client presentations.', tags: ['Presentations', 'Strategy'] },
              { name: 'Microsoft Word', domain: 'microsoft.com', logo: '/Logos/microsoft-word.svg', category: 'Microsoft 365', description: 'Agents draft contracts with tracked changes, redline clause edits, and prepare filing-ready documents.', tags: ['Contracts', 'Drafting'] },
              { name: 'Microsoft Excel', domain: 'microsoft.com', logo: '/Logos/microsoft-excel.svg', category: 'Microsoft 365', description: 'Agents calculate damages, analyze billing patterns, and track matter budgets across practice groups.', tags: ['Analysis', 'Billing'] },
              { name: 'Microsoft PowerPoint', domain: 'microsoft.com', logo: '/Logos/microsoft-powerpoint.svg', category: 'Microsoft 365', description: 'Agents create litigation graphics, prepare arbitration presentations, and format pitch materials.', tags: ['Presentations', 'Litigation'] },
              { name: 'Microsoft Outlook', domain: 'outlook.com', logo: '/Logos/microsoft-outlook.svg', category: 'Microsoft 365', description: 'Agents organize email by matter, manage calendar invites, and enforce privilege review protocols.', tags: ['Email', 'Calendar'] },
              { name: 'Microsoft SharePoint', domain: 'sharepoint.com', logo: '/Logos/microsoft-sharepoint.svg', category: 'Microsoft 365', description: 'Agents index matter workspaces, surface precedent library documents, and maintain knowledge repositories.', tags: ['Document Mgmt', 'Knowledge'] },
              { name: 'Microsoft Teams', domain: 'teams.microsoft.com', logo: '/Logos/microsoft-teams.svg', category: 'Microsoft 365', description: 'Agents facilitate legal team discussions, record client meeting notes, and route privileged communications.', tags: ['Collaboration', 'Meetings'] },
              { name: 'Microsoft OneDrive', domain: 'onedrive.com', logo: '/Logos/microsoft-onedrive.svg', category: 'Microsoft 365', description: 'Agents sync in-progress briefs and motions across devices for seamless remote drafting.', tags: ['Cloud Storage', 'Sync'] },
              { name: 'Slack', domain: 'slack.com', category: 'Communication', description: 'Agents post matter updates to practice channels, route urgent alerts, and summarize thread activity.', tags: ['Messaging', 'Channels'] },
              { name: 'DocuSign', domain: 'docusign.com', category: 'E-Signature', description: 'Agents route contracts and NDAs for e-signature, track execution status, and archive signed documents.', tags: ['E-Signature', 'Contracts'] },
              { name: 'Salesforce', domain: 'salesforce.com', logo: '/Logos/salesforce.svg', category: 'CRM', description: 'Agents track BD pipeline, log client interactions, and surface relationship data for origination teams.', tags: ['CRM', 'BD Tracking'] },
              { name: 'Notion', domain: 'notion.so', category: 'Knowledge Management', description: 'Agents maintain legal playbooks, update precedent libraries, and curate practice group knowledge wikis.', tags: ['Wiki', 'Playbooks'] },
              { name: 'Dropbox', domain: 'dropbox.com', logo: '/Logos/dropbox.svg', category: 'Storage', description: 'Agents share discovery materials securely, distribute client documents, and organize file review sets.', tags: ['File Sharing', 'Storage'] },
              { name: 'Adobe Sign', domain: 'adobe.com', category: 'E-Signature', description: 'Agents route PDF documents for signing, track approval workflows, and archive executed agreements.', tags: ['E-Signature', 'PDF'] },
              { name: 'PandaDoc', domain: 'pandadoc.com', category: 'Document Automation', description: 'Agents generate engagement letters and fee agreements from templates, and track client approvals.', tags: ['Templates', 'Automation'] },
              { name: 'Ironclad', domain: 'ironcladapp.com', category: 'CLM', description: 'Agents manage contract lifecycles, automate approval workflows, and enforce playbook compliance.', tags: ['CLM', 'Workflows'] },
              { name: 'Box', domain: 'box.com', category: 'Storage', description: 'Agents enforce legal holds, manage retention policies, and secure sensitive case documentation.', tags: ['Content Mgmt', 'Legal Hold'] },
              { name: 'Jira', domain: 'atlassian.com', category: 'Project Management', description: 'Agents track legal ops requests, manage workflow tickets, and coordinate cross-practice task assignments.', tags: ['Legal Ops', 'Workflows'] },
              { name: 'Confluence', domain: 'confluence.atlassian.com', category: 'Knowledge Management', description: 'Agents maintain policy documentation, update knowledge base articles, and centralize team references.', tags: ['Knowledge Base', 'Policies'] },
              { name: 'Drata', domain: 'drata.com', category: 'Compliance', description: 'Agents monitor compliance controls, flag audit gaps, and generate readiness reports automatically.', tags: ['Compliance', 'Audit'] },
              { name: 'Vanta', domain: 'vanta.com', category: 'Compliance', description: 'Agents automate SOC 2 and ISO 27001 evidence collection, track program status, and flag issues.', tags: ['Security', 'Compliance'] },
              { name: 'OneTrust', domain: 'onetrust.com', category: 'Privacy', description: 'Agents manage consent records, track privacy assessments, and ensure data governance compliance.', tags: ['Privacy', 'Governance'] },
              { name: 'Zoom', domain: 'zoom.us', category: 'Communication', description: 'Agents record depositions, capture client meeting notes, and summarize mediation session outcomes.', tags: ['Video', 'Depositions'] },
              { name: 'Airtable', domain: 'airtable.com', logo: '/Logos/airtable.svg', category: 'Data Management', description: 'Agents manage matter intake pipelines, track docket entries, and organize legal project databases.', tags: ['Databases', 'Matter Mgmt'] },
              { name: 'Smartsheet', domain: 'smartsheet.com', category: 'Project Management', description: 'Agents coordinate legal project timelines, track cross-matter milestones, and allocate resources.', tags: ['Project Mgmt', 'Timelines'] },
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
        industry="Legal" 
        title="Your Legal Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Legal analysis at the speed of business — with the precision your practice demands"
        description="From clause-level contract risk to Shepardized case law research, Cyrenza's legal agents deliver the work product your team reviews, not rewrites."
        industry="Legal"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default LegalPage;
