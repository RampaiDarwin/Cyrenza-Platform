"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { TalkToSalesButtonCompact } from '@/components/ui/talk-to-sales-button';
import { industryAgents, IndustryAgent, IndustryType } from '@/data/industryAgents';
import { Link } from '@/lib/navigation';
import { getKnowledgeWorkerUrl } from '@/utils/knowledgeWorkerUtils';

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

// Animated sentences for CTA card
const animatedSentences = [
  { text: 'Analyzing vendor contracts for risk exposure', color: '#f59e0b' },
  { text: 'Building DCF valuation models', color: '#059669' },
  { text: 'Reviewing contract redlines and terms', color: '#1d4ed8' },
  { text: 'Processing claims through adjudication', color: '#0891b2' },
  { text: 'Optimizing campaign performance metrics', color: '#db2777' },
  { text: 'Abstracting key lease terms and dates', color: '#dc2626' },
  { text: 'Conducting TAM/SAM/SOM market analysis', color: '#8b5cf6' },
  { text: 'Researching comparable property sales', color: '#ea580c' },
];

// Animated card component for CTA
function AnimatedAbilityCard() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % animatedSentences.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full lg:w-[480px] min-h-[16rem] md:h-64 p-6 md:p-8 bg-[#F5F5F5] border border-[#F5F5F5] flex flex-col justify-center">
      {/* Animated sentence */}
      <div className="flex items-center min-h-[100px] md:min-h-[80px] relative">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={currentIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ 
              duration: 0.25, 
              ease: [0.25, 0.1, 0.25, 1]
            }}
            className="text-xl sm:text-2xl md:text-3xl font-normal tracking-tighter leading-tight absolute inset-0 flex items-center"
            style={{ 
              fontFamily: "'Playfair Display', serif", 
              color: animatedSentences[currentIndex].color,
              willChange: 'opacity, transform'
            }}
          >
            {animatedSentences[currentIndex].text}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Bottom border */}
      <div className="pt-6 mt-6 border-t border-gray-200">
        <p className="text-xs font-normal tracking-tighter text-gray-500">
          Working now...
        </p>
      </div>
    </div>
  );
}

// Agent Card component (same design as carousel)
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
        transition={{ duration: 0.2, delay: index * 0.02 }}
        viewport={{ once: true }}
        className="w-full p-4 border h-80 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] cursor-pointer hover:bg-gray-100 transition-colors"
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

        {/* Agent name and description */}
        <div>
          <h3 className="text-sm font-normal tracking-tighter text-black mb-2 text-left">
            {agent.name}
          </h3>
          <p className="text-xs font-normal tracking-tighter text-gray-500 leading-relaxed line-clamp-3">
            {agent.description}
          </p>
        </div>

        {/* Footer with border */}
        <div className="mt-auto pt-3 border-t border-gray-200">
          <p className="text-xs font-normal tracking-tighter text-gray-500">
            AI Knowledge Worker
          </p>
        </div>
      </motion.div>
    </Link>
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
        <h2 className="text-2xl md:text-3xl font-normal tracking-tighter text-black leading-tight">
          <span className="italic" style={{ fontFamily: "'Playfair Display', serif", color }}>{industry}</span>
        </h2>
        <p className="text-sm font-normal tracking-tighter text-gray-400 mt-1">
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

  React.useEffect(() => {
    document.title = 'AI Knowledge Workers | Cyrenza';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', "Explore Cyrenza's 80 AI Knowledge Workers across 8 industries: Business, Consulting, Finance, Insurance, Real Estate, Legal, and Marketing.");
    }
  }, []);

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
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              AI Knowledge Workers
            </h1>
            <p className="text-2xl md:text-3xl font-normal tracking-tighter text-gray-400 leading-tight mt-2">
              <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>80 specialized agents</span> across <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>8 industries</span>
            </p>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500 max-w-2xl">
              Your AI workforce, ready to deploy. Each agent brings deep expertise in industry-specific workflows—from financial modeling to contract review to market analysis. They work around the clock, learning your processes and delivering consistent, high-quality output.
            </p>
          </div>

          {/* Industry Filter Tabs */}
          <div className="mb-8 md:mb-12">
            <div className="flex flex-wrap gap-1 md:gap-2">
              <button
                onClick={() => setSelectedIndustry('All')}
                className={`px-4 py-2 text-sm font-normal tracking-tighter transition-colors ${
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
                  className={`px-4 py-2 text-sm font-normal tracking-tighter transition-colors ${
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

          {/* CTA Section */}
          <section className="mt-20 py-16 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-end">
              {/* Left side - Text and Button */}
              <div className="flex-1 flex flex-col h-64 justify-between">
                <div>
                  <h2 className="text-2xl md:text-3xl font-normal tracking-tighter text-black leading-tight mb-4">
                    Ready to deploy your <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>AI Workforce</span>?
                  </h2>
                  <p className="text-base font-normal tracking-tighter text-gray-500">
                    Deploy specialized agents across finance, legal, marketing, and more. Each one built for industry workflows and ready to execute.
                  </p>
                </div>
                <TalkToSalesButtonCompact />
              </div>

              {/* Right side - Animated Card */}
              <AnimatedAbilityCard />
            </div>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
};
