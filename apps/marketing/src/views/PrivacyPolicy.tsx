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
      'This Privacy Policy explains how Cyrenza, Inc. (“Cyrenza,” “we,” “us,” or “our”) handles personal information collected through cyrenza.com, including the public access-request process and communications arising from it.',
      'Information processed for an accepted design-partner assignment or authorized workspace is governed by the applicable engagement terms and any privacy or data-processing terms agreed for that assignment.',
    ],
  },
  {
    title: '2. Information we collect',
    paragraphs: [
      'We may collect contact and professional information you provide, such as your name, work email, firm, role, and the details included in an access request or other communication.',
      'An access request may also include information about your firm’s acquisition activity, eligible property or transaction types, current process, available evidence, required work products, professional review authority, comparable assignments, and assignment-specific jurisdiction, currency, or document-language requirements.',
      'We may collect basic technical and usage information such as IP address, device and browser information, requested pages, timestamps, referral information, and cookie or consent preferences. Our Cookie Policy describes the relevant technologies.',
    ],
  },
  {
    title: '3. How we use information',
    paragraphs: [
      'We use personal information to operate and secure the Website, respond to communications, evaluate whether a proposed assignment fits the current design-partner scope, arrange follow-up, maintain business records, improve the access process, and comply with legal obligations.',
      'We do not treat an access request as authorization to begin professional work or process confidential transaction evidence. If an assignment proceeds, Cyrenza will establish an agreed evidence channel and engagement terms before that work begins.',
    ],
  },
  {
    title: '4. Legal bases',
    paragraphs: [
      'Where applicable law requires a legal basis, we process information as necessary for our legitimate interests in operating the Website and evaluating business inquiries, to take steps requested before entering an agreement, with consent where required, and to comply with legal obligations.',
    ],
  },
  {
    title: '5. How information is shared',
    paragraphs: [
      'We may share information with service providers that support hosting, analytics, communications, security, and business operations, subject to appropriate obligations. We may also disclose information where required by law, to protect rights or safety, or in connection with a corporate transaction.',
      'We do not publish access-request information or disclose it to unrelated parties for their own purposes merely because you submitted a request.',
    ],
  },
  {
    title: '6. International processing',
    paragraphs: [
      'Cyrenza serves a global market. Information may be processed in countries other than the one in which it was collected. Where required, we use appropriate safeguards for international transfers.',
    ],
  },
  {
    title: '7. Retention and security',
    paragraphs: [
      'We retain information for as long as reasonably necessary for the purposes described above, including follow-up, recordkeeping, dispute resolution, and legal compliance. Retention for an accepted engagement is defined by the applicable agreement and operational requirements.',
      'We use reasonable administrative, technical, and organizational measures intended to protect personal information. No transmission or storage method can be guaranteed completely secure.',
    ],
  },
  {
    title: '8. Your choices and rights',
    paragraphs: [
      'Depending on applicable law, you may have rights to request access, correction, deletion, restriction, objection, or portability, or to withdraw consent. You may also opt out of marketing communications and manage non-essential cookie preferences.',
      'To make a privacy request, email privacy@cyrenza.com. We may need to verify your identity and authority before completing a request. You may also have the right to contact your local data-protection authority.',
    ],
  },
  {
    title: '9. Children',
    paragraphs: [
      'The Website and design-partner access process are intended for business users and not for children. We do not knowingly solicit personal information from children.',
    ],
  },
  {
    title: '10. Changes and contact',
    paragraphs: [
      'We may update this policy by publishing a revised version and changing the date below. Questions about this policy may be sent to privacy@cyrenza.com.',
    ],
  },
];

export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      <div className="flex items-start pt-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.025em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.025em] text-black leading-tight mt-6">Privacy Policy</h1>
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
