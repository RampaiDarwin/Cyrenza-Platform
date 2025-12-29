import { BackgroundImage } from "@/components/ui/OptimizedImage";
import { Link } from "react-router-dom";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { aiEmployees, getGradientForAgent, AIEmployee } from "@/data/knowledgeWorkersData";

function AIEmployeesSection() {
  // Create a curated list of agents to cycle through
  // We want to show a few from each industry to demonstrate variety
  const featuredAgents = useMemo(() => {
    const industries = Array.from(new Set(aiEmployees.map(e => e.industry)));
    const agents: AIEmployee[] = [];
    
    industries.forEach(industry => {
      const industryAgents = aiEmployees.filter(e => e.industry === industry);
      // Take up to 3 agents from each industry
      agents.push(...industryAgents.slice(0, 3));
    });
    
    return agents;
  }, []);

  // Duplicate for seamless loop
  const marqueeAgents = [...featuredAgents, ...featuredAgents];

  return (
    <section className="w-full py-20 bg-white dark:bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Two Cards Side by Side */}
        <div className="grid md:grid-cols-2 gap-1">
          {/* Card 1: Scrolling List Animation */}
          <div className="relative h-[36rem] bg-[#F5F5F5] border border-[#F5F5F5] overflow-hidden flex flex-col">
            {/* Gradient Overlay Top */}
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#F5F5F5] to-transparent z-10 pointer-events-none" />
            
            {/* Scrolling Content */}
            <div className="flex-1 overflow-hidden relative">
                <motion.div
                    animate={{ y: ["0%", "-50%"] }}
                    transition={{
                        repeat: Infinity,
                        duration: 60,
                        ease: "linear"
                    }}
                    className="flex flex-col gap-3 p-8 pt-0"
                >
                    {marqueeAgents.map((agent, idx) => (
                        <div 
                            key={`${agent.id}-${idx}`} 
                            className="bg-white px-4 py-2 rounded-sm shadow-sm border border-gray-100 flex flex-col gap-1 w-full max-w-md mx-auto transform transition-transform hover:scale-[1.02]"
                        >
                            {/* Avatar and Name Row */}
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 min-w-[1.5rem] min-h-[1.5rem] rounded-full flex-shrink-0 overflow-hidden bg-gray-200">
                                    <img 
                                        src={getGradientForAgent(agent.id)} 
                                        alt={agent.name}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                </div>
                                <h4 className="font-medium text-black tracking-tighter truncate text-sm">
                                    {agent.name}
                                </h4>
                            </div>
                            
                            {/* Description */}
                            <p className="text-xs text-gray-500 tracking-tighter line-clamp-1">
                                {agent.description}
                            </p>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Gradient Overlay Bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F5F5F5] to-transparent z-10 pointer-events-none" />
          </div>

          {/* Card 2: Gradient Background - Knowledge Workers */}
          <BackgroundImage
            src="/gradients/japanese-solid/M.png"
            alt="Knowledge Workers gradient background"
            className="relative p-8 h-[36rem] flex flex-col overflow-hidden hover:brightness-110 transition-all duration-300 cursor-pointer"
            overlay={true}
            overlayOpacity={0.3}
          >
            {/* Content for Card 2 */}
            <div className="mb-4 flex-1 flex flex-col justify-center">
              <p className="text-sm font-normal tracking-tighter text-white/70 mb-2">
                Knowledge Workers
              </p>
              <h3 className="heading-secondary text-white mb-4 tracking-tighter">
                Tailored to Your Industry
              </h3>
              <p className="text-body-medium text-white/90 max-w-md tracking-tighter">
                80 specialized Knowledge Workers with deep expertise across Finance, Legal, Real Estate, and more.
              </p>
            </div>

            {/* CTA Link */}
            <div className="relative z-10 mt-auto">
              <Link 
                to="/knowledge-workers"
                className="inline-flex items-center gap-2 text-sm font-normal tracking-tighter text-white hover:text-white/80 transition-colors"
              >
                Explore Knowledge Workers
                <span className="text-lg">→</span>
              </Link>
            </div>
          </BackgroundImage>
        </div>
      </div>
    </section>
  );
}

export { AIEmployeesSection };
