"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const LawEnforcementRequests: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Law Enforcement<br />
              Request Policy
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
                <p>This policy describes how Cyrenza, Inc. (&ldquo;Cyrenza&rdquo;) responds to requests from law enforcement and government authorities for customer data.</p>
              </div>

              <div className="space-y-16">
                {/* 1. Our Principles */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Our Principles</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. Cyrenza respects the privacy of its customers and is committed to protecting Customer Data.</p>
                    <p>1.2. Cyrenza does not voluntarily provide Customer Data to law enforcement or government authorities.</p>
                    <p>1.3. Cyrenza discloses Customer Data only when legally compelled to do so by valid legal process, and only to the minimum extent required.</p>
                  </div>
                </div>

                {/* 2. Types of Legal Process */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Types of Legal Process</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>2.1. Cyrenza may be required to disclose data in response to:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li><span className="font-medium">Subpoenas</span> &ndash; A formal demand for records, typically from a court or government agency.</li>
                      <li><span className="font-medium">Court Orders</span> &ndash; An order from a court of competent jurisdiction requiring disclosure.</li>
                      <li><span className="font-medium">Search Warrants</span> &ndash; A warrant issued by a judge upon a showing of probable cause.</li>
                      <li><span className="font-medium">National Security Requests</span> &ndash; Including National Security Letters (NSLs) and orders issued under the Foreign Intelligence Surveillance Act (FISA), to the extent required by law.</li>
                      <li><span className="font-medium">International Requests</span> &ndash; Valid requests from foreign governments processed through appropriate legal channels (such as mutual legal assistance treaties).</li>
                    </ul>
                  </div>
                </div>

                {/* 3. Our Process */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Our Process</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>3.1. <span className="font-medium">Review.</span> All requests are reviewed by Cyrenza&rsquo;s legal team for validity, scope, and jurisdictional authority.</p>
                    <p>3.2. <span className="font-medium">Narrow Scope.</span> Cyrenza objects to requests that are overly broad, vague, or otherwise legally deficient, and seeks to narrow the scope of disclosure.</p>
                    <p>3.3. <span className="font-medium">Customer Notice.</span> Unless legally prohibited, Cyrenza will notify the affected customer before disclosing their data, so that the customer may seek legal remedies.</p>
                    <p>3.4. <span className="font-medium">Minimum Disclosure.</span> Cyrenza provides only the data specifically identified in the legal process and required by law.</p>
                    <p>3.5. <span className="font-medium">No Backdoors.</span> Cyrenza does not provide any government with direct or unfettered access to Customer Data. Cyrenza does not build &ldquo;back doors&rdquo; or provide encryption keys to any government authority.</p>
                  </div>
                </div>

                {/* 4. Data Encryption */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Data Encryption</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. Customer Data is encrypted at rest and in transit. Even when Cyrenza is required to produce data, encryption protections apply to the extent permissible.</p>
                    <p>4.2. Cyrenza uses per-tenant encryption. Disclosure related to one customer does not expose data belonging to other customers.</p>
                  </div>
                </div>

                {/* 5. Transparency */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Transparency</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. Cyrenza publishes an annual transparency report covering:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>The number of law enforcement requests received, by type and jurisdiction.</li>
                      <li>The number of requests where data was produced.</li>
                      <li>The number of requests where Cyrenza objected or sought to narrow scope.</li>
                      <li>The number of customers notified.</li>
                    </ul>
                    <p>5.2. The transparency report does not include information that Cyrenza is legally prohibited from disclosing.</p>
                  </div>
                </div>

                {/* 6. Emergency Requests */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Emergency Requests</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. In emergency situations involving imminent danger of death or serious physical injury, Cyrenza may disclose data to law enforcement without a court order, in accordance with applicable law.</p>
                    <p>6.2. Emergency disclosures are limited to information necessary to address the emergency and are documented and reported in the transparency report.</p>
                  </div>
                </div>

                {/* 7. International Requests */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. International Requests</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. Cyrenza is a United States company. Requests from foreign law enforcement agencies must be processed through appropriate legal channels, such as mutual legal assistance treaties (MLATs) or other recognized international frameworks.</p>
                    <p>7.2. Cyrenza does not comply with foreign government requests that conflict with U.S. law.</p>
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
