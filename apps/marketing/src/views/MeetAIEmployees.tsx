"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

export const MeetAIEmployees: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <LandingHeader />
      
      <main className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="heading-primary text-black mb-6">
            Meet Our Knowledge Workers
          </h1>
          <p className="text-body-large text-secondary-content mb-8">
            Discover the Knowledge Workers that can transform your business operations.
          </p>
          <Link 
            to="/knowledge-workers" 
            className="inline-block px-8 py-4 bg-black text-white hover:opacity-80 transition-opacity"
          >
            Explore Knowledge Workers
          </Link>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};