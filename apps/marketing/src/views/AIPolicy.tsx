"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const AIPolicy: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              AI Policy
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-6">
              Last updated: February 22, 2026
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto flex gap-16">
            <div className="max-w-2xl flex-1 min-w-0">
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mb-16">
                <p>This AI Policy describes how Cyrenza, Inc. (&ldquo;Cyrenza&rdquo;) develops, deploys, and governs artificial intelligence within the Cyrenza platform. This policy is incorporated into the <Link to="/legal/platform-agreement" className="underline underline-offset-4">Platform Agreement</Link>.</p>
              </div>

              <div className="space-y-16">
                {/* 1. Our Approach to AI */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Our Approach to AI</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. Cyrenza provides an AI Workforce Platform with domain-specialized Agents that perform professional knowledge work across multiple industry verticals. Our Agents are designed to augment human professionals &ndash; not replace them.</p>
                    <p>1.2. We are committed to building AI systems that are transparent, safe, and accountable.</p>
                  </div>
                </div>

                {/* 2. How We Use AI */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. How We Use AI</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>2.1. <span className="font-medium">Agent Operations.</span> AI models process Customer inputs and data to generate work products (Artifacts) such as research, analysis, drafts, and reports.</p>
                    <p>2.2. <span className="font-medium">Retrieval.</span> AI-powered retrieval systems search and retrieve relevant information from Customer documents and data to provide context for Agent operations.</p>
                    <p>2.3. <span className="font-medium">Context Compilation.</span> AI assists in compiling and prioritizing relevant context from Customer Workspaces, documents, and prior interactions.</p>
                    <p>2.4. <span className="font-medium">Content Safety.</span> AI models are used to detect potentially harmful, biased, or non-compliant content in Agent outputs.</p>
                  </div>
                </div>

                {/* 3. AI Model Providers */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. AI Model Providers</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>3.1. Cyrenza utilizes AI models from multiple providers to power its Agents. The specific model used for any given operation may vary based on task suitability, availability, and performance.</p>
                    <p>3.2. Current AI model providers are listed in our <Link to="/legal/subprocessors" className="underline underline-offset-4">Subprocessor List</Link>.</p>
                    <p>3.3. Cyrenza may change the models or providers used for specific tasks without notice, provided the overall quality and capability of the Services are maintained.</p>
                  </div>
                </div>

                {/* 4. Customer Data and AI Training */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Customer Data and AI Training</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. <span className="font-medium">Cyrenza does not use Customer Data to train, fine-tune, or improve its foundational AI models.</span> Customer Data is processed solely to provide the Services.</p>
                    <p>4.2. AI model providers are contractually prohibited from using Customer Data for model training.</p>
                    <p>4.3. Customer Data sent to AI model providers for inference is processed transiently and is not retained by the provider beyond the duration of the request.</p>
                  </div>
                </div>

                {/* 5. Human Oversight */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Human Oversight</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. All Agent outputs are presented to users for review. Cyrenza does not automatically act on AI-generated outputs without human intervention.</p>
                    <p>5.2. Cyrenza does not make fully automated decisions that produce legal or similarly significant effects on individuals.</p>
                    <p>5.3. Customers are responsible for implementing appropriate human review processes commensurate with the risk and impact of decisions based on Agent outputs.</p>
                  </div>
                </div>

                {/* 6. Accuracy and Limitations */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Accuracy and Limitations</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. AI-generated outputs may contain errors, inaccuracies, omissions, or biased content. Outputs should be reviewed by qualified professionals before use in material business, legal, financial, or regulatory contexts.</p>
                    <p>6.2. Agent outputs do not constitute legal, financial, investment, tax, medical, insurance, or other professional advice. Cyrenza is not a licensed professional services provider.</p>
                    <p>6.3. The quality of outputs depends in part on the quality and completeness of Customer inputs and data.</p>
                  </div>
                </div>

                {/* 7. Provenance and Transparency */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Provenance and Transparency</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. Cyrenza provides provenance tracking for Agent outputs, including source attribution and lineage information, to support transparency and auditability.</p>
                    <p>7.2. Customers can review which sources and data were used to generate specific outputs.</p>
                  </div>
                </div>

                {/* 8. Safety and Content Filtering */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8. Safety and Content Filtering</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>8.1. Agent inputs and outputs pass through safety and content filtering layers designed to detect and mitigate harmful, biased, or non-compliant content.</p>
                    <p>8.2. Cyrenza implements compliance checks relevant to specific industry verticals, including protections against discriminatory content in regulated contexts.</p>
                    <p>8.3. Prompt injection protections and output validation are applied to guard against adversarial misuse of AI systems.</p>
                  </div>
                </div>

                {/* 9. Fairness and Bias */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>9. Fairness and Bias</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>9.1. Cyrenza implements measures to detect and mitigate bias in AI outputs.</p>
                    <p>9.2. We monitor AI outputs for patterns of bias and take corrective action where issues are identified.</p>
                    <p>9.3. Customers are encouraged to report concerns about biased outputs to: <span className="font-medium">ai-ethics@cyrenza.com</span></p>
                  </div>
                </div>

                {/* 10. Security of AI Systems */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>10. Security of AI Systems</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>10.1. Customer Data sent to AI models is encrypted in transit.</p>
                    <p>10.2. Context compilation includes sensitivity controls that prevent unnecessary exposure of sensitive data to AI models.</p>
                    <p>10.3. All AI model interactions are logged for audit purposes.</p>
                    <p>10.4. Further details are provided in the <Link to="/legal/security-addendum" className="underline underline-offset-4">Security Addendum</Link>.</p>
                  </div>
                </div>

                {/* 11. Changes to This Policy */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>11. Changes to This Policy</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>Cyrenza may update this AI Policy from time to time. We will provide notice of material changes through the Platform or by email.</p>
                  </div>
                </div>
              </div>
            </div>
            <LegalNav />
          </div>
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
