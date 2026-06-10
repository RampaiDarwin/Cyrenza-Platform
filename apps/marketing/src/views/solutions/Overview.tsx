"use client";

import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" } as const;

const personas = [
  {
    label: 'Investment teams',
    href: '/solutions/investment-teams',
    desc: 'From data room to a cited IC memo — leases abstracted, the deal underwritten from NOI to IRR with every input traceable, and the memo adversarially reviewed before it reaches committee.',
  },
  {
    label: 'REITs & asset managers',
    href: '/solutions/reits-asset-managers',
    desc: 'The portfolio underwritten continuously — covenants and expiries watched from the underlying clauses, assets re-underwritten on demand, and board reporting your auditors can retrace.',
  },
  {
    label: 'Lenders',
    href: '/solutions/lenders',
    desc: 'Borrower packages into credit memos your committee can sign — DSCR, debt yield and LTV sized from the documents, gaps flagged at intake, surveillance from the same corpus after close.',
  },
];

const stages = [
  { label: 'Abstract', desc: 'Leases and rent rolls into structured, source-cited data.' },
  { label: 'Underwrite', desc: 'NOI, DSCR, debt yield, IRR — with every input traceable.' },
  { label: 'Memo', desc: 'The IC or credit memo, adversarially reviewed, ready to sign.' },
  { label: 'Monitor', desc: 'Covenants, expiries, and portfolio reporting from the same data.' },
];

function RowList({ items }: { items: { label: string; href?: string; desc: string }[] }) {
  return (
    <div className="max-w-3xl mt-8 border-t border-gray-200">
      {items.map((item) =>
        item.href ? (
          <Link key={item.label} to={item.href} className="group flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 border-b border-gray-200 py-5">
            <span className="text-lg font-medium tracking-[-0.07em] text-black sm:w-64 shrink-0 group-hover:text-gray-600 transition-colors" style={serif}>
              {item.label}
            </span>
            <span className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">{item.desc}</span>
          </Link>
        ) : (
          <div key={item.label} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 border-b border-gray-200 py-5">
            <span className="text-lg font-medium tracking-[-0.07em] text-black sm:w-64 shrink-0" style={serif}>
              {item.label}
            </span>
            <span className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">{item.desc}</span>
          </div>
        )
      )}
    </div>
  );
}

const SolutionsOverview = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Built for the people<br />
              <span className="text-gray-400">who sign.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Cyrenza is the AI platform for commercial real estate. It turns deal documents into investment and credit memos a principal or lender can put their name on — every figure traced to its source. Choose your desk below.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      {/* Personas */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={serif}>Who it&rsquo;s for</h2>
            <p className="max-w-2xl text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
              One vertical, three desks. The same source-cited discipline runs through all of them.
            </p>
            <RowList items={personas} />
          </div>
        </div>
      </section>

      {/* The deal lifecycle */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={serif}>The deal lifecycle</h2>
            <p className="max-w-2xl text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
              Four stages, each staffed by specialists built for that stage and nothing else.
            </p>
            <RowList items={stages} />
          </div>
        </div>
      </section>

      <CTASection
        title="See a pilot memo on your deal."
        description="Send us a rent roll. Get back a cited memo — your deals, your standards, a memo you can defend."
        industry="Commercial Real Estate"
        ctaHref="/contact/sales"
        ctaLabel="Request a pilot memo"
      />
      <Footer />
    </div>
  );
};

export default SolutionsOverview;
