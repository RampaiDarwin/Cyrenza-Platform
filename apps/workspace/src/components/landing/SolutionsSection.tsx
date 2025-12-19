import { Check } from "lucide-react";

function SolutionsSection() {
  return (
    <div id="solutions" className="w-full py-20 bg-white dark:bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Section Header */}
        <div className="text-left mb-16">
          <h2 className="heading-primary text-foreground mb-4">
            Business Challenges,
            <span className="text-muted-foreground"> AI Solutions</span>
          </h2>
          <p className="text-body-large text-muted-foreground max-w-2xl">
            Modern businesses face complex operational challenges. Our AI Knowledge Workers provide specialized expertise to solve these problems efficiently and cost-effectively.
          </p>
        </div>
        {/* Solutions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full gap-1">
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-green-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">Financial Analysis</h3>
              <p className="text-body-medium text-muted-foreground">
                Complex financial modeling, reporting, and forecasting handled by specialized AI accountants and analysts.
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-blue-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">Legal Compliance</h3>
              <p className="text-body-medium text-muted-foreground">
                Contract analysis, regulatory compliance, and legal research managed by AI legal specialists.
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-purple-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">Real Estate Operations</h3>
              <p className="text-body-medium text-muted-foreground">
                Property management, investment analysis, and market research by AI real estate professionals.
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-orange-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">Marketing Campaigns</h3>
              <p className="text-body-medium text-muted-foreground">
                Campaign strategy, content creation, and performance analysis by AI marketing specialists.
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-red-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">Business Consulting</h3>
              <p className="text-body-medium text-muted-foreground">
                Strategic planning, process optimization, and business intelligence by AI consultants.
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-indigo-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">Insurance Processing</h3>
              <p className="text-body-medium text-muted-foreground">
                Claims processing, risk assessment, and policy management by AI insurance specialists.
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-teal-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">HR Operations</h3>
              <p className="text-body-medium text-muted-foreground">
                Workforce analytics, performance tracking, and HR compliance by AI specialists.
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            <Check className="w-4 h-4 mb-4 text-pink-500" />
            <div className="mb-4 flex-1">
              <h3 className="heading-quaternary text-foreground mb-2">Project Management</h3>
              <p className="text-body-medium text-muted-foreground">
                Task coordination, timeline management, and resource optimization by AI project pilots.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { SolutionsSection };
