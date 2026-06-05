"use client";

import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" } as const;

const primary = [
  { label: 'Finance', href: '/solutions/finance', desc: '30 specialists for valuation, LBO and DCF modelling, equity research, credit and capital markets.' },
  { label: 'Legal', href: '/solutions/legal', desc: '28 specialists for contract review, M&A due diligence, litigation support and compliance.' },
  { label: 'Insurance', href: '/solutions/insurance', desc: '26 specialists for claims, underwriting, coverage analysis, reserving and reinsurance.' },
  { label: 'Commercial Real Estate', href: '/solutions/commercial-real-estate', desc: '17 specialists for underwriting, acquisition, valuation, lease abstraction and asset management.' },
  { label: 'Residential Real Estate', href: '/solutions/residential-real-estate', desc: '14 specialists for valuation, listing optimisation, buyer intelligence and transaction coordination.' },
  { label: 'Consulting', href: '/solutions/consulting', desc: '17 specialists for research, benchmarking, strategy, proposals and slide building.' },
];

const supporting = [
  { label: 'Marketing', href: '/solutions/marketing', desc: '14 specialists for brand strategy, campaign planning, content and performance analytics.' },
  { label: 'Business Operations', href: '/solutions/business', desc: '14 specialists for change management, business intelligence, policy, compliance and vendor risk.' },
];

function VerticalList({ items }: { items: { label: string; href: string; desc: string }[] }) {
  return (
    <div className="max-w-3xl mt-8 border-t border-gray-200">
      {items.map((item) => (
        <Link key={item.label} to={item.href} className="group flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 border-b border-gray-200 py-5">
          <span className="text-lg font-medium tracking-[-0.07em] text-black sm:w-64 shrink-0 group-hover:text-gray-600 transition-colors" style={serif}>
            {item.label}
          </span>
          <span className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">{item.desc}</span>
        </Link>
      ))}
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
              A workforce built for your industry,<br />
              <span className="text-gray-400">not adapted to it.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Cyrenza does not stretch one product across every sector. Each industry gets its own workforce, shaped by the workflows of that industry and staffed to the depth it requires. Choose your industry below.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      {/* Primary */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={serif}>Primary industries</h2>
            <p className="max-w-2xl text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
              Six industries carry a dedicated, deeply staffed workforce.
            </p>
            <VerticalList items={primary} />
          </div>
        </div>
      </section>

      {/* Supporting */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={serif}>Supporting industries</h2>
            <p className="max-w-2xl text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
              Two industries cross every other one, staffed to handle the work that scatters across a team.
            </p>
            <VerticalList items={supporting} />
          </div>
        </div>
      </section>

      <CTASection
        title="Find the specialists for your firm."
        description="A Cyrenza demo runs on data shaped like yours, in your industry, not a generic feature tour."
      />
      <Footer />
    </div>
  );
};

export default SolutionsOverview;
