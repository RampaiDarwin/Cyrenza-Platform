"use client";

import React from 'react';
import { SEOHead } from '@/components/seo/SEOHead';

const CompanyAbout: React.FC = () => {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Company', url: '/company' },
    { name: 'About', url: '/company/about' }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About Cyrenza - Knowledge Worker Platform Company",
    "description": "Learn about Cyrenza's mission to transform work through specialized Knowledge Workers and intelligent automation.",
    "mainEntity": {
      "@type": "Organization",
      "@id": "https://cyrenza.com/#organization",
      "name": "Cyrenza",
      "foundingDate": "2024-01-01",
      "founder": {
        "@type": "Person",
        "name": "Cyrenza Founding Team"
      },
      "mission": "To revolutionize how businesses operate by providing specialized Knowledge Workers that work 24/7, enabling organizations to achieve unprecedented efficiency and growth through intelligent automation.",
      "numberOfEmployees": "1-50",
      "industry": "Artificial Intelligence"
    }
  };

  return (
    <>
      <SEOHead
        title="About Cyrenza - Leading Knowledge Worker Platform Company"
        description="Learn about Cyrenza's mission to transform work through 80 specialized Knowledge Workers. Discover how we're building the future of AI-powered workforce."
        keywords={["about cyrenza", "AI company", "Knowledge Worker platform", "future of work", "AI innovation", "company story", "mission", "vision"]}
        url="/company/about"
        breadcrumbs={breadcrumbs}
        structuredData={structuredData}
      />
      
      <div className="min-h-screen bg-white">
        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
              Transforming Work Through
              <span className="block text-black">AI Intelligence</span>
            </h1>
            <p className="mt-6 max-w-3xl mx-auto text-xl text-gray-600">
              We're building the future of work with 80 specialized AI Knowledge Workers that transform 
              how businesses operate across Finance, Legal, Real Estate, Marketing, Insurance, and Consulting.
            </p>
          </div>
        </div>

        {/* Mission Section */}
        <div className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
                <p className="text-lg text-gray-600 mb-6">
                  To revolutionize how businesses operate by providing specialized Knowledge Workers 
                  that work 24/7, enabling organizations to achieve unprecedented efficiency 
                  and growth through intelligent automation.
                </p>
                <p className="text-lg text-gray-600">
                  We believe the future of work is collaborative – humans and AI working together 
                  to solve complex problems, automate routine tasks, and unlock new possibilities 
                  for innovation and growth.
                </p>
              </div>
              <div className="bg-white p-8 rounded-lg shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">By the Numbers</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">AI Knowledge Workers</span>
                    <span className="font-bold text-2xl">80</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Business Sectors</span>
                    <span className="font-bold text-2xl">8</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tasks Automated</span>
                    <span className="font-bold text-2xl">1000+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Enterprise Clients</span>
                    <span className="font-bold text-2xl">50+</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Leadership Team</h2>
              <p className="mt-4 text-lg text-gray-600">
                Experienced leaders from AI, enterprise software, and business automation
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4"></div>
                <h3 className="text-lg font-bold text-gray-900">AI Innovation Team</h3>
                <p className="text-gray-600">Leading AI research and development</p>
              </div>
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4"></div>
                <h3 className="text-lg font-bold text-gray-900">Enterprise Solutions</h3>
                <p className="text-gray-600">Business automation and workflow experts</p>
              </div>
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4"></div>
                <h3 className="text-lg font-bold text-gray-900">Customer Success</h3>
                <p className="text-gray-600">Ensuring client transformation success</p>
              </div>
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900">Our Values</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Innovation First</h3>
                <p className="text-gray-600">
                  We push the boundaries of what's possible with AI, creating solutions 
                  that didn't exist before.
                </p>
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Human-Centric</h3>
                <p className="text-gray-600">
                  AI should augment human capabilities, not replace them. We design 
                  for collaboration and empowerment.
                </p>
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Enterprise Ready</h3>
                <p className="text-gray-600">
                  Built for scale, security, and reliability that enterprise 
                  organizations demand.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Ready to Transform Your Business?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join leading organizations already using Knowledge Workers to revolutionize their operations.
            </p>
            <div className="space-x-4">
              <a
                href="/demo"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-black hover:bg-gray-800"
              >
                Try Interactive Demo
              </a>
              <a
                href="/contact"
                className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Contact Sales
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompanyAbout;
