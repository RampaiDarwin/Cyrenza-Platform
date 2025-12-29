import React from 'react';
import { Link } from 'react-router-dom';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

export const MeetAIEmployees: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <LandingHeader />
      
      <main className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-6">
            Meet Our AI Employees
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Discover the AI knowledge workers that can transform your business operations.
          </p>
          <Link 
            to="/knowledge-workers" 
            className="inline-block px-8 py-4 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            Explore AI Knowledge Workers
          </Link>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};