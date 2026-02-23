"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const AcceptableUsePolicy: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Acceptable Use Policy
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
                <p>
                  This Acceptable Use Policy (&ldquo;AUP&rdquo;) governs your use of the Cyrenza platform and services (&ldquo;Services&rdquo;) and is incorporated into the <Link to="/legal/platform-agreement" className="underline underline-offset-4">Platform Agreement</Link>. Capitalized terms not defined herein have the meanings given in the Platform Agreement.
                </p>
              </div>

              <div className="space-y-16">
                {/* 1. Purpose */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Purpose</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>This AUP describes the permitted and prohibited uses of the Services. You are responsible for ensuring that your use, and the use by your Authorized Users, complies with this AUP at all times.</p>
                  </div>
                </section>

                {/* 2. Permitted Use */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Permitted Use</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>2.1. The Services are designed for professional and business use. You may use the Services to:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Execute Agent tasks for legitimate business purposes across supported industry verticals.</li>
                      <li>Store and manage business documents and data.</li>
                      <li>Generate Artifacts for internal business use.</li>
                      <li>Integrate the Platform with authorized third-party services.</li>
                      <li>Access the API for programmatic operations within your allocated quotas.</li>
                    </ul>
                  </div>
                </section>

                {/* 3. Prohibited Conduct */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Prohibited Conduct</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>You agree not to, and will not permit any Authorized User or third party to, engage in the following:</p>

                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-8 mb-3">3.1 Illegal Activities</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Use the Services for any illegal purpose or in violation of any applicable law or regulation.</li>
                      <li>Use the Services to facilitate money laundering, terrorist financing, or sanctions evasion.</li>
                      <li>Use the Services to process, store, or transmit content that violates laws governing export control, data protection, consumer protection, or unfair business practices.</li>
                    </ul>

                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-8 mb-3">3.2 Harmful Content</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Use the Services to generate, store, or transmit content that is unlawful, harmful, threatening, abusive, harassing, defamatory, obscene, or invasive of another&rsquo;s privacy.</li>
                      <li>Use the Services to generate content that exploits minors in any way.</li>
                      <li>Use the Services to generate discriminatory content based on race, sex, religion, nationality, disability, sexual orientation, or age.</li>
                    </ul>

                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-8 mb-3">3.3 Security Violations</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Attempt to gain unauthorized access to the Services, other accounts, or connected systems.</li>
                      <li>Probe, scan, or test the vulnerability of the Platform or associated systems.</li>
                      <li>Circumvent, disable, or interfere with security features of the Services.</li>
                      <li>Interfere with or disrupt the integrity or performance of the Services.</li>
                      <li>Reverse engineer, decompile, disassemble, or otherwise derive the source code of the Platform.</li>
                      <li>Introduce malware, viruses, or other harmful code.</li>
                    </ul>

                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-8 mb-3">3.4 Abuse of Resources</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Use the Services for cryptocurrency mining.</li>
                      <li>Use automated systems to access the Services in a manner exceeding reasonable human use, except through the approved API.</li>
                      <li>Resell, sublicense, or otherwise make the Services available to third parties without prior written consent.</li>
                      <li>Use the Services to build a competitive product or service.</li>
                      <li>Remove, alter, or obscure any proprietary notices or labels.</li>
                    </ul>

                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-8 mb-3">3.5 Data Misuse</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Upload or transmit Customer Data that you do not have the right to make available.</li>
                      <li>Use the Services to collect or harvest personal information of others without appropriate consent.</li>
                      <li>Use the Services to send unsolicited communications.</li>
                      <li>Attempt to access data belonging to other tenants.</li>
                    </ul>

                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-8 mb-3">3.6 AI-Specific Prohibitions</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Use Agent outputs as the sole basis for decisions with significant legal, financial, or safety implications without human review.</li>
                      <li>Misrepresent AI-generated Artifacts as human-created work in contexts where disclosure is required by law.</li>
                      <li>Use the Services to generate deepfakes, synthetic media for deception, or impersonation content.</li>
                      <li>Attempt to extract, replicate, or reverse-engineer the models, weights, or training data of the AI systems.</li>
                      <li>Use the Services to develop weapons, surveillance systems, or tools for oppression.</li>
                    </ul>
                  </div>
                </section>

                {/* 4. Industry-Specific Obligations */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Industry-Specific Obligations</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. When using industry-specific Agents (e.g., Legal, Finance, Insurance, Real Estate), you acknowledge that:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Agent outputs are not a substitute for professional advice from licensed practitioners.</li>
                      <li>You are responsible for having qualified professionals review and validate all Agent outputs before relying on them for legal, financial, medical, or regulatory purposes.</li>
                      <li>Cyrenza does not provide legal, financial, investment, insurance, or medical advice.</li>
                    </ul>
                  </div>
                </section>

                {/* 5. Monitoring and Enforcement */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Monitoring and Enforcement</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. Cyrenza reserves the right to monitor use of the Services for compliance with this AUP.</p>
                    <p>5.2. If Cyrenza determines that you have violated this AUP, we may:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Issue a warning.</li>
                      <li>Suspend or restrict your access to the Services.</li>
                      <li>Terminate your Account in accordance with the Platform Agreement.</li>
                      <li>Report violations to appropriate law enforcement authorities.</li>
                    </ul>
                    <p>5.3. Cyrenza will endeavor to provide notice before or promptly after taking enforcement action, except where immediate action is necessary to protect the security or integrity of the Services or other customers.</p>
                  </div>
                </section>

                {/* 6. Reporting Violations */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Reporting Violations</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>If you become aware of any violation of this AUP, please report it to: <span className="font-medium">abuse@cyrenza.com</span></p>
                  </div>
                </section>

                {/* 7. Changes to This Policy */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Changes to This Policy</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>Cyrenza may update this AUP from time to time. We will provide at least thirty (30) days&rsquo; notice of material changes. Your continued use of the Services after changes take effect constitutes acceptance of the updated AUP.</p>
                  </div>
                </section>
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
