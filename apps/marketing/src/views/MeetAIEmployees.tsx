"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

export const MeetAIEmployees: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <div className="relative">
              <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Meet Our<br />
                <span className="text-gray-400">Knowledge Workers</span>
              </h1>
              <p 
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#6b7280' }}
              >
                Discover the Knowledge Workers purpose-built for your industry vertical.
              </p>
              <Link 
                to="/knowledge-workers" 
                className="inline-block mt-8 px-8 py-4 bg-black text-white rounded-full hover:opacity-80 transition-opacity text-sm font-normal tracking-[-0.07em]"
              >
                Explore Knowledge Workers
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      <CTASection />
      <Footer />
    </div>
  );
};