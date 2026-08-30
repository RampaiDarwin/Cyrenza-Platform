"use client";

import React from 'react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

export const Partnerships: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <LandingHeader />

      <main className="flex-1 pt-40">
        <div className="mx-auto w-full max-w-[76rem] px-4 md:px-6">
          <h1 className="text-5xl font-normal leading-tight tracking-[-0.025em] text-black md:text-7xl">
            Partnerships
          </h1>

          <section className="mt-10 border-t border-gray-100 py-24">
            <div className="max-w-2xl">
              <h2
                className="text-3xl font-normal leading-tight tracking-[-0.025em] text-black md:text-4xl"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                Build with us
              </h2>
              <p className="mt-6 text-lg font-normal leading-relaxed tracking-[-0.025em] text-black">
                Cyrenza is being built for commercial real estate, so we want the industry involved in how it develops. We are looking to work with firms, data providers, technology companies and CRE professionals who can strengthen what we are building and help bring it into practice.
              </p>
              <a
                href="mailto:mail@cyrenza.com?subject=Partnership%20with%20Cyrenza"
                className="mt-8 inline-flex items-center rounded-full bg-black px-6 py-3 text-sm font-medium tracking-tight text-white transition-opacity hover:opacity-80"
              >
                Partner with Cyrenza
              </a>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
