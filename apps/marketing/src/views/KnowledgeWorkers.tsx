"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { industryAgents, IndustryAgent, IndustryType } from '@/data/industryAgents';

// Industry order and colors
const industries: { type: IndustryType; color: string }[] = [
  { type: 'Business', color: '#f59e0b' },
  { type: 'Consulting', color: '#8b5cf6' },
  { type: 'Finance', color: '#059669' },
  { type: 'Insurance', color: '#0891b2' },
  { type: 'Residential Real Estate', color: '#ea580c' },
  { type: 'Commercial Real Estate', color: '#dc2626' },
  { type: 'Legal', color: '#1d4ed8' },
  { type: 'Marketing', color: '#db2777' },
];



// Agent Card component (same design as carousel)
interface AgentCardProps {
  agent: IndustryAgent;
  index: number;
}

function AgentCard({ agent, index }: AgentCardProps) {
  return (
    <div>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, delay: index * 0.02 }}
        viewport={{ once: true }}
        className="w-full p-4 border h-80 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] group transition-colors"
      >
        {/* Top row - industry label */}
        <div className="flex items-start justify-between">
          <span className="text-xs font-normal tracking-[-0.07em] text-gray-500">
            {agent.industry}
          </span>
        </div>

        {/* Centered Avatar */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full overflow-hidden">
            <img 
              src={agent.gradient} 
              alt={agent.name}
              className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:rotate-90 group-hover:scale-125 group-hover:saturate-150 group-hover:contrast-110"
            />
          </div>
        </div>

        {/* Agent name and description */}
        <div>
          <h3 className="text-sm font-normal tracking-[-0.07em] text-black mb-2 text-left">
            {agent.name}
          </h3>
          <p className="text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed line-clamp-3">
            {agent.description}
          </p>
        </div>

        {/* Footer with border */}
        <div className="mt-auto pt-3 border-t border-gray-200">
          <p className="text-xs font-normal tracking-[-0.07em] text-gray-500">
            AI Knowledge Worker
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// Industry Section component
interface IndustrySectionProps {
  industry: IndustryType;
  color: string;
  agents: IndustryAgent[];
}

function IndustrySection({ industry, color, agents }: IndustrySectionProps) {
  return (
    <section className="mb-16">
      {/* Industry Header */}
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
          <span className="italic" style={{ fontFamily: "'Playfair Display', serif", color }}>{industry}</span>
        </h2>
        <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-1">
          {agents.length} specialized agents
        </p>
      </div>

      {/* Grid of cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1">
        {agents.map((agent, index) => (
          <AgentCard key={agent.id} agent={agent} index={index} />
        ))}
      </div>
    </section>
  );
}

export const KnowledgeWorkers: React.FC = () => {
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryType | 'All'>('All');

  // Group agents by industry
  const agentsByIndustry = industries.map(({ type, color }) => ({
    industry: type,
    color,
    agents: industryAgents.filter(agent => agent.industry === type),
  }));

  // Filter based on selection
  const filteredAgentsByIndustry = selectedIndustry === 'All' 
    ? agentsByIndustry 
    : agentsByIndustry.filter(({ industry }) => industry === selectedIndustry);

  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      {/* Hero Section */}
      <div className="px-4 py-20 md:py-32 lg:py-40">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-8 md:mb-12">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              AI Knowledge Workers
            </h1>
            <p className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-gray-400 leading-tight mt-2">
              <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>80 specialized agents</span> within <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8 industry verticals</span>
            </p>
            <p className="mt-6 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-2xl">
              Purpose-built for each industry vertical. Each Knowledge Worker is engineered with domain-native expertise—financial modeling, contract analysis, claims processing, property valuation. Not a generic tool adapted to your field, but specialists designed from the ground up for the way your industry works.
            </p>
          </div>

          {/* Industry Filter Tabs */}
          <div className="mb-8 md:mb-12">
            <div className="flex flex-wrap gap-1 md:gap-2">
              <button
                onClick={() => setSelectedIndustry('All')}
                className={`px-4 py-2 text-sm font-normal tracking-[-0.07em] transition-colors ${
                  selectedIndustry === 'All'
                    ? 'text-black underline underline-offset-4'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                All
              </button>
              {industries.map(({ type }) => (
                <button
                  key={type}
                  onClick={() => setSelectedIndustry(type)}
                  className={`px-4 py-2 text-sm font-normal tracking-[-0.07em] transition-colors ${
                    selectedIndustry === type
                      ? 'text-black underline underline-offset-4'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Industry Sections */}
          {filteredAgentsByIndustry.map(({ industry, color, agents }) => (
            <IndustrySection
              key={industry}
              industry={industry}
              color={color}
              agents={agents}
            />
          ))}

        </div>
      </div>

      <CTASection 
        title="AI built for your industry"
        description="Purpose-built Knowledge Workers for Finance, Legal, Marketing, and more. Each vertical engineered with industry-native workflows and domain expertise."
      />

      <Footer />
    </div>
  );
};
