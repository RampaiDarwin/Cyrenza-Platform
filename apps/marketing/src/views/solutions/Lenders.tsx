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

const LendersPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero Section */}
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Credit memos<br />
                <span className="text-gray-400">with nothing hidden</span>
              </h1>
              <p
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#dc2626' }}
              >
                Cyrenza turns a borrower package into a credit memo your committee can sign — DSCR, debt yield and LTV sized from the documents, every figure traced to its source, every gap flagged at intake.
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
              <span className="text-gray-400">From the Borrower Package</span>
            </h2>
          </div>

          <div>
            <StackedCard
              title="The Package, Abstracted and Gap-Checked"
              description="Rent rolls, leases, operating statements and borrower financials normalised into structured, source-cited data. Missing or inconsistent documents are flagged at intake — before they become a surprise in committee — and every extracted field cites the page it came from."
              highlight="The file is complete before the analysis starts."
            />
            <StackedCard
              title="Sizing You Can Defend"
              description="Debt sized against LTV, DSCR and debt-yield constraints, with stress scenarios on rate, vacancy and rollover. Every input in the sizing traces back to the borrower's own documents, so when the committee asks why the proceeds are what they are, the answer is in the file."
              highlight="Sized to constraints, not to hope."
            />
            <StackedCard
              title="The Credit Memo, Adversarially Reviewed"
              description="A credit memo in your house format: transaction summary, sponsor and asset analysis, sizing, risks and mitigants, and covenant recommendations. Before it reaches you, an adversarial reviewer re-derives the figures and tests every citation. Anything unverified is flagged in the memo, not hidden."
              highlight="The memo the credit committee signs."
            />
            <StackedCard
              title="The File Stays Underwritten After Close"
              description="Ongoing DSCR tests, reporting-covenant tracking and lease-expiry watch run from the same corpus that underwrote the loan. When headroom narrows or a covenant trips, the alert arrives with the source clause and the current numbers attached."
              highlight="Surveillance from the same data that closed the loan."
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
                Every figure in the memo carries a citation to its source document and page. From the DSCR in the sizing grid to the expiry in the risk section, a reviewer can walk any number back to the clause or statement it came from.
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
                Borrower packages disagree with themselves — the rent roll against the operating statement, the budget against the trailing twelve. Conflicts are logged in a variance register and resolved in the open, never silently absorbed into the model.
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
                Before a memo reaches your desk, a second reviewer works against it — re-deriving the sizing, testing citations, hunting for unsupported claims. Anything unverified is flagged in the deliverable itself. The memo arrives already challenged.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="See a pilot memo on a live file."
        description="Send us a borrower package. The abstraction, the sizing and the credit memo come back finished and tied to source — your book, your standards, a memo you can defend."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request a pilot memo"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default LendersPage;
