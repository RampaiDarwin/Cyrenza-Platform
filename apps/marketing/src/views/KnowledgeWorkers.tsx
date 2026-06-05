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

// Agent Card — wide, short, horizontal layout
interface AgentCardProps {
  agent: IndustryAgent;
  index: number;
}

function AgentCard({ agent, index }: AgentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      viewport={{ once: true }}
      className="w-full p-5 border h-48 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] group transition-colors"
    >
      {/* Name with small inline avatar */}
      <div className="flex items-center gap-2.5">
        <div className="w-5 h-5 rounded-full overflow-hidden shrink-0">
          <img
            src={agent.gradient}
            alt={agent.name}
            className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:rotate-90 group-hover:scale-125 group-hover:saturate-150 group-hover:contrast-110"
          />
        </div>
        <h3 className="text-base font-normal tracking-[-0.07em] text-black leading-tight min-w-0">
          {agent.name}
        </h3>
      </div>

      <p className="text-sm font-normal tracking-[-0.07em] text-gray-500 leading-relaxed line-clamp-3 mt-3 flex-1">
        {agent.description}
      </p>

      <div className="pt-2">
        <p className="text-xs font-normal tracking-[-0.07em] text-gray-400">
          AI Knowledge Worker
        </p>
      </div>
    </motion.div>
  );
}

// Industry Section — 2-column grid
interface IndustrySectionProps {
  industry: IndustryType;
  color: string;
  agents: IndustryAgent[];
}

function IndustrySection({ industry, color, agents }: IndustrySectionProps) {
  return (
    <section className="mb-12">
      <div className="mb-5">
        <h2 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
          <span className="italic" style={{ fontFamily: "'Playfair Display', serif", color }}>{industry}</span>
        </h2>
        <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-1">
          {agents.length} specialized agents
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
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

  const filterButtonClass = (active: boolean) =>
    `text-left py-1.5 text-sm font-normal tracking-[-0.07em] transition-colors ${
      active ? 'text-black' : 'text-gray-400 hover:text-gray-600'
    }`;

  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 pt-32 md:pt-40 pb-10 md:pb-14">
        <div className="max-w-[85rem] mx-auto">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              AI Knowledge Workers
            </h1>
            <p className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-gray-400 leading-tight mt-2">
              <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>160 specialized agents</span> within <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8 industry verticals</span>
            </p>
            <p className="mt-6 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-2xl">
              Browse the full workforce by industry to see the specialists, the workflows they run, and the deliverables they produce.
            </p>
          </div>
        </div>
      </div>

      {/* Catalogue: sticky filter rail (left) + cards (right) */}
      <div className="px-4 md:px-6 pb-24">
        <div className="max-w-[85rem] mx-auto flex flex-col lg:flex-row gap-8 lg:gap-14">
          {/* Left filter rail */}
          <aside className="lg:w-52 shrink-0">
            <div className="lg:sticky lg:top-24">
              <p className="hidden lg:block text-xs font-normal tracking-[-0.07em] text-gray-400 mb-3">Filter by industry</p>
              <div className="flex flex-row flex-wrap lg:flex-col gap-x-4 gap-y-0.5">
                <button onClick={() => setSelectedIndustry('All')} className={filterButtonClass(selectedIndustry === 'All')}>
                  All
                </button>
                {industries.map(({ type }) => (
                  <button key={type} onClick={() => setSelectedIndustry(type)} className={filterButtonClass(selectedIndustry === type)}>
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right: agent cards */}
          <div className="flex-1 min-w-0">
            {filteredAgentsByIndustry.map(({ industry, color, agents }) => (
              <IndustrySection key={industry} industry={industry} color={color} agents={agents} />
            ))}
          </div>
        </div>
      </div>

      <CTASection
        title="Find the specialists for your firm."
        description="160 specialists across eight professional industries, each trained inside the workflows that industry actually runs. Browse the workforce and talk to us about the work in front of you."
      />

      <Footer />
    </div>
  );
};
