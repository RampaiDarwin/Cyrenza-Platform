"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const modelLogos = [
  { src: '/Logos/claude-ai-icon.svg', name: 'Claude' },
  { src: '/Logos/OpenAI_light.svg', name: 'OpenAI' },
  { src: '/Logos/gemini.svg', name: 'Gemini' },
  { src: '/Logos/Grok_light.svg', name: 'Grok' }
];

const ModelLogosAnimation = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % modelLogos.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center mt-2">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex items-center text-4xl md:text-5xl font-normal tracking-tighter"
        >
          <span className="text-black">{modelLogos[currentIndex].name}</span>
          <span className="inline-flex items-center justify-center w-12 h-12 ml-3">
            <img
              src={modelLogos[currentIndex].src}
              alt={modelLogos[currentIndex].name}
              className="w-10 h-10 object-contain drop-shadow-sm"
            />
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const ModelsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              <span className="text-5xl md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Model</span> <span className="text-5xl md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Support</span><br />
              <span className="text-gray-400">Powered by</span>
            </h1>
            <ModelLogosAnimation />
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Choose from leading AI models including <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>OpenAI</span>, <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Anthropic</span>, <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Google</span>, and more. Switch between models based on your needs for cost, speed, or capability.
            </p>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to choose your AI models?"
        description="Access leading AI models from OpenAI, Anthropic, Google, and more. Pick the right model for each task based on cost, speed, or capability."
      />

      <Footer />
    </div>
  );
};

export default ModelsPage;
