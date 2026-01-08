"use client";

import { BackgroundImage } from "@/components/ui/OptimizedImage";
import { Link } from "@/lib/navigation";

function AIEmployeesSection() {
  // Industry categories for the abstract display
  const industries = [
    "Business",
    "Consulting",
    "Finance",
    "Insurance",
    "Legal",
    "Real Estate",
    "Commercial Real Estate",
    "Marketing"
  ];

  return (
    <section className="w-full py-20 bg-white dark:bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Two Cards Side by Side */}
        <div className="grid md:grid-cols-2 gap-1">
          {/* Card 1: Industry Overview */}
          <div className="relative h-[36rem] bg-white border border-gray-200 overflow-hidden flex flex-col p-6">
            {/* Header */}
            <div className="mb-4">
              <p className="text-xs font-normal tracking-tighter text-gray-400 mb-2">
                Industry Coverage
              </p>
              <h3 className="text-2xl font-normal tracking-tighter text-black" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                8 Specializations
              </h3>
            </div>
            
            {/* Industry Categories Grid */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="grid grid-cols-2 gap-3">
                {industries.map((industry) => (
                  <div 
                    key={industry} 
                    className="bg-gray-50 px-4 py-3 rounded-sm border border-gray-100"
                  >
                    <span className="text-xs font-normal tracking-tighter text-black">
                      {industry}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom text */}
            <p className="text-sm font-normal tracking-tighter text-gray-500 mt-4">
              80 Knowledge Workers total
            </p>
          </div>

          {/* Card 2: Gradient Background - Knowledge Workers */}
          <BackgroundImage
            src="/gradients/japanese-solid/M.png"
            alt="Knowledge Workers gradient background"
            className="relative p-8 h-[36rem] flex flex-col overflow-hidden hover:brightness-110 transition-all duration-300 cursor-pointer"
            overlay={true}
            overlayOpacity={0.3}
          >
            {/* Content for Card 2 */}
            <div className="mb-4 flex-1 flex flex-col justify-center">
              <p className="text-xs font-normal tracking-tighter text-white/70 mb-2">
                AI Knowledge Workers
              </p>
              <h3 className="text-2xl font-normal tracking-tighter text-white mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Deep Industry Expertise
              </h3>
              <p className="text-sm font-normal tracking-tighter text-white/90 max-w-md">
                Each specialization includes dedicated Knowledge Workers trained for industry-specific workflows.
              </p>
            </div>

            {/* CTA Link */}
            <div className="relative z-10 mt-auto">
              <Link 
                to="/knowledge-workers"
                className="inline-flex items-center gap-2 text-sm font-normal tracking-tighter text-white hover:text-white/80 transition-colors"
              >
                Explore Knowledge Workers
                <span className="text-lg">→</span>
              </Link>
            </div>
          </BackgroundImage>
        </div>
      </div>
    </section>
  );
}

export { AIEmployeesSection };
