"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { ArrowUpRight } from 'lucide-react';

interface LegalCardProps {
  title: string;
  description: string;
  href: string;
}

function LegalCard({ title, description, href }: LegalCardProps) {
  return (
    <Link to={href} className="group/link block">
      <div className="flex h-64 w-full flex-col border border-[#F5F5F5] bg-[#F5F5F5] p-4">
        <div className="flex items-start justify-between">
          <span className="text-xs font-normal tracking-[-0.025em] text-gray-500">Legal</span>
        </div>
        <div className="flex-1" />
        <div>
          <h3 className="relative mb-2 inline-flex items-center text-left text-sm font-normal tracking-[-0.025em] text-black">
            {title}
            <ArrowUpRight
              aria-hidden="true"
              className="absolute -right-3.5 h-3 w-3 translate-x-[-0.125rem] translate-y-[0.125rem] opacity-0 transition-all duration-200 group-hover/link:translate-x-0 group-hover/link:translate-y-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:translate-y-0 group-focus-visible/link:opacity-100"
            />
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-black leading-relaxed line-clamp-3 min-h-[2.5rem]">{description}</p>
        </div>
      </div>
    </Link>
  );
}

const legalDocuments: LegalCardProps[] = [
  {
    title: 'Website Terms of Use',
    description: 'The terms governing access to and use of Cyrenza’s public website.',
    href: '/legal/website-terms-of-use',
  },
  {
    title: 'Privacy Policy',
    description: 'How Cyrenza collects, uses, discloses, retains, and protects personal data.',
    href: '/legal/privacy-policy',
  },
  {
    title: 'Cookie Policy',
    description: 'How Cyrenza uses cookies and similar technologies on its public website.',
    href: '/legal/cookie-policy',
  },
  {
    title: 'Professional Authority and AI Policy',
    description: 'How Cyrenza approaches AI, evidence, deterministic methods, professional review, and human authority.',
    href: '/legal/professional-authority-and-ai-policy',
  },
];

export const Legal: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      <div className="flex items-start pt-40">
        <div className="mx-auto w-full max-w-[76rem] px-4 md:px-6">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.025em] text-black leading-tight">Legal</h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.025em] leading-snug max-w-2xl text-black" style={{ fontFamily: "var(--font-editorial)" }}>
              This Legal Center contains the terms and policies that apply to Cyrenza’s website and, as our services become available, the agreements that govern evaluations and customer use. These documents may be updated as Cyrenza develops, and each page identifies its effective date and current version.
            </p>
          </div>
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="mx-auto max-w-[76rem] px-4 md:px-6">
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {legalDocuments.map((document) => <LegalCard key={document.href} {...document} />)}
          </div>
        </div>
      </section>

      <CTASection
        title="A defined assignment. A measured engagement."
        description="Initial access is limited to principal CRE investors with active acquisition teams and eligible income-producing property transactions."
        ctaHref="/contact-sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
};
