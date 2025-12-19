import React from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';

export const CookiePolicy: React.FC = () => {
  return (
    <PolicyLayout title="Cookie Policy" lastUpdated="September 19, 2025">
      <section>
        <h2 className="heading-secondary text-black mb-3">Understanding Cookies and Tracking Technologies</h2>
        <p className="text-body-medium text-primary-content mb-3">
          Cookies are small data files stored on your device when you access the Cyrenza AI workforce platform. These files enable us to recognize your device, maintain your session security, and optimize your experience across our 62-AI employee system. This policy complies with the EU ePrivacy Directive, GDPR Article 7, and CCPA requirements for transparent cookie usage.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Beyond traditional cookies, we use local storage, session storage, web beacons, pixel tags, and other tracking technologies to ensure seamless platform functionality, particularly for complex AI employee interactions and real-time data processing. All non-essential tracking requires your explicit consent.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          <span className="text-emphasis">Legal Basis:</span> Essential cookies are processed based on legitimate interests for platform functionality. All other cookies require your informed consent, which you can withdraw at any time through our cookie preference center.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Detailed Cookie Information</h2>
        <p className="text-body-medium text-primary-content mb-4">
          Cyrenza strategically deploys cookies to support our enterprise-grade AI platform operations including maintaining secure, persistent authentication across AI employee interactions, preserving workspace configurations and AI employee deployment preferences, optimizing platform performance through intelligent caching and load balancing, enabling real-time collaboration and multi-user AI workforce management, tracking usage patterns to improve AI employee effectiveness and user workflows, and implementing advanced security measures including anomaly detection and fraud prevention. Our cookie strategy prioritizes platform functionality while respecting user privacy and providing granular control over data collection preferences. We organize cookies into distinct categories based on their processing purposes to help you understand how each type of cookie contributes to your platform experience and make informed decisions about your privacy preferences.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Types of Cookies We Use</h2>
        <p className="text-body-medium text-primary-content mb-3">
          Essential cookies are fundamental to the basic operation of our AI workforce platform and cannot be disabled without compromising core functionality. These cookies are strictly necessary for providing the services you have requested and do not require your consent under applicable privacy laws, as they fall under the legitimate interest exception for technical necessity. Authentication tokens serve as the cornerstone of our security infrastructure, providing secure session management and user identification throughout your platform interactions. These session-based cookies ensure that your identity is verified and maintained as you navigate between different AI employees and platform features, while automatically expiring when you close your browser to prevent unauthorized access to your account.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Our comprehensive security cookie system implements Cross-Site Request Forgery (CSRF) protection, fraud prevention mechanisms, and continuous security monitoring that operates in the background to protect your data and business operations. These cookies help us detect and prevent malicious activities, unauthorized access attempts, and suspicious behavior patterns that could compromise your AI workforce deployment. Load balancing cookies ensure optimal platform performance by intelligently routing your requests to the most appropriate servers in our distributed infrastructure. This dynamic routing system considers factors such as server load, geographic proximity, and resource availability to deliver the fastest possible response times for your AI employee interactions and data processing tasks.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Functional cookies enhance your experience on the Cyrenza platform by remembering your preferences and customization choices, enabling us to provide a more personalized and efficient AI workforce management environment. These cookies require your consent and can be disabled through your browser settings or our cookie preference center, though doing so may limit some platform functionality. User preference cookies store your individual settings and configurations for AI employee deployment, dashboard layouts, notification preferences, and workflow customizations. These cookies ensure that your carefully configured AI workforce environment is maintained across sessions, eliminating the need to repeatedly adjust settings and allowing you to focus on leveraging your AI employees for maximum business value. Language and regional preference cookies remember your chosen language settings, regional formatting preferences for dates and currencies, timezone selections, and other localization preferences that ensure the platform displays information in the format most relevant to your business operations and geographic location.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Analytics cookies help us understand platform usage patterns and feature adoption, monitor performance, and track errors for debugging purposes. These cookies collect aggregated, anonymized data about how users interact with our platform to identify areas for improvement and optimize the AI employee experience.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          Marketing cookies are used for relevant advertising and marketing activities including targeted advertising on other websites, remarketing to interested visitors, and campaign performance measurement. These cookies help us reach potential customers with relevant information about our AI workforce solutions and measure the effectiveness of our marketing campaigns.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Third-Party Cookies and Services</h2>
        <p className="text-body-medium text-primary-content mb-3">We partner with trusted third-party services that may set their own cookies. Each service has been vetted for GDPR compliance and data protection standards. We use Google Analytics 4 for website analytics and user behavior tracking with privacy-enhanced settings and IP anonymization enabled. Hotjar provides user experience analysis and heatmaps with GDPR compliance and data minimization. New Relic handles application performance monitoring with enterprise privacy controls.</p>
        <p className="text-body-medium text-primary-content mb-3">Intercom powers our customer support chat and communication platform with EU data residency options available. Zendesk manages support tickets and our knowledge base while maintaining GDPR compliance. These services enable us to provide responsive, high-quality support while protecting your privacy and maintaining regulatory compliance.</p>
        <p className="text-body-medium text-primary-content mb-3">
          Our payment processing infrastructure relies on industry-leading security providers to ensure the highest levels of financial data protection. <span className="text-emphasis">Adyen</span> serves as our primary payment processor, maintaining PCI DSS Level 1 certification—the most stringent security standard in the payment industry. Adyen's cookies handle secure payment form rendering, fraud detection algorithms, and compliance with international financial regulations including 3D Secure authentication protocols. <span className="text-emphasis">Auth0</span> provides our identity and access management infrastructure, maintaining SOC 2 Type II certification for comprehensive security controls. Auth0's cookies manage secure authentication flows, multi-factor authentication processes, single sign-on functionality, and session security across our distributed platform architecture. These cookies are essential for maintaining user identity integrity and preventing unauthorized access to sensitive business data.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          Our marketing technology stack operates under strict consent-based frameworks to respect user privacy while enabling personalized professional communications. <span className="text-emphasis">LinkedIn Insight Tag</span> facilitates professional audience targeting exclusively on a consent basis, allowing us to reach relevant business decision-makers while maintaining LinkedIn's professional advertising standards and GDPR compliance requirements. <span className="text-emphasis">HubSpot</span> powers our marketing automation and customer relationship management systems under comprehensive GDPR compliance frameworks with detailed data processing agreements. HubSpot's cookies enable personalized content delivery, lead scoring algorithms, and automated communication workflows while maintaining strict data residency controls and user consent management. <span className="text-emphasis">Google Ads</span> supports our professional advertising efforts through conversion tracking and remarketing capabilities, operating in enhanced privacy mode to minimize data collection while maintaining campaign effectiveness. These cookies help us measure the success of our professional outreach efforts and optimize our communications for relevant business audiences seeking AI workforce solutions.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Managing Your Cookie Preferences</h2>
        <p className="text-body-medium text-primary-content mb-3">
          You maintain complete control over cookie usage through your browser's privacy and security settings. Modern browsers provide comprehensive cookie management capabilities that allow you to view existing cookies stored on your device, examine their expiration dates and purposes, and selectively delete cookies from specific websites or clear all cookies entirely. You can configure your browser to block all cookies, allow only first-party cookies, or create custom rules for specific types of cookies based on your privacy preferences and business requirements.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          Our platform implements a sophisticated cookie consent management system that presents clear choices when you first visit our website. This system categorizes cookies by function and allows you to make informed decisions about which types of cookies to accept based on your privacy preferences and business needs. You can modify your cookie preferences at any time by accessing the "Cookie Settings" option in our website footer, which provides granular control over each category of cookies and immediate implementation of your preference changes.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          For third-party cookies, we provide direct access to each provider's opt-out mechanisms to ensure you have complete control over your data sharing preferences. <a href="https://tools.google.com/dlpage/gaoptout" className="text-link hover:text-black underline">Google Analytics Opt-out</a> allows you to prevent Google from collecting and analyzing your usage data across all websites using Google Analytics. The <a href="https://adssettings.google.com" className="text-link hover:text-black underline">Google Ad Settings</a> portal enables you to control how Google uses your information for advertising purposes, including disabling personalized ads and managing your advertising profile. Similarly, <a href="https://www.linkedin.com/psettings/advertising" className="text-link hover:text-black underline">LinkedIn Ad Settings</a> provides comprehensive control over professional advertising preferences and data usage for LinkedIn's business-focused advertising platform.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Impact of Disabling Cookies</h2>
        <p className="text-body-medium text-primary-content mb-3">
          While we respect your right to control cookie usage, disabling certain categories of cookies may significantly impact your platform experience and limit the functionality of our AI workforce platform. Understanding these impacts helps you make informed decisions about your cookie preferences based on your specific business needs and privacy requirements.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          <span className="text-emphasis">Authentication and Session Management:</span> Disabling essential cookies will result in more frequent login requirements as your authentication sessions cannot be maintained across browser sessions. This means you'll need to re-enter your credentials each time you access the platform, potentially disrupting workflow continuity and reducing productivity when working with AI employees on complex projects.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          <span className="text-emphasis">Personalization and User Experience:</span> Blocking functional cookies will result in the loss of personalized settings, including your preferred workspace layouts, AI employee configurations, notification preferences, and customized dashboard arrangements. Each time you access the platform, you'll need to reconfigure these settings, significantly impacting user experience and operational efficiency.
        </p>
        <p className="text-body-medium text-primary-content mb-3">
          <span className="text-emphasis">Platform Performance and Functionality:</span> Disabling performance cookies may lead to reduced platform functionality and slower response times as we lose the ability to optimize system performance based on usage patterns. Features like intelligent caching, optimized content delivery, and predictive loading of AI employee capabilities may not function effectively, resulting in a less responsive user experience.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          <span className="text-emphasis">Content Relevance and Recommendations:</span> Without analytics and marketing cookies, our platform cannot provide personalized content recommendations, relevant AI employee suggestions, or optimized workflow recommendations based on your business use cases. This may result in less efficient AI employee deployment and reduced discoverability of platform features that could benefit your specific organizational needs.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Cookie Duration</h2>
        <p className="text-body-medium text-primary-content mb-4">
          Cookies may be session cookies that are deleted when you close your browser, or persistent cookies that remain until deleted or expired, typically lasting 1-2 years.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Updates to This Policy</h2>
        <p className="text-body-medium text-primary-content mb-4">
          We may update this Cookie Policy to reflect changes in our practices or applicable laws. We will notify you of material changes and update the "Last updated" date.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Governing Law and Dispute Resolution</h2>
        <p className="text-body-medium text-primary-content mb-4">
          This Cookie Policy shall be governed by and construed in accordance with applicable international commercial law principles, without regard to conflict of law rules or the laws of any specific jurisdiction. This policy should be read in conjunction with our Privacy Policy and Terms of Use, which contain additional information about our legal framework and dispute resolution procedures. Any dispute arising from this Cookie Policy shall first be addressed through good-faith negotiations and, if unresolved within 30 days, referred to binding arbitration conducted in English in accordance with the rules of a recognized international arbitration institution such as the International Chamber of Commerce (ICC). The arbitrator's decision shall be final and binding, and judgment may be entered in any court of competent jurisdiction. The Company reserves the right to seek injunctive relief in any jurisdiction to protect its systems and user data.
        </p>
      </section>
    </PolicyLayout>
  );
};
