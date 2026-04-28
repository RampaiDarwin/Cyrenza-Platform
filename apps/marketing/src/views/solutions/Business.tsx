"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { IndustryAgentsSection } from '@/components/solutions/IndustryAgentsSection';
import { CTASection } from '@/components/landing/CTASection';

// Stacked card component
interface StackedCardProps {
  number: string;
  title: string;
  description: string;
  index: number;
  totalCards: number;
}

const StackedCard = ({ number, title, description, index, totalCards }: StackedCardProps) => {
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
      <div className="min-h-[24rem] md:min-h-[28rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 
            className="mt-4 text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const BusinessPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                AI that maps your value stream,<br />
                <span className="text-gray-400">not just your tasks</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#f59e0b' }}
              >
                10 Knowledge Workers engineered for business operations — from Lean Six Sigma process analysis to vendor risk scoring and procurement strategy. They understand how businesses actually run because that&apos;s what they were built to analyze.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What These Agents Actually Do */}
      <section id="workflows" className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              What These Agents<br />
              <span className="text-gray-400">Actually Do</span>
            </h2>
          </div>

          <div>
            <StackedCard
              number="01"
              title="Business Intelligence & Performance Analysis"
              description="Revenue driver decomposition by product, region, channel, and customer with variance analysis. Customer segmentation using RFM, behavioral clustering, and LTV modeling. Leading indicator tracking with unit economics and percentile benchmarking."
              index={0}
              totalCards={5}
            />
            <StackedCard
              number="02"
              title="Operations Analysis & Process Improvement"
              description="End-to-end value stream mapping with cycle time, handoff, and bottleneck analysis using Theory of Constraints. Seven-waste identification, 5-Why root cause depth, and capacity planning targeting 70–85% utilization."
              index={1}
              totalCards={5}
            />
            <StackedCard
              number="03"
              title="Compliance & Regulatory Intelligence"
              description="Real-time regulatory monitoring across federal, state, and international jurisdictions. Compliance gap identification with remediation roadmaps, maturity assessments, and control testing frameworks."
              index={2}
              totalCards={5}
            />
            <StackedCard
              number="04"
              title="Vendor Risk & Third-Party Management"
              description="Weighted vendor risk scoring across data security, financial stability, operational capability, and compliance. Full-lifecycle third-party risk management aligned to OCC and FFIEC guidance with three-tier vendor classification."
              index={3}
              totalCards={5}
            />
            <StackedCard
              number="05"
              title="Procurement & Supply Chain"
              description="Kraljic portfolio analysis and category strategy covering top 80% of spend. Total cost of ownership modeling, six-dimension supplier qualification, and should-cost analysis targeting >10% savings on addressable spend."
              index={4}
              totalCards={5}
            />
          </div>
        </div>
      </section>

      {/* How the Business Agents Are Built Differently */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              How the Business Agents<br />
              <span className="text-gray-400">Are Built Differently</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Operations-Aware Retrieval */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Operations-Aware<br />
                <span className="text-gray-400">Retrieval</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The business RAG profile understands that KPI means key performance indicator, that ROI means return on investment, and that compliance means regulatory governance — not just the word &ldquo;compliance.&rdquo; Operational documents older than 2 years are deprioritized. Contracts must be active to be retrieved. Source preferences are tuned for operations: business policies, KPI definitions, compliance documentation, vendor contracts, and process documents weighted 1.3× higher than general content.
              </p>
            </div>
            {/* Frameworks */}
            <div className="lg:border-r lg:border-gray-200 lg:pr-12">
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Frameworks That<br />
                <span className="text-gray-400">Operations Teams Use</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Built on APQC Process Classification Framework, Balanced Scorecard, OKR methodology, Six Sigma DMAIC, Lean Kaizen, TQM, and ITIL. Document types include SOPs, corporate policies, vendor agreements (MSA, SLA), and RFP/RFI/RFQ templates. This isn&apos;t a list of buzzwords — it&apos;s the organizational structure the agents use to classify and reason about business processes.
              </p>
            </div>
            {/* Guardrails */}
            <div>
              <h3 className="w-fit text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                Guardrails Built<br />
                <span className="text-gray-400">for Operations</span>
              </h3>
              <p 
                className="mt-6 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                These agents cannot execute financial transactions, approve contracts, submit regulatory filings, or make vendor decisions autonomously. Recommendations capped at $1M; human review required above $100K. Vendor contract recommendations require competitive analysis and are capped at $500K. Source documents cannot be deleted. Audit logs cannot be modified. If confidence drops below 0.6, the system escalates to a human.
              </p>
            </div>
          </div>
        </div>
      </section>


      <IndustryAgentsSection 
        industry="Business" 
        title="Your Business Operations Team"
        subtitle="10 Specialized Knowledge Workers"
      />

      <CTASection 
        title="Operations intelligence that goes beyond dashboards"
        description="From value stream mapping to vendor risk scoring, Cyrenza's business agents analyze your operations the way a management consulting team would — with the frameworks, metrics, and rigor your leadership expects."
        industry="Business"
        seamlessTop
      />

      <Footer />
    </div>
  );
};

export default BusinessPage;
