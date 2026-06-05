"use client";

import { TalkToSalesButtonCompact } from "@/components/ui/talk-to-sales-button";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type IndustryType = 
  | 'Business'
  | 'Consulting'
  | 'Finance'
  | 'Insurance'
  | 'Residential Real Estate'
  | 'Commercial Real Estate'
  | 'Legal'
  | 'Marketing'
  | 'General';

interface CTASectionProps {
  title?: string;
  description?: string;
  industry?: IndustryType;
  showSecurity?: boolean;
  seamlessTop?: boolean;
  /** Optional custom CTA. When set, replaces the default Talk to Sales button. */
  ctaHref?: string;
  ctaLabel?: string;
}

// Industry-specific animated sentences
const industrySentences: Record<IndustryType, string[]> = {
  'Business': [
    'Analyzing vendor contracts for risk exposure',
    'Building KPI dashboards from raw data',
    'Mapping operational workflows for efficiency',
    'Preparing compliance filings and audits',
    'Tracking team productivity metrics',
  ],
  'Consulting': [
    'Conducting TAM/SAM/SOM market analysis',
    'Benchmarking against industry leaders',
    'Building strategic roadmaps for clients',
    'Researching competitor positioning',
    'Drafting client proposals and scoping',
  ],
  'Finance': [
    'Building DCF valuation models',
    'Preparing budget vs. actual analyses',
    'Forecasting cash positions and liquidity',
    'Analyzing credit risk profiles',
    'Creating investor reporting packages',
  ],
  'Insurance': [
    'Processing claims through adjudication',
    'Detecting fraud patterns in submissions',
    'Building actuarial loss reserve models',
    'Reviewing policy terms and exclusions',
    'Preparing state filing documentation',
  ],
  'Legal': [
    'Reviewing contract redlines and terms',
    'Researching case law precedents',
    'Organizing discovery documents',
    'Tracking contract renewal deadlines',
    'Monitoring regulatory developments',
  ],
  'Marketing': [
    'Optimizing campaign performance metrics',
    'Analyzing customer journey touchpoints',
    'Building attribution models for ROI',
    'Developing audience segmentation',
    'Tracking brand perception trends',
  ],
  'Residential Real Estate': [
    'Researching comparable property sales',
    'Qualifying buyer preferences and criteria',
    'Preparing transaction documentation',
    'Analyzing rental yield projections',
    'Tracking local market inventory',
  ],
  'Commercial Real Estate': [
    'Abstracting key lease terms and dates',
    'Building acquisition pro formas',
    'Monitoring portfolio NOI trends',
    'Researching capital market conditions',
    'Preparing investment committee memos',
  ],
  'General': [
    'Decomposing revenue variance by driver',
    'Redlining liability caps in SaaS agreements',
    'Adjudicating claims against policy terms',
    'Running comps on multifamily properties',
    'Building cross-channel attribution models',
  ],
};

// Get color for industry
const getIndustryColor = (industry: IndustryType): string => {
  const colors: Record<IndustryType, string> = {
    'Business': '#f59e0b',           // Amber
    'Consulting': '#8b5cf6',         // Violet
    'Finance': '#059669',            // Emerald
    'Insurance': '#0891b2',          // Cyan
    'Residential Real Estate': '#ea580c', // Orange
    'Commercial Real Estate': '#dc2626',  // Red
    'Legal': '#1d4ed8',              // Blue
    'Marketing': '#db2777',          // Pink
    'General': '#000000',            // Black
  };
  return colors[industry] || '#000000';
};

// Animated card component
function AnimatedAbilityCard({ industry }: { industry: IndustryType }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sentences = industrySentences[industry] || industrySentences['General'];
  const industryColor = getIndustryColor(industry);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % sentences.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [sentences.length]);

  return (
    <div className="w-full lg:w-[480px] min-h-[16rem] md:h-64 p-6 md:p-8 bg-white border border-white flex flex-col justify-center">
      {/* Animated sentence - fixed height container to prevent layout shift */}
      <div className="flex items-center min-h-[100px] md:min-h-[80px] relative">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={currentIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ 
              duration: 0.25, 
              ease: [0.25, 0.1, 0.25, 1]
            }}
            className="text-xl sm:text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-tight absolute inset-0 flex items-center"
            style={{
              fontFamily: "'Playfair Display', serif",
              color: industryColor,
              willChange: 'opacity, transform'
            }}
          >
            {sentences[currentIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Bottom border like agent cards */}
      <div className="pt-6 mt-6 border-t border-gray-200">
        <p className="text-xs font-normal tracking-[-0.07em] text-gray-500">
          Working now...
        </p>
      </div>
    </div>
  );
}

// Call-to-action section for landing page
function CTASection({ 
  title = "AI built for your industry",
  description = "Every vertical gets its own workforce, engineered with the reasoning, terminology, and workflows native to that industry. Not one tool stretched across sectors. Vertical by vertical. Work that ships.",
  industry = "General",
  showSecurity = false,
  seamlessTop = false,
  ctaHref,
  ctaLabel = "Talk to Sales"
}: CTASectionProps) {
  // Parse title to style with two-tone pattern (black main, gray secondary)
  const renderTitle = () => {
    // Priority-ordered split patterns for two-tone effect
    const splitPatterns = [
      ' your ',
      ' AI ',
      ' — ',
      ' that ',
      ' built ',
      ' beyond ',
      ' on ',
    ];

    for (const pattern of splitPatterns) {
      if (title.includes(pattern)) {
        const idx = title.indexOf(pattern);
        const firstPart = title.substring(0, idx);
        const secondPart = title.substring(idx + 1); // keep the keyword, trim leading space
        return (
          <>
            {firstPart}<br />
            <span className="text-gray-400">{secondPart}</span>
          </>
        );
      }
    }
    return title;
  };

  // Parse description to style industry names with italic Playfair Display
  const renderDescription = () => {
    const industries = [
      // Industry names
      'Business Operations', 'Insurance Operations', 'Finance', 'Legal', 'Real Estate', 
      'Marketing', 'Insurance', 'Consulting', 'Commercial Real Estate',
      // Finance terms
      'valuation modeling', 'FP&A reporting', 'credit analysis', 'treasury operations', 
      'financial forecasting', 'financial analysis',
      // Business terms
      'business intelligence', 'operations analysis', 'compliance', 'vendor management', 
      'strategic planning',
      // Insurance terms
      'claims processing', 'underwriting research', 'policy review', 'fraud detection', 
      'actuarial modeling',
      // Legal terms
      'contract review', 'case law research', 'discovery', 'compliance documentation', 
      'regulatory analysis',
      // Marketing terms
      'brand strategy', 'content analysis', 'campaign optimization', 'performance reporting', 
      'customer journey insights',
      // Consulting terms
      'market research', 'competitor analysis', 'strategy development', 'client deliverables',
      // Residential Real Estate terms
      'property research', 'market analysis', 'buyer qualification', 'transaction documentation', 
      'mortgage support',
      // Commercial Real Estate terms
      'lease abstraction', 'asset analysis', 'CRE underwriting', 'capital markets research', 
      'portfolio management',
      // Platform terms
      'AI Knowledge Workers', 'Knowledge Workers', 'knowledge base', 'tech stack',
      'workflows', 'insights', 'reports', 'analyses', 'deliverables',
      'databases', 'APIs', 'file systems',
    ];
    let result: React.ReactNode[] = [description];
    
    industries.forEach((ind) => {
      result = result.flatMap((part, partIndex) => {
        if (typeof part !== 'string') return part;
        const regex = new RegExp(`(${ind})`, 'g');
        const splits = part.split(regex);
        return splits.map((segment, i) => {
          if (segment === ind) {
            return (
              <span 
                key={`${partIndex}-${i}-${ind}`}
                className="italic text-[1.15em]"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {segment}
              </span>
            );
          }
          return segment;
        });
      });
    });
    
    return result;
  };

  return (
    <>
    {!seamlessTop && <div className="w-full h-40 bg-gradient-to-b from-white to-[#f5f5f5]" aria-hidden="true" />}
    <section className="w-full py-24 bg-[#f5f5f5]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Security section - only shown on landing page */}
        {showSecurity && (
          <div className="mb-16 pb-16 border-b border-gray-300">
            <h3 className="text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Privacy & Security<br />
              <span className="text-gray-400">Trust Architecture</span>
            </h3>
            <p className="mt-6 text-base font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
              Your data is never used to train AI models — contractually guaranteed. Every tenant is cryptographically isolated with unique encryption keys, AES-256 at rest, and TLS 1.3 in transit. Knowledge Workers operate under defined permissions with full audit trails, content filtering, and human oversight on every output.
            </p>
            <div className="mt-8 flex items-center justify-between flex-wrap gap-8">
              <p 
                className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Built for enterprise security and regulatory alignment
              </p>
              <div className="flex items-center gap-5 ml-auto">
                <img src="/compliance/gdpr.svg" alt="GDPR" className="w-24 h-24 opacity-30" />
                <img src="/compliance/ccpa.svg" alt="CCPA" className="w-24 h-24 opacity-30" />
                <img src="/compliance/cpra.svg" alt="CPRA" className="w-24 h-24 opacity-30" />
                <img src="/compliance/hipaa.svg" alt="HIPAA" className="w-24 h-24 opacity-30" />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-end">
          {/* Left side - Text content */}
          <div className="flex-1 flex flex-col justify-end h-64">
            <div>
              <h2 className="text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
                {renderTitle()}
              </h2>
              <p className="mt-4 text-base font-normal tracking-[-0.07em] text-gray-500 max-w-xl">
                {renderDescription()}
              </p>
            </div>
            <div className="mt-6">
              {ctaHref ? (
                <a
                  href={ctaHref}
                  target={ctaHref.startsWith('http') ? '_blank' : undefined}
                  rel={ctaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="group relative inline-flex items-center overflow-hidden bg-black hover:opacity-80 transition-opacity text-white px-6 py-3 rounded-full text-sm font-medium tracking-tight"
                >
                  {ctaLabel}
                </a>
              ) : (
                <TalkToSalesButtonCompact />
              )}
            </div>
          </div>

          {/* Right side - Animated card */}
          <div className="w-full lg:w-auto">
            <AnimatedAbilityCard industry={industry} />
          </div>
        </div>
      </div>
    </section>
    <div className="w-full h-40 bg-gradient-to-b from-[#f5f5f5] to-white" aria-hidden="true" />
    </>
  );
}

export { CTASection };
