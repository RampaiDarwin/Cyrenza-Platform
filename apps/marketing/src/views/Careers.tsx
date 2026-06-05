"use client";

import React from 'react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" } as const;

/* ─── FAQ ─── */
const faqs = [
  {
    question: 'When will you start hiring?',
    answer: 'We don’t have a specific date yet. Follow us on LinkedIn and X for updates.',
  },
  {
    question: 'What kind of people are you looking for?',
    answer: 'People who go deep. Whether that’s deep into a technology stack, deep into a professional domain, or deep into a problem until it’s actually solved. We value expertise and ownership over credentials and titles.',
  },
  {
    question: 'Do I need AI experience?',
    answer: 'Not necessarily. Some roles will be deeply technical AI/ML work. Others will require domain expertise in finance, legal, real estate, or other industries. The common thread is that you care about building something that actually works for professionals — not just demos well.',
  },
  {
    question: 'Where will roles be based?',
    answer: 'We’ll share location details when specific roles open. We believe in building products with people who can work closely together, especially at this stage.',
  },
];

/* ─── What it is like here ─── */
const missionTexts = [
  'We move quickly and we push back on each other directly when the work calls for it.',
  'We care about being honest, with our customers and with ourselves, about what the product does and does not do.',
  'And we are building for professional firms, which means the standard for our work is the standard those firms hold their own.',
];

export const Careers: React.FC = () => {
  const careersSEO = getPageSEO('careers');

  return (
    <div className="bg-white flex flex-col">
      <SEO {...careersSEO} />
      <LandingHeader />

      {/* ─── Hero — title left, "What it is like here" card right ─── */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            {/* Left — title */}
            <div className="flex flex-col justify-center">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
                Build the workforce<br />
                <span className="text-gray-400">beneath professional work.</span>
              </h1>
              <p
                className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug text-black"
                style={serif}
              >
                Cyrenza is an early-stage company building something genuinely hard, a specialised AI workforce that professional firms can trust with real work. We are a small team, which means the people who join now shape what the company becomes.
              </p>
              <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                We&apos;re not hiring yet — but we will be.
              </p>
            </div>

            {/* Right — "What it is like here" card, equal width + height */}
            <div className="bg-[#F5F5F5] p-8 md:p-10 lg:p-12 flex flex-col justify-between min-h-[26rem]">
              <div>
                <h2 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
                  What it is like here
                </h2>
                <div className="mt-6 space-y-4 text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
                  {missionTexts.map((text, i) => (
                    <p key={i}>{text}</p>
                  ))}
                </div>
              </div>
              <p className="mt-10 text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug" style={serif}>
                Honest, direct, and held to the standard those firms hold their own.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* ─── FAQ ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-[85rem] mx-auto">
            <h2
              className="text-2xl font-medium tracking-[-0.07em] text-black mb-12"
              style={serif}
            >
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border-b border-gray-200 py-1">
                  <AccordionTrigger className="text-left text-lg font-normal tracking-[-0.07em] text-black hover:no-underline py-5 gap-4">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed pb-6">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <CTASection
        title="See open roles, or write to us directly."
        description="No roles are posted yet. We are always glad to hear from exceptional people — reach out and tell us where you go deep."
      />
      <Footer />
    </div>
  );
};
