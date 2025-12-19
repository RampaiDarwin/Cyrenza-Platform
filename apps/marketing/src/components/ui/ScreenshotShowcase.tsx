import React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

interface Screenshot {
  src: string;
  alt: string;
  title?: string;
  description?: string;
}

interface ScreenshotShowcaseProps {
  screenshots: Screenshot[];
  title?: string;
  subtitle?: string;
  description?: string;
}

export const ScreenshotShowcase: React.FC<ScreenshotShowcaseProps> = ({
  screenshots,
  title = "See Our AI Team in Action",
  subtitle = "Platform Screenshots",
  description = "Explore how our AI employees work seamlessly within your workflow, delivering results you can see."
}) => {
  return (
    <section className="w-full py-20 bg-gray-50/50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">{subtitle}</Badge>
          <h2 className="text-3xl md:text-5xl tracking-tighter lg:max-w-xl font-normal mx-auto">
            {title}
          </h2>
          <p className="text-lg max-w-xl lg:max-w-xl leading-relaxed tracking-tight text-muted-foreground mx-auto mt-4">
            {description}
          </p>
        </div>

        {/* Screenshots Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {screenshots.map((screenshot, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group"
            >
              <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-all duration-300">
                {/* Screenshot Image */}
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={screenshot.src}
                    alt={screenshot.alt}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                
                {/* Image Overlay for Better Contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Screenshot Caption */}
                {(screenshot.title || screenshot.description) && (
                  <div className="p-6 border-t border-gray-100">
                    {screenshot.title && (
                      <h3 className="font-semibold text-gray-900 mb-2">
                        {screenshot.title}
                      </h3>
                    )}
                    {screenshot.description && (
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {screenshot.description}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-12">
          <p className="text-sm text-gray-500 mb-4">
            Ready to see your AI team in action?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <a 
              className="bg-gradient-to-r from-violet-500 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              href="/contact"
            >
              Talk to Sales
            </a>
            <a
              href="/contact/sales"
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Schedule Demo
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ScreenshotShowcase;
