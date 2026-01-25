"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { Link } from '@/lib/navigation';
import { findAgentBySlug, getKnowledgeWorkerUrl } from '@/utils/knowledgeWorkerUtils';
import { industryAgents, IndustryAgent, IndustryType } from '@/data/industryAgents';
import { CTASection } from '@/components/landing/CTASection';

interface KnowledgeWorkerPageProps {
  slug: string;
}

const KnowledgeWorkerPage = ({ slug }: KnowledgeWorkerPageProps) => {
  const agent = findAgentBySlug(slug);

  if (!agent) {
    return (
      <div className="bg-white flex flex-col">
        <LandingHeader />
        <div className="min-h-screen px-4 py-40">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Knowledge Worker Not Found
            </h1>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Get other agents from the same industry (excluding current agent) - 3 cards
  const relatedAgents = industryAgents
    .filter(a => a.industry === agent.industry && a.id !== agent.id)
    .slice(0, 3);

  // Get agents from other industries - 3 cards
  const otherIndustryAgents = industryAgents
    .filter(a => a.industry !== agent.industry)
    .slice(0, 3);

  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="px-4 py-40 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            {/* Agent name heading */}
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              {agent.name}<br />
              <span className="text-gray-400">{agent.industry}</span>
            </h1>
            
            {/* Description */}
            <p className="mt-8 text-base font-normal tracking-tighter text-gray-500 leading-relaxed max-w-2xl">
              {agent.description}
            </p>
          </div>
        </div>
      </div>

      {/* Explore Other Knowledge Workers Section */}
      <section className="px-4 py-24 bg-[#F5F5F5]">
        <div className="max-w-[85rem] mx-auto">
          {/* Header aligned with page title */}
          <div className="max-w-3xl mb-16">
            <h2 className="text-3xl md:text-4xl font-normal tracking-tighter text-black leading-tight">
              Meet more Knowledge Workers<br />
              <span className="text-gray-400">built for your industry</span>
            </h2>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Explore specialized Knowledge Workers across {agent.industry} and other industries, each designed to handle distinct workflows with precision.
            </p>
          </div>

          {/* 6 cards in 2 rows of 3 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
            {/* First row - Related agents from same industry */}
            {relatedAgents.map((relatedAgent, index) => (
              <AgentCard key={relatedAgent.id} agent={relatedAgent} index={index} />
            ))}
            {/* Second row - Agents from other industries */}
            {otherIndustryAgents.map((otherAgent, index) => (
              <AgentCard key={otherAgent.id} agent={otherAgent} index={index + 3} />
            ))}
          </div>

          {/* View all link */}
          <div className="mt-12">
            <Link 
              href="/knowledge-workers"
              className="text-sm font-normal tracking-tighter text-gray-500 hover:text-black transition-colors"
            >
              View all 80 Knowledge Workers →
            </Link>
          </div>
        </div>
      </section>

      <CTASection 
        title={`Ready to deploy ${agent.name}?`}
        description={`Put this Knowledge Worker to work on your ${agent.industry.toLowerCase()} workflows. Start automating tasks, generating insights, and scaling your team's capacity today.`}
        industry={agent.industry as IndustryType}
      />

      <Footer />
    </div>
  );
};

// Agent card component matching the Solution page carousel style
function AgentCard({ agent, index }: { agent: IndustryAgent; index: number }) {
  return (
    <Link href={getKnowledgeWorkerUrl(agent.name)}>
      <div className="w-full p-4 h-80 flex flex-col bg-white cursor-pointer group hover:bg-gray-50 transition-colors">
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

        {/* Footer with border */}
        <div className="mt-auto pt-3 border-t border-gray-200">
          <p className="text-xs font-normal tracking-tighter text-gray-500">
            AI Knowledge Worker
          </p>
        </div>
      </div>
    </Link>
  );
}

export default KnowledgeWorkerPage;
