"use client";

"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const TermsOfUse: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Terms of Use
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-6">
              Last updated: September 19, 2025
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex gap-16">
          <div className="max-w-2xl flex-1 min-w-0">
          <div className="border-b border-gray-200 mb-16"></div>

          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Agreement to Terms</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Welcome to Cyrenza, the vertical AI Knowledge Worker company. By creating an account, accessing our services, or using any part of our platform, you enter into a binding legal agreement with Cyrenza Inc. These Terms of Use govern your relationship with us and outline your rights and responsibilities as a user of our industry-specific Knowledge Workers.
                </p>
                <p>
                  If you disagree with any part of these terms, you must discontinue use of our platform immediately. Your continued use of Cyrenza constitutes acceptance of these terms and any future modifications.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Cyrenza Platform</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Cyrenza provides purpose-built AI Knowledge Workers engineered vertical by vertical, featuring 80 specialized Knowledge Workers within 8 industry verticals. Our Financial Operations team includes accountants, auditors, risk analysts, and investment specialists. Property Management capabilities span asset managers, leasing agents, and market research analysts. Legal Services encompass contract analysts, litigation support, and compliance officers.
                </p>
                <p>
                  Our platform integrates seamlessly with your existing business tools, providing intelligent automation, predictive analytics, and professional-grade output across all business functions.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Account Creation and Management</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Creating a Cyrenza account requires providing accurate business information, including company details, contact information, and intended use cases. You are solely responsible for maintaining the confidentiality of your account credentials and all activities conducted under your account.
                </p>
                <p>
                  Account holders must be authorized representatives of their organizations with decision-making authority for AI platform implementations. Corporate accounts require verification of business registration and may involve additional onboarding procedures.
                </p>
                <p>
                  You must immediately notify our security team at security@cyrenza.com of any suspected unauthorized access, security breaches, or suspicious activity related to your account. We reserve the right to temporarily suspend accounts pending security investigations.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Platform Usage Guidelines</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Cyrenza's AI workforce platform is designed exclusively for legitimate business operations that align with ethical AI practices and professional standards. Users must comply with all applicable laws, industry regulations, and maintain the highest standards of professional conduct when deploying Knowledge Workers across their organizational workflows.
                </p>
                <p>
                  <span className="text-black font-medium">Ethical AI Deployment:</span> Users are strictly prohibited from deploying Knowledge Workers for discriminatory practices, biased decision-making, or any activities that could result in unfair treatment based on protected characteristics.
                </p>
                <p>
                  <span className="text-black font-medium">Intellectual Property Protection:</span> Any attempts to reverse engineer, decompile, disassemble, or extract our proprietary AI models, algorithms, or underlying technology architecture constitute a material breach of these terms.
                </p>
                <p>
                  <span className="text-black font-medium">System Integrity:</span> Users must not engage in activities that could compromise platform performance, security, or availability for other customers.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>AI Agent Deployment and Oversight</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Each of our 80 specialized Knowledge Workers operates within carefully defined parameters and capabilities specific to their designated role across the eight major industry verticals. Users bear full responsibility for providing appropriate context, high-quality data, and clear instructions.
                </p>
                <p>
                  <span className="text-black font-medium">Human Oversight:</span> While our AI agents are built to professional standards and follow industry best practices, all AI-generated content requires appropriate human oversight and validation before implementation.
                </p>
                <p>
                  <span className="text-black font-medium">Regulatory Compliance:</span> Users must ensure that AI agent deployment complies with all applicable industry-specific regulations, professional standards, and organizational governance requirements.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Data Ownership and Processing Rights</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  You retain complete ownership of all data, documents, and intellectual property uploaded to or processed through the Cyrenza platform. We do not claim ownership rights to your business information, strategies, or proprietary data.
                </p>
                <p>
                  By using our platform, you grant Cyrenza a limited, non-exclusive license to process your data solely for the purpose of delivering AI workforce services. Your data is never used to train public AI models or shared with other customers.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Subscription and Payment Terms</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Cyrenza operates on a custom pricing model tailored to each organization's specific needs and Knowledge Worker requirements. Pricing factors include the number of active Knowledge Workers, usage volume, integration complexity, and support level requirements.
                </p>
                <p>
                  All subscriptions require advance payment and are subject to our commercial terms agreed upon during the sales process. Price adjustments require 60 days written notice for enterprise accounts and 30 days for standard subscriptions.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Intellectual Property and Technology Rights</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Cyrenza owns all rights, title, and interest in the platform infrastructure, AI models, algorithms, software architecture, and related intellectual property. This includes our proprietary 80-agent system, predictive analytics capabilities, and integration frameworks.
                </p>
                <p>
                  Users receive a limited, revocable license to access and use the platform for legitimate business purposes during their subscription period. This license does not permit reverse engineering, replication, or creation of competing AI workforce solutions.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Service Level Commitments</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Cyrenza maintains a 99.9% uptime service level agreement with redundant infrastructure, automated failover capabilities, and continuous monitoring. Planned maintenance is scheduled during off-peak hours with advance notification.
                </p>
                <p>
                  Support response times vary by subscription tier: Enterprise customers receive 4-hour response for critical issues, 24-hour for standard issues. Professional plans receive 24-hour response for all inquiries.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Limitation of Liability</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Cyrenza provides AI workforce services "as is" with professional-grade quality assurance but cannot guarantee perfect accuracy in all AI-generated outputs. Users must implement appropriate review processes for business-critical decisions.
                </p>
                <p>
                  Our liability is limited to direct damages not exceeding the fees paid during the twelve months preceding any claim. We exclude liability for indirect, consequential, or punitive damages, including lost profits, business interruption, or data loss.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Account Termination</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Either party may terminate the subscription agreement with appropriate notice as specified in the service agreement. Users may export their data before termination through our data portability tools.
                </p>
                <p>
                  Upon termination, we provide a 30-day grace period for data retrieval before beginning our secure deletion process. Knowledge Workers created for your account are deactivated immediately upon termination to prevent unauthorized access.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Modifications and Legal Framework</h2>
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  These terms may be updated to reflect new platform features, legal requirements, or business practices. Material changes require 60 days notice for enterprise customers and 30 days for other users.
                </p>
                <p>
                  Any dispute arising out of or relating to these Terms shall first be addressed through good-faith negotiations. If unresolved within 30 days, disputes shall be referred to binding arbitration in accordance with the rules of the International Chamber of Commerce (ICC).
                </p>
              </div>
            </section>
          </div>
          </div>
          <LegalNav />
        </div>
      </section>

      <CTASection 
        title="Built on trust. Ready to work."
        description="The policies you've just read aren't just compliance — they're how we build. Purpose-built AI Knowledge Workers for each industry vertical, with enterprise-grade security, privacy by design, and full transparency engineered in."
      />

      <Footer />
    </div>
  );
};
