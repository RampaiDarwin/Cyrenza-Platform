"use client";

import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" } as const;

const Newsroom = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              News<br />
              <span className="text-gray-400">from Cyrenza.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Company announcements, product milestones and press resources. For press enquiries, the contact route is below.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      {/* Announcements */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={serif}>Announcements will appear here</h2>
            <div className="max-w-3xl space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
              <p>
                As Cyrenza reaches company and product milestones, each announcement will appear here in reverse-chronological order.
              </p>
              <p>
                For press enquiries,{' '}
                <Link to="/contact/sales" className="text-black underline hover:no-underline">get in touch</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default Newsroom;
