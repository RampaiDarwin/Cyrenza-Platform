"use client";

import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" } as const;

const items = [
  { label: 'Blog', href: '/resources/blog', desc: 'Regular writing on applied AI in professional services, from the Cyrenza team.' },
  { label: 'Guides', href: '/resources/guides', desc: 'Practical, how-to material for teams putting AI to work inside a firm.' },
  { label: 'LearnCyrenza', href: '/resources/learn', desc: 'A five-stage professional AI education programme for practitioners in professional services.' },
  { label: 'Product Updates', href: '/resources/updates', desc: 'A running record of what is new in the platform.' },
];

const ResourcesHub = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Cyrenza educates<br />
              <span className="text-gray-400">before it sells.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Everything in this hub exists to help professional firms understand and adopt AI well, whether or not they ever buy Cyrenza.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      {/* What lives here */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={serif}>What lives here</h2>
            <div className="max-w-3xl border-t border-gray-200">
              {items.map((item) => (
                <Link key={item.label} to={item.href} className="group flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-8 border-b border-gray-200 py-5">
                  <span className="text-lg font-medium tracking-[-0.07em] text-black sm:w-48 shrink-0 group-hover:text-gray-600 transition-colors" style={serif}>
                    {item.label}
                  </span>
                  <span className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">{item.desc}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default ResourcesHub;
