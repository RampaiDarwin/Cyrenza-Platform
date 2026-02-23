"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const SecurityAddendum: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Security Addendum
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
                  This Security Addendum (&ldquo;Addendum&rdquo;) is incorporated into the <Link to="/legal/platform-agreement" className="underline underline-offset-4">Platform Agreement</Link> between Cyrenza, Inc. (&ldquo;Cyrenza&rdquo;) and Customer. It describes the technical and organizational security measures that Cyrenza implements to protect the confidentiality, integrity, and availability of Customer Data.
                </p>
              </div>

              <div className="space-y-16">
                {/* 1. Security Program */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Security Program</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. Cyrenza maintains a formal information security program that includes policies and standards, risk assessment processes, security awareness training, incident response procedures, business continuity planning, and vendor risk management.</p>
                    <p>1.2. Security policies are reviewed and updated at least annually.</p>
                    <p>1.3. Cyrenza&rsquo;s security program is overseen by dedicated security personnel with regular reporting to leadership.</p>
                  </div>
                </section>

                {/* 2. Encryption */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Encryption</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-4 mb-3">2.1 Data at Rest</h3>
                    <p>2.1.1. All Customer Data is encrypted at rest using AES-256 encryption.</p>
                    <p>2.1.2. Cyrenza uses an envelope encryption architecture with per-tenant encryption keys managed through a hardware-backed key management service.</p>
                    <p>2.1.3. Encryption keys are rotated on a regular schedule (no less than every ninety (90) days) with no-downtime re-encryption.</p>
                    <p>2.1.4. Field-level encryption is applied to sensitive data fields, including personally identifiable information.</p>

                    <h3 className="text-lg font-medium tracking-[-0.07em] text-black mt-8 mb-3">2.2 Data in Transit</h3>
                    <p>2.2.1. All external communications are encrypted using TLS 1.3. Legacy TLS versions (1.0, 1.1) are not supported.</p>
                    <p>2.2.2. Internal service-to-service communication is encrypted using mutual authentication and encryption.</p>
                    <p>2.2.3. HTTP Strict Transport Security (HSTS) is enforced for all web traffic.</p>
                  </div>
                </section>

                {/* 3. Access Controls */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Access Controls</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>3.1. Cyrenza implements role-based and attribute-based access controls for fine-grained authorization.</p>
                    <p>3.2. The Platform supports multi-factor authentication for all user accounts.</p>
                    <p>3.3. The Platform supports single sign-on (SSO) via industry-standard protocols (OIDC/OAuth 2.0) and automated user provisioning and deprovisioning via SCIM 2.0.</p>
                    <p>3.4. Access tokens are short-lived and subject to automatic rotation.</p>
                    <p>3.5. Cyrenza personnel access to production systems is restricted to authorized individuals, logged, and subject to periodic review. No implicit trust is granted based on network location.</p>
                  </div>
                </section>

                {/* 4. Multi-Tenancy and Isolation */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Multi-Tenancy and Isolation</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. Customer Data is logically and cryptographically isolated between tenants.</p>
                    <p>4.2. Each tenant has unique encryption keys. A compromised tenant key cannot be used to decrypt another tenant&rsquo;s data.</p>
                    <p>4.3. Database queries are automatically scoped to the authenticated tenant via row-level security and request-scoped tenant binding.</p>
                    <p>4.4. Vector search indices maintain per-tenant namespace isolation.</p>
                    <p>4.5. Cross-tenant access attempts are actively monitored and blocked.</p>
                  </div>
                </section>

                {/* 5. Network Security */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Network Security</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. Backend services operate within a private network and are not directly accessible from the internet.</p>
                    <p>5.2. A web application firewall protects against common web application threats, including those identified in the OWASP Top 10.</p>
                    <p>5.3. DDoS protection is enabled for all externally-facing endpoints.</p>
                    <p>5.4. Rate limiting is enforced per-tenant to prevent abuse and ensure fair resource allocation.</p>
                  </div>
                </section>

                {/* 6. Application Security */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Application Security</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. Cyrenza implements a data loss prevention pipeline that scans content for sensitive data categories (including PII, credentials, financial data, and health information) and applies configurable actions (allow, redact, encrypt, quarantine, or block).</p>
                    <p>6.2. AI model inputs and outputs pass through safety and content filtering layers.</p>
                    <p>6.3. All API endpoints require authentication and enforce input validation.</p>
                    <p>6.4. Security headers are applied to all responses, including Content Security Policy, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy.</p>
                  </div>
                </section>

                {/* 7. Secure Development */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Secure Development</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>7.1. All code changes require peer review before deployment.</p>
                    <p>7.2. Automated static analysis, dependency scanning, and security testing are integrated into the CI/CD pipeline.</p>
                    <p>7.3. Pre-commit controls prevent accidental exposure of secrets in source code.</p>
                    <p>7.4. Production deployments require explicit approval, and automated rollback is available on failure.</p>
                    <p>7.5. Container images are scanned for vulnerabilities before deployment and run with minimal privileges.</p>
                  </div>
                </section>

                {/* 8. Vulnerability Management */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8. Vulnerability Management</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>8.1. Cyrenza performs regular vulnerability scanning of infrastructure, dependencies, and applications.</p>
                    <p>8.2. Vulnerabilities are prioritized and remediated based on severity:</p>
                    <div className="overflow-x-auto my-6">
                      <table className="w-full text-sm font-normal tracking-[-0.07em]">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 pr-6 font-medium text-black">Severity</th>
                            <th className="text-left py-3 font-medium text-black">Target Remediation</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Critical (CVSS ≥ 9.0)</td>
                            <td className="py-3 text-gray-600">24 hours</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">High (CVSS 7.0–8.9)</td>
                            <td className="py-3 text-gray-600">7 days</td>
                          </tr>
                          <tr className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-black">Medium (CVSS 4.0–6.9)</td>
                            <td className="py-3 text-gray-600">30 days</td>
                          </tr>
                          <tr>
                            <td className="py-3 pr-6 text-black">Low (CVSS &lt; 4.0)</td>
                            <td className="py-3 text-gray-600">90 days</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p>8.3. Dependencies are monitored for security advisories and updated on a regular basis.</p>
                  </div>
                </section>

                {/* 9. Penetration Testing */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>9. Penetration Testing</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>9.1. Cyrenza engages independent third-party firms to conduct penetration testing on at least an annual basis.</p>
                    <p>9.2. Findings are tracked to remediation and summary reports are available to Enterprise customers under NDA.</p>
                    <p>9.3. Enterprise customers may conduct their own security assessments of the Platform with prior written approval and defined scope.</p>
                  </div>
                </section>

                {/* 10. Monitoring and Audit Logging */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>10. Monitoring and Audit Logging</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>10.1. Cyrenza maintains real-time security monitoring with automated alerting for security events.</p>
                    <p>10.2. Comprehensive audit logs are maintained for all security-relevant events, including authentication, authorization decisions, data access, configuration changes, and security threats.</p>
                    <p>10.3. Audit log entries include a unique event identifier, timestamp, actor, resource, action, outcome, and distributed tracing correlation.</p>
                    <p>10.4. Audit logs are cryptographically signed for tamper evidence and stored in append-only storage.</p>
                    <p>10.5. Audit log retention periods are configurable based on compliance requirements.</p>
                  </div>
                </section>

                {/* 11. Incident Response */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>11. Incident Response</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>11.1. Cyrenza maintains an incident response program with defined procedures for detection, triage, containment, investigation, remediation, and post-incident review.</p>
                    <p>11.2. Confirmed data breaches affecting Customer Data are reported to affected customers within forty-eight (48) hours of confirmation, providing sufficient information for the customer to fulfill their own notification obligations.</p>
                    <p>11.3. Post-incident reports are published for significant incidents.</p>
                  </div>
                </section>

                {/* 12. Disaster Recovery and Business Continuity */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>12. Disaster Recovery and Business Continuity</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>12.1. Cyrenza maintains infrastructure across multiple geographic zones with automated failover.</p>
                    <p>12.2. Recovery objectives:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li><span className="font-medium">Recovery Time Objective (RTO):</span> 15 minutes</li>
                      <li><span className="font-medium">Recovery Point Objective (RPO):</span> 5 minutes</li>
                    </ul>
                    <p>12.3. Automated backups are maintained with cross-region replication and thirty (30) day retention.</p>
                    <p>12.4. Disaster recovery procedures are tested periodically.</p>
                  </div>
                </section>

                {/* 13. Data Residency */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>13. Data Residency</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>13.1. Enterprise customers may specify data residency requirements. Each data residency region maintains independent infrastructure, including separate storage, search indices, and database resources.</p>
                    <p>13.2. Cross-region data transfers are logged for audit purposes and performed only for legitimate operational reasons (such as disaster recovery or customer-requested migration).</p>
                  </div>
                </section>

                {/* 14. Personnel Security */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>14. Personnel Security</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>14.1. All Cyrenza employees with access to customer data or production systems undergo background checks.</p>
                    <p>14.2. All employees receive security awareness training upon hire and annually thereafter, including role-specific training for engineering and operations personnel.</p>
                    <p>14.3. Access is revoked immediately upon employee termination.</p>
                  </div>
                </section>

                {/* 15. Third-Party and Vendor Security */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>15. Third-Party and Vendor Security</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>15.1. Cyrenza conducts security assessments of all third-party service providers that process Customer Data before engagement and on an ongoing basis.</p>
                    <p>15.2. Third-party providers are contractually required to maintain appropriate security measures and are bound by data processing agreements.</p>
                    <p>15.3. Current subprocessors are listed in the <Link to="/legal/subprocessors" className="underline underline-offset-4">Subprocessor List</Link>.</p>
                  </div>
                </section>

                {/* 16. Shared Responsibility */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>16. Shared Responsibility</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>16.1. Security is a shared responsibility. Cyrenza is responsible for securing the Platform infrastructure, application, and data processing environment. Customer is responsible for:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Maintaining the security of Account credentials, API keys, and access tokens.</li>
                      <li>Managing Authorized User access and enabling multi-factor authentication.</li>
                      <li>Classifying data and configuring appropriate controls within the Platform.</li>
                      <li>Securing third-party integration credentials.</li>
                      <li>Promptly reporting suspected security incidents to security@cyrenza.com.</li>
                    </ul>
                  </div>
                </section>

                {/* 17. Responsible Disclosure */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>17. Responsible Disclosure</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>17.1. Cyrenza encourages responsible disclosure of security vulnerabilities. Researchers should report findings to security@cyrenza.com with detailed descriptions, reproduction steps, and potential impact.</p>
                    <p>17.2. Cyrenza will not pursue legal action against researchers who comply with this policy, make good faith efforts to avoid privacy violations and service disruption, and report findings promptly.</p>
                    <p>17.3. Cyrenza acknowledges valid vulnerability reports and may offer recognition or bug bounty rewards for qualifying findings.</p>
                  </div>
                </section>

                {/* 18. Compliance */}
                <section>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>18. Compliance</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>18.1. Cyrenza&rsquo;s security program is designed to support compliance with applicable data protection and industry regulations, including GDPR, CCPA/CPRA, and HIPAA (Business Associate Agreement available upon request).</p>
                    <p>18.2. Enterprise customers may request compliance documentation, including audit reports, penetration test summaries, and responses to security questionnaires, by contacting compliance@cyrenza.com.</p>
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
