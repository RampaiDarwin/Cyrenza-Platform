"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="flex items-start pt-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Privacy Policy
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
                <p>Cyrenza, Inc. (&ldquo;Cyrenza,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, store, share, and protect personal data when you use our website at cyrenza.com (&ldquo;Website&rdquo;), our AI Workforce Platform (&ldquo;Platform&rdquo;), APIs, or any related services (collectively, the &ldquo;Services&rdquo;).</p>
              </div>

              <div className="space-y-16">
                {/* 1. Scope */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Scope</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. This Privacy Policy covers personal data collected directly by Cyrenza (e.g., account registration, billing, support) and technical data collected through the operation of the Services.</p>
                    <p>1.2. When Cyrenza processes personal data on behalf of customers as part of Customer Data, Cyrenza acts as a Data Processor. Such processing is governed by our <Link to="/legal/data-processing-addendum" className="underline underline-offset-4">Data Processing Addendum</Link>. If your personal data has been submitted to the Platform by one of our customers, please direct your inquiry to that customer.</p>
                    <p>1.3. This Privacy Policy does not cover third-party websites, applications, or services linked from our Website or integrated with the Platform.</p>
                  </div>
                </div>

                {/* 2. Data Controller and Processor Roles */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Data Controller and Processor Roles</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>2.1. <span className="font-medium">Cyrenza as Data Controller.</span> Cyrenza is the Data Controller for personal data of Website visitors, account registration data, billing information, usage data, support communications, and marketing data.</p>
                    <p>2.2. <span className="font-medium">Cyrenza as Data Processor.</span> Cyrenza is the Data Processor for Customer Data containing personal data that customers upload to or process through the Platform. See our <Link to="/legal/data-processing-addendum" className="underline underline-offset-4">Data Processing Addendum</Link> for details.</p>
                  </div>
                </div>

                {/* 3. Personal Data We Collect */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Personal Data We Collect</h2>
                  <div className="space-y-8 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.1 Account and Identity Data</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Full name and email address.</li>
                        <li>Company or organization name.</li>
                        <li>Job title (if provided).</li>
                        <li>Profile picture (if provided through SSO).</li>
                        <li>User identifiers.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.2 Authentication Data</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>SSO provider data and authentication events.</li>
                        <li>Login timestamps and session identifiers.</li>
                        <li>Multi-factor authentication enrollment status.</li>
                        <li>IP address at time of authentication.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.3 Billing Data</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Billing contact name, email, and address.</li>
                        <li>Tax identification number (if applicable).</li>
                        <li>Subscription plan and payment history.</li>
                      </ul>
                      <p className="mt-4">We do <span className="font-medium">not</span> store full credit card numbers or CVV codes. Payment card data is processed and stored exclusively by our PCI DSS-certified payment processor.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.4 Usage Data</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>API call records (method, path, response status, duration).</li>
                        <li>Agent execution records (task type, status).</li>
                        <li>Feature usage patterns.</li>
                        <li>Token consumption and storage usage.</li>
                        <li>Anonymized error logs.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.5 Technical Data</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>IP address, browser type, operating system, and device type.</li>
                        <li>Referring URL and page navigation (Website only).</li>
                        <li>Timezone and language preferences.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">3.6 Communication Data</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Support ticket content and metadata.</li>
                        <li>Email correspondence and feedback.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 4. How We Use Your Personal Data */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. How We Use Your Personal Data</h2>
                  <div className="space-y-8 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.1 Service Delivery</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Creating and managing your Account.</li>
                        <li>Providing Platform functionality and processing API requests.</li>
                        <li>Managing Workspaces and organizational settings.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.2 Billing and Payments</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Processing subscription payments and invoices.</li>
                        <li>Usage-based billing and cost attribution.</li>
                        <li>Tax compliance and reporting.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.3 Security</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Monitoring for unauthorized access and security threats.</li>
                        <li>Rate limiting, abuse prevention, and audit logging.</li>
                        <li>Incident detection, response, and remediation.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.4 Service Improvement</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Analyzing aggregated, de-identified usage patterns.</li>
                        <li>Identifying and fixing bugs and performance issues.</li>
                        <li>Developing new features.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.5 Communications</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Transactional emails (account confirmation, billing receipts).</li>
                        <li>Service-related notifications (outages, maintenance, security alerts).</li>
                        <li>Responding to support requests.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.6 Marketing (With Consent)</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Marketing communications about features, products, or events.</li>
                      </ul>
                      <p className="mt-4">You may opt out at any time via the unsubscribe link or by contacting privacy@cyrenza.com.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.7 Legal and Compliance</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Complying with applicable laws and regulations.</li>
                        <li>Enforcing our Terms and responding to lawful requests.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">4.8 What We Do Not Do</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li><span className="font-medium">We do not sell your personal data.</span></li>
                        <li><span className="font-medium">We do not use Customer Data to train our AI models.</span></li>
                        <li><span className="font-medium">We do not share personal data with data brokers.</span></li>
                        <li><span className="font-medium">We do not use personal data for behavioral advertising across third-party properties.</span></li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 5. Legal Bases for Processing */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Legal Bases for Processing (EEA, UK, Switzerland)</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm font-normal tracking-[-0.07em]">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 pr-6 font-semibold text-black">Legal Basis</th>
                          <th className="text-left py-3 font-semibold text-black">Processing Activities</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 font-medium text-black align-top">Contract Performance</td>
                          <td className="py-3 text-black">Account creation, service delivery, billing, support</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 font-medium text-black align-top">Legitimate Interests</td>
                          <td className="py-3 text-black">Service improvement, security monitoring, fraud prevention, analytics</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 font-medium text-black align-top">Legal Obligation</td>
                          <td className="py-3 text-black">Tax reporting, regulatory compliance, audit log retention</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 font-medium text-black align-top">Consent</td>
                          <td className="py-3 text-black">Marketing communications, optional analytics</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">Where we rely on legitimate interests, we have conducted balancing tests to ensure our interests do not override data subjects&rsquo; rights and freedoms.</p>
                </div>

                {/* 6. Data Sharing */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Data Sharing</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. <span className="font-medium">We Do Not Sell Personal Data.</span> Under the CCPA/CPRA definition of &ldquo;sale,&rdquo; no sale of personal information occurs.</p>
                    <p>6.2. <span className="font-medium">Service Providers.</span> We share personal data with service providers who assist in operating the Services, subject to confidentiality obligations and data processing agreements. Categories include: cloud infrastructure hosting, payment processing, identity and authentication, AI model inference, and incident management.</p>
                    <p>6.3. <span className="font-medium">AI Model Providers.</span> When Customer Data is processed by AI model providers for inference, it is transmitted securely, processed only for the requested purpose, and not retained by the provider beyond the request. AI model providers are contractually prohibited from using your data for model training.</p>
                    <p>6.4. <span className="font-medium">Legal Disclosure.</span> We may disclose personal data when required by valid legal process, to comply with applicable law, to protect rights and safety, or in connection with a corporate transaction (merger, acquisition, or sale of assets).</p>
                    <p>6.5. <span className="font-medium">With Your Consent.</span> We share data with third parties when you explicitly consent, such as when you enable a third-party integration.</p>
                  </div>
                </div>

                {/* 7. International Data Transfers */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. International Data Transfers</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. The Services are primarily operated from the United States. For transfers of personal data from the EEA, UK, or Switzerland, we rely on Standard Contractual Clauses and other appropriate safeguards as described in our <Link to="/legal/data-transfers-addendum" className="underline underline-offset-4">Data Transfers Addendum</Link>.</p>
                    <p>7.2. Enterprise customers may specify data residency requirements. See Section 13 of the <Link to="/legal/security-addendum" className="underline underline-offset-4">Security Addendum</Link>.</p>
                  </div>
                </div>

                {/* 8. Data Retention */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8. Data Retention</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm font-normal tracking-[-0.07em]">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 pr-6 font-semibold text-black">Data Category</th>
                          <th className="text-left py-3 font-semibold text-black">Retention Period</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Account data</td>
                          <td className="py-3 text-black">Duration of account + 30 days</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Authentication logs</td>
                          <td className="py-3 text-black">12 months</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Billing records</td>
                          <td className="py-3 text-black">7 years</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Customer Data (active)</td>
                          <td className="py-3 text-black">Duration of subscription</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Customer Data (post-termination)</td>
                          <td className="py-3 text-black">30 days (export period)</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Audit logs</td>
                          <td className="py-3 text-black">1&ndash;7 years (per compliance requirements)</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Usage metering data</td>
                          <td className="py-3 text-black">24 months</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Support tickets</td>
                          <td className="py-3 text-black">3 years post-resolution</td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 pr-6 text-black">Marketing consent records</td>
                          <td className="py-3 text-black">Duration of consent + 5 years</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">When retention periods expire, data is permanently deleted. Legal holds may extend retention as required by law.</p>
                </div>

                {/* 9. Your Rights */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>9. Your Rights</h2>
                  <div className="space-y-8 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">9.1 General Rights</h3>
                      <p>Regardless of location, you may: access, correct, and delete your personal data; export your data in portable format; opt out of marketing; manage cookie preferences; revoke integrations; and close your Account.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">9.2 EEA, UK, and Switzerland (GDPR)</h3>
                      <p>You have the right to access (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction (Art. 18), portability (Art. 20), objection (Art. 21), and rights related to automated decision-making (Art. 22). You may lodge a complaint with your local supervisory authority. We respond to requests within thirty (30) days, extendable by sixty (60) days for complex requests.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">9.3 California (CCPA/CPRA)</h3>
                      <p>You have the right to know, delete, correct, and opt out of sale/sharing. Cyrenza does not sell or share personal information. We do not discriminate against you for exercising your rights. We respond within forty-five (45) days, extendable by forty-five (45) days.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">9.4 Brazil (LGPD)</h3>
                      <p>You have the right to confirmation of processing, access, correction, anonymization or deletion of unnecessary data, portability, and revocation of consent. We respond within fifteen (15) days.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">9.5 Canada (PIPEDA)</h3>
                      <p>You have the right to access, challenge accuracy, and withdraw consent. You may file a complaint with the Office of the Privacy Commissioner of Canada. We respond within thirty (30) days.</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">9.6 Other Jurisdictions</h3>
                      <p>For individuals subject to POPIA (South Africa), PDPA (Asia-Pacific), or other applicable data protection laws, we respect your rights as provided under your local legislation.</p>
                    </div>
                  </div>
                </div>

                {/* 10. Data Subject Requests */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>10. Data Subject Requests</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>10.1. Submit requests via email to privacy@cyrenza.com or through your Account settings.</p>
                    <p>10.2. We will verify your identity before processing requests. For requests outside your authenticated Account, we may require additional identifying information.</p>
                    <p>10.3. For requests concerning Customer Data processed on behalf of a Cyrenza customer, please contact that customer directly. We will assist our customers in responding as required.</p>
                  </div>
                </div>

                {/* 11. Cookies */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>11. Cookies</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>Our cookie practices are described in our <Link to="/legal/cookies" className="underline underline-offset-4">Cookie Policy</Link>.</p>
                  </div>
                </div>

                {/* 12. Children's Privacy */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>12. Children&rsquo;s Privacy</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>The Services are not intended for individuals under 18. We do not knowingly collect personal data from children. If we become aware of such collection, we will promptly delete it. Parents or guardians may contact privacy@cyrenza.com.</p>
                  </div>
                </div>

                {/* 13. Do Not Track and Global Privacy Control */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>13. Do Not Track and Global Privacy Control</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>13.1. The Platform does not perform cross-site tracking and does not respond to Do Not Track browser signals.</p>
                    <p>13.2. We honor Global Privacy Control (GPC) signals as an opt-out under the CCPA/CPRA. Since we do not sell or share personal information, no additional action is required, but the signal is recognized and logged.</p>
                  </div>
                </div>

                {/* 14. Changes to This Policy */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>14. Changes to This Policy</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>We may update this Privacy Policy from time to time with at least thirty (30) days&rsquo; advance notice of material changes. Your continued use after changes take effect constitutes acceptance. Prior versions are available upon request.</p>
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
