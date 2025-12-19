import { TalkToSalesButtonCompact } from "@/components/ui/talk-to-sales-button";

// Call-to-action section for landing page
function CTASection() {
  return (
    <div className="w-full py-20 lg:py-40 bg-white dark:bg-white">
      <div className="container mx-auto">
        <div className="flex flex-col text-left bg-muted p-4 lg:p-14 gap-8 items-start">
          <div className="flex flex-col gap-2">
            <h3 className="text-3xl md:text-5xl tracking-tighter max-w-xl font-normal">
              Deploy your AI Knowledge Workers today
            </h3>
            <p className="text-lg leading-relaxed tracking-tight text-muted-foreground max-w-xl">
              Specialized AI employees for Finance, Legal, Real Estate, Marketing, Insurance, and Consulting. Each Knowledge Worker handles domain-specific tasks like financial analysis, contract review, and market research.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <TalkToSalesButtonCompact />
          </div>
        </div>
      </div>
    </div>
  );
}

export { CTASection };
