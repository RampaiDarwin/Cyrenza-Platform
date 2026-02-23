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
      answer: "ChatGPT is a general-purpose tool. Cyrenza is vertical by vertical. Each of our 80 Knowledge Workers is purpose-built for a specific industry — Finance, Legal, Insurance, Real Estate, Marketing, Consulting — with domain-native reasoning, sector terminology, and industry workflows engineered in. They don’t just answer questions, they execute complete industry-specific tasks and deliver real outcomes."
    },
    {
      question: "What are AI Knowledge Workers?",
      answer: "Industry-native AI specialists, purpose-built for each vertical. A Finance Knowledge Worker thinks in DCF models and credit risk. A Legal Knowledge Worker reasons through case law and contract terms. An Insurance Knowledge Worker processes claims through adjudication logic. Ten dedicated specialists per industry, each engineered with the domain context, workflows, and terminology of their sector."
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
