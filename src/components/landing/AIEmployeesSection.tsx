import { BentoGrid, type BentoItem } from '@/components/ui/bento-grid';
import { 
  BarChart3, 
  HeadphonesIcon, 
  PenTool, 
  Brain,
  Users,
  Plus
} from 'lucide-react';

function AIEmployeesSection() {
  const aiEmployees: BentoItem[] = [
    {
      title: "Sarah Chen",
      meta: "Customer Success",
      description: "24/7 customer support specialist with advanced problem-solving capabilities and multi-language support",
      icon: <HeadphonesIcon className="w-4 h-4 text-blue-500" />,
      status: "Online",
      tags: ["Support", "Multilingual"],
      colSpan: 2,
      hasPersistentHover: true,
      cta: "Meet Sarah →"
    },
    {
      title: "Marcus Rodriguez",
      meta: "Data Analyst",
      description: "Advanced analytics and reporting with real-time insights and predictive modeling",
      icon: <BarChart3 className="w-4 h-4 text-green-500" />,
      status: "Active",
      tags: ["Analytics", "Reports"],
      cta: "View Analytics →"
    },
    {
      title: "Emily Watson",
      meta: "Content Creator",
      description: "Professional content generation for marketing, blogs, and social media campaigns",
      icon: <PenTool className="w-4 h-4 text-purple-500" />,
      status: "Creating",
      tags: ["Content", "Marketing"],
      cta: "See Content →"
    },
    {
      title: "David Kim",
      meta: "Sales Assistant",
      description: "Lead qualification, customer outreach, and sales pipeline management with CRM integration",
      icon: <Users className="w-4 h-4 text-orange-500" />,
      status: "Engaging",
      tags: ["Sales", "CRM"],
      colSpan: 2,
      cta: "View Pipeline →"
    },
    {
      title: "Dr. Alex Thompson",
      meta: "Research Specialist",
      description: "Deep research capabilities with data synthesis and competitive intelligence gathering",
      icon: <Brain className="w-4 h-4 text-pink-500" />,
      status: "Researching",
      tags: ["Research", "Intelligence"],
      cta: "See Research →"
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
      cta: "Start Free Trial →"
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
            Each AI employee brings specialized skills and works around the clock to help your business grow. 
            No training required, no sick days, just consistent excellence.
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
