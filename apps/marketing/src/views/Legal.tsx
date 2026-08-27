"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

interface LegalCardProps {
  title: string;
  description: string;
  href: string;
}

function LegalCard({ title, description, href }: LegalCardProps) {
  return (
    <Link to={href} className="block">
      <div className="w-full p-4 border h-64 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] group transition-colors hover:bg-[#ECECEC]">
        <div className="flex items-start justify-between">
          <span className="text-xs font-normal tracking-[-0.025em] text-gray-500">Legal</span>
        </div>
        <div className="flex-1" />
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-black mb-2 text-left">{title}</h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-black leading-relaxed line-clamp-3 min-h-[2.5rem]">{description}</p>
        </div>
      </div>
    </Link>
  );
}

const legalDocuments: LegalCardProps[] = [
  {
    title: 'Terms of Use',
    description: 'The terms governing use of the Cyrenza website.',
    href: '/legal/terms',
  },
  {
    title: 'Privacy Policy',
    description: 'How Cyrenza handles personal information submitted through its website.',
    href: '/legal/privacy',
  },
  {
    title: 'Cookie Policy',
    description: 'How the Cyrenza website uses cookies and similar technologies.',
    href: '/legal/cookies',
  },
];

export const Legal: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.025em] text-black leading-tight">Legal</h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.025em] leading-snug max-w-2xl text-black" style={{ fontFamily: "var(--font-editorial)" }}>
              The public policies governing the Cyrenza website. Design-partner engagements are governed by the written terms agreed for the assignment.
            </p>
          </div>
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
              {legalDocuments.map((document) => <LegalCard key={document.href} {...document} />)}
            </div>
          </div>
        </div>
      </section>

      <CTASection
        title="A defined assignment. A measured engagement."
        description="Initial access is limited to principal CRE investors with active acquisition teams and eligible income-producing property transactions."
        ctaHref="/contact/sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
};
