"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

interface LegalCardProps {
  category: string;
  title: string;
  description: string;
  href: string;
}

function LegalCard({ category, title, description, href }: LegalCardProps) {
  return (
    <Link to={href} className="block">
      <div className="w-full p-4 border h-64 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] group transition-colors hover:bg-[#ECECEC]">
        {/* Top row - category label */}
        <div className="flex items-start justify-between">
          <span className="text-xs font-normal tracking-[-0.07em] text-gray-500">
            {category}
          </span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Document title and description */}
        <div>
          <h3 className="text-sm font-normal tracking-[-0.07em] text-black mb-2 text-left">
            {title}
          </h3>
          <p className="text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed line-clamp-3">
            {description}
          </p>
        </div>
      </div>
    </Link>
  );
}

const legalDocuments: LegalCardProps[] = [
  {
    category: 'Agreements',
    title: 'Platform Agreement',
    description: 'The master agreement governing use of the Cyrenza platform and services.',
    href: '/legal/platform-agreement',
  },
  {
    category: 'Agreements',
    title: 'Acceptable Use Policy',
    description: 'Rules for permitted and prohibited use of the Services.',
    href: '/legal/acceptable-use-policy',
  },
  {
    category: 'Agreements',
    title: 'Support and Service Level Terms',
    description: 'Uptime commitments, service credits, support channels, and response times.',
    href: '/legal/support-and-service-level-terms',
  },
  {
    category: 'Security & Data Protection',
    title: 'Security Addendum',
    description: 'Technical and organizational security measures Cyrenza implements to protect Customer Data.',
    href: '/legal/security-addendum',
  },
  {
    category: 'Security & Data Protection',
    title: 'Data Processing Addendum',
    description: 'Terms for processing personal data on behalf of customers (GDPR, CCPA/CPRA).',
    href: '/legal/data-processing-addendum',
  },
  {
    category: 'Security & Data Protection',
    title: 'Data Transfers Addendum',
    description: 'Mechanisms for lawful international data transfers (EU SCCs, UK IDTA).',
    href: '/legal/data-transfers-addendum',
  },
  {
    category: 'Privacy',
    title: 'Privacy Policy',
    description: 'How Cyrenza collects, uses, and protects personal data.',
    href: '/legal/privacy',
  },
  {
    category: 'Privacy',
    title: 'Cookie Policy',
    description: 'Use of cookies and similar technologies on our website and platform.',
    href: '/legal/cookies',
  },
  {
    category: 'AI & Transparency',
    title: 'AI Policy',
    description: 'How Cyrenza develops, deploys, and governs artificial intelligence.',
    href: '/legal/ai-policy',
  },
  {
    category: 'AI & Transparency',
    title: 'Subprocessor List',
    description: 'Third-party subprocessors engaged by Cyrenza.',
    href: '/legal/subprocessors',
  },
  {
    category: 'AI & Transparency',
    title: 'Law Enforcement Request Policy',
    description: 'How Cyrenza responds to law enforcement and government data requests.',
    href: '/legal/law-enforcement-requests',
  },
];

export const Legal: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Legal
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-6">
              Last updated: February 22, 2026
            </p>
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Transparency is central to how we build and operate Cyrenza. This page contains the agreements, policies, and addenda that govern our platform. These documents may be updated periodically as we refine our services and respond to evolving regulatory standards.
            </p>
          </div>
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto space-y-16">
            {/* Agreements */}
            <div>
              <h2 className="text-2xl font-normal tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Agreements</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
                {legalDocuments.filter(d => d.category === 'Agreements').map((doc) => (
                  <LegalCard key={doc.href} {...doc} />
                ))}
              </div>
            </div>

            {/* Security & Data Protection */}
            <div>
              <h2 className="text-2xl font-normal tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Security and Data Protection</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
                {legalDocuments.filter(d => d.category === 'Security & Data Protection').map((doc) => (
                  <LegalCard key={doc.href} {...doc} />
                ))}
              </div>
            </div>

            {/* Privacy */}
            <div>
              <h2 className="text-2xl font-normal tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Privacy</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
                {legalDocuments.filter(d => d.category === 'Privacy').map((doc) => (
                  <LegalCard key={doc.href} {...doc} />
                ))}
              </div>
            </div>

            {/* AI & Transparency */}
            <div>
              <h2 className="text-2xl font-normal tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>AI and Transparency</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
                {legalDocuments.filter(d => d.category === 'AI & Transparency').map((doc) => (
                  <LegalCard key={doc.href} {...doc} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
