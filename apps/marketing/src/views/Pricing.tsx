"use client";

"use client";

import React from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button';

export const Pricing: React.FC = () => {
  return (
    <PolicyLayout title="Pricing" lastUpdated="August 13, 2025">
      <section>
        <h2 className="heading-secondary text-black mb-3">Custom Pricing for Your Business</h2>
        <p className="text-body-medium text-primary-content mb-4">
          At Cyrenza, we believe every business has unique needs and requirements. That's why we don't offer 
          one-size-fits-all pricing packages. Instead, our pricing is tailored specifically to your organization's 
          scale, industry requirements, and AI workforce needs.
        </p>
        <p className="text-body-medium text-primary-content mb-4">
          Our sales team works closely with you to understand your business objectives, current processes, 
          and growth plans to create a custom pricing structure that delivers maximum value for your investment.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">What Influences Your Pricing</h2>
        
        <h3 className="heading-tertiary text-black mb-2">Number of Knowledge Workers</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Pricing scales based on how many Knowledge Workers you need active in your workforce. Whether you need 
          a single AI specialist or an entire AI department, we'll provide transparent pricing for your requirements.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Usage Volume & Complexity</h3>
        <p className="text-body-medium text-primary-content mb-3">
          The scope and complexity of tasks your Knowledge Workers handle affects pricing. Simple automation 
          versus complex analytical work may have different cost structures.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Integration Requirements</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Custom integrations with your existing business tools, specialized workflows, and enterprise-grade 
          security features are factored into your personalized pricing plan.
        </p>

        <h3 className="heading-tertiary text-black mb-2">Support Level</h3>
        <p className="text-body-medium text-primary-content mb-4">
          From standard support to dedicated account management and priority assistance, your support level 
          preference influences the overall investment structure.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Enterprise Features Available</h2>
        <p className="text-body-medium text-primary-content mb-3">Our platform includes enterprise-grade capabilities:</p>
        <ul className="list-disc pl-6 mb-4 space-y-1">
          <li className="text-body-small text-primary-content">Advanced security and compliance (SOC 2 Type II, GDPR, CCPA)</li>
          <li className="text-body-small text-primary-content">Custom Knowledge Worker training with your proprietary data</li>
          <li className="text-body-small text-primary-content">Dedicated infrastructure and private cloud options</li>
          <li className="text-body-small text-primary-content">Advanced analytics and performance reporting</li>
          <li className="text-body-small text-primary-content">Priority integration with your existing tech stack</li>
          <li className="text-body-small text-primary-content">24/7 enterprise support and dedicated success manager</li>
          <li className="text-body-small text-primary-content">Custom SLAs and performance guarantees</li>
        </ul>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Transparent Investment Process</h2>
        
        <h3 className="heading-tertiary text-black mb-2">1. Discovery Call</h3>
        <p className="text-body-medium text-primary-content mb-3">
          We start with understanding your business needs, current challenges, and goals for AI implementation. 
          This helps us design the most effective Knowledge Workers for your organization.
        </p>

        <h3 className="heading-tertiary text-black mb-2">2. Custom Proposal</h3>
        <p className="text-body-medium text-primary-content mb-3">
          Based on your requirements, we create a detailed proposal outlining recommended Knowledge Workers, 
          integrations, support level, and transparent pricing structure.
        </p>

        <h3 className="heading-tertiary text-black mb-2">3. Pilot Program</h3>
        <p className="text-body-medium text-primary-content mb-4">
          Many clients start with a pilot program to experience the value firsthand before scaling up. 
          This allows you to see ROI before making larger commitments.
        </p>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Ready to Discuss Your Investment?</h2>
        <p className="text-body-medium text-primary-content mb-3">
          Our sales team is ready to provide you with a custom pricing proposal that fits your budget and delivers 
          measurable value to your business operations.
        </p>
        <div className="bg-gray-50 p-6">
          <h3 className="heading-quaternary text-black mb-3">Get Your Custom Pricing</h3>
          <p className="text-body-small text-secondary-content mb-4">
            Schedule a consultation with our sales team to discuss your needs and receive a personalized pricing proposal.
          </p>
          <TalkToSalesButtonCompact 
            href="/contact/sales"
          />
        </div>
      </section>
    </PolicyLayout>
  );
};
