"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

export const DataProcessingAddendum: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Data Processing<br />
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
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl">
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mb-16">
                <p>
                  This Data Processing Addendum (&ldquo;DPA&rdquo;) is incorporated into the <Link to="/legal/platform-agreement" className="underline underline-offset-4">Platform Agreement</Link> (&ldquo;Agreement&rdquo;) between Cyrenza, Inc. (&ldquo;Cyrenza&rdquo; or &ldquo;Data Processor&rdquo;) and Customer (&ldquo;Data Controller&rdquo;). This DPA applies where Cyrenza processes Personal Data on behalf of Customer in connection with the Services.
                </p>
              </div>

              <div className="space-y-16">
                {/* 1. Definitions */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Definitions</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. <span className="font-medium">&ldquo;Applicable Data Protection Law&rdquo;</span> means all laws and regulations relating to the processing of Personal Data applicable to either party&rsquo;s performance under the Agreement, including GDPR, UK GDPR, CCPA/CPRA, LGPD, PIPEDA, and other applicable privacy legislation.</p>
                    <p>1.2. <span className="font-medium">&ldquo;Data Controller&rdquo;</span> means Customer, the entity that determines the purposes and means of processing Personal Data.</p>
                    <p>1.3. <span className="font-medium">&ldquo;Data Processor&rdquo;</span> means Cyrenza, the entity that processes Personal Data on behalf of the Data Controller.</p>
                    <p>1.4. <span className="font-medium">&ldquo;Data Subject&rdquo;</span> means an identified or identifiable natural person whose Personal Data is processed.</p>
                    <p>1.5. <span className="font-medium">&ldquo;Personal Data&rdquo;</span> means any information relating to a Data Subject that is processed by Cyrenza on behalf of Customer through the Services, as part of Customer Data.</p>
                    <p>1.6. <span className="font-medium">&ldquo;Personal Data Breach&rdquo;</span> means a breach of security leading to the accidental or unlawful destruction, loss, alteration, unauthorized disclosure of, or access to Personal Data.</p>
                    <p>1.7. <span className="font-medium">&ldquo;Subprocessor&rdquo;</span> means any third party engaged by Cyrenza to process Personal Data on behalf of Customer.</p>
                    <p>1.8. <span className="font-medium">&ldquo;Standard Contractual Clauses&rdquo; or &ldquo;SCCs&rdquo;</span> means the standard contractual clauses approved by the European Commission for the transfer of Personal Data to countries outside the EEA.</p>
                  </div>
                </section>

                {/* 2. Scope and Roles */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Scope and Roles</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>2.1. This DPA applies to the processing of Personal Data by Cyrenza on behalf of Customer in connection with the provision of the Services.</p>
                    <p>2.2. Customer is the Data Controller. Customer determines the purposes and means of processing Personal Data through the Services.</p>
                    <p>2.3. Cyrenza is the Data Processor. Cyrenza processes Personal Data only in accordance with Customer&rsquo;s documented instructions and Applicable Data Protection Law.</p>
                    <p>2.4. <span className="font-medium">Categories of Data Subjects</span> may include Customer&rsquo;s employees, contractors, clients, end users, and other individuals whose data is submitted to the Services.</p>
                    <p>2.5. <span className="font-medium">Categories of Personal Data</span> may include names, email addresses, contact information, employment data, financial data, and any other categories of Personal Data that Customer uploads to or processes through the Services.</p>
                    <p>2.6. <span className="font-medium">Processing Activities</span> include storage, retrieval, AI-assisted analysis, embedding generation, search indexing, and generation of Artifacts, as necessary to provide the Services.</p>
                  </div>
                </section>

                {/* 3. Customer Obligations */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Customer Obligations</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>3.1. Customer is responsible for ensuring that it has a lawful basis for processing Personal Data through the Services.</p>
                    <p>3.2. Customer is responsible for providing appropriate privacy notices to Data Subjects whose Personal Data is processed through the Services.</p>
                    <p>3.3. Customer shall ensure that all Personal Data submitted to the Services has been collected in compliance with Applicable Data Protection Law.</p>
                  </div>
                </section>

                {/* 4. Cyrenza's Processing Obligations */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Cyrenza&rsquo;s Processing Obligations</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. Cyrenza will process Personal Data only on documented instructions from Customer, including with respect to transfers of Personal Data outside the EEA, unless required to do so by applicable law. In such case, Cyrenza will inform Customer of the legal requirement before processing, unless prohibited by law.</p>
                    <p>4.2. Cyrenza will ensure that persons authorized to process Personal Data have committed to confidentiality or are under an appropriate statutory obligation of confidentiality.</p>
                    <p>4.3. Cyrenza will implement and maintain the technical and organizational security measures described in the <Link to="/legal/security-addendum" className="underline underline-offset-4">Security Addendum</Link>.</p>
                    <p>4.4. Cyrenza will not use Personal Data for any purpose other than providing the Services, and will not sell, share, or otherwise make Personal Data available to third parties except as provided in this DPA.</p>
                    <p>4.5. Cyrenza does not use Customer Data (including Personal Data) to train, fine-tune, or improve its foundational AI models.</p>
                  </div>
                </section>

                {/* 5. Subprocessors */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Subprocessors</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. Customer authorizes Cyrenza to engage Subprocessors to assist in providing the Services. A current list of Subprocessors is maintained at the <Link to="/legal/subprocessors" className="underline underline-offset-4">Subprocessor List</Link>.</p>
                    <p>5.2. Cyrenza will provide at least thirty (30) days&rsquo; advance notice before engaging a new Subprocessor that processes Personal Data, by updating the Subprocessor List and notifying Customer via email.</p>
                    <p>5.3. Customer may object to a new Subprocessor by notifying Cyrenza in writing within fifteen (15) days of receiving notice. If Cyrenza cannot reasonably accommodate the objection, Customer may terminate the affected Services.</p>
                    <p>5.4. Cyrenza will enter into written agreements with each Subprocessor imposing data protection obligations no less protective than those set forth in this DPA.</p>
                    <p>5.5. Cyrenza remains responsible for the acts and omissions of its Subprocessors.</p>
                  </div>
                </section>

                {/* 6. Data Subject Rights */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Data Subject Rights</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. Cyrenza will assist Customer in responding to Data Subject requests to exercise their rights under Applicable Data Protection Law (including rights of access, rectification, erasure, portability, restriction, and objection), taking into account the nature of the processing.</p>
                    <p>6.2. If Cyrenza receives a Data Subject request directly, Cyrenza will promptly redirect the Data Subject to Customer, unless otherwise required by law.</p>
                    <p>6.3. Cyrenza will provide reasonable technical and organizational assistance to Customer in fulfilling Data Subject requests.</p>
                  </div>
                </section>

                {/* 7. Security */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Security</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. Cyrenza will implement and maintain the technical and organizational security measures described in the <Link to="/legal/security-addendum" className="underline underline-offset-4">Security Addendum</Link>, including:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Encryption of Personal Data at rest (AES-256) and in transit (TLS 1.3).</li>
                      <li>Per-tenant encryption keys and multi-tenancy isolation.</li>
                      <li>Access controls with multi-factor authentication support.</li>
                      <li>Data loss prevention and PII detection.</li>
                      <li>Audit logging and monitoring.</li>
                      <li>Incident response procedures.</li>
                    </ul>
                    <p>7.2. Cyrenza will regularly test, assess, and evaluate the effectiveness of its security measures.</p>
                  </div>
                </section>

                {/* 8. Personal Data Breach */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8. Personal Data Breach</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>8.1. Cyrenza will notify Customer of a confirmed Personal Data Breach without undue delay, and in any event within forty-eight (48) hours of confirmation.</p>
                    <p>8.2. Notification will include, to the extent available:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>The nature of the breach, including categories and approximate number of Data Subjects and records affected.</li>
                      <li>The likely consequences of the breach.</li>
                      <li>Measures taken or proposed to address and mitigate the breach.</li>
                      <li>A contact point for further information.</li>
                    </ul>
                    <p>8.3. Cyrenza will cooperate with Customer and take reasonable steps to assist in the investigation and mitigation of the breach.</p>
                    <p>8.4. Notification shall not be construed as an acknowledgment of fault or liability.</p>
                  </div>
                </section>

                {/* 9. Data Protection Impact Assessment */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>9. Data Protection Impact Assessment</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>9.1. Cyrenza will provide reasonable assistance to Customer in conducting data protection impact assessments and prior consultations with supervisory authorities, where required under Applicable Data Protection Law, taking into account the nature of the processing and the information available to Cyrenza.</p>
                  </div>
                </section>

                {/* 10. International Data Transfers */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>10. International Data Transfers</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>10.1. Customer authorizes Cyrenza to transfer Personal Data to countries outside the EEA, UK, or Switzerland as necessary to provide the Services, subject to appropriate safeguards.</p>
                    <p>10.2. For transfers to countries without an adequacy decision, Cyrenza relies on the Standard Contractual Clauses as further described in the <Link to="/legal/data-transfers-addendum" className="underline underline-offset-4">Data Transfers Addendum</Link>.</p>
                    <p>10.3. Details of transfer mechanisms and supplementary measures are set forth in the <Link to="/legal/data-transfers-addendum" className="underline underline-offset-4">Data Transfers Addendum</Link>, which is incorporated into this DPA.</p>
                  </div>
                </section>

                {/* 11. Audits */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>11. Audits</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>11.1. Cyrenza will make available to Customer, on request, information necessary to demonstrate compliance with this DPA.</p>
                    <p>11.2. Customer (or a qualified independent auditor appointed by Customer) may conduct an audit of Cyrenza&rsquo;s processing activities, subject to:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Reasonable advance notice (not less than thirty (30) days).</li>
                      <li>Scope limited to Cyrenza&rsquo;s processing of Personal Data under the Agreement.</li>
                      <li>Conducted during normal business hours and in a manner that minimizes disruption.</li>
                      <li>Customer bearing its own costs.</li>
                    </ul>
                    <p>11.3. Cyrenza may satisfy audit requests by providing existing third-party audit reports, certifications, or compliance documentation.</p>
                  </div>
                </section>

                {/* 12. US-Specific Provisions (CCPA/CPRA) */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>12. US-Specific Provisions (CCPA/CPRA)</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>12.1. To the extent that Cyrenza processes Personal Data subject to the CCPA/CPRA, the following provisions apply:</p>
                    <p>12.2. Cyrenza acts as a &ldquo;Service Provider&rdquo; as defined under the CCPA/CPRA with respect to Personal Data it processes on behalf of Customer.</p>
                    <p>12.3. Cyrenza will not sell or share (as those terms are defined under the CCPA/CPRA) Personal Data received from Customer.</p>
                    <p>12.4. Cyrenza will not retain, use, or disclose Personal Data for any purpose other than providing the Services, and will not combine Personal Data received from Customer with Personal Data received from other sources, except as permitted by the CCPA/CPRA.</p>
                    <p>12.5. Cyrenza will comply with the CCPA/CPRA and will assist Customer in responding to verifiable consumer requests.</p>
                    <p>12.6. Cyrenza certifies that it understands the restrictions in this Section 12 and will comply with them.</p>
                  </div>
                </section>

                {/* 13. Return and Deletion of Data */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>13. Return and Deletion of Data</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>13.1. Upon termination of the Agreement, Cyrenza will maintain Customer Data (including Personal Data) for thirty (30) days to allow for data export.</p>
                    <p>13.2. After the data export period, Cyrenza will delete Personal Data in accordance with its data retention policies, except where retention is required by applicable law.</p>
                    <p>13.3. Upon request, Cyrenza will provide written confirmation of deletion.</p>
                  </div>
                </section>

                {/* 14. Term */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>14. Term</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>14.1. This DPA takes effect on the date the Agreement is executed and remains in effect for as long as Cyrenza processes Personal Data on behalf of Customer.</p>
                    <p>14.2. Obligations that by their nature should survive (including confidentiality, data return and deletion, and audit rights) will survive termination.</p>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CTASection 
        title="Built on trust. Ready to work."
        description="The policies you've just read aren't just compliance — they're how we build. Deploy AI Knowledge Workers with enterprise-grade security, privacy by design, and full transparency across every industry."
      />

      <Footer />
    </div>
  );
};
