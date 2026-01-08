"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

function HeroSection() {
  const [titleNumber, setTitleNumber] = useState(0);
  
  const titles = useMemo(
    () => ["powerful", "intelligent", "efficient", "innovative", "seamless"],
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
    <div className="w-full bg-white dark:bg-white relative overflow-hidden mb-24 lg:mb-32">
      
      {/* Content */}
      <div className="container mx-auto relative z-10 px-6">
        <div className="flex gap-8 py-32 lg:py-48 items-center justify-center flex-col min-h-[70vh]">
          <div className="flex gap-6 flex-col items-center">
            <h1 className="heading-hero max-w-4xl text-center">
              <span className="text-foreground">Your AI workforce is</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                &nbsp;
                {titles.map((title, index) => (
                  <motion.span
                    key={index}
                    className="absolute font-semibold text-foreground"
                    initial={{ opacity: 0, y: "-100" }}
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

            <p className="text-body-large text-muted-foreground max-w-2xl text-center">
              Domain-specific AI for Finance, Legal, Real Estate, Insurance, Marketing, Consulting, Business, and Commercial Real Estate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export { HeroSection };
