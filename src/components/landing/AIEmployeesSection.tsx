import { BentoGrid, type BentoItem } from '@/components/ui/bento-grid';
import { Typewriter } from '@/components/ui/typewriter';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/router/routes';
import { 
  BarChart3, 
  PenTool, 
  Brain,
  Zap,
  Plus
} from 'lucide-react';

function AIEmployeesSection() {
  const navigate = useNavigate();

  const aiEmployees: BentoItem[] = [
    {
      title: "Cy Strategic Analyst",
      meta: "Strategic Analyst",
      description: "Expert in business strategy and market analysis with strategic planning and competitive intelligence",
      icon: <Brain className="w-4 h-4 text-blue-500" />,
      status: "Available",
      tags: ["Strategy", "Analysis"],
      colSpan: 2,
      hasPersistentHover: true,
      cta: "Meet Cy Strategic Analyst →",
      onClick: () => navigate(ROUTES.MEET_AI_EMPLOYEES)
    },
    {
      title: "Cy Marketing Specialist",
      meta: "Marketing Specialist",
      description: "Marketing expert specializing in digital campaigns, customer engagement strategies and brand storytelling",
      icon: <PenTool className="w-4 h-4 text-green-500" />,
      status: "Available",
      tags: ["Marketing", "Campaigns"],
      cta: "View Marketing →",
      onClick: () => navigate(ROUTES.MEET_AI_EMPLOYEES)
    },
    {
      title: "Cy Operations",
      meta: "Operations Manager",
      description: "Operations expert focused on streamlining processes and improving organizational efficiency",
      icon: <Zap className="w-4 h-4 text-purple-500" />,
      status: "Busy",
      tags: ["Operations", "Efficiency"],
      cta: "See Operations →",
      onClick: () => navigate(ROUTES.MEET_AI_EMPLOYEES)
    },
    {
      title: "Cy Data Analyst",
      meta: "Data Analyst",
      description: "Data science expert specializing in advanced analytics and business intelligence solutions",
      icon: <BarChart3 className="w-4 h-4 text-orange-500" />,
      status: "Available",
      tags: ["Analytics", "Intelligence"],
      colSpan: 2,
      cta: "View Analytics →",
      onClick: () => navigate(ROUTES.MEET_AI_EMPLOYEES)
    },
    {
      title: "Cy Innovations",
      meta: "Innovation Consultant",
      description: "Innovation expert driving creative solutions and exploring emerging technology opportunities",
      icon: <Brain className="w-4 h-4 text-pink-500" />,
      status: "Available",
      tags: ["Innovation", "Technology"],
      cta: "Explore Innovation →",
      onClick: () => navigate(ROUTES.MEET_AI_EMPLOYEES)
    },
    {
      title: "Start Your Journey",
      meta: "Get Started",
      description: "Ready to transform your business? Use Cyrenza AI employees to scale and grow",
      icon: <Plus className="w-4 h-4 text-emerald-500" />,
      status: "Ready",
      tags: ["Trial", "Demo"],
      colSpan: 2,
      hasPersistentHover: true,
      isCTA: true,
      cta: "Get Started →",
      onClick: () => navigate(ROUTES.MEET_AI_EMPLOYEES)
    }
  ];

  return (
    <section className="w-full py-20 bg-gray-50 dark:bg-gray-950">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-regular tracking-tight text-gray-900 dark:text-gray-100 mb-4">
            Meet Your 
            <span className="text-gray-600 dark:text-gray-400"> AI Team</span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            <Typewriter 
              text="Each AI employee brings specialized skills and works around the clock to help your business grow. From customer service to data analysis, meet the team that never sleeps, never quits, and delivers exceptional results every time."
              delay={30}
              className=""
            />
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
  );
}

export { AIEmployeesSection };
