import React, { useState } from 'react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { BentoGrid, type BentoItem } from '@/components/ui/bento-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Typewriter } from '@/components/ui/typewriter';
import { AIEmployeeModal, type AIEmployeeDetails } from '@/components/ui/AIEmployeeModal';
import { aiEmployeesData } from '@/data/aiEmployees';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  PenTool, 
  Brain,
  Zap,
  Plus,
  CheckCircle,
  MoveRight,
  Play
} from 'lucide-react';

export const MeetAIEmployees: React.FC = () => {
  const [selectedEmployee, setSelectedEmployee] = useState<AIEmployeeDetails | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEmployeeClick = (employeeId: string) => {
    const employee = aiEmployeesData.find(emp => emp.id === employeeId);
    if (employee) {
      setSelectedEmployee(employee);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
  };

  const aiEmployees: BentoItem[] = [
    {
      title: "Cy Strategic Analyst",
      meta: "Strategic Analyst",
      description: "Expert in business strategy and market analysis with strategic planning and competitive intelligence.",
      icon: <Brain className="w-4 h-4 text-blue-500" />,
      status: "Available",
      tags: ["Strategy", "Analysis"],
      hasPersistentHover: true,
      cta: "Click to learn more →",
      onClick: () => handleEmployeeClick('cy-strategic-analyst'),
      tooltip: "Click to view detailed profile, skills, and performance metrics"
    },
    {
      title: "Cy Marketing Specialist",
      meta: "Marketing Specialist",
      description: "Marketing expert specializing in digital campaigns, customer engagement strategies and brand storytelling.",
      icon: <PenTool className="w-4 h-4 text-green-500" />,
      status: "Available",
      tags: ["Marketing", "Campaigns"],
      cta: "Click to learn more →",
      onClick: () => handleEmployeeClick('cy-marketing-specialist'),
      tooltip: "Click to view detailed profile, skills, and performance metrics"
    },
    {
      title: "Cy Data Analyst",
      meta: "Data Analyst",
      description: "Data science expert specializing in advanced analytics and business intelligence solutions.",
      icon: <BarChart3 className="w-4 h-4 text-orange-500" />,
      status: "Available",
      tags: ["Analytics", "Intelligence"],
      cta: "Click to learn more →",
      onClick: () => handleEmployeeClick('cy-data-analyst'),
      tooltip: "Click to view detailed profile, skills, and performance metrics"
    },
    {
      title: "Cy Operations",
      meta: "Operations Manager",
      description: "Operations expert focused on streamlining processes and improving organizational efficiency.",
      icon: <Zap className="w-4 h-4 text-purple-500" />,
      status: "Available",
      tags: ["Operations", "Efficiency"],
      cta: "Click to learn more →",
      onClick: () => handleEmployeeClick('cy-operations'),
      tooltip: "Click to view detailed profile, skills, and performance metrics"
    },
    {
      title: "Cy Innovations",
      meta: "Innovation Consultant",
      description: "Innovation expert driving creative solutions and exploring emerging technology opportunities.",
      icon: <Brain className="w-4 h-4 text-pink-500" />,
      status: "Available",
      tags: ["Innovation", "Technology"],
      cta: "Click to learn more →",
      onClick: () => handleEmployeeClick('cy-innovations'),
      tooltip: "Click to view detailed profile, skills, and performance metrics"
    },
    {
      title: "Start Your Journey",
      meta: "Get Started",
      description: "Ready to transform your business? Join thousands of companies already using AI employees to scale and grow.",
      icon: <Plus className="w-4 h-4 text-emerald-500" />,
      status: "Ready",
      tags: ["Trial", "Demo"],
      hasPersistentHover: true,
      isCTA: true,
      cta: "Get Started →",
      tooltip: "Click to begin your free trial and start working with AI employees"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="w-full">
        <div className="container mx-auto">
          <div className="flex gap-8 py-20 lg:py-40 items-center justify-center flex-col">
            <div>
              <Badge variant="secondary" className="gap-4">
                Meet Our AI Team <MoveRight className="w-4 h-4" />
              </Badge>
            </div>
            <div className="flex gap-4 flex-col">
              <h1 className="text-5xl md:text-7xl max-w-4xl tracking-tighter text-center font-regular">
                <span className="text-foreground">Meet Your</span>
                <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                  &nbsp;
                  <motion.span 
                    className="font-semibold text-gray-900 dark:text-gray-100"
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ 
                      duration: 0.6, 
                      delay: 0.3,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }}
                  >
                    AI Employees
                  </motion.span>
                </span>
              </h1>

              <p className="text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground max-w-3xl text-center">
                <Typewriter 
                  text="Each AI employee brings specialized skills and works around the clock to help your business grow. From customer service to data analysis, meet the team that never sleeps, never quits, and delivers exceptional results every time."
                  delay={30}
                  className=""
                />
              </p>
            </div>
            <div className="flex flex-row gap-3">
              <Link to="/demo">
                <Button size="lg" className="gap-4 bg-black text-white hover:bg-gray-800 border-black">
                  Try Our AI Team <Play className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/talk-to-sales">
                <Button size="lg" className="gap-4" variant="outline">
                  Talk to Sales <MoveRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* AI Employees Section */}
      <section className="w-full py-20 bg-gray-50 dark:bg-gray-950">
        <div className="container mx-auto px-4">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-regular tracking-tight text-gray-900 dark:text-gray-100 mb-4">
              Meet Your 
              <span className="text-gray-600 dark:text-gray-400"> Specialists</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
              Each AI employee is trained in their specialty and ready to work immediately. 
              No onboarding, no training costs, just instant expertise for your business.
            </p>
          </div>

          {/* AI Employees Grid */}
          <BentoGrid items={aiEmployees} />

          {/* Call to Action */}
          <div className="text-center mt-12">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Ready to build your AI workforce?
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <span className="text-xs text-gray-400 dark:text-gray-500">
                Start with any AI employee • Scale as you grow • Cancel anytime
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Performance Stats Section */}
      <section className="w-full py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="secondary">Performance Metrics</Badge>
            <h2 className="text-3xl md:text-5xl tracking-tighter lg:max-w-xl font-regular mx-auto mt-4">
              Proven results across every role
            </h2>
            <p className="text-lg max-w-xl lg:max-w-xl leading-relaxed tracking-tight text-muted-foreground mx-auto mt-4">
              Our AI employees consistently deliver exceptional performance with measurable results 
              that drive your business forward.
            </p>
          </div>
          
          <div className="grid grid-cols-1 items-start lg:grid-cols-2 gap-10">
            <div className="group flex flex-row gap-6 w-full items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
              <CheckCircle className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">24/7 Availability</p>
                <p className="text-muted-foreground text-sm">
                  Never miss a customer inquiry, deadline, or opportunity. Our AI team works around the clock without breaks.
                </p>
              </div>
            </div>
            <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
              <CheckCircle className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">97.8% Average Satisfaction</p>
                <p className="text-muted-foreground text-sm">
                  Consistently high-quality work that meets and exceeds expectations across all specialties.
                </p>
              </div>
            </div>
            <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
              <CheckCircle className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Instant Response Times</p>
                <p className="text-muted-foreground text-sm">
                  Get immediate responses and rapid task completion with no delays or scheduling conflicts.
                </p>
              </div>
            </div>
            <div className="group flex flex-row gap-6 w-full items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
              <CheckCircle className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Zero Training Required</p>
                <p className="text-muted-foreground text-sm">
                  Each AI employee comes pre-trained and ready to work immediately. No onboarding costs or time investment.
                </p>
              </div>
            </div>
            <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
              <CheckCircle className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Scalable Team Growth</p>
                <p className="text-muted-foreground text-sm">
                  Add or remove AI employees instantly based on your business needs without HR complications.
                </p>
              </div>
            </div>
            <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
              <CheckCircle className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Cost-Effective Excellence</p>
                <p className="text-muted-foreground text-sm">
                  Get expert-level work at a fraction of traditional hiring costs. No benefits, no sick days, no turnover.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* AI Employee Modal */}
      <AIEmployeeModal 
        employee={selectedEmployee}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </div>
  );
};
