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

const ReitsAssetManagersPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero Section */}
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                The portfolio,<br />
                <span className="text-gray-400">underwritten continuously</span>
              </h1>
              <p
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#dc2626' }}
              >
                Cyrenza keeps the same source-cited discipline working after close — covenants, lease expiries, NOI trends and board reporting, drawn from the documents your portfolio already generates.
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
              <span className="text-gray-400">From the Portfolio</span>
            </h2>
          </div>

          <div>
            <StackedCard
              title="One Corpus for the Whole Portfolio"
              description="Leases, amendments, operating statements and loan documents normalised into structured, source-cited data — one corpus the whole team queries instead of a folder tree nobody trusts. The Context Fabric layers in your standards, templates and prior work, so every analysis starts from your firm's conventions."
              highlight="The portfolio becomes data without losing its sources."
            />
            <StackedCard
              title="Covenants and Expiries, Watched"
              description="Critical dates, renewal windows, co-tenancy triggers and covenant headroom tracked from the underlying clauses — not from a spreadsheet someone built two analysts ago. Breaches and expiries are flagged early, with the source clause attached to every alert."
              highlight="Nothing expires unnoticed."
            />
            <StackedCard
              title="Asset Reviews and Re-Underwriting on Demand"
              description="Hold-sell analyses, refinancing packages and quarterly valuation support, re-underwritten from current documents rather than rolled forward from stale models. NOI, DSCR and debt yield rebuilt with every input traceable, so the review stands on the same footing as the original deal."
              highlight="Re-underwritten on demand, not on anniversary."
            />
            <StackedCard
              title="Reporting the Board Can Audit"
              description="Quarterly portfolio reporting with every figure cited to its source, variance against budget decomposed by driver, and conflicts between sources carried in a variance register. The pack your board reads is the pack your auditors can retrace."
              highlight="Reporting that survives the audit."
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
              <span className="text-gray-400">Holds Up Under Review</span>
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
                Every figure in the deliverable carries a citation to its source document and page. From any number in a report, a reviewer can walk back to the clause, the line item or the statement it came from. Nothing arrives unattributed.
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
                Across a portfolio, documents disagree constantly — the abstract against the amendment, the budget against the actuals. Conflicts are logged in a variance register and resolved in the open. Silent reconciliation is the failure mode Cyrenza is built to prevent.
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
                Before a report reaches your team, a second reviewer works against it — re-deriving calculations, testing citations, hunting for unsupported claims. Anything unverified is flagged in the deliverable itself. The pack arrives already challenged.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="See it on your portfolio."
        description="Send us a building's lease file and last quarter's operating statements. The abstraction, the covenant map and the cited reporting come back finished and tied to source — your assets, your standards."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request a pilot memo"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default ReitsAssetManagersPage;
