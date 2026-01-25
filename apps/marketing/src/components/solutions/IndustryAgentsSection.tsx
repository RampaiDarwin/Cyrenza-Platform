"use client";

import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { industryAgents, IndustryType, IndustryAgent } from '@/data/industryAgents';
import { Link } from '@/lib/navigation';
import { getKnowledgeWorkerUrl } from '@/utils/knowledgeWorkerUtils';

interface IndustryAgentsSectionProps {
  industry: IndustryType;
  title?: string;
  subtitle?: string;
  description?: string;
}

function IndustryAgentsSection({ industry, title, subtitle, description }: IndustryAgentsSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const agents = industryAgents.filter(agent => agent.industry === industry);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    const ref = scrollRef.current;
    if (ref) {
      ref.addEventListener('scroll', checkScroll);
      return () => ref.removeEventListener('scroll', checkScroll);
    }
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      // Scroll exactly 2 cards at a time (380px + 2px gap) × 2 = 764px
      const scrollAmount = 764;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Default descriptions per industry
  const getDefaultDescription = () => {
    const descriptions: Record<IndustryType, string> = {
      'Business': 'Your AI operations team works 24/7 to analyze workflows, surface insights, and execute tasks. From vendor management to strategic planning—they handle the heavy lifting so your team can focus on what matters.',
      'Consulting': 'Deliver deeper insights, faster. Your AI advisory team researches markets, analyzes competitors, and builds strategic frameworks while you focus on client relationships and high-value decisions.',
      'Finance': 'Round-the-clock financial intelligence. Your AI analysts build models, assess risk, and generate reports—turning complex data into clear, actionable recommendations.',
      'Insurance': 'Faster claims. Smarter underwriting. Your AI team processes applications, detects patterns, and ensures compliance—with the precision and consistency your business demands.',
      'Residential Real Estate': 'From first showing to closing, your AI team researches properties, qualifies buyers, and prepares documentation—helping you close more deals with less overhead.',
      'Commercial Real Estate': 'Your CRE specialists abstract leases, analyze assets, and monitor markets. Deep expertise in commercial real estate workflows, available whenever you need it.',
      'Legal': 'Thorough legal research without the billable hours. Your AI team reviews contracts, analyzes case law, and monitors compliance—delivering analysis at the speed of business.',
      'Marketing': 'Turn data into growth. Your AI marketing team optimizes campaigns, tracks performance, and identifies opportunities—so every dollar works harder.',
    };
    return descriptions[industry] || '';
  };

  // Get color for industry
  const getIndustryColor = (): string => {
    const colors: Record<IndustryType, string> = {
      'Business': '#f59e0b',           // Amber
      'Consulting': '#8b5cf6',         // Violet
      'Finance': '#059669',            // Emerald
      'Insurance': '#0891b2',          // Cyan
      'Residential Real Estate': '#ea580c', // Orange
      'Commercial Real Estate': '#dc2626',  // Red
      'Legal': '#1d4ed8',              // Blue
      'Marketing': '#db2777',          // Pink
    };
    return colors[industry] || '#000000';
  };

  // Helper to render title with italic industry name
  const renderTitle = () => {
    const titleText = title || `Your ${industry} AI Team`;
    if (titleText.includes(industry)) {
      const parts = titleText.split(industry);
      return (
        <>
          {parts[0]}<span className="italic text-3xl md:text-4xl lg:text-5xl" style={{ fontFamily: "'Playfair Display', serif", color: getIndustryColor() }}>{industry}</span>{parts[1]}
        </>
      );
    }
    return titleText;
  };

  return (
    <section className="w-full py-24 bg-[#f5f5f5]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-normal tracking-tighter text-black leading-tight">
            {renderTitle()}
          </h2>
          <p className="text-2xl md:text-3xl font-normal tracking-tighter text-gray-400 leading-tight">
            {subtitle || 'AI Knowledge Workers'}
          </p>
          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              style={{ width: '40px', height: '40px', minHeight: '40px' }}
              className={`flex-shrink-0 flex items-center justify-center rounded-full transition-all duration-200 ${
                canScrollLeft 
                  ? 'bg-gray-200 text-black hover:bg-gray-300' 
                  : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              style={{ width: '40px', height: '40px', minHeight: '40px' }}
              className={`flex-shrink-0 flex items-center justify-center rounded-full transition-all duration-200 ${
                canScrollRight 
                  ? 'bg-gray-200 text-black hover:bg-gray-300' 
                  : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Two-column layout: Carousel left, Description right (aligned with cards) */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-8 items-start">
          {/* Left side - Carousel (fixed width for exactly 2 cards) */}
          <div className="w-full lg:w-[762px] lg:flex-shrink-0 overflow-hidden">
            {/* Carousel */}
            <div 
              ref={scrollRef}
              className="flex gap-[2px] overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {agents.map((agent, index) => (
                <AgentCard key={agent.id} agent={agent} index={index} />
              ))}
            </div>
          </div>

          {/* Right side - Description (flexible, aligned with cards) */}
          <div className="flex-1 flex flex-col justify-start">
            <div className="space-y-8">
              <div>
                <p className="text-xs font-normal tracking-tighter text-gray-400 mb-3">
                  Specialized for {industry}
                </p>
                <p className="text-body-medium text-gray-700">
                  {description || getDefaultDescription()}
                </p>
              </div>

              <div className="pt-6 border-t border-gray-300">
                <div className="flex items-baseline gap-3">
                  <span className="heading-primary text-black">
                    {agents.length}
                  </span>
                  <span className="text-body-medium text-gray-500">
                    specialized agents
                  </span>
                </div>
                <p className="text-body-small text-gray-400 mt-2">
                  Ready to deploy in your workspace
                </p>
              </div>

              <div>
                <p className="text-body-small text-gray-500">
                  Each agent is trained on industry-specific workflows, documents, and best practices.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface AgentCardProps {
  agent: IndustryAgent;
  index: number;
}

function AgentCard({ agent, index }: AgentCardProps) {
  return (
    <Link href={getKnowledgeWorkerUrl(agent.name)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, delay: index * 0.03 }}
        viewport={{ once: true }}
        className="flex-shrink-0 w-[380px] p-4 border h-80 flex flex-col bg-white border-white cursor-pointer group snap-start hover:bg-gray-50 transition-colors"
      >
        {/* Top row - industry label */}
        <div className="flex items-start justify-between">
          <span className="text-xs font-normal tracking-tighter text-gray-500">
            {agent.industry}
          </span>
        </div>

        {/* Centered Avatar */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full overflow-hidden">
            <img 
              src={agent.gradient} 
              alt={agent.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Agent name with hover description */}
        <div className="overflow-hidden">
          <h3 className="text-sm font-normal tracking-tighter text-black mb-1 text-left">
            {agent.name}
          </h3>
          {/* Description slides up from under the name on hover */}
          <div className="h-0 group-hover:h-14 overflow-hidden transition-all duration-300 ease-out">
            <p className="text-xs font-normal tracking-tighter text-gray-500 leading-relaxed transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 ease-out">
              {agent.description}
            </p>
          </div>
        </div>

        {/* Footer with border like Vault cards */}
        <div className="mt-auto pt-3 border-t border-gray-200">
          <p className="text-xs font-normal tracking-tighter text-gray-500">
            AI Knowledge Worker
          </p>
        </div>
      </motion.div>
    </Link>
  );
}

export { IndustryAgentsSection };
