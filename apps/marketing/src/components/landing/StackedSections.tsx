"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

// Integration logos for the carousel animation
const integrationLogos = [
  { src: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg', name: 'Google Docs' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg', name: 'Google Sheets' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_2020_Logo.svg', name: 'Google Slides' },
  { src: '/Logos/drive.svg', name: 'Google Drive' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg', name: 'Google Calendar' },
  { src: '/Logos/gmail.svg', name: 'Gmail' },
  { src: '/Logos/microsoft-outlook.svg', name: 'Outlook' },
  { src: '/Logos/microsoft.svg', name: 'Microsoft 365' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png', name: 'Notion' },
  { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg', name: 'Slack' },
  { src: '/Logos/salesforce.svg', name: 'Salesforce' },
  { src: '/Logos/airtable.svg', name: 'Airtable' },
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

interface SectionProps {
  titleMain: string;
  titleSecondary: string;
  subtitle: string;
  description: string;
  highlight: string;
  showIntegrationLogos?: boolean;
}

const Section = ({ titleMain, titleSecondary, subtitle, description, highlight, showIntegrationLogos }: SectionProps) => {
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
    titleMain: "What Cyrenza Is",
    titleSecondary: "The Platform",
    subtitle: "Overview",
    description: "80 AI Knowledge Workers purpose-built vertical by vertical. Each designed with industry-native capabilities, sector-specific reasoning, and domain context — not one generic model adapted everywhere, but dedicated specialists engineered for the way each industry actually works.",
    highlight: "Vertical AI — Built for Your Industry, Not Adapted to It"
  },
  {
    titleMain: "How Cyrenza Works",
    titleSecondary: "The Process",
    subtitle: "Workflow",
    description: "Each industry vertical operates as a dedicated unit — 10 Knowledge Workers with defined roles, specialized domain context, and industry-specific reasoning frameworks. Workers within a vertical collaborate on sector-native workflows: financial modeling, contract analysis, claims adjudication, property valuation. Secure integration with enterprise data sources enables auditable activity with organizational controls and human oversight.",
    highlight: "A coordinated system of industry-native AI Knowledge Workers"
  },
  {
    titleMain: "Industry Aligned",
    titleSecondary: "8 Specializations",
    subtitle: "Structure",
    description: "Eight distinct industry verticals, each engineered ground-up with sector-specific contexts, terminology, and reasoning patterns. Finance Knowledge Workers think in DCF models and credit risk. Legal Knowledge Workers reason through case law and regulatory frameworks. Insurance Workers process claims through adjudication logic. Each vertical reflects how that industry actually operates — not a horizontal tool with industry labels.",
    highlight: "Deep vertical expertise, not surface-level coverage"
  },
  {
    titleMain: "Knowledge Workers",
    titleSecondary: "80 Specialists",
    subtitle: "Team",
    description: "Ten Knowledge Workers per industry vertical, each representing a core function within that sector: evaluation, synthesis, review, reporting, and structured decision support. A Finance vertical includes analysts, auditors, and forecasters. A Legal vertical includes contract reviewers, compliance officers, and litigation support. Each team mirrors how work is organized within its industry.",
    highlight: "Ten Knowledge Workers per vertical, each with a defined role"
  },
  {
    titleMain: "What Cyrenza Enables",
    titleSecondary: "Your Capabilities",
    subtitle: "Output",
    description: "Within each vertical, Knowledge Workers handle the cognitive work native to that industry — financial evaluations, legal document reviews, insurance claims processing, property analyses, marketing attribution, strategic advisory. Teams offload repeatable domain work to specialists who understand sector context, not generic assistants learning on the job.",
    highlight: "Industry-native intelligence within each vertical"
  },
  {
    titleMain: "Workflow Scope",
    titleSecondary: "What Gets Done",
    subtitle: "Deliverables",
    description: "Each vertical handles end-to-end workflows native to its industry: financial modeling and FP&A reporting in Finance, contract redlining and compliance review in Legal, claims adjudication and risk assessment in Insurance, CMA preparation and lease analysis in Real Estate, campaign attribution and audience segmentation in Marketing, engagement scoping and deliverable synthesis in Consulting.",
    highlight: "Industry-specific workflows, not generic task execution"
  },
  {
    titleMain: "Integration Ready",
    titleSecondary: "Your Existing Tools",
    subtitle: "Connections",
    description: "Knowledge Workers interact with data and documents through secure interfaces, allowing organizations to retain current tools, repositories, and infrastructure. The platform complements existing systems as an intelligence layer, reducing manual data movement while maintaining consistency, traceability, and control.",
    highlight: "Designed to operate within established environments",
    showIntegrationLogos: true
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
        />
      ))}
    </div>
  );
}

export { StackedSections };
