"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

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
              Last updated: February 23, 2026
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
                    <p>1.9. <span className="font-medium">&ldquo;DPA Data&rdquo;</span> means Customer Data that is provided through the Services and that constitutes Personal Data.</p>
                    <p>1.10. <span className="font-medium">&ldquo;Instructions&rdquo;</span> means any (i) documented communication from Customer which includes actions taken or input provided through the Services; or (ii) agreement between Customer and Cyrenza that requires Cyrenza to provide the Services; or (iii) the Documentation.</p>
                    <p>1.11. <span className="font-medium">&ldquo;Processing&rdquo;</span> means any operation or set of operations performed on Personal Data, whether or not by automated means, such as collecting, recording, organization, structuring, storage, adaptation, alteration, retrieval, consultation, use, disclosure by transmission, or dissemination. &ldquo;Process,&rdquo; &ldquo;Processes,&rdquo; and &ldquo;Processed&rdquo; will be interpreted accordingly.</p>
                    <p>1.12. <span className="font-medium">&ldquo;US State Privacy Law&rdquo;</span> means all state laws relating to the protection and processing of Personal Data in effect in the United States of America, which may include, without limitation, the CCPA/CPRA, the Virginia Consumer Data Protection Act (VCDPA), the Colorado Privacy Act (CPA), the Connecticut Data Privacy Act (CTDPA), the Utah Consumer Privacy Act (UCPA), the Texas Data Privacy and Security Act (TDPSA), and other comparable state privacy legislation as enacted.</p>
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
                    <p>4.6. Cyrenza will promptly notify Customer in writing if it cannot comply with the requirements of this DPA.</p>
                    <p>4.7. Cyrenza will promptly inform Customer if, in Cyrenza&rsquo;s opinion, an instruction from Customer infringes Applicable Data Protection Law.</p>
                  </div>
                </section>

                {/* 5. Subprocessors */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Subprocessors</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. Customer authorizes Cyrenza to engage Subprocessors to assist in providing the Services. A current list of Subprocessors is maintained at the <Link to="/legal/subprocessors" className="underline underline-offset-4">Subprocessor List</Link>.</p>
                    <p>5.2. Cyrenza will provide at least thirty (30) days&rsquo; advance notice before engaging a new Subprocessor that processes Personal Data, by updating the Subprocessor List and notifying Customer via email.</p>
                    <p>5.3. Customer may object to a new Subprocessor on reasonable grounds relating to the protection of Personal Data by notifying Cyrenza in writing within fifteen (15) days of receiving notice (the &ldquo;Objection Notice&rdquo;). In such case, Cyrenza shall have the right to cure the objection through one of the following options: (i) Cyrenza will offer an alternative to provide the Services without such Subprocessor; (ii) Cyrenza will take the corrective steps requested by Customer in the Objection Notice and proceed to use the Subprocessor; (iii) Cyrenza may cease to provide, or Customer may agree not to use, whether temporarily or permanently, the particular aspect or feature of the Services that would involve the use of such Subprocessor; or (iv) Customer may cease providing Personal Data to Cyrenza for processing. If none of the above options are commercially feasible, in Cyrenza&rsquo;s reasonable judgment, and the objection has not been resolved to the satisfaction of the parties within thirty (30) days of Cyrenza&rsquo;s receipt of the Objection Notice, then either party may terminate the affected Services and Customer will be refunded any prepaid but unused fees for the applicable subscriptions covering periods following the date of such termination. Other than accepting such cure as may be offered by Cyrenza, such termination right is Customer&rsquo;s sole and exclusive remedy if Customer objects to any new Subprocessor.</p>
                    <p>5.4. Cyrenza will enter into written agreements with each Subprocessor imposing data protection obligations no less protective than those set forth in this DPA.</p>
                    <p>5.5. Cyrenza remains responsible for the acts and omissions of its Subprocessors.</p>
                  </div>
                </section>

                {/* 6. Government and Law Enforcement Access */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Government and Law Enforcement Access</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. Cyrenza will inform Customer, to the extent legally permitted, if Cyrenza receives any legally binding request for disclosure of Personal Data by a law enforcement or government authority. If Cyrenza is legally prohibited from notifying Customer, Cyrenza will use best efforts to request a waiver of the prohibition and will document that request. Cyrenza will notify Customer once the prohibition expires or has been lifted, with the aim of providing as much relevant information to Customer as reasonably possible.</p>
                    <p>6.2. Cyrenza will inform Customer of any notice, inquiry, or investigation by a supervisory authority with respect to Personal Data processed under this DPA.</p>
                    <p>6.3. Cyrenza does not voluntarily provide Personal Data to law enforcement or government authorities and discloses Personal Data only when legally compelled to do so by valid legal process.</p>
                    <p>6.4. Cyrenza&rsquo;s procedures for responding to law enforcement and government requests are further described in the <Link to="/legal/law-enforcement-requests" className="underline underline-offset-4">Law Enforcement Request Policy</Link>.</p>
                  </div>
                </section>

                {/* 7. Data Subject Rights */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Data Subject Rights</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. Cyrenza will assist Customer in responding to Data Subject requests to exercise their rights under Applicable Data Protection Law (including rights of access, rectification, erasure, portability, restriction, and objection), taking into account the nature of the processing.</p>
                    <p>7.2. If Cyrenza receives a Data Subject request directly (including &ldquo;verifiable consumer requests&rdquo; as defined by the CCPA/CPRA), Cyrenza will promptly redirect the Data Subject to Customer. Other than to acknowledge receipt or identify the Data Subject, Cyrenza will not respond to any Data Subject request without prior written authorization from Customer, unless otherwise required by law.</p>
                    <p>7.3. Cyrenza will provide reasonable technical and organizational assistance to Customer in fulfilling Data Subject requests.</p>
                  </div>
                </section>

                {/* 8. Security */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8. Security</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>8.1. Cyrenza will implement and maintain the technical and organizational security measures described in the <Link to="/legal/security-addendum" className="underline underline-offset-4">Security Addendum</Link>, including:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Encryption of Personal Data at rest (AES-256) and in transit (TLS 1.3).</li>
                      <li>Per-tenant encryption keys and multi-tenancy isolation.</li>
                      <li>Access controls with multi-factor authentication support.</li>
                      <li>Data loss prevention and PII detection.</li>
                      <li>Audit logging and monitoring.</li>
                      <li>Incident response procedures.</li>
                    </ul>
                    <p>8.2. Cyrenza will regularly test, assess, and evaluate the effectiveness of its security measures.</p>
                  </div>
                </section>

                {/* 9. Personal Data Breach */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>9. Personal Data Breach</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>9.1. Cyrenza will notify Customer of a confirmed Personal Data Breach without undue delay, and in any event within forty-eight (48) hours of confirmation.</p>
                    <p>9.2. Notification will include, to the extent available:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>The nature of the breach, including categories and approximate number of Data Subjects and records affected.</li>
                      <li>The likely consequences of the breach.</li>
                      <li>Measures taken or proposed to address and mitigate the breach.</li>
                      <li>A contact point for further information.</li>
                    </ul>
                    <p>9.3. Cyrenza will cooperate with Customer and take reasonable steps to assist in the investigation and mitigation of the breach.</p>
                    <p>9.4. Notification shall not be construed as an acknowledgment of fault or liability.</p>
                  </div>
                </section>

                {/* 10. Data Protection Impact Assessment */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>10. Data Protection Impact Assessment</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>10.1. Cyrenza will provide reasonable assistance to Customer in conducting data protection impact assessments and prior consultations with supervisory authorities, where required under Applicable Data Protection Law, taking into account the nature of the processing and the information available to Cyrenza.</p>
                  </div>
                </section>

                {/* 11. International Data Transfers */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>11. International Data Transfers</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>11.1. Customer authorizes Cyrenza to transfer Personal Data to countries outside the EEA, UK, or Switzerland as necessary to provide the Services, subject to appropriate safeguards.</p>
                    <p>11.2. For transfers to countries without an adequacy decision, Cyrenza relies on the Standard Contractual Clauses as further described in the <Link to="/legal/data-transfers-addendum" className="underline underline-offset-4">Data Transfers Addendum</Link>.</p>
                    <p>11.3. Details of transfer mechanisms and supplementary measures are set forth in the <Link to="/legal/data-transfers-addendum" className="underline underline-offset-4">Data Transfers Addendum</Link>, which is incorporated into this DPA.</p>
                  </div>
                </section>

                {/* 12. Audits */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>12. Audits</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>12.1. Cyrenza will make available to Customer, on request, information necessary to demonstrate compliance with this DPA.</p>
                    <p>12.2. Customer (or a qualified independent auditor appointed by Customer) may conduct an audit of Cyrenza&rsquo;s processing activities, subject to:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Reasonable advance notice (not less than thirty (30) days).</li>
                      <li>Scope limited to Cyrenza&rsquo;s processing of Personal Data under the Agreement.</li>
                      <li>Conducted during normal business hours and in a manner that minimizes disruption.</li>
                      <li>Customer bearing its own costs.</li>
                    </ul>
                    <p>12.3. Cyrenza may satisfy audit requests by providing existing third-party audit reports, certifications, or compliance documentation.</p>
                  </div>
                </section>

                {/* 13. US-Specific Data Protection Obligations */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>13. US-Specific Data Protection Obligations</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>13.1. To the extent applicable under US State Privacy Law, Cyrenza certifies that it understands and will comply with its obligations under US State Privacy Law.</p>
                    <p>13.2. Cyrenza will only process Personal Data for the purposes set out in this DPA, the Agreement, or the Instructions, unless otherwise permitted by law.</p>
                    <p>13.3. Cyrenza will not &ldquo;sell&rdquo; or &ldquo;share&rdquo; (as defined by the CCPA/CPRA) Personal Data received from Customer.</p>
                    <p>13.4. Cyrenza will not retain, use, or disclose Personal Data outside of the direct business relationship between Cyrenza and Customer, unless otherwise required or permitted by law.</p>
                    <p>13.5. Cyrenza will process Personal Data in a manner that provides no less than the level of privacy protection required by US State Privacy Law.</p>
                    <p>13.6. Cyrenza will not combine any Personal Data with Personal Data that Cyrenza receives from or on behalf of a third party other than Customer, or collects from Cyrenza&rsquo;s own interactions with individuals, provided that Cyrenza may combine Personal Data as permitted under US State Privacy Law or if directed to do so by Customer.</p>
                    <p>13.7. Cyrenza will not attempt to reidentify any deidentified data Customer provides to Cyrenza, except for the sole purpose of determining whether the deidentification processes are compliant with Applicable Data Protection Law.</p>
                    <p>13.8. Cyrenza grants Customer the right to take reasonable and appropriate steps to (i) ensure that Cyrenza uses Personal Data in a manner consistent with Applicable Data Protection Law and (ii) stop and remediate unauthorized use of Personal Data.</p>
                    <p>13.9. Cyrenza acts as a &ldquo;Service Provider&rdquo; as defined under the CCPA/CPRA, and equivalent processor roles under other US State Privacy Laws, with respect to Personal Data it processes on behalf of Customer.</p>
                    <p>13.10. Cyrenza will assist Customer in responding to verifiable consumer requests and equivalent data subject rights requests under all applicable US State Privacy Laws.</p>
                  </div>
                </section>

                {/* 14. Future AI Regulations */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>14. Future AI Regulations</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>14.1. In the event that new legislation or regulations are implemented that specifically govern the use of artificial intelligence solutions, both parties agree to review this DPA to ensure compliance with such legislation and regulations.</p>
                    <p>14.2. If substantial modifications are required to the terms and conditions of this DPA to render it or the parties&rsquo; performance under it compliant with any regulations implemented following its effective date, both parties shall negotiate in good faith to make necessary amendments.</p>
                    <p>14.3. Should new regulations render the continued provision of Services under this Agreement infeasible or unlawful, either party may initiate termination by providing written notice to the other party. Termination shall be effective after a reasonable notice period, as agreed upon by both parties.</p>
                    <p>14.4. The termination of this DPA due to the aforementioned regulations shall not relieve either party from any outstanding obligations or liabilities incurred prior to the termination.</p>
                    <p>14.5. If any provision of this DPA is found to be inconsistent with future regulations, such provision shall be interpreted in a manner consistent with the applicable laws, or if necessary, deemed null and void without affecting the validity of the remaining provisions.</p>
                  </div>
                </section>

                {/* 15. Return and Deletion of Data */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>15. Return and Deletion of Data</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>15.1. Upon termination of the Agreement, Cyrenza will maintain Customer Data (including Personal Data) for thirty (30) days to allow for data export.</p>
                    <p>15.2. After the data export period, Cyrenza will delete Personal Data in accordance with its data retention policies, except where retention is required by applicable law.</p>
                    <p>15.3. Upon request, Cyrenza will provide written confirmation of deletion.</p>
                  </div>
                </section>

                {/* 16. Term */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>16. Term</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>16.1. This DPA takes effect on the date the Agreement is executed and remains in effect for as long as Cyrenza processes Personal Data on behalf of Customer.</p>
                    <p>16.2. Obligations that by their nature should survive (including confidentiality, data return and deletion, and audit rights) will survive termination.</p>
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
