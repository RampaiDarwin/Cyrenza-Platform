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
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-3">
              {subtitle}
            </p>
            <h2 
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal tracking-tighter text-black leading-tight"
            >
              {titleMain}<br />
              <span className="text-gray-400">{titleSecondary}</span>
            </h2>
            <p className="mt-4 md:mt-6 text-sm md:text-base font-normal tracking-tighter text-gray-500 max-w-3xl leading-relaxed">
              {description}
            </p>
            
            {/* Integration Logos Marquee */}
            {showIntegrationLogos && <IntegrationLogosMarquee />}
          </div>

          {/* Highlight text with special font */}
          <div className="mt-6 md:mt-0">
            <p 
              className="text-xl sm:text-2xl md:text-3xl font-normal tracking-tighter text-black leading-snug max-w-2xl"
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
    description: "A system of 80 specialized AI Knowledge Workers spanning 8 industries. Each built with defined capabilities, structured reasoning, and domain context to support research, analysis, reporting, and decision pathways across your organization.",
    highlight: "An AI Workforce Built for Your Industry"
  },
  {
    titleMain: "How Cyrenza Works",
    titleSecondary: "The Process",
    subtitle: "Workflow",
    description: "A structured multi-agent environment where each Knowledge Worker has a defined role, specialized domain context, and consistent reasoning framework. Workers operate independently or collaboratively across industry domains, exchanging information and contributing to analytical, operational, and documentation workflows. Secure integration with enterprise data sources enables auditable activity with organizational controls and human oversight.",
    highlight: "A coordinated system of domain-specific AI Knowledge Workers"
  },
  {
    titleMain: "Industry Aligned",
    titleSecondary: "8 Specializations",
    subtitle: "Structure",
    description: "Eighty Knowledge Workers structured across eight industry domains, each designed with sector-specific contexts, terminology, and reasoning patterns. Within each domain, workers represent distinct functional roles: analysis, documentation, review, synthesis, and decision support. Domains remain interconnected for cross-domain collaboration when workflows require multiple areas of expertise.",
    highlight: "Knowledge Workers organized by domain"
  },
  {
    titleMain: "Knowledge Workers",
    titleSecondary: "80 Specialists",
    subtitle: "Team",
    description: "Ten Knowledge Workers per industry domain, each representing primary functional roles: evaluation, synthesis, review, reporting, and structured decision support. Together they form a balanced unit supporting domain-relevant processes with clear role boundaries. Organizations engage with a defined workforce that reflects how work is typically organized within their sector.",
    highlight: "Ten Knowledge Workers aligned to each industry domain"
  },
  {
    titleMain: "What Cyrenza Enables",
    titleSecondary: "Your Capabilities",
    subtitle: "Output",
    description: "A consistent layer of intelligence across analytical, operational, and documentation work. Teams offload repeatable cognitive work, support complex evaluations, and maintain consistency across documents and processes. Knowledge Workers operate within a shared system, enabling cross-functional collaboration without fragmenting tools or logic.",
    highlight: "Operational intelligence applied across the organization"
  },
  {
    titleMain: "Workflow Scope",
    titleSecondary: "What Gets Done",
    subtitle: "Deliverables",
    description: "Knowledge Workers operate within workflows requiring interpretation, evaluation, and structured outputs. Applied to document analysis, research synthesis, structured reporting, review processes, and decision support. Cyrenza supports complete workflow segments where analysis, documentation, and review are closely connected.",
    highlight: "Applied across documents, analysis and decision processes"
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
