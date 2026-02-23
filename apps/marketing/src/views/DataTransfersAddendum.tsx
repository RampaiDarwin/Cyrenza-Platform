"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const DataTransfersAddendum: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Data Transfers<br />
              Addendum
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
                <p>This Data Transfers Addendum (&ldquo;Addendum&rdquo;) supplements the <Link to="/legal/data-processing-addendum" className="underline underline-offset-4">Data Processing Addendum</Link> and the <Link to="/legal/platform-agreement" className="underline underline-offset-4">Platform Agreement</Link>. It describes the mechanisms Cyrenza, Inc. (&ldquo;Cyrenza&rdquo;) uses to ensure lawful international transfers of personal data.</p>
              </div>

              <div className="space-y-16">
                {/* 1. Scope */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Scope</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. This Addendum applies where Cyrenza transfers Personal Data from the European Economic Area (&ldquo;EEA&rdquo;), United Kingdom (&ldquo;UK&rdquo;), or Switzerland to countries that have not received an adequacy decision from the relevant authority.</p>
                  </div>
                </div>

                {/* 2. Primary Processing Location */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Primary Processing Location</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>2.1. The Services are primarily operated from data centers located in the United States.</p>
                    <p>2.2. Enterprise customers may specify data residency requirements. See the <Link to="/legal/security-addendum" className="underline underline-offset-4">Security Addendum</Link> for details on data residency options.</p>
                  </div>
                </div>

                {/* 3. Transfer Mechanisms */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Transfer Mechanisms</h2>
                  <div className="space-y-8 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.1 Standard Contractual Clauses (EEA)</h3>
                      <div className="space-y-4">
                        <p>3.1.1. For transfers of Personal Data from the EEA, Cyrenza relies on the Standard Contractual Clauses (&ldquo;SCCs&rdquo;) adopted by the European Commission (Commission Implementing Decision (EU) 2021/914).</p>
                        <p>3.1.2. The applicable modules are:</p>
                        <ul className="list-disc list-inside space-y-2">
                          <li><span className="font-medium">Module 2 (Controller to Processor):</span> Where Customer (as Controller) transfers Personal Data to Cyrenza (as Processor).</li>
                          <li><span className="font-medium">Module 3 (Processor to Sub-Processor):</span> Where Cyrenza transfers Personal Data to its subprocessors.</li>
                        </ul>
                        <p>3.1.3. The SCCs are incorporated into this Addendum by reference. In the event of conflict between this Addendum and the SCCs, the SCCs shall prevail.</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.2 UK International Data Transfer Addendum</h3>
                      <div className="space-y-4">
                        <p>3.2.1. For transfers of Personal Data from the United Kingdom, Cyrenza relies on the UK International Data Transfer Addendum to the EU SCCs (&ldquo;UK IDTA&rdquo;), issued by the Information Commissioner&rsquo;s Office under Section 119A of the UK Data Protection Act 2018.</p>
                        <p>3.2.2. The UK IDTA supplements the SCCs for purposes of UK transfers.</p>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.3 Swiss Transfers</h3>
                      <div className="space-y-4">
                        <p>3.3.1. For transfers from Switzerland, the SCCs apply as recognized by the Swiss Federal Data Protection and Information Commissioner, with applicable modifications for Swiss law.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Supplementary Measures */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Supplementary Measures</h2>
                  <div className="space-y-8 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. In addition to the SCCs, Cyrenza implements the following supplementary measures to protect transferred Personal Data:</p>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.1.1 Technical Measures</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Encryption of Personal Data at rest (AES-256) and in transit (TLS 1.3).</li>
                        <li>Per-tenant encryption keys managed through hardware-backed key management.</li>
                        <li>Pseudonymization and field-level encryption for sensitive data.</li>
                        <li>Multi-tenancy isolation with cryptographic separation between tenants.</li>
                        <li>Data loss prevention and PII detection scanning.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.1.2 Organizational Measures</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Access to Personal Data is restricted to authorized personnel on a need-to-know basis.</li>
                        <li>Personnel with access to Personal Data are subject to confidentiality obligations.</li>
                        <li>Regular security training for all employees.</li>
                        <li>Documented incident response procedures with defined notification timelines.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.1.3 Contractual Measures</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Data processing agreements with all subprocessors.</li>
                        <li>Subprocessors are contractually prohibited from using Personal Data for purposes other than providing the contracted services.</li>
                        <li>AI model providers are contractually prohibited from using Customer Data for model training.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 5. Transfer Impact Assessment */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Transfer Impact Assessment</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. Cyrenza has conducted a Transfer Impact Assessment considering:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>The legal framework of the United States regarding government access to data.</li>
                      <li>The types of Personal Data transferred.</li>
                      <li>The technical and organizational safeguards in place.</li>
                      <li>The risk to data subjects&rsquo; rights and freedoms.</li>
                    </ul>
                    <p>5.2. Based on this assessment, Cyrenza has determined that the supplementary measures described in Section 4, combined with the SCCs, provide an adequate level of protection for transferred Personal Data.</p>
                    <p>5.3. Cyrenza will reassess the Transfer Impact Assessment periodically and in response to material changes in the legal landscape.</p>
                  </div>
                </div>

                {/* 6. Government Access Requests */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Government Access Requests</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. Cyrenza&rsquo;s practices regarding government access requests are described in our <Link to="/legal/law-enforcement-requests" className="underline underline-offset-4">Law Enforcement Request Policy</Link>.</p>
                    <p>6.2. Cyrenza has not received any orders requiring bulk or indiscriminate access to Customer Data, and would challenge any such order to the extent permitted by law.</p>
                    <p>6.3. Cyrenza will notify the affected customer of a government access request before disclosure, unless legally prohibited from doing so.</p>
                  </div>
                </div>

                {/* 7. Data Subject Rights */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Data Subject Rights</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. Data subjects whose Personal Data is transferred under this Addendum retain all rights provided under the applicable data protection law and the SCCs, including the right to lodge a complaint with a supervisory authority and to seek judicial remedy.</p>
                  </div>
                </div>

                {/* 8. Subprocessor Transfers */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8. Subprocessor Transfers</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>8.1. Where Cyrenza engages subprocessors in countries without an adequacy decision, Cyrenza ensures that appropriate transfer mechanisms (including SCCs Module 3) are in place.</p>
                    <p>8.2. A current list of subprocessors and their locations is maintained at the <Link to="/legal/subprocessors" className="underline underline-offset-4">Subprocessor List</Link>.</p>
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
