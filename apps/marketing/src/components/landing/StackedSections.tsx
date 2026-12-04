"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface SectionProps {
  titleMain: string;
  titleSecondary: string;
  description: string;
  highlight: string;
  isFirst?: boolean;
}

const Section = ({
  titleMain,
  titleSecondary,
  description,
  highlight,
  isFirst = false,
}: SectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(
    scrollYProgress,
    [0, 0.3, 0.5, 0.7, 1],
    [0.92, 1, 1, 1, 0.92],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.5, 0.8, 1],
    [0.4, 1, 1, 1, 0.4],
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.3, 0.5, 0.7, 1],
    [40, 0, 0, 0, -40],
  );

  return (
    <motion.section
      ref={sectionRef}
      style={isFirst ? undefined : { opacity, scale, y }}
      className="w-full py-12 md:py-16 lg:py-20"
    >
      <div className="container mx-auto px-4 max-w-[85rem]">
        <div className="min-h-[28rem] md:min-h-[32rem] lg:min-h-[38rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-normal tracking-[-0.025em] text-black leading-tight">
              {titleMain}
              <br />
              <span className="text-gray-400">{titleSecondary}</span>
            </h2>
            <p className="mt-4 md:mt-6 text-sm md:text-lg font-normal tracking-[-0.025em] text-black max-w-3xl leading-relaxed">
              {description}
            </p>
          </div>
          <div className="mt-6 md:mt-0">
            <p
              className="text-xl sm:text-2xl md:text-3xl font-normal tracking-[-0.025em] text-black leading-snug max-w-2xl"
              style={{ fontFamily: "var(--font-editorial)" }}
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
    titleMain: "One instruction.",
    titleSecondary: "One connected record.",
    description:
      "Evidence, calculations, exceptions, review, and decisions remain connected.",
    highlight: "Professional work should not lose its sources.",
  },
  {
    titleMain: "Evidence stays connected.",
    titleSecondary: "Conclusions remain traceable.",
    description:
      "Cyrenza structures the agreed materials, records conflicts, and identifies what is missing.",
    highlight: "The model's answer is not the system of record.",
  },
  {
    titleMain: "Initial assignment.",
    titleSecondary: "Acquisition underwriting reconstruction.",
    description:
      "For eligible acquisitions of existing income-producing industrial, office, and retail properties.",
    highlight:
      "Normalized schedules, reconstructed economics, underwriting, sensitivities, exceptions, and draft decision materials.",
  },
  {
    titleMain: "Cyrenza prepares the work.",
    titleSecondary: "Your professionals retain authority.",
    description:
      "Authorized client professionals review, correct, accept, approve, and decide.",
    highlight: "Cyrenza does not make or approve the investment decision.",
  },
  {
    titleMain: "Defined scope.",
    titleSecondary: "No invented authority.",
    description:
      "Each assignment defines its evidence, jurisdiction, currency, assumptions, conventions, language, and responsibility boundaries.",
    highlight: "Unsupported work stays outside the assignment.",
  },
];

function StackedSections() {
  return (
    <div id="work" className="w-full bg-white scroll-mt-20">
      {sections.map((section, index) => (
        <Section
          key={section.titleMain}
          {...section}
          isFirst={index === 0}
        />
      ))}
    </div>
  );
}

export { StackedSections };
