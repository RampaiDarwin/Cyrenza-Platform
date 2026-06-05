"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const SupportAndServiceLevelTerms: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="flex items-start pt-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Support and<br />
              Service Level Terms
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
                  These Support and Service Level Terms (&ldquo;SLT&rdquo;) are incorporated into the <Link to="/legal/platform-agreement" className="underline underline-offset-4">Platform Agreement</Link>. Capitalized terms not defined herein have the meanings given in the Platform Agreement.
                </p>
              </div>

              <div className="space-y-16">
                {/* 1. Uptime Commitment */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Uptime Commitment</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. Cyrenza commits to maintaining the availability of the Services as specified in your Order Form or Subscription Plan. Unless otherwise agreed in an Order Form, the following monthly uptime targets apply:</p>
                    <div className="overflow-x-auto my-6">
                      <table className="w-full text-sm font-normal tracking-[-0.07em]">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 pr-6 font-medium text-black">Plan</th>
                            <th className="text-left py-3 font-medium text-black">Monthly Uptime Target</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Starter</td>
                            <td className="py-3 text-gray-600">99.5%</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Business</td>
                            <td className="py-3 text-gray-600">99.9%</td>
                          </tr>
                          <tr>
                            <td className="py-3 pr-6 text-black">Enterprise</td>
                            <td className="py-3 text-gray-600">99.95% (or as specified in Order Form)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p>1.2. <span className="font-medium">Uptime Calculation.</span> Monthly uptime is calculated as: ((Total Minutes in Month − Downtime Minutes) / Total Minutes in Month) × 100.</p>
                    <p>1.3. <span className="font-medium">Exclusions.</span> The following are excluded from uptime calculations:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Scheduled maintenance with at least forty-eight (48) hours&rsquo; advance notice.</li>
                      <li>Force majeure events.</li>
                      <li>Issues caused by your systems, code, or third-party integrations.</li>
                      <li>Features designated as &ldquo;Beta&rdquo; or &ldquo;Preview.&rdquo;</li>
                      <li>Degradation caused by exceeding your rate limits or quotas.</li>
                    </ul>
                  </div>
                </section>

                {/* 2. Service Credits */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Service Credits</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>2.1. If Cyrenza fails to meet the applicable uptime commitment in a given month, you may be eligible for service credits as follows:</p>
                    <div className="overflow-x-auto my-6">
                      <table className="w-full text-sm font-normal tracking-[-0.07em]">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 pr-6 font-medium text-black">Monthly Uptime Achieved</th>
                            <th className="text-left py-3 font-medium text-black">Service Credit</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">99.0% – below commitment</td>
                            <td className="py-3 text-gray-600">10% of monthly fee</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">95.0% – 98.9%</td>
                            <td className="py-3 text-gray-600">25% of monthly fee</td>
                          </tr>
                          <tr>
                            <td className="py-3 pr-6 text-black">Below 95.0%</td>
                            <td className="py-3 text-gray-600">50% of monthly fee</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p>2.2. Service credits must be requested within thirty (30) days of the end of the month in which the downtime occurred.</p>
                    <p>2.3. Credits are applied to future invoices and are not redeemable for cash.</p>
                    <p>2.4. Service credits are your sole and exclusive remedy for any failure by Cyrenza to meet the uptime commitment.</p>
                  </div>
                </section>

                {/* 3. Scheduled Maintenance */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Scheduled Maintenance</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>3.1. Cyrenza performs scheduled maintenance during low-traffic windows with at least forty-eight (48) hours&rsquo; advance notice.</p>
                    <p>3.2. Emergency maintenance may be performed with shorter or no notice when necessary to protect the security or integrity of the Services.</p>
                  </div>
                </section>

                {/* 4. Support Channels */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Support Channels</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. Cyrenza provides support as specified in your Subscription Plan:</p>
                    <div className="overflow-x-auto my-6">
                      <table className="w-full text-sm font-normal tracking-[-0.07em]">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 pr-6 font-medium text-black">Support Feature</th>
                            <th className="text-left py-3 pr-4 font-medium text-black">Starter</th>
                            <th className="text-left py-3 pr-4 font-medium text-black">Business</th>
                            <th className="text-left py-3 font-medium text-black">Enterprise</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Documentation & Knowledge Base</td>
                            <td className="py-3 pr-4 text-gray-600">✓</td>
                            <td className="py-3 pr-4 text-gray-600">✓</td>
                            <td className="py-3 text-gray-600">✓</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Email Support</td>
                            <td className="py-3 pr-4 text-gray-600">✓</td>
                            <td className="py-3 pr-4 text-gray-600">✓</td>
                            <td className="py-3 text-gray-600">✓</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Chat Support</td>
                            <td className="py-3 pr-4 text-gray-400">—</td>
                            <td className="py-3 pr-4 text-gray-600">✓</td>
                            <td className="py-3 text-gray-600">✓</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Phone Support</td>
                            <td className="py-3 pr-4 text-gray-400">—</td>
                            <td className="py-3 pr-4 text-gray-400">—</td>
                            <td className="py-3 text-gray-600">✓</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Dedicated Success Manager</td>
                            <td className="py-3 pr-4 text-gray-400">—</td>
                            <td className="py-3 pr-4 text-gray-400">—</td>
                            <td className="py-3 text-gray-600">✓</td>
                          </tr>
                          <tr>
                            <td className="py-3 pr-6 text-black">Custom Onboarding</td>
                            <td className="py-3 pr-4 text-gray-400">—</td>
                            <td className="py-3 pr-4 text-gray-400">—</td>
                            <td className="py-3 text-gray-600">✓</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>

                {/* 5. Response Times */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Response Times</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. Cyrenza targets the following initial response times based on issue priority:</p>
                    <div className="overflow-x-auto my-6">
                      <table className="w-full text-sm font-normal tracking-[-0.07em]">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 pr-4 font-medium text-black">Priority</th>
                            <th className="text-left py-3 pr-4 font-medium text-black">Description</th>
                            <th className="text-left py-3 pr-4 font-medium text-black">Starter</th>
                            <th className="text-left py-3 pr-4 font-medium text-black">Business</th>
                            <th className="text-left py-3 font-medium text-black">Enterprise</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-4 text-black">Critical</td>
                            <td className="py-3 pr-4 text-gray-600">Service unavailable</td>
                            <td className="py-3 pr-4 text-gray-600">24 hours</td>
                            <td className="py-3 pr-4 text-gray-600">4 hours</td>
                            <td className="py-3 text-gray-600">1 hour</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-4 text-black">High</td>
                            <td className="py-3 pr-4 text-gray-600">Major feature impacted</td>
                            <td className="py-3 pr-4 text-gray-600">48 hours</td>
                            <td className="py-3 pr-4 text-gray-600">8 hours</td>
                            <td className="py-3 text-gray-600">4 hours</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-4 text-black">Medium</td>
                            <td className="py-3 pr-4 text-gray-600">Minor feature impact</td>
                            <td className="py-3 pr-4 text-gray-600">5 business days</td>
                            <td className="py-3 pr-4 text-gray-600">2 business days</td>
                            <td className="py-3 text-gray-600">1 business day</td>
                          </tr>
                          <tr>
                            <td className="py-3 pr-4 text-black">Low</td>
                            <td className="py-3 pr-4 text-gray-600">General inquiry</td>
                            <td className="py-3 pr-4 text-gray-600">10 business days</td>
                            <td className="py-3 pr-4 text-gray-600">5 business days</td>
                            <td className="py-3 text-gray-600">2 business days</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p>5.2. Enterprise customers may negotiate custom response times and support terms in their Order Form.</p>
                  </div>
                </section>

                {/* 6. Infrastructure and Disaster Recovery */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Infrastructure and Disaster Recovery</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. Cyrenza maintains its infrastructure across multiple availability zones with automated failover capabilities.</p>
                    <p>6.2. Cyrenza maintains a disaster recovery program with the following targets:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li><span className="font-medium">Recovery Time Objective (RTO):</span> 15 minutes</li>
                      <li><span className="font-medium">Recovery Point Objective (RPO):</span> 5 minutes</li>
                    </ul>
                    <p>6.3. Automated backups are performed with thirty (30) day retention and cross-region replication.</p>
                    <p>6.4. Disaster recovery procedures are tested periodically.</p>
                  </div>
                </section>

                {/* 7. Status Page */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Status Page</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. Cyrenza maintains a public status page where you can monitor real-time service availability and view incident history.</p>
                  </div>
                </section>

                {/* 8. Support Contact */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8. Support Contact</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <ul className="list-disc list-inside space-y-2">
                      <li><span className="font-medium">Email:</span> support@cyrenza.com</li>
                      <li><span className="font-medium">Emergency Security:</span> security@cyrenza.com</li>
                    </ul>
                  </div>
                </section>

                {/* 9. Changes to These Terms */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>9. Changes to These Terms</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>Cyrenza may update these terms from time to time. We will provide at least thirty (30) days&rsquo; notice of material changes. Enterprise customers with executed Order Forms will be notified directly.</p>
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
