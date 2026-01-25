"use client";

import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const logos = [
  { src: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg', name: 'Google Docs' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg', name: 'Google Sheets' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_2020_Logo.svg', name: 'Google Slides' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Google_Forms_2020_Logo.svg', name: 'Google Forms' },
  { src: '/Logos/drive.svg', name: 'Google Drive' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg', name: 'Google Calendar' },
  { src: '/Logos/gmail.svg', name: 'Gmail' },
  { src: '/Logos/microsoft-outlook.svg', name: 'Outlook' },
  { src: '/Logos/microsoft.svg', name: 'Microsoft 365' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png', name: 'Notion' },
  { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg', name: 'Slack' },
  { src: '/Logos/salesforce.svg', name: 'Salesforce' },
  { src: '/Logos/airtable.svg', name: 'Airtable' },
  { src: 'https://asana.com/favicon.ico', name: 'Asana' },
  { src: 'https://cdn.zapier.com/zapier/images/favicon.ico', name: 'Zapier' }
];

const IntegrationLogosAnimation = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % logos.length);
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
          <span className="text-black">{logos[currentIndex].name}</span>
          <span className="inline-flex items-center justify-center w-12 h-12 ml-3">
            <img
              src={logos[currentIndex].src}
              alt={logos[currentIndex].name}
              className="w-10 h-10 object-contain drop-shadow-sm"
            />
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const IntegrationsPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              <span className="text-5xl md:text-6xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Integrations</span><br />
              <span className="text-gray-400">Connect Cyrenza to</span>
            </h1>
            <IntegrationLogosAnimation />
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Seamlessly connect Cyrenza with your existing tools and workflows. Integrate with <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Slack</span>, <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Microsoft 365</span>, <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Google Workspace</span>, <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Salesforce</span>, and hundreds more.
            </p>
          </div>
        </div>
      </div>

      <CTASection 
        title="Ready to connect your tools?"
        description="Integrate Cyrenza with your existing workflows. Connect your favorite apps and let AI Knowledge Workers work across your entire tech stack."
      />

      <Footer />
    </div>
  );
};

export default IntegrationsPage;
