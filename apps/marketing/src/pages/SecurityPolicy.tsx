import React from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';

export const SecurityPolicy: React.FC = () => {
  return (
    <PolicyLayout title="Security Policy" lastUpdated="September 19, 2025">
      <section>
        <h2 className="heading-secondary text-black mb-3">Enterprise-Grade Security Framework</h2>
        <p className="text-body-medium text-primary-content mb-3">
          Cyrenza's AI workforce platform is built on a foundation of military-grade security architecture designed to protect your most sensitive business data. Our security framework encompasses the entire AI employee lifecycle, from deployment to data processing to results delivery, adhering to the NIST Cybersecurity Framework and ISO 27001 standards.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          We recognize that entrusting AI employees with your business operations requires unprecedented security measures. Our comprehensive approach includes SOC 2 Type II readiness, ISO 27001 alignment, FedRAMP authorization in progress, and industry-specific security controls tailored to each of our 8 vertical markets including HIPAA alignment, SOX readiness, and PCI DSS compliance via Adyen where applicable.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Every aspect of our platform—from the 62 specialized AI employees to the underlying infrastructure—is designed with security-first principles, ensuring your business data remains protected throughout every interaction and process. Our zero-trust architecture assumes no implicit trust and continuously validates every transaction.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          <span className="text-emphasis">Security Status:</span> SOC 2 Type II ready, ISO 27001 aligned, FedRAMP Moderate in progress, GDPR compliant, CCPA compliant. Annual security audits conducted by independent third-party firms including Deloitte Cyber Risk Services.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Our Security Commitments</h2>
        <p className="text-body-medium text-primary-content mb-3">
          We make unwavering commitments to protect your business data and maintain the highest standards of security, privacy, and operational excellence. Your data will never be used to train public AI models or shared with third-party AI providers—all AI models are customer-specific and isolated. We encrypt over 500 field patterns across all business verticals, ensuring comprehensive protection for your most sensitive data. You retain full ownership and control of your data; we never claim ownership, license rights, or derivative work rights to your business information. Your data is logically and physically isolated from other customers with separate encryption keys, database instances, and network segments. Enterprise customers can specify geographic data storage locations to meet regulatory compliance requirements.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          We implement AES-256-GCM encryption at rest and TLS 1.3 in transit for all data, with no exceptions or downgrades permitted. Encryption keys are rotated every 90 days automatically with zero-downtime deployment and no service interruption. Where technically feasible, we implement zero-knowledge encryption so even our administrators cannot access your unencrypted data. Multi-factor authentication is required for all user accounts without exception, with support for hardware tokens and biometric authentication. All system access follows strict least-privilege principles with role-based access control and regular permission audits.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Every API call, data access, and system interaction is logged with immutable, encrypted audit trails retained for 7 years. Enterprise customers have real-time access to comprehensive audit logs via API and dashboard, with export capabilities in multiple formats. We conduct quarterly penetration tests by independent security firms and promptly remediate any identified vulnerabilities. Independent security assessments and compliance audits are conducted annually, with reports available to enterprise customers under NDA. In the unlikely event of a security incident, we commit to transparent communication within 24 hours of detection.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          We guarantee 99.9% platform availability with redundant infrastructure across multiple availability zones. Continuous, real-time backup replication across geographically distributed data centers ensures zero data loss. Recovery Time Objective (RTO) of less than 1 hour and Recovery Point Objective (RPO) of near-zero for all critical systems. Our Security Operations Center (SOC) monitors threats and responds to incidents 24 hours a day, 365 days a year. Multi-region deployment with automatic failover ensures service continuity even during regional disruptions.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Full compliance with EU General Data Protection Regulation including data subject rights, consent management, and data portability. Complete adherence to California Consumer Privacy Act requirements for data transparency, deletion, and opt-out rights. Healthcare-grade security controls aligned with HIPAA requirements for protected health information (PHI). Financial controls and audit trails ready for Sarbanes-Oxley compliance for publicly traded enterprise customers. Adherence to industry-specific regulations including PCI DSS (via Adyen), FedRAMP (in progress), and sector-specific compliance frameworks.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          All employees with data access undergo comprehensive background checks and security clearances appropriate to their role. Mandatory quarterly security awareness training for all employees covering latest threats, phishing, and data protection best practices. Security-focused development lifecycle with code reviews, vulnerability scanning, and secure coding standards for all software releases. All third-party vendors and subprocessors undergo rigorous security assessments and must meet our security standards. Enterprise-grade physical security for all data centers including biometric access, 24/7 surveillance, and environmental controls.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          You can export all your data in machine-readable formats at any time with no restrictions or delays. Upon account termination or deletion request, all data is permanently deleted within 30 days with cryptographic verification. Enterprise customers can configure custom data retention policies to meet specific regulatory or business requirements. Enterprise customers receive dedicated security liaisons for incident response, compliance questions, and security configuration assistance. Enterprise option to bring your own encryption keys (BYOK) for maximum control over data encryption and access.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          Continuous threat intelligence gathering and proactive security posture improvements keep us ahead of emerging threats. Responsible disclosure program with security researchers helps identify and fix vulnerabilities before exploitation. Timely application of security patches and updates with emergency patches deployed within 24 hours of critical vulnerability disclosure. Regular security roadmap updates incorporate customer feedback and evolving regulatory requirements. Annual transparency reports detail security incidents, government requests, and compliance certifications. These commitments are not aspirational goals—they are enforceable obligations embedded in our enterprise contracts. We hold ourselves accountable through regular audits, customer reviews, and third-party certifications. Security is not a feature at Cyrenza; it's our foundation.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Data Encryption and Infrastructure Security</h2>
        <p className="text-body-medium text-primary-content mb-3">
          All data transmitted to, from, and within the Cyrenza platform is protected using Transport Layer Security (TLS) version 1.3, the latest and most secure version providing enhanced security features including forward secrecy, improved handshake performance, and resistance to downgrade attacks. This ensures all communications between your devices, our servers, and integrated systems remain completely confidential and tamper-proof. Our API communications implement comprehensive end-to-end encryption ensuring data remains encrypted throughout its entire journey. Real-time interactions with AI employees utilize secure WebSocket connections maintaining persistent encrypted channels with perfect forward secrecy. All third-party integrations meet our stringent encryption standards with regular compliance audits.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          All stored data is protected with AES-256 encryption using FIPS 140-2 Level 3 certified hardware security modules. We utilize Google Cloud KMS with customer-managed keys and automatic key rotation every 90 days with zero-downtime deployment. All file uploads, document storage, and AI model data use separate encryption keys with tenant isolation. Database encryption at rest employs transparent data encryption (TDE), and encrypted backups are stored in geographically distributed locations with client-side encryption options available. We protect master keys using Hardware Security Modules (HSMs). Enterprise customers benefit from multi-party key escrow options and Bring Your Own Key (BYOK) support for maximum control over encryption keys.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Our cloud infrastructure is built on Google Cloud Platform (GCP), leveraging their globally distributed network of SOC 2 Type II certified data centers that maintain the highest standards of physical and logical security. These facilities implement comprehensive security measures including biometric access controls, 24/7 security monitoring, environmental controls, and redundant power systems to ensure continuous availability and protection of your data. We maintain a multi-region deployment strategy that provides both performance optimization and disaster recovery capabilities. Our infrastructure spans multiple geographic regions with real-time data replication and automatic failover mechanisms ensuring your AI workforce remains operational even during regional disruptions. This approach also enables us to comply with data residency requirements while maintaining optimal performance for global customers.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          Advanced network security measures include multi-layered firewall configurations, sophisticated intrusion detection and prevention systems, and continuous network monitoring that identifies and responds to potential threats in real-time. Our security operations center conducts regular vulnerability assessments and penetration testing performed by leading cybersecurity firms to identify and address potential vulnerabilities before they can be exploited. Our application security includes isolated container-based architecture, automated vulnerability scanning, Web Application Firewall (WAF) protection, and comprehensive DDoS protection with intelligent rate limiting.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Access Control, Monitoring, and Compliance</h2>
        <p className="text-body-medium text-primary-content mb-3">
          Cyrenza enforces strong identity and access management across all accounts including multi-factor authentication (MFA), single sign-on (SSO), and least-privilege role-based access controls. All access changes are fully logged and audited. Every AI Employee runs in isolated execution environments with restricted permissions, scoped API tokens, and full activity monitoring ensuring no cross-tenant data exposure or unauthorized access. We encrypt all data in transit and at rest using tenant-specific keys and never use customer data to train public AI models—all AI models are securely versioned and customer-specific.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Our 24/7 security operations center continuously monitors for anomalies and potential threats. We maintain documented incident response procedures, immediate customer notification protocols within 24 hours of detection, and detailed post-incident reviews. Cyrenza is compliant or aligned with major global security and privacy frameworks including GDPR, CCPA, and HIPAA. We are SOC 2 Type II ready with audit scheduled for Q4 2025, ISO 27001 aligned with certification planned for Q1 2026, PCI DSS Level 1 compliant via Adyen, and SOX ready for enterprise customers. Regular penetration tests and third-party audits ensure continuous improvement.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Our infrastructure operates with a 99.9% uptime SLA, redundant systems, and cross-region backups. Disaster recovery and failover procedures are tested regularly to maintain uninterrupted service availability. If you discover a security vulnerability, please report it immediately to security@cyrenza.com with detailed vulnerability information. We maintain a bug bounty program to reward security researchers with details available at security.cyrenza.com.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Governing Law and Dispute Resolution</h2>
        <p className="text-body-medium text-primary-content mb-4">
          This Security Policy shall be governed by and construed in accordance with applicable international commercial law principles, without regard to conflict of law rules or the laws of any specific jurisdiction. This policy should be read in conjunction with our Privacy Policy and Terms of Use, which contain additional information about our legal framework and dispute resolution procedures. Any dispute arising from this Security Policy shall first be addressed through good-faith negotiations and, if unresolved within 30 days, referred to binding arbitration conducted in English in accordance with the rules of a recognized international arbitration institution such as the International Chamber of Commerce (ICC). The arbitrator's decision shall be final and binding, and judgment may be entered in any court of competent jurisdiction. The Company reserves the right to seek injunctive relief in any jurisdiction to protect its security infrastructure, intellectual property, and user data.
        </p>
      </section>
    </PolicyLayout>
  );
};
