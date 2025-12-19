function AIEmployeesSection() {

  return (
    <section className="w-full py-20 bg-white dark:bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Two Cards Side by Side */}
        <div className="grid md:grid-cols-2 gap-1">
          {/* Card 1: Square Design Style */}
          <div className="relative p-8 h-[36rem] flex flex-col bg-[#F5F5F5] border border-[#F5F5F5]">
            {/* Content for Card 1 */}
            <div className="mb-4 flex-1">
              <h3 className="heading-secondary text-black mb-4">
                Knowledge Workers Catalog
              </h3>
              <p className="text-body-medium text-gray-700">
                Explore our complete collection of 62 specialized AI Knowledge Workers across 8 industry verticals, each with unique expertise and capabilities.
              </p>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-auto">
              <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                62 Specialists
              </span>
              <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                8 Industries
              </span>
              <span className="px-3 py-1 text-caption bg-white text-gray-600 border border-white">
                Specialized Skills
              </span>
            </div>
          </div>

          {/* Card 2: Gradient Background */}
          <div 
            className="relative p-8 h-[36rem] flex flex-col overflow-hidden hover:brightness-110 transition-all duration-300 cursor-pointer"
            style={{
              backgroundImage: `url('/gradients/029-desktop.jpg')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          >
            {/* Overlay for better text readability */}
            <div className="absolute inset-0 bg-black/20" />
            
            {/* Content for Card 2 */}
            <div className="relative z-10 mb-4 flex-1">
              <h3 className="heading-secondary text-white mb-4">
                AI Workforce Platform
              </h3>
              <p className="text-body-medium text-white/90">
                Transform your business operations with intelligent automation and deep expertise across every critical business function.
              </p>
            </div>

            {/* Tags */}
            <div className="relative z-10 flex flex-wrap gap-2 mt-auto">
              <span className="px-3 py-1 text-caption bg-white/20 text-white border border-white/30 backdrop-blur-sm">
                24/7 Available
              </span>
              <span className="px-3 py-1 text-caption bg-white/20 text-white border border-white/30 backdrop-blur-sm">
                Instant Scaling
              </span>
              <span className="px-3 py-1 text-caption bg-white/20 text-white border border-white/30 backdrop-blur-sm">
                Expert Level
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export { AIEmployeesSection };
