"use client";

import { TalkToSalesButtonCompact } from "@/components/ui/talk-to-sales-button";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type IndustryType = "Commercial Real Estate" | "General";

interface CTASectionProps {
  title?: string;
  description?: string;
  industry?: IndustryType;
  showSecurity?: boolean;
  seamlessTop?: boolean;
  ctaHref?: string;
  ctaLabel?: string;
}

const industrySentences: Record<IndustryType, string[]> = {
  "Commercial Real Estate": [
    "A defined professional instruction",
    "An agreed evidence schedule",
    "Comparable acquisition assignments",
    "Professional review and acceptance",
    "Measured results and continuation",
  ],
  General: [
    "A defined professional instruction",
    "An agreed evidence schedule",
    "Comparable acquisition assignments",
    "Professional review and acceptance",
    "Measured results and continuation",
  ],
};

const getIndustryColor = (industry: IndustryType): string => {
  const colors: Record<IndustryType, string> = {
    "Commercial Real Estate": "#dc2626",
    General: "#000000",
  };
  return colors[industry] || "#000000";
};

function AnimatedAbilityCard({ industry }: { industry: IndustryType }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sentences = industrySentences[industry] || industrySentences.General;
  const industryColor = getIndustryColor(industry);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % sentences.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [sentences.length]);

  return (
    <div className="flex min-h-[16rem] w-full flex-col justify-center border border-white bg-white p-6 md:h-64 md:p-8 lg:w-[480px]">
      <div className="relative flex min-h-[100px] items-center md:min-h-[80px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={currentIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: 0.25,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="absolute inset-0 flex items-center text-xl font-normal leading-tight tracking-[-0.025em] sm:text-2xl md:text-3xl"
            style={{
              color: industryColor,
              willChange: "opacity, transform",
            }}
          >
            {sentences[currentIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="mt-6 border-t border-gray-200 pt-6" aria-hidden="true" />
    </div>
  );
}

function CTASection({
  title = "Work with Cyrenza",
  description = "Initial access is limited to principal CRE investors with active acquisition teams and eligible income-producing property transactions.",
  industry = "General",
  showSecurity = false,
  seamlessTop = false,
  ctaHref,
  ctaLabel = "Request access",
}: CTASectionProps) {
  const renderTitle = () => {
    const splitPatterns = [
      " who ",
      " your ",
      " AI ",
      " — ",
      " that ",
      " built ",
      " beyond ",
      " on ",
    ];

    for (const pattern of splitPatterns) {
      if (title.includes(pattern)) {
        const index = title.indexOf(pattern);
        const firstPart = title.substring(0, index);
        const secondPart = title.substring(index + 1);
        return (
          <>
            {firstPart}
            <br />
            <span className="text-gray-400">{secondPart}</span>
          </>
        );
      }
    }
    return title;
  };

  return (
    <>
      {!seamlessTop && (
        <div
          className="h-20 w-full bg-gradient-to-b from-white to-[#f5f5f5] sm:h-24"
          aria-hidden="true"
        />
      )}
      <section className="w-full bg-[#f5f5f5] py-20">
        <div className="mx-auto max-w-[76rem] px-4 md:px-6">
          {showSecurity && (
            <div className="mb-16 border-b border-gray-300 pb-16">
              <h3 className="text-4xl font-normal leading-tight tracking-[-0.025em] text-black md:text-5xl">
                Privacy &amp; Security
                <br />
                <span className="text-gray-400">Trust Architecture</span>
              </h3>
              <p className="mt-6 max-w-3xl text-base font-normal leading-relaxed tracking-[-0.025em] text-black">
                Your documents stay in your tenant, isolated at the database layer with enforced row-level security. Everything is encrypted with AES-256 at rest and TLS 1.3 in transit. Workers operate under defined permissions with full audit trails and human oversight on every output.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-8">
                <p className="max-w-2xl text-2xl font-normal leading-snug tracking-[-0.025em] text-black md:text-3xl">
                  Built for enterprise security and regulatory alignment
                </p>
                <div className="ml-auto flex items-center gap-5">
                  <img src="/compliance/gdpr.svg" alt="GDPR" className="h-24 w-24 opacity-30" />
                  <img src="/compliance/ccpa.svg" alt="CCPA" className="h-24 w-24 opacity-30" />
                  <img src="/compliance/cpra.svg" alt="CPRA" className="h-24 w-24 opacity-30" />
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col items-end gap-12 lg:flex-row lg:gap-16">
            <div className="flex h-64 flex-1 flex-col justify-end">
              <div>
                <h2 className="text-3xl font-normal leading-tight tracking-[-0.025em] text-black md:text-4xl">
                  {renderTitle()}
                </h2>
                <p className="mt-4 max-w-xl text-base font-normal tracking-[-0.025em] text-black">
                  {description}
                </p>
              </div>
              <div className="mt-6">
                {ctaHref ? (
                  <a
                    href={ctaHref}
                    target={ctaHref.startsWith("http") ? "_blank" : undefined}
                    rel={ctaHref.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group relative inline-flex items-center overflow-hidden rounded-full bg-black px-6 py-3 text-sm font-medium tracking-tight text-white transition-opacity hover:opacity-80"
                  >
                    {ctaLabel}
                  </a>
                ) : (
                  <TalkToSalesButtonCompact />
                )}
              </div>
            </div>

            <div className="w-full lg:w-auto">
              <AnimatedAbilityCard industry={industry} />
            </div>
          </div>
        </div>
      </section>
      <div
        className="h-20 w-full bg-gradient-to-b from-[#f5f5f5] to-white sm:h-24"
        aria-hidden="true"
      />
    </>
  );
}

export { CTASection };
