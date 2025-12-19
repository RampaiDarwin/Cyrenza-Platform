import React from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

export const About: React.FC = () => {
  const aboutSEO = getPageSEO('about');
  
  return (
    <PolicyLayout title="About Us" lastUpdated="August 13, 2025">
      <SEO {...aboutSEO} />
      <section>
        <h2 className="heading-secondary text-black mb-3">About Cyrenza</h2>
        <p className="text-body-medium text-primary-content mb-4">
          Cyrenza is the world's first comprehensive AI Knowledge Workers platform, designed to transform how businesses operate across every major industry vertical. Founded on the principle that artificial intelligence should enhance human capability rather than replace it, we've created a sophisticated ecosystem of specialized AI employees that work alongside your team to deliver exceptional results.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          Our platform features 62 specialized AI Knowledge Workers organized across 8 core business domains: Finance & Investment, Real Estate Operations, Legal & Compliance, Insurance Operations, Consulting Services, Marketing Operations, Business Operations, and Project Management. Each AI employee is expertly trained in their specific domain, capable of handling complex tasks that traditionally require years of professional experience.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          What sets Cyrenza apart is our focus on professional-grade expertise rather than generic automation. Our AI Knowledge Workers don't just follow scripts—they analyze, strategize, and deliver insights that drive business growth while maintaining the highest standards of accuracy and professional judgment.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Our Mission</h2>
        <p className="text-body-medium text-primary-content mb-4">
          To democratize access to expert-level business intelligence by providing organizations of all sizes with specialized AI Knowledge Workers that deliver professional-grade results across every critical business function.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          We believe that every business deserves access to the same level of specialized expertise that large enterprises enjoy, regardless of budget constraints or geographic limitations. Our AI Knowledge Workers bridge this gap by providing immediate access to domain expertise that would otherwise require extensive hiring, training, and resource allocation.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">The Cyrenza Knowledge Workers Platform</h2>
        <p className="text-body-medium text-primary-content mb-4">
          The Cyrenza platform transforms how businesses access specialized expertise through our comprehensive suite of 62 AI Knowledge Workers. Unlike generic AI tools, each Knowledge Worker is specifically trained and optimized for their professional domain, delivering the same quality of analysis and recommendations you'd expect from experienced human specialists.
        </p>
        
        <h3 className="heading-tertiary text-black mb-3">Finance & Investment Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Our financial specialists include dedicated AI employees for accounting, auditing, treasury management, investment analysis, risk assessment, tax advisory, and portfolio forecasting. The CY_FINANCIAL_ACCOUNTANT handles balance sheets and financial statements, while the CY_INVESTMENT_ANALYST evaluates investment opportunities and generates valuation models. Each specialist can process complex financial documents, validate calculations, and provide strategic recommendations based on industry best practices.
        </p>
        
        <h3 className="heading-tertiary text-black mb-3">Real Estate Operations Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Our commercial real estate team includes asset managers, property managers, leasing specialists, and development analysts. The CY_CRE_ASSET_MANAGER analyzes lease agreements and rent rolls to optimize property performance, while the CY_DEVELOPMENT_ANALYST reviews feasibility studies and construction contracts. These Knowledge Workers understand market dynamics, regulatory requirements, and can simulate various scenarios to guide investment decisions.
        </p>
        
        <h3 className="heading-tertiary text-black mb-3">Legal & Compliance Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Our legal specialists handle contract analysis, litigation support, corporate governance, employment law, and regulatory compliance. The CY_CONTRACT_ANALYST can parse complex agreements, identify potential risks, and propose revisions, while the CY_LITIGATION_ANALYST extracts facts from discovery documents and predicts case outcomes. Each legal Knowledge Worker maintains current knowledge of relevant regulations and case law.
        </p>
        
        <h3 className="heading-tertiary text-black mb-3">Insurance Operations Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Our insurance team includes underwriters, claims specialists, actuaries, and compliance officers. The CY_UNDERWRITER analyzes risk assessment forms to determine appropriate coverage, while the CY_ACTUARY runs complex simulations to forecast exposure and set pricing. These specialists understand regulatory requirements and can predict claim scenarios with high accuracy.
        </p>
        
        <h3 className="heading-tertiary text-black mb-3">Consulting & Business Intelligence Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Our consulting specialists provide strategic analysis, management consulting, business intelligence, and industry research. The CY_STRATEGY_CONSULTANT analyzes market conditions and competitive landscapes to develop strategic recommendations, while the CY_BUSINESS_INTELLIGENCE_ANALYST extracts insights from complex datasets to identify growth opportunities and operational improvements.
        </p>
        
        <h3 className="heading-tertiary text-black mb-3">Marketing & Campaign Management Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Our marketing team includes data analysts, digital strategists, campaign performance forecasters, and market researchers. The CY_MARKETING_DATA_ANALYST evaluates campaign performance across multiple channels, while the CY_CAMPAIGN_PERFORMANCE_FORECASTER predicts ROI for proposed marketing initiatives. These specialists understand consumer behavior and can optimize marketing spend for maximum impact.
        </p>
        
        <h3 className="heading-tertiary text-black mb-3">Business Operations & Project Management Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-4">
          Our operations specialists handle HR analytics, supply chain optimization, pricing strategy, quality assurance, and project coordination. The CY_HR_ANALYST processes workforce data to identify trends and recommend staffing changes, while project management specialists coordinate complex initiatives across multiple departments. These Knowledge Workers ensure operational efficiency and successful project delivery.
        </p>
        
        <p className="text-body-medium text-primary-content mb-4">
          What makes Cyrenza unique is that each Knowledge Worker doesn't just process information—they analyze patterns, provide strategic recommendations, and can simulate various scenarios to help you make informed decisions. They work within your existing business processes, integrate with your current tools, and adapt to your specific industry requirements and organizational culture.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">How Cyrenza Knowledge Workers Operate</h2>
        <p className="text-body-medium text-primary-content mb-4">
          Each Cyrenza Knowledge Worker follows a sophisticated three-stage process: they first analyze input documents and data relevant to their specialty, then apply their core functions using domain-specific expertise, and finally provide predictive insights and simulation capabilities to guide business decisions.
        </p>
        
        <p className="text-body-medium text-primary-content mb-3">
          <span className="text-emphasis">Document Processing & Analysis:</span> Our Knowledge Workers can handle various document types specific to their domains. Financial specialists process balance sheets, audit reports, and investment memos. Legal specialists analyze contracts, court filings, and regulatory documents. Real estate specialists work with lease agreements, property valuations, and market research reports. Each Knowledge Worker understands the context and nuances of their specialized documents.
        </p>
        
        <p className="text-body-medium text-primary-content mb-3">
          <span className="text-emphasis">Domain Expertise Application:</span> Beyond simple document processing, our Knowledge Workers apply years of accumulated professional knowledge to their analysis. They understand industry standards, regulatory requirements, best practices, and common pitfalls in their respective fields. This enables them to provide recommendations that align with professional standards and business objectives.
        </p>
        
        <p className="text-body-medium text-primary-content mb-4">
          <span className="text-emphasis">Predictive Intelligence & Scenario Planning:</span> What truly sets our Knowledge Workers apart is their ability to simulate outcomes and predict future scenarios. Financial specialists can forecast cash flows and simulate budget scenarios. Legal specialists can predict case outcomes and assess regulatory risks. Real estate specialists can model market conditions and predict property performance. This predictive capability enables proactive decision-making rather than reactive responses.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Canvas-Based Workspace Integration</h2>
        <p className="text-body-medium text-primary-content mb-4">
          The Cyrenza platform centers around our innovative canvas-based workspace where Knowledge Workers actually perform their tasks. This isn't just a chat interface—it's a comprehensive working environment where AI employees can access documents, analyze data, create reports, and collaborate on complex projects just like human team members would.
        </p>
        
        <p className="text-body-medium text-primary-content mb-3">
          <span className="text-emphasis">Project-Centric Organization:</span> Everything in Cyrenza revolves around projects. Knowledge Workers are assigned to specific projects where they can access relevant documents, understand project context, and deliver targeted results. This project-based approach ensures that AI employees understand the broader business context and can provide more relevant recommendations.
        </p>
        
        <p className="text-body-medium text-primary-content mb-3">
          <span className="text-emphasis">Real-Time Collaboration:</span> Multiple Knowledge Workers can collaborate on complex projects, just like human teams. A financial analyst might work with a legal specialist on an acquisition analysis, or a marketing specialist might collaborate with a business operations analyst to optimize campaign performance. This collaborative approach leverages the specialized expertise of multiple AI employees simultaneously.
        </p>
        
        <p className="text-body-medium text-primary-content mb-4">
          <span className="text-emphasis">Continuous Learning & Adaptation:</span> As Knowledge Workers complete projects and receive feedback, they continuously improve their performance on your specific business processes. They learn your company's preferences, understand your industry nuances, and adapt their recommendations to align with your organizational culture and objectives.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Our Vision</h2>
        <p className="text-body-medium text-primary-content mb-4">
          We envision a future where every business has access to a complete team of specialized professionals through AI Knowledge Workers. Rather than replacing human expertise, we're expanding access to professional-grade analysis and recommendations for organizations that previously couldn't afford specialized consultants, analysts, or domain experts.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          Our goal is to democratize business intelligence and professional expertise, enabling small businesses to compete with enterprise organizations by having access to the same quality of analysis and strategic recommendations that large corporations enjoy through their extensive professional teams.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Our Values</h2>
        
        <h3 className="heading-tertiary text-black mb-2">Innovation First</h3>
        <p className="text-body-medium text-primary-content mb-3">
          We push the boundaries of what's possible with AI, constantly exploring new ways to solve complex business challenges 
          through cutting-edge research and rapid iteration.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Innovation Strategy</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Your success is our success. We're committed to delivering measurable value through dedicated support, 
          personalized onboarding, and continuous optimization of your AI workforce.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Transparency</h3>
        <p className="text-body-medium text-primary-content mb-3">
          We believe in open communication, clear processes, and honest feedback. Our pricing is transparent, 
          our development roadmap is open, and we maintain regular communication with our users.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Security & Privacy</h3>
        <p className="text-body-medium text-primary-content mb-4">
          We protect your data with enterprise-grade security and respect your privacy at every step. 
          Our platform is SOC 2 Type II compliant and adheres to GDPR and CCPA regulations.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Platform Features</h2>
        
        <h3 className="heading-tertiary text-black mb-2">Intelligent Workforce Management</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Deploy and manage AI employees through an intuitive dashboard that provides real-time insights into performance, 
          task completion, and productivity metrics. Monitor your AI workforce just like you would human team members.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Advanced Integration Capabilities</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Connect seamlessly with over 200+ business tools including CRMs, project management platforms, 
          communication systems, and data analytics tools. Our AI employees work within your existing workflow.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Custom AI Training</h3>
        <p className="text-body-medium text-primary-content mb-4">
          Train AI employees specifically for your business needs with your own data and processes. 
          Each AI employee learns and adapts to your company's unique requirements and standards.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Technology & Architecture</h2>
        <p className="text-body-medium text-primary-content mb-3">
          Built on cutting-edge artificial intelligence technologies, our platform leverages:
        </p>
        <ul className="list-disc pl-6 mb-3 space-y-1 text-body-medium text-primary-content">
          <li>Large Language Models (LLMs) fine-tuned for business applications</li>
          <li>Multi-agent AI systems for complex task coordination</li>
          <li>Enterprise-grade security with SOC 2 Type II compliance</li>
          <li>Cloud-native architecture for global scalability</li>
          <li>Real-time learning and adaptation capabilities</li>
        </ul>
        <p className="text-body-medium text-primary-content mb-4">
          Our technology ensures your AI employees become more effective over time, learning from interactions 
          and continuously improving their performance on your specific business processes.
        </p>
      </section>
    </PolicyLayout>
  );
};
