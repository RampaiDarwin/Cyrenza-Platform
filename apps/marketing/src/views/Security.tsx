"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Shield, Lock, Layers, Users, Search, FileCheck, ArrowRight } from 'lucide-react';

/* ─── Compliance Badges ─── */
const complianceBadges = [
  {
    label: 'GDPR Ready',
    logos: ['/compliance/gdpr.svg'],
    description: 'Full compliance with the General Data Protection Regulation, with data processing agreements, data subject rights, and lawful processing bases built into the platform.',
  },
  {
    label: 'CCPA / CPRA',
    logos: ['/compliance/ccpa.svg', '/compliance/cpra.svg'],
    description: 'Cyrenza operates as a Service Provider under the California Consumer Privacy Act and California Privacy Rights Act.',
  },
  {
    label: 'HIPAA Ready',
    logos: ['/compliance/hipaa.svg'],
    description: 'Business Associate Agreements available for customers processing protected health information.',
  },
  {
    label: 'EU Data Transfers',
    logos: [],
    description: 'Standard Contractual Clauses (Module 2 and 3), UK International Data Transfer Addendum, and Swiss-specific protections in place.',
  },
];

/* ─── Security Pillars ─── */
const securityPillars = [
  {
    icon: Shield,
    title: 'No Model Training on Your Data',
    description: 'Cyrenza contractually guarantees that Customer Data is never used to train, fine-tune, or improve AI models. Data sent to AI model providers is processed transiently and not retained beyond the request.',
  },
  {
    icon: Layers,
    title: 'Tenant Isolation by Design',
    description: 'Every customer\u2019s data is cryptographically separated with unique per-tenant encryption keys. Database queries are automatically scoped to the authenticated tenant. One customer\u2019s data can never be accessed by another.',
  },
  {
    icon: Lock,
    title: 'Encryption at Every Layer',
    description: 'AES-256 at rest with per-tenant keys via hardware-backed key management. TLS 1.3 for all data in transit. Keys rotated every 90 days with zero-downtime re-encryption. Field-level encryption for PII.',
  },
  {
    icon: Users,
    title: 'Enterprise Access Controls',
    description: 'Single sign-on via OIDC/OAuth 2.0, automated provisioning and deprovisioning via SCIM 2.0, multi-factor authentication, role-based and attribute-based access controls, and short-lived tokens with automatic rotation.',
  },
  {
    icon: Search,
    title: 'Independently Tested',
    description: 'Independent third-party penetration testing at least annually. Enterprise customers may review summary reports under NDA and conduct their own assessments with prior written approval.',
  },
  {
    icon: FileCheck,
    title: 'Enforceable Commitments',
    description: 'Our Security Addendum includes binding terms on data protection, encryption, access controls, incident response timelines, and disaster recovery targets. Contractual, auditable, and enforceable.',
  },
];

/* ─── Customer Control Cards ─── */
const controlCards = [
  {
    title: 'Data Retention',
    description: 'Set and manage data retention policies. Upon contract termination, Customer Data is available for export for 30 days and then securely deleted.',
  },
  {
    title: 'Data Governance',
    description: 'Comprehensive audit logs cover authentication, authorization, data access, configuration changes, and security events \u2014 cryptographically signed for tamper evidence.',
  },
  {
    title: 'Encryption Management',
    description: 'Per-tenant encryption keys with hardware-backed key management. Enterprise customers may specify data residency requirements with independent regional infrastructure.',
  },
  {
    title: 'User Authentication',
    description: 'Configure SSO, enforce MFA, manage user provisioning and deprovisioning via SCIM 2.0, and define role-based access policies from your admin console.',
  },
];

/* ─── AI Security Controls ─── */
const aiControls = [
  { label: 'No Model Training', description: 'Customer Data is never used to train or improve AI models. Contractually guaranteed with Cyrenza and all AI model providers.' },
  { label: 'Transient Processing', description: 'Data sent to AI providers is not retained beyond the inference request.' },
  { label: 'Content Filtering', description: 'All Agent inputs and outputs pass through safety layers to detect harmful, biased, or non-compliant content.' },
  { label: 'Provenance Tracking', description: 'Every AI-generated output includes source attribution and lineage for auditability.' },
  { label: 'Human Oversight', description: 'All Agent outputs are presented for review. No fully automated decisions with legal or significant effects on individuals.' },
];

/* ─── FAQ Items ─── */
const securityFaqs = [
  {
    question: 'Does Cyrenza train AI models on my data?',
    answer: 'No. Cyrenza contractually guarantees that Customer Data is never used to train, fine-tune, or improve foundational AI models. This applies to both Cyrenza and all AI model providers. Data sent to providers is processed transiently and not retained.',
  },
  {
    question: 'Where is my data hosted?',
    answer: 'Cyrenza\u2019s primary infrastructure is hosted on Google Cloud Platform in the United States. Enterprise customers may specify data residency requirements, with each region maintaining independent infrastructure.',
  },
  {
    question: 'How does Cyrenza isolate my data from other customers?',
    answer: 'Every tenant receives unique encryption keys. Database queries are scoped to the authenticated tenant via row-level security. Vector search indices maintain per-tenant namespace isolation. Cross-tenant access is actively monitored and blocked.',
  },
  {
    question: 'What happens if there is a data breach?',
    answer: 'Confirmed breaches affecting Customer Data are reported within 48 hours of confirmation, with sufficient information for you to fulfill your own notification obligations. Post-incident reports are published for significant incidents.',
  },
  {
    question: 'Can I conduct my own security assessment?',
    answer: 'Enterprise customers may conduct their own security assessments with prior written approval and a defined scope. Penetration test summary reports are available under NDA.',
  },
  {
    question: 'What compliance certifications does Cyrenza have?',
    answer: 'Cyrenza\u2019s security program supports compliance with GDPR, CCPA/CPRA, and HIPAA. We are actively pursuing additional third-party certifications.',
  },
  {
    question: 'How do I report a security vulnerability?',
    answer: 'Report vulnerabilities to security@cyrenza.com with a description, reproduction steps, and potential impact. Cyrenza does not pursue legal action against researchers acting in good faith.',
  },
];

/* ─── Security Resources ─── */
const securityResources = [
  { title: 'Security Addendum', href: '/legal/security-addendum' },
  { title: 'Data Processing Addendum', href: '/legal/data-processing-addendum' },
  { title: 'Privacy Policy', href: '/legal/privacy-policy' },
  { title: 'AI Policy', href: '/legal/ai-policy' },
  { title: 'Subprocessor List', href: '/legal/subprocessors' },
  { title: 'Data Transfers Addendum', href: '/legal/data-transfers-addendum' },
];

/* ═══════════════════════════════════════════════════════════ */

export const Security: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* ─── Hero ─── */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Your Data.<br />
              <span className="text-gray-400">Our Responsibility.</span>
            </h1>
            <p
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Enterprise-grade security for the most sensitive professional work &ndash; from financial analysis to legal review, insurance claims to real estate transactions.
            </p>

          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* ─── Compliance Badges ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
          <h2
            className="text-2xl font-medium tracking-[-0.07em] text-black mb-12"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Compliance &amp; Regulatory Alignment
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1">
            {complianceBadges.map((badge) => (
              <div key={badge.label} className="p-6 bg-[#F5F5F5] flex flex-col h-80 relative">
                {badge.logos.length > 0 && (
                  <div className="absolute top-5 right-5 flex items-center gap-3">
                    {badge.logos.map((logo, i) => (
                      <img key={i} src={logo} alt={badge.label} className="w-20 h-20 opacity-25" />
                    ))}
                  </div>
                )}
                <div className="flex-1" />
                <div>
                  <h3 className="text-sm font-medium tracking-[-0.07em] text-black mb-2">{badge.label}</h3>
                  <p className="text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">{badge.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ─── Security Pillars ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
          <h2
            className="text-2xl font-medium tracking-[-0.07em] text-black mb-6"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Built for Regulated Industries
          </h2>
          <p className="text-lg font-normal tracking-[-0.07em] text-black max-w-2xl leading-relaxed mb-12">
            Cyrenza serves finance, insurance, legal, real estate, consulting, and business operations teams. Security isn&rsquo;t a feature &ndash; it&rsquo;s the foundation.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1">
            {securityPillars.map((pillar) => (
              <div key={pillar.title} className="p-6 bg-[#F5F5F5] flex flex-col min-h-[16rem]">
                <pillar.icon className="w-5 h-5 text-black mb-6" strokeWidth={1.5} />
                <h3
                  className="text-lg font-normal tracking-[-0.07em] text-black mb-3"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {pillar.title}
                </h3>
                <p className="text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ─── You Stay in Control ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
          <h2
            className="text-2xl font-medium tracking-[-0.07em] text-black mb-12"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            You Stay in Control
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-1">
            {controlCards.map((card) => (
              <div key={card.title} className="p-6 bg-[#F5F5F5] min-h-[22rem] flex flex-col justify-between">
                <h3
                  className="text-lg font-normal tracking-[-0.07em] text-black mb-3"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {card.title}
                </h3>
                <p className="text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ─── AI-Specific Security ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
          <h2
            className="text-2xl font-medium tracking-[-0.07em] text-black mb-6"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            AI-Specific Security
          </h2>
          <p className="text-lg font-normal tracking-[-0.07em] text-black max-w-2xl leading-relaxed mb-8">
            Cyrenza is an AI-native platform. Security controls are designed specifically for AI workloads.
          </p>
          <div className="max-w-2xl border-t border-gray-300">
            {aiControls.map((control) => (
              <div key={control.label} className="border-b border-gray-300 py-2">
                <p className="text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                  <span className="font-medium">{control.label}</span> &ndash; {control.description}
                </p>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
          <h2
            className="text-2xl font-medium tracking-[-0.07em] text-black mb-12"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Frequently Asked Questions
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {securityFaqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={"faq-" + index}
                className="border-b border-gray-200 py-1"
              >
                <AccordionTrigger className="text-left text-lg font-normal tracking-[-0.07em] text-black hover:no-underline py-5 gap-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        </div>
      </section>

      {/* ─── Security Resources ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
          <h2
            className="text-2xl font-medium tracking-[-0.07em] text-black mb-12"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Security Resources
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
            {securityResources.map((resource) => (
              <Link key={resource.href} to={resource.href} className="block">
                <div className="p-5 bg-[#F5F5F5] h-40 flex flex-col group transition-colors hover:bg-[#ECECEC]">
                  <span className="text-xs font-normal tracking-[-0.07em] text-gray-500">Documentation</span>
                  <div className="flex-1" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-normal tracking-[-0.07em] text-black">{resource.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-black transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

        </div>
        </div>
      </section>

      <CTASection
        title="Built on trust. Ready to work."
        description="The security infrastructure you've just reviewed isn't just compliance — it's how we build. Purpose-built AI Knowledge Workers for each industry vertical, with enterprise-grade security, privacy by design, and full transparency engineered in."
      />

      <Footer />
    </div>
  );
};
