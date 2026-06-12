"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

// Integration logos for the carousel animation — only connectors that exist
// in the registry (Google Workspace, Microsoft 365, Slack)
const integrationLogos = [
  { src: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg', name: 'Google Docs' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg', name: 'Google Sheets' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_2020_Logo.svg', name: 'Google Slides' },
  { src: '/Logos/drive.svg', name: 'Google Drive' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg', name: 'Google Calendar' },
  { src: '/Logos/gmail.svg', name: 'Gmail' },
  { src: '/Logos/microsoft-outlook.svg', name: 'Outlook' },
  { src: '/Logos/microsoft.svg', name: 'Microsoft 365' },
  { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg', name: 'Slack' },
];

// Infinite scrolling marquee animation for integration logos - CSS-based for smooth performance
const IntegrationLogosMarquee = () => {
  // Duplicate the logos array for seamless infinite scroll
  const duplicatedLogos = [...integrationLogos, ...integrationLogos];

  return (
    <div className="w-full overflow-hidden mt-8">
      <style>
        {`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .marquee-track {
            animation: marquee 60s linear infinite;
          }
        `}
      </style>
      <div
        className="marquee-track flex gap-12 items-center"
        style={{
          width: 'max-content',
        }}
      >
        {duplicatedLogos.map((logo, index) => (
          <div
            key={`${logo.name}-${index}`}
            className="flex-shrink-0 flex items-center justify-center w-12 h-12"
          >
            <img
              src={logo.src}
              alt={logo.name}
              className="w-10 h-10 object-contain"
              loading="eager"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// The four stages of the deal lifecycle
const lifecycleStages = [
  {
    index: '01',
    title: 'Abstract',
    description: 'Leases and rent rolls into structured, source-cited data.',
    hero: false,
  },
  {
    index: '02',
    title: 'Underwrite',
    description: 'NOI, DSCR, debt yield, IRR — with every input traceable.',
    hero: false,
  },
  {
    index: '03',
    title: 'Memo',
    description: 'The IC or credit memo, adversarially reviewed, ready to sign.',
    hero: true,
  },
  {
    index: '04',
    title: 'Monitor',
    description: 'Covenants, expiries, and portfolio reporting from the same data.',
    hero: false,
  },
];

const LifecycleGrid = () => {
  return (
    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1">
      {lifecycleStages.map((stage) => (
        <div
          key={stage.title}
          className={`p-6 md:p-8 ${stage.hero ? 'bg-black' : 'bg-white'}`}
        >
          <h3
            className={`text-lg md:text-xl font-normal tracking-[-0.07em] leading-snug ${stage.hero ? 'text-white' : 'text-black'}`}
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            <span className={`mr-2 text-xs align-middle ${stage.hero ? 'text-gray-400' : 'text-gray-400'}`} style={{ fontFamily: 'inherit' }}>
              {stage.index}
            </span>
            {stage.title}
          </h3>
          <p className={`mt-2 text-sm font-normal tracking-[-0.07em] leading-relaxed ${stage.hero ? 'text-gray-300' : 'text-gray-500'}`}>
            {stage.description}
          </p>
        </div>
      ))}
    </div>
  );
};

// The capabilities surface (spec Addendum 2, 2026-06-11): deliverables are
// the merchandising unit, not agents. Ring 1 = the proof-backed wedge trio;
// Ring 2 = the supporting catalogue, listed plainly. No agent counts.
const wedgeTrio = [
  {
    title: 'Investment Committee memo',
    description: 'Footnoted to your deal documents — every figure traced to its page.',
  },
  {
    title: 'Credit memo (lender-side)',
    description: 'Sizing table, covenant package, stress matrix — built from the borrower file.',
  },
  {
    title: 'Rent-roll normalization',
    description: 'A standardized schedule plus a variance register — every place the roll disagrees with the leases behind it.',
  },
];

// Ring 2 — verified 2026-06-11: every item is backed by a live agent and a
// synthesis template. Listed plainly, no proof framing, grouped per spec.
const supportingDeliverables = [
  {
    label: 'Underwriting & valuation',
    items: ['underwriting memo', 'valuation report', 'ARGUS cash-flow summary', 'due-diligence summary'],
  },
  {
    label: 'Leases & tenancy',
    items: ['lease abstract / review', 'estoppel certificate review', 'CAM reconciliation', 'tenant credit review', 'net-lease memo'],
  },
  {
    label: 'Debt & capital',
    items: ['capital markets memo', 'debt placement package', 'private credit memo', 'waterfall & promote analysis'],
  },
  {
    label: 'Development & compliance',
    items: ['development feasibility', 'condo conversion analysis', 'zoning & entitlements memo', 'entitlement risk memo', 'compliance memo', 'construction draw analysis', 'tax abatement analysis'],
  },
  {
    label: 'Asset & portfolio operations',
    items: ['asset business plan', 'asset management report', 'property management report', 'acquisition pipeline summary', 'property tour memo', 'broker proposal', 'workout / receivership memo', 'disposition memo'],
  },
];

const DeliverablesGrid = () => {
  return (
    <div className="mt-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
        {wedgeTrio.map((item) => (
          <div key={item.title} className="bg-white p-6 md:p-8">
            <h3
              className="text-lg md:text-xl font-normal tracking-[-0.07em] text-black leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {item.title}
            </h3>
            <p className="mt-2 text-sm font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-5 md:columns-2 gap-x-12 max-w-4xl">
        {supportingDeliverables.map((group) => (
          <p
            key={group.label}
            className="text-xs font-normal tracking-[-0.07em] text-gray-400 leading-relaxed break-inside-avoid mb-1.5"
          >
            <span className="text-gray-600">{group.label}:</span>{' '}
            {group.items.join(' · ')}
          </p>
        ))}
      </div>
    </div>
  );
};

interface SectionProps {
  titleMain: string;
  titleSecondary: string;
  subtitle: string;
  description: string;
  highlight: string;
  showIntegrationLogos?: boolean;
  showLifecycle?: boolean;
  showDeliverables?: boolean;
}

const Section = ({ titleMain, titleSecondary, subtitle, description, highlight, showIntegrationLogos, showLifecycle, showDeliverables }: SectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  // Promote/demote animation: scale up when entering, scale down when leaving
  const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.92, 1, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.4, 1, 1, 1, 0.4]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [40, 0, 0, 0, -40]);

  return (
    <motion.section
      ref={sectionRef}
      style={{ opacity, scale, y }}
      className="w-full py-12 md:py-16 lg:py-20"
    >
      <div className="container mx-auto px-4 max-w-[85rem]">
        {/* Card with Header inside */}
        <div className="min-h-[28rem] md:min-h-[32rem] lg:min-h-[38rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
          {/* Section Header */}
          <div>
            <h2
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal tracking-[-0.07em] text-black leading-tight"
            >
              {titleMain}<br />
              <span className="text-gray-400">{titleSecondary}</span>
            </h2>
            <p className="mt-4 md:mt-6 text-sm md:text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
              {description}
            </p>

            {/* Deal lifecycle stage cards */}
            {showLifecycle && <LifecycleGrid />}

            {/* Deliverables grid — wedge trio + supporting catalogue */}
            {showDeliverables && <DeliverablesGrid />}

            {/* Integration Logos Marquee */}
            {showIntegrationLogos && <IntegrationLogosMarquee />}
          </div>

          {/* Highlight text with special font */}
          <div className="mt-6 md:mt-0">
            <p
              className="text-xl sm:text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-snug max-w-2xl"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {highlight}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

const sections = [
  {
    titleMain: "Workers, not chatbots.",
    titleSecondary: "Not copilots.",
    subtitle: "Positioning",
    description: "Generic AI answers questions. Copilots suggest the next step. Cyrenza Workers execute the workflow. One abstracts the leases into a clause-level summary. One underwrites the deal from the rent roll up. One drafts the IC memo with every figure cited. Every output carries a complete reasoning trail suitable for audit.",
    highlight: "The distance between asking AI a question and getting real work back is the distance Cyrenza closes."
  },
  {
    titleMain: "The production layer",
    titleSecondary: "beneath professional work.",
    subtitle: "Production",
    description: "The analyst who normalises the rent roll. The associate who abstracts the leases. The team that builds the underwriting model and assembles the IC or credit memo. Every deal runs on a layer of production work that happens before the principals apply judgment. Cyrenza is that layer, staffed by AI.",
    highlight: "The firm keeps the judgment. The platform takes the production."
  },
  {
    titleMain: "The deal lifecycle.",
    titleSecondary: "Specialised all the way down.",
    subtitle: "Coverage",
    description: "Four stages, from document intake to portfolio reporting — each staffed by specialists built for that stage and nothing else.",
    highlight: "One vertical. The whole deal. That is how you build depth.",
    showLifecycle: true
  },
  {
    titleMain: "What Cyrenza produces.",
    titleSecondary: "Deliverables, not demos.",
    subtitle: "Capabilities",
    description: "Three deliverables are proven end-to-end today — each produced by a specialist agent trained on it.",
    highlight: "The unit of value is the deliverable your committee accepts.",
    showDeliverables: true
  },
  {
    titleMain: "Your specialists",
    titleSecondary: "never start cold.",
    subtitle: "Context Fabric",
    description: "Before any Worker begins, the Cyrenza Context Fabric assembles everything the task needs. Cyrenza works from your firm's own corpus — prior deals, underwriting standards, house templates — so the tenth memo is sharper than the first.",
    highlight: "This is what separates a specialist from a prompt."
  },
  {
    titleMain: "Assign the work.",
    titleSecondary: "Review the output.",
    subtitle: "How it works",
    description: "Upload the deal documents — the rent roll, the leases, the operating statements. Assign the work: underwrite the deal and draft the IC memo. The Context Fabric briefs the specialists on your firm's standards before they start. The memo returns with every figure linked to its source page, so your team reviews and approves rather than builds from nothing.",
    highlight: "Upload. Assign. Review."
  },
  {
    titleMain: "The output",
    titleSecondary: "looks like yours.",
    subtitle: "Deliverables",
    description: "Every figure carries a citation to its source document and page, and numbers the model computed rather than read are labelled as estimates — visibly distinct from sourced figures in every format. Conflicts between sources surface in a variance register, never silently resolved. For formal deliverables the agent proposes its approach and stops for your approval before it writes, and an adversarial reviewer checks the memo before you see it. Anything unverified is flagged, not hidden.",
    highlight: "Our verification layer caught an AI model inventing a citation in our own live testing — and flagged it. That's the point."
  },
  {
    titleMain: "Inside the stack",
    titleSecondary: "you already run.",
    subtitle: "Integrations",
    description: "In Dealpath's survey of 100 institutional investors, every single one reported fragmented deal data — and 98% ranked fixing it a top priority for the next two years. The incumbent answer is a multi-year data project. Cyrenza's answer: bring deals from anywhere — email, drive, or your existing systems. It works with Google Workspace, Microsoft 365 and Slack, connects to any MCP-compatible system your firm already runs, and changes nothing about how your team operates.",
    highlight: "No 24-month data project. Your documents, as they are, today.",
    showIntegrationLogos: true
  },
  {
    titleMain: "Built for",
    titleSecondary: "enterprise compliance.",
    subtitle: "Security",
    description: "Your documents stay in your tenant, isolated at the database layer with enforced row-level security. Everything is encrypted with AES-256 at rest and TLS 1.3 in transit. Workers operate under defined permissions with a complete audit trail on every action, and your firm keeps full ownership of everything it brings to the platform. SOC 2 Type II, ISO 27001 and ISO 42001 (AI governance) are on our compliance roadmap.",
    highlight: "Your documents stay in your tenant."
  }
];

function StackedSections() {
  return (
    <div className="w-full bg-white">
      {sections.map((section) => (
        <Section
          key={section.titleMain}
          titleMain={section.titleMain}
          titleSecondary={section.titleSecondary}
          subtitle={section.subtitle}
          description={section.description}
          highlight={section.highlight}
          showIntegrationLogos={section.showIntegrationLogos}
          showLifecycle={section.showLifecycle}
          showDeliverables={section.showDeliverables}
        />
      ))}
    </div>
  );
}

export { StackedSections };
