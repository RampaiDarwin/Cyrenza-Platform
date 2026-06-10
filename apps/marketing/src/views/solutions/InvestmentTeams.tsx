"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component
interface StackedCardProps {
  title: string;
  description: string;
  highlight: string;
}

const StackedCard = ({ title, description, highlight }: StackedCardProps) => {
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
      <div className="min-h-[28rem] md:min-h-[32rem] lg:min-h-[38rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
            {title}
          </h3>
          <p className="mt-6 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
        <p
          className="mt-10 text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug max-w-2xl"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {highlight}
        </p>
      </div>
    </motion.div>
  );
};

const InvestmentTeamsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero Section */}
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                From data room<br />
                <span className="text-gray-400">to a memo you can defend</span>
              </h1>
              <p
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#dc2626' }}
              >
                Cyrenza underwrites the deal the way your team does — rent rolls normalised, leases abstracted, NOI to IRR modelled with every input traceable — and drafts the IC memo your committee actually signs.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What Comes Back */}
      <section id="workflows" className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What Comes Back<br />
              <span className="text-gray-400">From the Data Room</span>
            </h2>
          </div>

          <div>
            <StackedCard
              title="Rent Rolls & Leases, Abstracted to the Last Option"
              description="Clause-level lease abstraction across office, retail, industrial and multifamily: base rent, escalations, recoveries, renewal options, co-tenancy and critical dates, with WALT and rent-roll reconstruction. Every field carries a citation to the source document and page."
              highlight="Every lease abstracted to the last option."
            />
            <StackedCard
              title="Underwriting Your Committee Can Interrogate"
              description="Multi-year pro forma modelling with revenue, expense and CapEx scheduling. NOI, DSCR, debt yield and IRR built from the abstracted documents, with sensitivity tables on the assumptions that matter. Every input is traceable back to the page it came from — when a committee member asks where a number came from, the answer is one click."
              highlight="Underwritten all the way to the waterfall."
            />
            <StackedCard
              title="Diligence That Surfaces Conflicts"
              description="When the rent roll disagrees with the operating statement, or the offering memorandum disagrees with both, the conflict is logged in a variance register and carried into the memo. Discrepancies are resolved on the record, with the resolution documented — never silently."
              highlight="Every conflict on the record."
            />
            <StackedCard
              title="The IC Memo, Adversarially Reviewed"
              description="An investment-committee memo in your house format: thesis, market context, asset-level underwriting, return projections and exit scenarios. Before it reaches you, an adversarial reviewer re-derives the figures and tests the citations. Anything that could not be verified is flagged in the memo, not hidden."
              highlight="The memo the committee approves."
            />
          </div>
        </div>
      </section>

      {/* Why the Output Holds Up */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Why the Output<br />
              <span className="text-gray-400">Holds Up in Committee</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Cited to the page */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Cited to<br />
                <span className="text-gray-400">the Page</span>
              </h3>
              <p
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Every figure in the deliverable carries a citation to its source document and page. From any number in the memo, a reviewer can walk back to the clause, the line item or the statement it came from. Nothing arrives unattributed.
              </p>
            </div>
            {/* Variance register */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                A Variance<br />
                <span className="text-gray-400">Register</span>
              </h3>
              <p
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Deal documents disagree with each other more often than anyone admits. When sources conflict, the discrepancy is logged in a variance register, carried into the memo, and resolved in the open. Silent reconciliation is the failure mode Cyrenza is built to prevent.
              </p>
            </div>
            {/* Adversarial review */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Adversarial<br />
                <span className="text-gray-400">Review</span>
              </h3>
              <p
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Before a memo reaches your team, a second reviewer works against it — re-deriving calculations, testing citations, hunting for unsupported claims. Anything unverified is flagged in the deliverable itself. The memo arrives already challenged.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="See a pilot memo on your deal."
        description="Send us a rent roll and the deal documents. The abstraction, the underwriting and the IC memo come back finished and tied to source — your deals, your standards, a memo you can defend."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request a pilot memo"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default InvestmentTeamsPage;
