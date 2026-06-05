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
    titleMain: "Workers, not chatbots.",
    titleSecondary: "Not copilots.",
    subtitle: "Positioning",
    description: "Generic AI answers questions. Copilots suggest the next step. Cyrenza Knowledge Workers execute the workflow. A Finance Worker builds the model. A Legal Worker redlines the contract. An Insurance Worker adjudicates the claim. Every output carries a full reasoning trail and stands up to audit.",
    highlight: "The distance between asking AI a question and getting real work back is the distance Cyrenza closes."
  },
  {
    titleMain: "The production layer",
    titleSecondary: "beneath professional work.",
    subtitle: "Production",
    description: "The associate who builds the model. The paralegal who runs the document review. The analyst who pulls the comparables. Every professional firm runs on a layer of production work that happens before the experts apply judgment. Cyrenza is that layer, staffed by AI.",
    highlight: "The firm keeps the judgment. The platform takes the production."
  },
  {
    titleMain: "Eight industries.",
    titleSecondary: "Specialised all the way down.",
    subtitle: "Coverage",
    description: "A Finance Worker that builds a DCF the way analysts at your firm structure one. A Legal Worker that flags non-standard terms the way a senior associate would. An Insurance Worker that reads coverage through the actual logic of the policy. A Real Estate Worker that underwrites to the cap-rate conventions of your market. Each industry has its own workforce, shaped by the workflows of that industry and staffed to the depth it requires.",
    highlight: "160 specialists. One vertical at a time. That is how you build depth."
  },
  {
    titleMain: "Your specialists",
    titleSecondary: "never start cold.",
    subtitle: "Context Fabric",
    description: "Before any Worker begins, the Cyrenza Context Fabric assembles everything the task needs. Your documents, your terminology, your prior work, your sources of truth, your standards. The Worker arrives at the task already informed, the way a strong colleague would after years inside your firm.",
    highlight: "This is what separates a specialist from a prompt."
  },
  {
    titleMain: "Assign the work.",
    titleSecondary: "Review the output.",
    subtitle: "How it works",
    description: "Connect your tools and data sources. Assign the task to the specialist built for it. The Context Fabric briefs that specialist on your firm before it starts. The finished work returns with its reasoning attached, so your team reviews and approves rather than builds from nothing.",
    highlight: "Connect. Assign. Review."
  },
  {
    titleMain: "The output",
    titleSecondary: "looks like yours.",
    subtitle: "Deliverables",
    description: "A variance report with commentary traced to source data. A contract with redlines and non-standard terms annotated. A claims file structured for adjudication. A market study with citations to your firm's conventions. The standard for Cyrenza work is what your firm would send to a client, ready for a professional to review and approve.",
    highlight: "Your team's role is judgment. The production is already done."
  },
  {
    titleMain: "Inside the stack",
    titleSecondary: "you already run.",
    subtitle: "Integrations",
    description: "Cyrenza specialists work where your team already works. Gmail, Google Docs, Sheets and Slides for collaboration. Microsoft 365 and Outlook for enterprise workflows. Salesforce and HubSpot for CRM. Slack, Notion, Airtable and Dropbox for everything in between. There is no new environment to manage and no change in how your team operates.",
    highlight: "No new environment to manage.",
    showIntegrationLogos: true
  },
  {
    titleMain: "Built for",
    titleSecondary: "enterprise compliance.",
    subtitle: "Security",
    description: "SOC 2 Type II is in progress and ISO 27001 is in progress. Every tenant is cryptographically isolated with its own encryption keys, AES-256 at rest and TLS 1.3 in transit. Knowledge Workers operate under defined permissions with a complete audit trail on every action. Your data is never used to train AI models, and your organisation keeps full ownership of everything it brings to the platform.",
    highlight: "Your data never trains our models."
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
