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
      answer: "ChatGPT answers questions. Cyrenza actually does the work. Our AI Knowledge Workers don't just generate responses — they execute complete business tasks, integrate with your existing systems, and deliver real outcomes like processed documents, completed analyses, and automated workflows."
    },
    {
      question: "What are AI Knowledge Workers?",
      answer: "Think of them as specialized digital teammates. Each AI Knowledge Worker is trained for specific business functions — from financial analysis to legal research to marketing ops. They work 24/7, handle complex multi-step tasks, and learn your workflows over time."
    },
    {
      question: "How long does it take to get started?",
      answer: "Minutes, not months. Choose your AI Knowledge Workers, connect your tools, and they're ready to work. No IT projects, no training periods, no consultants required."
    },
    {
      question: "Will this work with the tools we already use?",
      answer: "Yes. Cyrenza integrates with the business tools you already rely on — CRMs, document systems, spreadsheets, email, and more. Your AI Knowledge Workers work inside your existing workflow, not around it."
    },
    {
      question: "Is my data secure?",
      answer: "Absolutely. Enterprise-grade encryption, zero data sharing with third parties, and you retain full ownership of everything. Your data stays yours — we just help you work with it smarter."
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
        <div className="max-w-5xl mx-auto">
          {/* Header - Matching 404 style */}
          <div className="relative mb-12">
            <span className="absolute -top-6 left-0 text-xs font-normal tracking-tighter text-gray-400">
              FAQ
            </span>
            <h2 className="text-2xl md:text-3xl font-normal tracking-tighter text-black mb-4">
              Got questions? <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>We've got answers.</span>
            </h2>
            <p className="text-lg md:text-xl font-normal tracking-tighter text-gray-500">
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
                <AccordionTrigger className="text-left text-base font-normal tracking-tighter text-black hover:no-underline py-5 gap-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-base font-normal tracking-tighter text-gray-500 pb-6">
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
