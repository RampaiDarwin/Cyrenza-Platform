"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const Subprocessors: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="flex items-start pt-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Subprocessor List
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
                <p>Cyrenza, Inc. (&ldquo;Cyrenza&rdquo;) engages the following subprocessors to assist in providing the Services. This list is maintained in accordance with our <Link to="/legal/data-processing-addendum" className="underline underline-offset-4">Data Processing Addendum</Link>.</p>
                <p>Cyrenza will provide at least thirty (30) days&rsquo; advance notice before engaging a new subprocessor that processes Customer Data.</p>
                <p>To subscribe to subprocessor change notifications, contact: <span className="font-medium">privacy@cyrenza.com</span></p>
              </div>

              <div className="space-y-16">
                {/* Infrastructure Subprocessors */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Infrastructure Subprocessors</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm font-normal tracking-[-0.07em]">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 pr-4 font-semibold text-black">Subprocessor</th>
                          <th className="text-left py-3 pr-4 font-semibold text-black">Service Provided</th>
                          <th className="text-left py-3 pr-4 font-semibold text-black">Data Processed</th>
                          <th className="text-left py-3 font-semibold text-black">Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">Google Cloud Platform (Google LLC)</td>
                          <td className="py-3 pr-4 text-black align-top">Cloud infrastructure, compute, storage, networking, key management</td>
                          <td className="py-3 pr-4 text-black align-top">All platform data including Customer Data</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">Stripe, Inc.</td>
                          <td className="py-3 pr-4 text-black align-top">Payment processing and subscription management</td>
                          <td className="py-3 pr-4 text-black align-top">Billing contact information, payment tokens, transaction data</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">Auth0 (Okta, Inc.)</td>
                          <td className="py-3 pr-4 text-black align-top">Identity management and authentication</td>
                          <td className="py-3 pr-4 text-black align-top">User identity data, authentication events</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* AI Model Subprocessors */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>AI Model Subprocessors</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mb-6">
                    <p>The following providers process Customer Data transiently during AI inference operations. Customer Data is not retained by these providers beyond the duration of the inference request, and providers are contractually prohibited from using Customer Data for model training.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm font-normal tracking-[-0.07em]">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 pr-4 font-semibold text-black">Subprocessor</th>
                          <th className="text-left py-3 pr-4 font-semibold text-black">Service Provided</th>
                          <th className="text-left py-3 pr-4 font-semibold text-black">Data Processed</th>
                          <th className="text-left py-3 font-semibold text-black">Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">Google LLC (Vertex AI)</td>
                          <td className="py-3 pr-4 text-black align-top">Primary AI model inference and embedding generation</td>
                          <td className="py-3 pr-4 text-black align-top">Customer Data as input context (transient)</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">OpenAI, LLC</td>
                          <td className="py-3 pr-4 text-black align-top">AI model inference</td>
                          <td className="py-3 pr-4 text-black align-top">Customer Data as input context (transient)</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">Anthropic, PBC</td>
                          <td className="py-3 pr-4 text-black align-top">AI model inference</td>
                          <td className="py-3 pr-4 text-black align-top">Customer Data as input context (transient)</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">xAI Corp.</td>
                          <td className="py-3 pr-4 text-black align-top">AI model inference</td>
                          <td className="py-3 pr-4 text-black align-top">Customer Data as input context (transient)</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Other Service Subprocessors */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Other Service Subprocessors</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm font-normal tracking-[-0.07em]">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 pr-4 font-semibold text-black">Subprocessor</th>
                          <th className="text-left py-3 pr-4 font-semibold text-black">Service Provided</th>
                          <th className="text-left py-3 pr-4 font-semibold text-black">Data Processed</th>
                          <th className="text-left py-3 font-semibold text-black">Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-4 text-black align-top">PagerDuty, Inc.</td>
                          <td className="py-3 pr-4 text-black align-top">Incident alerting and on-call management</td>
                          <td className="py-3 pr-4 text-black align-top">Anonymized operational and incident data</td>
                          <td className="py-3 text-black align-top">United States</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Changes to This List */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Changes to This List</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm font-normal tracking-[-0.07em]">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 pr-6 font-semibold text-black">Date</th>
                          <th className="text-left py-3 font-semibold text-black">Change Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">February 22, 2026</td>
                          <td className="py-3 text-black">Initial publication</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Objection Process */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Objection Process</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>If you object to a new subprocessor, you may notify Cyrenza in writing within fifteen (15) days of receiving notice, in accordance with the <Link to="/legal/data-processing-addendum" className="underline underline-offset-4">Data Processing Addendum</Link>.</p>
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
