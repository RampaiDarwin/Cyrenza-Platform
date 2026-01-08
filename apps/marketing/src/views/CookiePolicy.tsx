"use client";

"use client";

import React from 'react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

export const CookiePolicy: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative mb-16">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Cookie Policy
            </h1>
            <p className="text-sm font-normal tracking-tighter text-gray-400 mt-4">
              Last updated: September 19, 2025
            </p>
            <div className="border-b border-gray-200 mt-8"></div>
          </div>

          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Understanding Cookies and Tracking Technologies</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  Cookies are small data files stored on your device when you access the Cyrenza AI workforce platform. These files enable us to recognize your device, maintain your session security, and optimize your experience across our platform. This policy complies with the EU ePrivacy Directive, GDPR Article 7, and CCPA requirements for transparent cookie usage.
                </p>
                <p>
                  Beyond traditional cookies, we use local storage, session storage, web beacons, pixel tags, and other tracking technologies to ensure seamless platform functionality. All non-essential tracking requires your explicit consent.
                </p>
                <p>
                  <span className="text-black font-medium">Legal Basis:</span> Essential cookies are processed based on legitimate interests for platform functionality. All other cookies require your informed consent, which you can withdraw at any time through our cookie preference center.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Detailed Cookie Information</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  Cyrenza strategically deploys cookies to support our enterprise-grade AI platform operations including maintaining secure authentication, preserving workspace configurations, optimizing platform performance, enabling real-time collaboration, tracking usage patterns to improve Knowledge Worker effectiveness, and implementing advanced security measures including anomaly detection and fraud prevention.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Types of Cookies We Use</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  <span className="text-black font-medium">Essential Cookies:</span> Fundamental to the basic operation of our AI workforce platform and cannot be disabled. These include authentication tokens for secure session management and CSRF protection for security.
                </p>
                <p>
                  <span className="text-black font-medium">Functional Cookies:</span> Enhance your experience by remembering preferences and customization choices. These require your consent and can be disabled through your browser settings or our cookie preference center.
                </p>
                <p>
                  <span className="text-black font-medium">Analytics Cookies:</span> Help us understand platform usage patterns and feature adoption, monitor performance, and track errors for debugging purposes. These cookies collect aggregated, anonymized data.
                </p>
                <p>
                  <span className="text-black font-medium">Marketing Cookies:</span> Used for relevant advertising and marketing activities including targeted advertising, remarketing to interested visitors, and campaign performance measurement.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Third-Party Cookies and Services</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  We partner with trusted third-party services that may set their own cookies. Each service has been vetted for GDPR compliance and data protection standards. We use Google Analytics 4 for website analytics, Hotjar for user experience analysis, and New Relic for application performance monitoring.
                </p>
                <p>
                  Intercom powers our customer support chat and Zendesk manages support tickets and our knowledge base. These services enable us to provide responsive, high-quality support while protecting your privacy.
                </p>
                <p>
                  <span className="text-black font-medium">Payment Processing:</span> Adyen serves as our primary payment processor with PCI DSS Level 1 certification. Auth0 provides our identity and access management infrastructure with SOC 2 Type II certification.
                </p>
                <p>
                  <span className="text-black font-medium">Marketing Technology:</span> LinkedIn Insight Tag, HubSpot, and Google Ads support our professional advertising efforts, all operating under strict consent-based frameworks.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Managing Your Cookie Preferences</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  You maintain complete control over cookie usage through your browser's privacy and security settings. Modern browsers provide comprehensive cookie management capabilities that allow you to view, examine, and delete cookies.
                </p>
                <p>
                  Our platform implements a sophisticated cookie consent management system that presents clear choices when you first visit our website. You can modify your cookie preferences at any time by accessing the "Cookie Settings" option in our website footer.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Impact of Disabling Cookies</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  While we respect your right to control cookie usage, disabling certain categories of cookies may significantly impact your platform experience and limit functionality.
                </p>
                <p>
                  <span className="text-black font-medium">Authentication:</span> Disabling essential cookies will result in more frequent login requirements as sessions cannot be maintained.
                </p>
                <p>
                  <span className="text-black font-medium">Personalization:</span> Blocking functional cookies will result in the loss of personalized settings and workspace configurations.
                </p>
                <p>
                  <span className="text-black font-medium">Performance:</span> Disabling performance cookies may lead to slower response times and reduced platform functionality.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Cookie Duration</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  Cookies may be session cookies that are deleted when you close your browser, or persistent cookies that remain until deleted or expired, typically lasting 1-2 years.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Updates to This Policy</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  We may update this Cookie Policy to reflect changes in our practices or applicable laws. We will notify you of material changes and update the "Last updated" date.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Contact Us</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  For cookie-related inquiries, contact our Privacy Officer at privacy@cyrenza.com. This policy should be read in conjunction with our Privacy Policy and Terms of Use.
                </p>
              </div>
            </section>
          </div>
          
          <div className="border-b border-gray-200 mt-16"></div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
