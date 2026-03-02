"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { generateFAQSchema } from "@/utils/richSnippets";

function FAQSection() {
  const faqs = [
    {
      question: "What makes Cyrenza different from ChatGPT or other AI tools?",
      answer: "ChatGPT is a general-purpose assistant. Cyrenza is 80 industry-specific Knowledge Workers across 8 verticals. A Finance Worker builds DCF models and forecasts cash positions. A Legal Worker redlines contracts and researches case law. An Insurance Worker adjudicates claims against policy terms. They don't answer questions about your industry — they do the actual work your industry requires."
    },
    {
      question: "What exactly do Knowledge Workers do?",
      answer: "They execute complete domain workflows and produce real deliverables. A Finance Knowledge Worker builds valuation models, prepares budget-vs-actual analyses, and creates investor reporting packages. A Legal Knowledge Worker reviews contract redlines, organizes discovery documents, and monitors regulatory developments. Each Worker handles end-to-end tasks native to their industry — not summaries or suggestions, but actual work product your team reviews and ships."
    },
    {
      question: "How long does it take to deploy?",
      answer: "Minutes, not months. Connect your data sources, assign work to the right specialists, and they're ready. No IT projects, no multi-month implementations, no consultants required. Your Knowledge Workers come pre-built with industry context, domain reasoning, and sector-specific workflows from day one."
    },
    {
      question: "Is my data used to train your models?",
      answer: "No. Your data is never used for model training, period. Cyrenza operates with end-to-end encryption, zero data sharing with third parties, and complete audit trails on every action. SOC 2 Type II certification is in progress and ISO 27001 is planned. You retain full ownership and sovereignty over your data at all times."
    },
    {
      question: "What industries do you support?",
      answer: "Eight verticals, each with 10 dedicated Knowledge Workers: Finance (analysts, auditors, forecasters), Legal (contract reviewers, compliance officers, litigation support), Insurance (claims processors, underwriters, actuarial analysts), Residential Real Estate (valuators, transaction coordinators), Commercial Real Estate (acquisition analysts, lease abstractors), Marketing (attribution modelers, campaign analysts), Consulting (engagement managers, research analysts), and Business (operations specialists, compliance managers)."
    }
  ];

  // Generate FAQ structured data for SEO
  const faqSchema = generateFAQSchema(faqs);

  return (
    <div className="w-full py-20 lg:py-32 bg-white">
      {/* Add FAQ Schema for Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header - Matching 404 style */}
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black mb-4">
              Got questions? <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>We've got answers.</span>
            </h2>
            <p className="text-lg md:text-xl font-normal tracking-[-0.07em] text-gray-500">
              Learn how <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>AI Knowledge Workers</span> can transform the way you work.
            </p>
          </div>

          {/* FAQ Accordion */}
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={"faq-" + index}
                className="border-b border-gray-200 py-1"
              >
                <AccordionTrigger className="text-left text-lg font-normal tracking-[-0.07em] text-black hover:no-underline py-5 gap-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-lg font-normal tracking-[-0.07em] text-gray-500 pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}

export { FAQSection };
