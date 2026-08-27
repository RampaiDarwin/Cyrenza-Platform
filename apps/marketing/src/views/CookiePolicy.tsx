"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

const sections = [
  {
    title: '1. What this policy covers',
    paragraphs: [
      'This Cookie Policy explains how Cyrenza, Inc. uses cookies, local storage, pixels, tags, and similar technologies on cyrenza.com. It forms part of our Privacy Policy.',
    ],
  },
  {
    title: '2. Essential storage',
    paragraphs: [
      'The Website may use storage that is necessary to operate, protect, or remember the choices you make. This includes storing your cookie-consent decision so the Website can apply it on later visits.',
    ],
  },
  {
    title: '3. Analytics',
    paragraphs: [
      'With your permission where required, the Website uses analytics technologies to understand visits, page usage, and performance. Analytics consent is denied by default until you choose otherwise through the cookie controls.',
      'Analytics providers may receive technical information such as device and browser details, IP-derived location, visited pages, referral information, and timestamps. We use this information in aggregate to understand and improve the Website.',
    ],
  },
  {
    title: '4. Marketing and preferences',
    paragraphs: [
      'The cookie controls include separate choices for marketing and functional preferences. These categories are optional and may be used only when enabled and when the corresponding Website feature is present.',
    ],
  },
  {
    title: '5. Managing your choices',
    paragraphs: [
      'You can accept, decline, or manage optional categories through the Website’s cookie controls. The Cookie Settings link in the footer lets you reset your decision. You may also delete or block storage through your browser, although doing so may affect Website functionality.',
    ],
  },
  {
    title: '6. Changes and contact',
    paragraphs: [
      'We may update this policy as the Website or applicable requirements change. The current version and date will remain on this page. Questions may be sent to privacy@cyrenza.com.',
    ],
  },
];

export const CookiePolicy: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      <div className="flex items-start pt-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.025em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.025em] text-black leading-tight mt-6">Cookie Policy</h1>
            <p className="text-sm font-normal tracking-[-0.025em] text-gray-400 mt-6">Last updated: August 24, 2026</p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex gap-16">
          <div className="max-w-2xl flex-1 min-w-0">
            <div className="space-y-12">
              {sections.map((section) => (
                <section key={section.title}>
                  <h2 className="text-2xl font-medium tracking-[-0.025em] text-black mb-4" style={{ fontFamily: "var(--font-editorial)" }}>{section.title}</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                </section>
              ))}
            </div>
          </div>
          <LegalNav />
        </div>
      </section>

      <CTASection
        title="A defined assignment. A measured engagement."
        description="Each design partnership covers agreed evidence, outputs, professional review, acceptance criteria, and measurement."
        ctaHref="/contact/sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
};
