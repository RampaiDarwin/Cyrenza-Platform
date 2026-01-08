"use client";

import { Users, Zap, BarChart3, Clock, Shield, ArrowRight } from 'lucide-react';
import { Link } from '@/lib/navigation';

export const FeaturesSection = () => {
  const features = [
    {
      icon: Users,
      title: "Knowledge Worker Orchestration",
      description: "Deploy specialized Knowledge Workers for strategy, marketing, operations, and analytics. Each comes pre-trained and ready to deliver professional results.",
      highlight: "Instant Deployment"
    },
    {
      icon: Zap,
      title: "Autonomous Task Execution",
      description: "Watch Knowledge Workers complete complex workflows end-to-end. From research to reporting, they work independently with built-in quality assurance.",
      highlight: "Zero Supervision"
    },
    {
      icon: BarChart3,
      title: "Real-time Analytics",
      description: "Monitor performance, track ROI, and gain insights into Knowledge Worker productivity with comprehensive dashboards and reporting.",
      highlight: "Actionable Insights"
    },
    {
      icon: Clock,
      title: "24/7 Operations",
      description: "Knowledge Workers work continuously without breaks, sick days, or downtime. Consistent high-quality output around the clock.",
      highlight: "Always Available"
    },
    {
      icon: Zap,
      title: "Seamless Integration",
      description: "Connect with 200+ applications and tools. Knowledge Workers work within your existing tech stack without disrupting workflows.",
      highlight: "200+ Integrations"
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level security with SOC2 compliance, end-to-end encryption, and granular access controls to protect your data.",
      highlight: "SOC2 Compliant"
    }
  ];

  return (
    <section id="features" className="py-16 lg:py-24 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="heading-primary text-black mb-4">
            Powerful Features for Modern Business
          </h2>
          <p className="text-body-large text-secondary-content max-w-3xl mx-auto leading-relaxed">
            Transform your operations with Knowledge Workers that integrate seamlessly into your workflow, 
            delivering enterprise-grade results with unprecedented efficiency.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {features.map((feature, index) => (
            <div key={index} className="bg-white p-8 rounded-xl border border-gray-200 hover:border-gray-300 transition-all duration-200 hover:shadow-sm">
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-shrink-0 w-12 h-12 bg-black rounded-xl flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="heading-quaternary text-primary-content">
                      {feature.title}
                    </h3>
                    <span className="text-badge bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      {feature.highlight}
                    </span>
                  </div>
                  <p className="text-body-small text-secondary-content leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="bg-black text-white p-8 lg:p-12 rounded-xl mb-12">
          <div className="text-center mb-8">
            <h3 className="heading-secondary text-white mb-2">
              Proven Results Across Industries
            </h3>
            <p className="text-body-medium text-gray-300">
              Join thousands of businesses transforming their operations
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-normal tracking-tighter mb-2">85%</div>
              <div className="text-caption text-gray-300">Faster Task Completion</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-normal tracking-tighter mb-2">60%</div>
              <div className="text-caption text-gray-300">Cost Reduction</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-normal tracking-tighter mb-2">24/7</div>
              <div className="text-caption text-gray-300">Continuous Operation</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-normal tracking-tighter mb-2">200+</div>
              <div className="text-caption text-gray-300">Integrations</div>
            </div>
          </div>
        </div>

        {/* CTA to Features Page */}
        <div className="text-center">
          <Link 
            to="/features"
            className="inline-flex items-center gap-2 text-button text-primary-content hover:text-gray-600 transition-colors group"
          >
            Explore All Features
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
};
