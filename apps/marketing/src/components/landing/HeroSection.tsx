"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "@/lib/navigation";

function HeroSection() {
  const [titleNumber, setTitleNumber] = useState(0);

  const titles = useMemo(
    () => ["underwriting", "abstracting", "modeling", "reviewing", "citing", "drafting"],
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
            <h1
              className="heading-hero max-w-4xl text-center text-3xl sm:text-4xl md:text-5xl lg:text-6xl"
              aria-label="The AI platform for commercial real estate."
            >
              <span aria-hidden="true" className="text-foreground">Your AI deal team is</span>
              <span aria-hidden="true" className="relative flex w-full justify-center overflow-hidden text-center pb-2 pt-1 md:pb-4 md:pt-1 h-[1.5em] sm:h-[1.3em]">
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
              Cyrenza turns deal documents — rent rolls, leases, operating statements — into investment and credit memos your committee can <span className="italic" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>sign</span>: every figure traced to its source, checked by adversarial review before it reaches you.
            </p>

            <div className="mt-4 flex flex-col items-center gap-3">
              <Link
                to="/contact/sales"
                className="inline-block whitespace-nowrap text-sm sm:text-base font-normal tracking-[-0.07em] text-white bg-black px-6 py-2.5 rounded-full hover:opacity-80 transition-opacity"
              >
                Request a pilot memo
              </Link>
              <p className="text-xs sm:text-sm font-normal tracking-[-0.07em] text-gray-400">
                Send us a rent roll. Get back a cited memo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { HeroSection };
