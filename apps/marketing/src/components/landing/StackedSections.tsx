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
    titleMain: "Not Assistants. Not Copilots.",
    titleSecondary: "Workers.",
    subtitle: "Difference",
    description: "Generic AI answers questions. Copilots suggest next steps. Cyrenza Knowledge Workers execute the workflows native to each vertical. A Finance Worker builds the model, a Legal Worker redlines the contract, an Insurance Worker adjudicates the claim. Every output includes full reasoning trails and is fully auditable.",
    highlight: "The gap between asking AI a question and getting real work done? That's what we close."
  },
  {
    titleMain: "8 Verticals.",
    titleSecondary: "80 Specialists.",
    subtitle: "Coverage",
    description: "Each vertical is its own workforce. Finance has analysts, auditors, and forecasters. Legal has contract reviewers and compliance officers. Insurance has claims processors and underwriters. Eight industries, each staffed with 10 Knowledge Workers built from the ground up for that sector. Not one model wearing eight hats.",
    highlight: "One vertical at a time. That’s how you build depth."
  },
  {
    titleMain: "How It Works",
    titleSecondary: "Three Steps",
    subtitle: "Process",
    description: "Connect your tools and data sources. Assign work to the Knowledge Worker built for your vertical — each one already understands your industry’s context, terminology, and workflows. Review auditable outputs with full reasoning trails. No IT projects, no training periods. Minutes to deploy, not months.",
    highlight: "Connect. Assign. Review. That's it."
  },
  {
    titleMain: "Industry Native",
    titleSecondary: "Not Industry Labeled",
    subtitle: "Depth",
    description: "Finance Workers think in DCF models and credit risk. Legal Workers reason through case law and regulatory frameworks. Insurance Workers process claims through adjudication logic. Real Estate Workers run comps and model cap rates. Each vertical reflects how that industry actually operates.",
    highlight: "Deep vertical expertise, not surface-level coverage"
  },
  {
    titleMain: "Trust Architecture",
    titleSecondary: "Enterprise Security",
    subtitle: "Security",
    description: "SOC 2 Type II certification in progress. ISO 27001 planned. End-to-end encryption, zero data sharing with third parties, complete audit trails on every action. Your data never trains our models. Full data sovereignty, and you retain ownership of everything.",
    highlight: "Enterprise-grade security with full data sovereignty"
  },
  {
    titleMain: "What Gets Done",
    titleSecondary: "Real Deliverables",
    subtitle: "Output",
    description: "Each vertical delivers the work product native to its industry. Finance Workers produce valuation models and FP&A reports. Legal Workers deliver contract redlines and compliance reviews. Insurance Workers output claims assessments and risk analyses. Not summaries of what could be done. Finished work your team reviews and ships.",
    highlight: "Work product, not work suggestions"
  },
  {
    titleMain: "Integration Ready",
    titleSecondary: "Your Existing Tools",
    subtitle: "Connections",
    description: "Each vertical's Knowledge Workers plug directly into the tools your team already uses. Gmail, Google Docs, Sheets, and Slides for collaboration. Salesforce and HubSpot for CRM. Microsoft Office and Teams for enterprise workflows. Airtable and Dropbox for project management. They operate inside your existing environment, not around it.",
    highlight: "Your tools, already understood",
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
