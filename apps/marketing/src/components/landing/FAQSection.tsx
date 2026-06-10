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
      question: "What makes Cyrenza different from a general-purpose AI assistant?",
      answer: "A general assistant answers questions about commercial real estate. Cyrenza executes the work. It abstracts the leases, normalises the rent roll, underwrites the deal, and drafts the investment or credit memo — with every figure cited to its source document and page, and a complete reasoning trail suitable for audit."
    },
    {
      question: "What work does Cyrenza actually do?",
      answer: "Cyrenza covers the deal lifecycle in four stages. Abstract: leases and rent rolls become structured, source-cited data. Underwrite: NOI, DSCR, debt yield and IRR, with every input traceable. Memo: the IC or credit memo, adversarially reviewed and ready for committee. Monitor: covenants, expiries and portfolio reporting from the same data."
    },
    {
      question: "How do I know the numbers are right?",
      answer: "Every figure carries a citation to its source document and page. When sources disagree — a rent roll against an operating statement — the conflict surfaces in a variance register rather than being silently resolved. An adversarial reviewer checks the memo before it reaches you, and anything that could not be verified is flagged, not hidden."
    },
    {
      question: "Who can see my deal documents?",
      answer: "Your firm. Documents stay in your tenant, isolated at the database layer with enforced row-level security, encrypted with AES-256 at rest and TLS 1.3 in transit. Workers operate under defined permissions with a complete audit trail on every action, and your firm keeps full ownership of everything it brings to the platform."
    },
    {
      question: "How long does it take to deploy?",
      answer: "A pilot starts with documents you already have. Send us the deal documents and the first cited memo comes back without an IT project or a multi-month implementation. Connecting your drive, email and existing systems happens as you scale — Cyrenza works with Google Workspace, Microsoft 365, Slack, and any MCP-compatible system."
    },
    {
      question: "Who is Cyrenza built for?",
      answer: "Commercial real estate investment teams, REITs and asset managers, and property-finance lenders. We are launching with a small number of design partners — your deals, your standards, a memo you can defend. The fastest way to evaluate it: send us a rent roll, and get back a cited memo."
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
        <div className="max-w-[85rem] mx-auto">
          {/* Header - Matching 404 style */}
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black mb-4">
              Got questions? <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>We've got answers.</span>
            </h2>
            <p className="text-lg md:text-xl font-normal tracking-[-0.07em] text-gray-500">
              How Cyrenza turns deal documents into <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>cited, signable memos</span>.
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
