import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function SolutionsSection() {
  return (
    <div id="solutions" className="w-full py-20 lg:py-40 bg-gray-50 dark:bg-gray-950">
      <div className="container mx-auto">
        <div className="flex gap-4 py-20 lg:py-40 flex-col items-start">
          <div>
            <Badge variant="secondary">Solutions</Badge>
          </div>
          <div className="flex gap-2 flex-col">
            <h2 className="text-3xl md:text-5xl tracking-tighter lg:max-w-xl font-regular">
              Problems we solve for businesses
            </h2>
            <p className="text-lg max-w-xl lg:max-w-xl leading-relaxed tracking-tight text-muted-foreground">
              Running a modern business comes with countless challenges. Cyrenza AI employees tackle these head-on, 
              so you can focus on what matters most - growing your business.
            </p>
          </div>
          <div className="flex gap-10 pt-12 flex-col w-full">
            <div className="grid grid-cols-1 items-start lg:grid-cols-2 gap-10">
              <div className="group flex flex-row gap-6 w-full items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">24/7 Customer Support</p>
                  <p className="text-muted-foreground text-sm">
                    Never miss a customer inquiry again. Our AI handles support tickets, live chat, and calls around the clock.
                  </p>
                </div>
              </div>
              <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Overwhelming Data Analysis</p>
                  <p className="text-muted-foreground text-sm">
                    Turn complex data into actionable insights. Get reports, trends, and predictions without hiring analysts.
                  </p>
                </div>
              </div>
              <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Content Creation Bottlenecks</p>
                  <p className="text-muted-foreground text-sm">
                    Generate blogs, social media posts, and marketing copy at scale. Maintain your brand voice consistently.
                  </p>
                </div>
              </div>
              <div className="group flex flex-row gap-6 w-full items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Sales Pipeline Management</p>
                  <p className="text-muted-foreground text-sm">
                    Qualify leads, follow up consistently, and never let prospects slip through the cracks again.
                  </p>
                </div>
              </div>
              <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Time-Consuming Research</p>
                  <p className="text-muted-foreground text-sm">
                    Get comprehensive market research, competitor analysis, and industry insights in minutes, not hours.
                  </p>
                </div>
              </div>
              <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Repetitive Task Overload</p>
                  <p className="text-muted-foreground text-sm">
                    Automate routine processes, data entry, and administrative tasks. Free your team for strategic work.
                  </p>
                </div>
              </div>
              <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">High Employee Turnover Costs</p>
                  <p className="text-muted-foreground text-sm">
                    Reduce expensive recruitment, onboarding, and replacement costs. AI employees never quit or need benefits.
                  </p>
                </div>
              </div>
              <div className="group flex flex-row gap-6 items-start p-4 rounded-lg hover:bg-white/50 dark:hover:bg-gray-900/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-sm">
                <Check className="w-4 h-4 mt-2 text-green-500 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Expensive Training Programs</p>
                  <p className="text-muted-foreground text-sm">
                    Skip costly training sessions and onboarding programs. AI employees come pre-trained and ready to work immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { SolutionsSection };
