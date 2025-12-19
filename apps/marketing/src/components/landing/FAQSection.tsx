import { Badge } from "@/components/ui/badge";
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
      question: "How is Cyrenza different from other AI chat tools?",
      answer: "Unlike basic AI chat tools that only provide conversational responses, Cyrenza delivers specialized AI employees that actually execute tasks and integrate with your business systems. While chat tools require you to interpret and act on responses, our AI employees autonomously complete workflows, connect to your existing software, and produce tangible business outcomes - from generating reports to managing customer relationships."
    },
    {
      question: "What exactly are AI employees?",
      answer: "AI employees are specialized artificial intelligence agents designed to handle specific business tasks. Each AI employee has unique skills - like customer support, data analysis, or content creation - and can work 24/7 without breaks, providing consistent, high-quality output."
    },
    {
      question: "How quickly can I get started with Cyrenza?",
      answer: "You can get started immediately with Cyrenza. Contact our sales team to choose your AI employees, and they'll be ready to work within minutes. No complex setup, training, or technical knowledge required."
    },
    {
      question: "Do AI employees integrate with my existing tools?",
      answer: "Yes! Our AI employees work with popular business tools including CRM systems, email platforms, project management software, and more. We provide seamless integrations to fit into your existing workflow."
    },
    {
      question: "What happens to my data and privacy?",
      answer: "Your data security is our top priority. All information is encrypted in transit and at rest. We never share your data with third parties, and you maintain full ownership and control of all your business information."
    },
    {
      question: "Can AI employees replace my human team?",
      answer: "AI employees are designed to augment, not replace, your human team. They handle routine, repetitive tasks so your human employees can focus on creative, strategic, and relationship-building work that requires human insight."
    },
    {
      question: "How much does Cyrenza cost?",
      answer: "We offer flexible pricing based on your needs. Experience our platform with a demo to see its capabilities, then choose from our scalable plans. Most businesses see a positive ROI within the first month due to increased efficiency and reduced operational costs."
    },
    {
      question: "What if I need help or have technical issues?",
      answer: "Our support team is available 24/7 to help you succeed. We provide comprehensive onboarding, documentation, video tutorials, and live chat support. Plus, our AI employees can actually help troubleshoot common issues!"
    },
    {
      question: "How accurate and reliable are the AI employees?",
      answer: "Our AI employees maintain a 95% accuracy rate across all tasks. They're continuously learning and improving. For critical tasks, we provide review workflows and human oversight options to ensure quality meets your standards."
    }
  ];

  // Generate FAQ structured data for SEO
  const faqSchema = generateFAQSchema(faqs);

  return (
    <div className="w-full py-20 lg:py-40 bg-white dark:bg-white">
      {/* Add FAQ Schema for Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-10">
          <div className="flex gap-10 flex-col">
            <div className="flex gap-4 flex-col">
              <div>
                <Badge variant="outline">FAQ</Badge>
              </div>
              <div className="flex gap-2 flex-col">
                <h4 className="heading-primary text-black max-w-xl text-left">
                  Questions about Cyrenza?
                </h4>
                <p className="text-body-large max-w-xl lg:max-w-lg text-secondary-content text-left">
                  Get answers to the most common questions about AI employees, 
                  implementation, pricing, and how Cyrenza can transform your business operations.
                </p>
              </div>
            </div>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={"faq-" + index}>
                <AccordionTrigger className="text-left text-body-medium text-black">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-body-small text-secondary-content">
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
