import { TalkToSalesButtonCompact } from "@/components/ui/talk-to-sales-button";

// Call-to-action section for landing page
function CTASection() {
  return (
    <div className="w-full py-20 lg:py-40 bg-white dark:bg-white">
      <div className="container mx-auto">
        <div className="flex flex-col text-left bg-muted p-4 lg:p-14 gap-8 items-start">
          <div className="flex flex-col gap-2">
            <h3 className="text-3xl md:text-5xl tracking-tighter max-w-xl font-normal">
              Ready to put AI to work?
            </h3>
            <p className="text-lg leading-relaxed tracking-tight text-muted-foreground max-w-xl">
              Deploy AI Knowledge Workers across Finance, Legal, Real Estate, Marketing, Insurance, and Consulting — handling everything from financial analysis to contract review to market research.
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
