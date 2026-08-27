"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

const sections = [
  {
    title: '1. Scope',
    paragraphs: [
      'These Terms of Use govern access to and use of cyrenza.com and its public pages (the “Website”), which are operated by Cyrenza, Inc. (“Cyrenza,” “we,” “us,” or “our”). By using the Website, you agree to these terms.',
      'A design-partner engagement, workspace account, or other service is governed by the separate written agreement accepted for that engagement. If those terms conflict with these Website terms, the engagement-specific terms control for that engagement.',
    ],
  },
  {
    title: '2. Website information',
    paragraphs: [
      'The Website describes work Cyrenza is building and the assignments it is presently prepared to evaluate. Website content is provided for general information and does not constitute investment, legal, tax, accounting, valuation, or other professional advice.',
      'Submitting an access request does not create an engagement, guarantee acceptance, or commit either party to proceed. Scope, evidence, outputs, review responsibilities, acceptance criteria, measurement, jurisdiction, currency, tax assumptions, accounting conventions, and document language are agreed separately for each accepted assignment.',
    ],
  },
  {
    title: '3. Professional responsibility',
    paragraphs: [
      'Cyrenza may prepare source-connected schedules, analysis, and decision materials within an agreed assignment. The client’s authorized professionals retain judgment, approval, reliance decisions, and final authority over the work and any transaction decision.',
    ],
  },
  {
    title: '4. Permitted use',
    paragraphs: [
      'You may use the Website only for lawful purposes. You must not interfere with its operation, attempt unauthorized access, introduce malicious code, scrape it in a way that impairs service, misrepresent your identity or authority, or use its content to violate another person’s rights.',
      'Information submitted in an access request must be accurate to the best of your knowledge and must not include material you are not authorized to provide. Do not send confidential transaction documents through the public form unless Cyrenza has provided an approved channel for them.',
    ],
  },
  {
    title: '5. Intellectual property',
    paragraphs: [
      'The Website, its branding, text, graphics, software, and other content are owned by Cyrenza or its licensors and are protected by applicable intellectual-property laws. These terms do not transfer ownership or grant a license beyond the limited right to access and use the Website as intended.',
    ],
  },
  {
    title: '6. Availability and external links',
    paragraphs: [
      'We may change, suspend, or retire Website content without notice. Links to third-party sites are provided for convenience; Cyrenza does not control and is not responsible for their content, availability, or practices.',
    ],
  },
  {
    title: '7. Disclaimers and liability',
    paragraphs: [
      'To the extent permitted by applicable law, the Website is provided “as is” and “as available,” without warranties of uninterrupted availability, completeness, accuracy, or fitness for a particular purpose.',
      'To the extent permitted by applicable law, Cyrenza will not be liable for indirect, incidental, special, consequential, or punitive loss arising from use of or reliance on the public Website. Nothing in these terms excludes liability that cannot lawfully be excluded.',
    ],
  },
  {
    title: '8. Changes and contact',
    paragraphs: [
      'We may update these terms by publishing a revised version on this page and changing the date below. Questions about these terms may be sent to contact@cyrenza.com.',
    ],
  },
];

export const TermsOfUse: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      <div className="flex items-start pt-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.025em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.025em] text-black leading-tight mt-6">Terms of Use</h1>
            <p className="text-sm font-normal tracking-[-0.025em] text-gray-400 mt-6">Last updated: August 24, 2026</p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex gap-16">
          <div className="max-w-2xl flex-1 min-w-0">
            <div className="border-b border-gray-200 mb-16" />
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
        description="Each design partnership covers comparable assignments with agreed evidence, outputs, professional review, acceptance criteria, and measurement."
        ctaHref="/contact/sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
};
