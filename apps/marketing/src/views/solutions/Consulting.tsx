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

const ConsultingPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that builds the issue tree,<br />
                <span className="text-gray-400">not just the slide deck</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#8b5cf6' }}
              >
                10 Knowledge Workers engineered for management consulting — from TAM/SAM/SOM triangulation to competitive battlecards and transformation roadmaps. They think in MECE structures because that&apos;s how they were designed to reason.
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
              title="Market Research & Sizing"
              description="TAM/SAM/SOM triangulation using top-down and bottom-up approaches, validated to within 15% of actuals. Market segmentation across multiple dimensions with base/bull/bear scenario modeling using PESTEL and Porter's Five Forces."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Competitive Intelligence & Strategy"
              description="360° competitor profiles covering product, pricing, go-to-market, and financial performance. Win/loss analysis targeting +5–10% improvement in win rates. Competitive battlecards with objection handling and positioning gaps."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Strategy & Transformation Roadmaps"
              description="Where-to-Play / How-to-Win framework for strategic choice cascades. Transformation roadmaps with workstream definitions, milestone sequencing, and risk registers. Operating model design with RACI-based implementation planning."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Benchmark & Performance Analysis"
              description="Peer group construction with explicit inclusion/exclusion rationale and value-at-stake gap quantification. Multi-dimensional benchmarking across financial, operational, and customer metrics with statistical rigor."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Client Proposals & Engagement Scoping"
              description="Engagement scoping across five pricing models with clear scope and assumption documentation. Proposal narratives with executive summaries, methodology, timelines, and commercial terms. RFP response coordination targeting >40% win rates."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Consulting Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Consulting Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Research-Grade Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Research-Grade<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The consulting RAG profile is tuned for depth over speed. Chunk overlap at 75 tokens catches context spanning paragraph breaks. Reranker selects top-20 candidates before final scoring. Recency weighting at 0.25 ensures recent market data surfaces above stale research — critical when sizing markets that shift quarterly. Source prioritization follows the consulting hierarchy: primary research first, then official filings, then credible secondary.
              </p>
            </div>
            {/* Consulting Frameworks */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Consulting Frameworks<br />
                <span className="text-gray-400">as Reasoning Structures</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The taxonomy encodes MECE decomposition, McKinsey 7-S, BCG Growth-Share Matrix, Ansoff Matrix, Business Model Canvas, and SWOT/PESTEL as actual reasoning structures. When an agent builds a market analysis, it decomposes through issue trees. When it evaluates strategy, it cascades through Where-to-Play / How-to-Win. NAICS-5416 classification ensures segmentation matches how consulting firms actually categorize professional services.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Advisory</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Client confidential content from one engagement cannot appear in another engagement&apos;s context — ever. The agents cannot provide antitrust advice, implement operational changes, or access financial systems directly. Audit retention is 730 days. Competitive intelligence cannot use non-public information obtained through improper channels. If confidence drops below threshold, the agent flags uncertainty explicitly rather than presenting weak analysis as strong.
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
              { name: 'Gmail', domain: 'gmail.com', logo: '/Logos/gmail.svg', category: 'Google Workspace', description: 'Agents monitor client correspondence, extract action items from engagement emails, and draft follow-ups.', tags: ['Email', 'Communication'] },
              { name: 'Google Drive', domain: 'drive.google.com', logo: '/Logos/drive.svg', category: 'Google Workspace', description: 'Agents organize deliverables, frameworks, and client work product for seamless team collaboration.', tags: ['Cloud Storage', 'Collaboration'] },
              { name: 'Google Docs', domain: 'docs.google.com', logo: '/Logos/google-docs.png', category: 'Google Workspace', description: 'Agents draft engagement findings, format recommendations, and prepare client memos collaboratively.', tags: ['Documents', 'Collaboration'] },
              { name: 'Google Sheets', domain: 'sheets.google.com', logo: '/Logos/google-sheets.png', category: 'Google Workspace', description: 'Agents build market sizing models, run benchmarking analysis, and track engagement progress.', tags: ['Spreadsheets', 'Analysis'] },
              { name: 'Google Calendar', domain: 'calendar.google.com', logo: '/Logos/google-calendar.png', category: 'Google Workspace', description: 'Agents schedule client workshops, set milestone reminders, and coordinate steering committee meetings.', tags: ['Scheduling', 'Calendar'] },
              { name: 'Google Slides', domain: 'slides.google.com', logo: '/Logos/google-slides.png', category: 'Google Workspace', description: 'Agents assemble client presentation decks, format strategy deliverables, and package final reports.', tags: ['Presentations', 'Decks'] },
              { name: 'Microsoft Word', domain: 'microsoft.com', logo: '/Logos/microsoft-word.svg', category: 'Microsoft 365', description: 'Agents draft engagement reports, format white papers, and prepare deliverable documentation.', tags: ['Documents', 'Reports'] },
              { name: 'Microsoft Excel', domain: 'microsoft.com', logo: '/Logos/microsoft-excel.svg', category: 'Microsoft 365', description: 'Agents build financial models, run scenario analyses, and compile benchmarking workbooks.', tags: ['Modeling', 'Analysis'] },
              { name: 'Microsoft PowerPoint', domain: 'microsoft.com', logo: '/Logos/microsoft-powerpoint.svg', category: 'Microsoft 365', description: 'Agents create strategy decks, format transformation roadmaps, and prepare board-ready presentations.', tags: ['Presentations', 'Strategy'] },
              { name: 'Microsoft Outlook', domain: 'outlook.com', logo: '/Logos/microsoft-outlook.svg', category: 'Microsoft 365', description: 'Agents manage client engagement threads, coordinate meeting invites, and triage priority emails.', tags: ['Email', 'Calendar'] },
              { name: 'Microsoft SharePoint', domain: 'sharepoint.com', logo: '/Logos/microsoft-sharepoint.svg', category: 'Microsoft 365', description: 'Agents index engagement workspaces, surface methodology templates, and maintain knowledge repositories.', tags: ['Document Mgmt', 'Knowledge'] },
              { name: 'Microsoft Teams', domain: 'teams.microsoft.com', logo: '/Logos/microsoft-teams.svg', category: 'Microsoft 365', description: 'Agents coordinate team standups, facilitate client calls, and route internal project updates.', tags: ['Collaboration', 'Meetings'] },
              { name: 'Microsoft OneDrive', domain: 'onedrive.com', logo: '/Logos/microsoft-onedrive.svg', category: 'Microsoft 365', description: 'Agents sync in-progress analyses and deliverable drafts across devices for remote consulting.', tags: ['Cloud Storage', 'Sync'] },
              { name: 'Slack', domain: 'slack.com', category: 'Communication', description: 'Agents post project updates, route practice group alerts, and summarize client channel discussions.', tags: ['Messaging', 'Channels'] },
              { name: 'Notion', domain: 'notion.so', category: 'Knowledge Management', description: 'Agents maintain engagement wikis, update methodology docs, and curate project knowledge bases.', tags: ['Wiki', 'Knowledge Base'] },
              { name: 'Confluence', domain: 'confluence.atlassian.com', category: 'Knowledge Management', description: 'Agents publish deliverable templates, manage engagement playbooks, and centralize team documentation.', tags: ['Documentation', 'Templates'] },
              { name: 'Salesforce', domain: 'salesforce.com', logo: '/Logos/salesforce.svg', category: 'CRM', description: 'Agents track BD pipeline, manage client relationships, and surface engagement pursuit insights.', tags: ['CRM', 'Pipeline'] },
              { name: 'HubSpot', domain: 'hubspot.com', category: 'CRM & Marketing', description: 'Agents nurture business development leads, distribute thought leadership, and automate outreach campaigns.', tags: ['BD Tracking', 'Marketing'] },
              { name: 'Miro', domain: 'miro.com', category: 'Collaboration', description: 'Agents facilitate virtual workshops, build issue trees, and power strategy co-creation sessions with clients.', tags: ['Whiteboard', 'Strategy'] },
              { name: 'Asana', domain: 'asana.com', category: 'Project Management', description: 'Agents manage engagement tasks, coordinate workstream delivery, and track milestone completion.', tags: ['Task Mgmt', 'Milestones'] },
              { name: 'Monday.com', domain: 'monday.com', category: 'Project Management', description: 'Agents visualize project timelines, monitor team capacity, and track engagement delivery progress.', tags: ['Work Mgmt', 'Capacity'] },
              { name: 'Airtable', domain: 'airtable.com', logo: '/Logos/airtable.svg', category: 'Data Management', description: 'Agents manage research databases, track interview schedules, and organize engagement delivery logs.', tags: ['Databases', 'Tracking'] },
              { name: 'Tableau', domain: 'tableau.com', category: 'Analytics', description: 'Agents build client insight dashboards, visualize market data, and present benchmarking findings.', tags: ['Visualization', 'Insights'] },
              { name: 'Power BI', domain: 'powerbi.microsoft.com', logo: '/Logos/powerbi.svg', category: 'Analytics', description: 'Agents generate BI dashboards for client data analysis, performance tracking, and reporting.', tags: ['BI', 'Dashboards'] },
              { name: 'Looker', domain: 'looker.com', category: 'Analytics', description: 'Agents embed analytics in deliverables, explore datasets, and model consulting engagement data.', tags: ['Analytics', 'Data Exploration'] },
              { name: 'Qualtrics', domain: 'qualtrics.com', logo: '/Logos/qualtrics.png', category: 'Research', description: 'Agents design client research surveys, analyze experience data, and compile assessment findings.', tags: ['Surveys', 'Research'] },
              { name: 'SurveyMonkey', domain: 'surveymonkey.com', category: 'Research', description: 'Agents run stakeholder surveys, collect interview feedback, and compile market pulse research.', tags: ['Surveys', 'Feedback'] },
              { name: 'Typeform', domain: 'typeform.com', category: 'Research', description: 'Agents build diagnostic intake forms, collect client assessments, and gather engagement feedback.', tags: ['Forms', 'Intake'] },
              { name: 'Gong', domain: 'gong.io', category: 'Revenue Intelligence', description: 'Agents analyze client call recordings, surface engagement insights, and track conversation patterns.', tags: ['Call Analytics', 'Intelligence'] },
              { name: 'Zoom', domain: 'zoom.us', category: 'Communication', description: 'Agents facilitate client workshops, conduct stakeholder interviews, and host steering committee sessions.', tags: ['Video', 'Workshops'] },
              { name: 'Dropbox', domain: 'dropbox.com', logo: '/Logos/dropbox.svg', category: 'Storage', description: 'Agents share client deliverables securely, organize engagement documents, and distribute final reports.', tags: ['File Sharing', 'Storage'] },
              { name: 'Box', domain: 'box.com', category: 'Storage', description: 'Agents manage engagement documentation with client-grade security and access controls.', tags: ['Content Mgmt', 'Security'] },
              { name: 'DocuSign', domain: 'docusign.com', category: 'E-Signature', description: 'Agents route engagement letters and SOWs for e-signature, track execution, and archive change orders.', tags: ['E-Signature', 'SOWs'] },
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
        industry="Consulting" 
        title="Your Consulting Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Consulting intelligence that thinks in frameworks"
        description="From MECE issue trees to TAM/SAM/SOM triangulation, Cyrenza's consulting agents structure analysis the way top-tier firms do — with the frameworks, rigor, and source discipline your clients expect."
        industry="Consulting"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default ConsultingPage;
