"use client";

import { TalkToSalesButtonCompact } from "@/components/ui/talk-to-sales-button";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type IndustryType =
  | 'Commercial Real Estate'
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

// Animated sentences — the deal work Cyrenza runs
const industrySentences: Record<IndustryType, string[]> = {
  'Commercial Real Estate': [
    'Abstracting key lease terms and dates',
    'Building acquisition pro formas',
    'Monitoring portfolio NOI trends',
    'Researching capital market conditions',
    'Preparing investment committee memos',
  ],
  'General': [
    'Normalising a forty-tenant rent roll',
    'Abstracting renewal options and co-tenancy',
    'Sizing debt to DSCR and debt yield',
    'Drafting the IC memo, every figure cited',
    'Flagging covenant breaches before they bite',
  ],
};

// Get color for industry
const getIndustryColor = (industry: IndustryType): string => {
  const colors: Record<IndustryType, string> = {
    'Commercial Real Estate': '#dc2626',  // Red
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
  title = "Built for the people who sign.",
  description = "Cyrenza is launching with commercial real estate investment teams, REITs, and property-finance lenders. We take a small number of design partners — your deals, your standards, a memo you can defend.",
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
      ' who ',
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
      // Domain
      'commercial real estate', 'Commercial Real Estate',
      'investment teams', 'REITs', 'asset managers', 'property-finance lenders', 'lenders',
      // Deal terms
      'lease abstraction', 'rent rolls', 'rent roll', 'underwriting', 'investment committee',
      'IC memo', 'credit memo', 'credit memos', 'variance register', 'covenants',
      'design partners',
      // Platform terms
      'workflows', 'deliverables', 'memo you can defend',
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
              Your documents stay in your tenant, isolated at the database layer with enforced row-level security. Everything is encrypted with AES-256 at rest and TLS 1.3 in transit. Workers operate under defined permissions with full audit trails and human oversight on every output.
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
