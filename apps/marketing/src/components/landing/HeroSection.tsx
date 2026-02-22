"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

function HeroSection() {
  const [titleNumber, setTitleNumber] = useState(0);
  
  const titles = useMemo(
    () => ["researching", "modeling", "reviewing", "reporting", "advising", "underwriting", "analyzing", "drafting", "forecasting", "auditing", "valuating", "processing", "documenting", "benchmarking", "optimizing", "projecting", "assessing", "strategizing"],
    []
  );

  // Title animation effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (titleNumber === titles.length - 1) {
        setTitleNumber(0);
      } else {
        setTitleNumber(titleNumber + 1);
      }
    }, 1200);
    return () => clearTimeout(timeoutId);
  }, [titleNumber, titles]);

  return (
    <div className="w-full bg-white dark:bg-white relative overflow-hidden mb-12 md:mb-24 lg:mb-32">
      
      {/* Content */}
      <div className="container mx-auto relative z-10 px-4 sm:px-6">
        <div className="flex gap-6 md:gap-8 py-20 sm:py-28 lg:py-48 items-center justify-center flex-col min-h-[60vh] md:min-h-[70vh]">
          <div className="flex gap-4 md:gap-6 flex-col items-center">
            <h1 className="heading-hero max-w-4xl text-center text-3xl sm:text-4xl md:text-5xl lg:text-6xl">
              <span className="text-foreground">Your AI workforce is</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center pb-2 pt-1 md:pb-4 md:pt-1 h-[1.5em] sm:h-[1.3em]">
                &nbsp;
                {titles.map((title, index) => (
                  <motion.span
                    key={index}
                    className="absolute font-semibold text-foreground whitespace-nowrap"
                    initial={{ opacity: 0, y: -100 }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                    animate={
                      titleNumber === index
                        ? {
                            y: 0,
                            opacity: 1,
                          }
                        : {
                            y: titleNumber > index ? -150 : 150,
                            opacity: 0,
                          }
                    }
                  >
                    {title}
                  </motion.span>
                ))}
              </span>
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-gray-500 max-w-2xl text-center px-2 tracking-[-0.07em] font-normal leading-relaxed">
              Domain-specific AI for <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Finance</span>, <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Legal</span>, <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Real Estate</span>, <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Insurance</span>, <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Marketing</span>, <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Consulting</span>, <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Business</span>, and <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Commercial Real Estate</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export { HeroSection };
