import React from 'react';
import { Link } from 'react-router-dom';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  Users, 
  Settings, 
  Target, 
  Zap, 
  BarChart3, 
  MessageSquare,
  ArrowRight,
  CheckCircle,
  Clock,
  Star
} from "lucide-react";

// Documentation sections
const documentationSections = [
  {
    title: "Getting Started",
    icon: <BookOpen className="w-6 h-6 text-blue-500" />,
    description: "Learn the basics of Cyrenza and get up and running in minutes",
    guides: [
      { title: "Platform Overview", description: "Understanding Cyrenza's AI workforce", time: "5 min read" },
      { title: "Quick Start Guide", description: "Your first AI employee in 10 minutes", time: "10 min read" },
      { title: "Dashboard Walkthrough", description: "Navigate your workspace like a pro", time: "8 min read" },
      { title: "First Task Assignment", description: "Create and assign your first task", time: "6 min read" }
    ]
  },
  {
    title: "AI Employees",
    icon: <Users className="w-6 h-6 text-green-500" />,
    description: "Master working with your AI workforce",
    guides: [
      { title: "Understanding AI Employee Types", description: "Specialist roles and capabilities", time: "12 min read" },
      { title: "Task Assignment Best Practices", description: "Get the best results from your AI team", time: "15 min read" },
      { title: "Managing Workloads", description: "Balance tasks across your AI employees", time: "8 min read" },
      { title: "Performance Optimization", description: "Improve AI employee efficiency", time: "10 min read" }
    ]
  },
  {
    title: "Task Management",
    icon: <Target className="w-6 h-6 text-purple-500" />,
    description: "Create, manage, and optimize your workflows",
    guides: [
      { title: "Creating Effective Tasks", description: "Write clear instructions for better results", time: "10 min read" },
      { title: "Task Templates", description: "Reuse successful task patterns", time: "7 min read" },
      { title: "Priority Management", description: "Organize tasks by importance and urgency", time: "5 min read" },
      { title: "Workflow Automation", description: "Set up recurring and connected tasks", time: "12 min read" }
    ]
  },
  {
    title: "Integrations",
    icon: <Zap className="w-6 h-6 text-orange-500" />,
    description: "Connect Cyrenza with your existing tools",
    guides: [
      { title: "Google Workspace Integration", description: "Connect Docs, Sheets, and Drive", time: "8 min read" },
      { title: "Slack Integration", description: "Get notifications and updates", time: "6 min read" },
      { title: "File Upload and Management", description: "Work with documents and data", time: "9 min read" },
      { title: "Email and Calendar Sync", description: "Keep your schedule coordinated", time: "7 min read" }
    ]
  },
  {
    title: "Analytics & Insights",
    icon: <BarChart3 className="w-6 h-6 text-cyan-500" />,
    description: "Track performance and optimize your AI workforce",
    guides: [
      { title: "Performance Dashboard", description: "Understanding your metrics", time: "10 min read" },
      { title: "Task Analytics", description: "Track completion rates and quality", time: "8 min read" },
      { title: "ROI Calculation", description: "Measure the value of your AI workforce", time: "12 min read" },
      { title: "Custom Reports", description: "Create reports for your team", time: "9 min read" }
    ]
  },
  {
    title: "Advanced Features",
    icon: <Settings className="w-6 h-6 text-pink-500" />,
    description: "Unlock the full potential of your AI workforce",
    guides: [
      { title: "Custom AI Employee Training", description: "Teach your AI team your processes", time: "20 min read" },
      { title: "Team Collaboration", description: "Work together with AI employees", time: "15 min read" },
      { title: "Enterprise Features", description: "Advanced controls and security", time: "18 min read" },
      { title: "Workspace Management", description: "Organize multiple projects", time: "12 min read" }
    ]
  }
];

// Popular guides
const popularGuides = [
  { title: "How to Create Your First AI Employee", category: "Getting Started", time: "8 min read", popular: true },
  { title: "Writing Effective Task Instructions", category: "Task Management", time: "12 min read", popular: true },
  { title: "Setting Up Google Drive Integration", category: "Integrations", time: "6 min read", popular: true },
  { title: "Understanding AI Employee Capabilities", category: "AI Employees", time: "10 min read", popular: true }
];

export const Documentation: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="w-full bg-white dark:bg-black">
        <div className="container mx-auto py-20 lg:py-32">
          <div className="flex flex-col gap-8 items-center text-center">
            <div>
              <Badge variant="outline">Documentation</Badge>
            </div>
            <div className="flex flex-col gap-4">
              <h1 className="text-4xl md:text-6xl lg:text-7xl max-w-4xl tracking-tighter text-center font-normal">
                Learn 
                <span className="text-gradient bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"> Cyrenza</span>
              </h1>
              <p className="text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground max-w-2xl text-center">
                Everything you need to master your AI workforce. From setup to advanced automation, 
                we'll help you get the most out of Cyrenza.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Link to="/demo">
                <Button size="lg" className="gap-4 bg-black text-white hover:bg-gray-800 border-black w-full sm:w-auto">
                  <BookOpen className="w-4 h-4" />
                  Start Learning
                </Button>
              </Link>
              <Link to="/talk-to-sales">
                <Button size="lg" className="gap-4 w-full sm:w-auto" variant="outline">
                  Get Help <MessageSquare className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Guides */}
      <div className="w-full py-20 bg-gray-50 dark:bg-gray-950">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Most Popular</Badge>
            <h2 className="text-3xl md:text-4xl font-normal tracking-tight text-gray-900 dark:text-gray-100 mb-4">
              Start Here
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              The most helpful guides to get you productive with Cyrenza quickly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {popularGuides.map((guide, index) => (
              <div key={index} className="bg-white dark:bg-gray-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-[#2a2a2a] hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Popular</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="w-3 h-3" />
                    {guide.time}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  {guide.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {guide.category}
                </p>
                <Button variant="ghost" size="sm" className="p-0 h-auto text-primary hover:text-primary/80">
                  Read Guide <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Documentation Sections */}
      <div className="w-full py-20 bg-white dark:bg-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-normal tracking-tight text-gray-900 dark:text-gray-100 mb-4">
              Complete Documentation
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Comprehensive guides organized by topic to help you master every aspect of Cyrenza.
            </p>
          </div>

          <div className="grid gap-12">
            {documentationSections.map((section, index) => (
              <div key={index} className="border border-gray-200 dark:border-[#2a2a2a] rounded-lg p-8">
                <div className="flex items-center gap-4 mb-6">
                  {section.icon}
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                      {section.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {section.description}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.guides.map((guide, guideIndex) => (
                    <div key={guideIndex} className="flex items-start gap-3 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors cursor-pointer">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
                          {guide.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {guide.description}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {guide.time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="w-full py-20 bg-gray-50 dark:bg-gray-950">
        <div className="container mx-auto">
          <div className="flex flex-col text-center bg-white dark:bg-gray-900 rounded-md p-8 lg:p-16 gap-8 items-center max-w-4xl mx-auto border border-gray-200 dark:border-[#2a2a2a]">
            <div>
              <Badge>Need Help?</Badge>
            </div>
            <div className="flex flex-col gap-4">
              <h3 className="text-3xl md:text-4xl tracking-tighter font-normal">
                Can't find what you're looking for?
              </h3>
              <p className="text-lg leading-relaxed tracking-tight text-muted-foreground max-w-2xl">
                Our team is here to help. Get in touch for personalized support, 
                custom training, or to suggest new documentation topics.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/talk-to-sales">
                <Button size="lg" className="gap-4 bg-black text-white hover:bg-gray-800 border-black w-full sm:w-auto">
                  <MessageSquare className="w-4 h-4" />
                  Contact Support
                </Button>
              </Link>
              <Button size="lg" className="gap-4 w-full sm:w-auto" variant="outline">
                Suggest Content <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
