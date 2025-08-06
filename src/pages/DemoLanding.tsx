import React from 'react';
import { Link } from 'react-router-dom';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BentoGrid } from '@/components/ui/bento-grid';
import { MoveRight, Play, Users, BarChart3, Zap, CheckCircle, ArrowRight, PenTool, Brain, Plus } from "lucide-react";

// Simplified AI Employees showcase for demo
const demoEmployees = [
  {
    title: "Cy Strategic Analyst",
    meta: "Strategic Analyst",
    description: "Expert in business strategy and market analysis with strategic planning and competitive intelligence",
    icon: <Brain className="w-4 h-4 text-blue-500" />,
    status: "Available",
    tags: ["Strategy", "Analysis"],
    colSpan: 2,
    hasPersistentHover: true,
    cta: "Try Strategic Analysis →"
  },
  {
    title: "Cy Marketing Specialist",
    meta: "Marketing Specialist",
    description: "Marketing expert specializing in digital campaigns, customer engagement strategies and brand storytelling",
    icon: <PenTool className="w-4 h-4 text-green-500" />,
    status: "Available",
    tags: ["Marketing", "Campaigns"],
    cta: "View Campaigns →"
  },
  {
    title: "Cy Operations",
    meta: "Operations Manager",
    description: "Operations expert focused on streamlining processes and improving organizational efficiency",
    icon: <Zap className="w-4 h-4 text-purple-500" />,
    status: "Busy",
    tags: ["Operations", "Efficiency"],
    cta: "See Operations →"
  },
  {
    title: "Cy Data Analyst",
    meta: "Data Analyst",
    description: "Data science expert specializing in advanced analytics and business intelligence solutions",
    icon: <BarChart3 className="w-4 h-4 text-orange-500" />,
    status: "Available",
    tags: ["Analytics", "Intelligence"],
    colSpan: 2,
    cta: "View Data Analysis →"
  },
  {
    title: "Cy Innovations",
    meta: "Innovation Consultant",
    description: "Innovation expert driving creative solutions and exploring emerging technology opportunities",
    icon: <Brain className="w-4 h-4 text-pink-500" />,
    status: "Available",
    tags: ["Innovation", "Technology"],
    cta: "Explore Innovation →"
  },
  {
    title: "Start Your Journey",
    meta: "Get Started",
    description: "Ready to transform your business? Join thousands of companies already using AI employees to scale and grow",
    icon: <Plus className="w-4 h-4 text-emerald-500" />,
    status: "Ready",
    tags: ["Trial", "Demo"],
    colSpan: 2,
    hasPersistentHover: true,
    isCTA: true,
    cta: "Start Interactive Demo →"
  }
];

// Demo features
const demoFeatures = [
  {
    title: "Instant Setup",
    description: "Get started in under 2 minutes with pre-configured AI employees",
    icon: <Zap className="w-5 h-5 text-orange-500" />
  },
  {
    title: "Real Results",
    description: "See actual AI-generated outputs and task completions",
    icon: <CheckCircle className="w-5 h-5 text-green-500" />
  },
  {
    title: "Full Experience",
    description: "Access all features and capabilities without limitations",
    icon: <Users className="w-5 h-5 text-blue-500" />
  }
];

export const DemoLanding: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="w-full bg-white dark:bg-black">
        <div className="container mx-auto py-20 lg:py-40">
          <div className="flex flex-col gap-8 items-center text-center">
            <div>
              <Badge variant="outline">Interactive Demo</Badge>
            </div>
            <div className="flex flex-col gap-4">
              <h1 className="text-4xl md:text-6xl lg:text-7xl max-w-4xl tracking-tighter text-center font-regular">
                Welcome to 
                <span className="text-gradient bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"> Cyrenza</span>
              </h1>
              <p className="text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground max-w-2xl text-center">
                Experience the future of work with our interactive demo. See how AI employees can transform your business 
                in real-time - no setup required, no commitment needed.
              </p>
            </div>
            <div className="flex flex-row gap-4 mt-8">
              <Link to="/ai-employees">
                <Button size="lg" className="gap-4 bg-black text-white hover:bg-gray-800 border-black">
                  <Play className="w-4 h-4" />
                  Start Interactive Demo
                </Button>
              </Link>
              <Link to="/talk-to-sales">
                <Button size="lg" className="gap-4" variant="outline">
                  Talk to Sales <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* What You'll Experience Section */}
      <div className="w-full py-20 bg-gray-50 dark:bg-gray-950">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Demo Features</Badge>
            <h2 className="text-3xl md:text-4xl font-regular tracking-tight text-gray-900 dark:text-gray-100 mb-4">
              What You'll Experience
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Our interactive demo gives you full access to the Cyrenza platform with real AI employees, 
              actual task execution, and live results.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {demoFeatures.map((feature, index) => (
              <div key={index} className="bg-white dark:bg-gray-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3 mb-4">
                  {feature.icon}
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Meet Your Demo AI Employees */}
      <div className="w-full py-20 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">AI Workforce</Badge>
            <h2 className="text-3xl md:text-4xl font-regular tracking-tight text-gray-900 dark:text-gray-100 mb-4">
              Meet Your Demo AI Employees
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              These AI employees are ready to work for you right now. Each one specializes in different tasks 
              and can start delivering results immediately.
            </p>
          </div>

          <BentoGrid items={demoEmployees} />

          <div className="text-center mt-12">
            <Link to="/ai-employees">
              <Button size="lg" className="gap-4">
                <Play className="w-4 h-4" />
                Start Working with AI Employees
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="w-full py-20 bg-gray-50 dark:bg-gray-950">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">2 min</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Demo Setup Time</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">5</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">AI Employees Ready</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">100%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Full Platform Access</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">Real</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">AI-Generated Results</div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="w-full py-20 bg-white dark:bg-black">
        <div className="container mx-auto">
          <div className="flex flex-col text-center bg-muted rounded-md p-8 lg:p-16 gap-8 items-center max-w-4xl mx-auto">
            <div>
              <Badge>Ready to Start</Badge>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-3xl md:text-4xl tracking-tighter font-regular">
                Ready to see AI employees in action?
              </h3>
              <p className="text-lg leading-relaxed tracking-tight text-muted-foreground max-w-2xl">
                Jump into our interactive demo and experience firsthand how Cyrenza AI employees 
                can transform your workflow. No sign-up required.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/ai-employees">
                <Button size="lg" className="gap-4 bg-black text-white hover:bg-gray-800 border-black">
                  <Play className="w-4 h-4" />
                  Experience the Demo Now
                </Button>
              </Link>
              <Link to="/talk-to-sales">
                <Button size="lg" className="gap-4" variant="outline">
                  Schedule a Call <MoveRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
