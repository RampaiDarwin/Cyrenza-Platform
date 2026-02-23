"use client";

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

/* ─── FAQ ─── */
const faqs = [
  {
    question: 'When will you start hiring?',
    answer: 'We don\u2019t have a specific date yet. Follow us on LinkedIn and X for updates.',
  },
  {
    question: 'What kind of people are you looking for?',
    answer: 'People who go deep. Whether that\u2019s deep into a technology stack, deep into a professional domain, or deep into a problem until it\u2019s actually solved. We value expertise and ownership over credentials and titles.',
  },
  {
    question: 'Do I need AI experience?',
    answer: 'Not necessarily. Some roles will be deeply technical AI/ML work. Others will require domain expertise in finance, legal, real estate, or other industries. The common thread is that you care about building something that actually works for professionals — not just demos well.',
  },
  {
    question: 'Where will roles be based?',
    answer: 'We\u2019ll share location details when specific roles open. We believe in building products with people who can work closely together, especially at this stage.',
  },
];

/* ─── Mission scroll reveal ─── */
const missionTexts = [
  'We\u2019re building AI Knowledge Workers for professionals who carry complex decisions every day. Financial analysts building projections that shape investments. Legal teams reviewing contracts that define relationships for years. Compliance officers navigating regulation that changes faster than headcount can keep up with.',
  'They deserve AI that works the way they work — not a chatbot that guesses.',
  'Cyrenza is where that AI gets built. And the team that builds it will need people who understand both the technology and the industries it serves.',
];

const allMissionWords: { word: string; paragraphIndex: number }[] = [];
missionTexts.forEach((text, pi) => {
  text.split(' ').forEach((word) => {
    allMissionWords.push({ word, paragraphIndex: pi });
  });
});

function MissionRevealWord({ word, scrollYProgress, wordIndex, totalWords }: {
  word: string;
  scrollYProgress: ReturnType<typeof useScroll>['scrollYProgress'];
  wordIndex: number;
  totalWords: number;
}) {
  const start = wordIndex / totalWords;
  const end = Math.min(start + 1 / totalWords + 0.02, 1);
  const color = useTransform(scrollYProgress, [start, end], ['#d1d5db', '#000000']);
  return (
    <motion.span style={{ color }} className="inline">
      {word}
    </motion.span>
  );
}

function MissionRevealSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.4'],
  });

  const totalWords = allMissionWords.length;
  let globalIndex = 0;

  const paragraphs: { word: string; globalIdx: number }[][] = [];
  let currentParagraph = 0;
  let currentGroup: { word: string; globalIdx: number }[] = [];

  allMissionWords.forEach((item) => {
    if (item.paragraphIndex !== currentParagraph) {
      paragraphs.push(currentGroup);
      currentGroup = [];
      currentParagraph = item.paragraphIndex;
    }
    currentGroup.push({ word: item.word, globalIdx: globalIndex++ });
  });
  paragraphs.push(currentGroup);

  return (
    <div ref={ref} className="max-w-3xl space-y-8">
      {paragraphs.map((words, pi) => (
        <p
          key={pi}
          className="text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {words.map((item, i) => (
            <React.Fragment key={item.globalIdx}>
              <MissionRevealWord
                word={item.word}
                scrollYProgress={scrollYProgress}
                wordIndex={item.globalIdx}
                totalWords={totalWords}
              />
              {i < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

export const Careers: React.FC = () => {
  const careersSEO = getPageSEO('careers');

  return (
    <div className="bg-white flex flex-col">
      <SEO {...careersSEO} />
      <LandingHeader />

      {/* ─── Hero ─── */}
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Build the future<br />
              <span className="text-gray-400">of professional AI.</span>
            </h1>
            <p
              className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              We're assembling the team that will define how organizations work with AI across finance, legal, real estate, insurance, consulting, marketing, and business operations.
            </p>
            <p className="mt-4 text-lg font-normal tracking-[-0.07em] text-gray-500 leading-relaxed">
              We're not hiring yet — but we will be.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* ─── Mission — scroll reveal ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <h2
              className="text-2xl font-medium tracking-[-0.07em] text-black mb-10"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Give every team access to specialist-level expertise
            </h2>
            <MissionRevealSection />
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <h2
              className="text-2xl font-medium tracking-[-0.07em] text-black mb-12"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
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
        title="Something is being built here."
        description="Cyrenza is early. The team is small. The ambition is not. If you want to be part of defining how organizations work with AI — stay close."
      />
      <Footer />
    </div>
  );
};
