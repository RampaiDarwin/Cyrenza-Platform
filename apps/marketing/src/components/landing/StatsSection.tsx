"use client";

import { MoveDownLeft, MoveUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Animated Counter Component
const AnimatedCounter = ({ 
  end, 
  duration = 2000, 
  suffix = "" 
}: { 
  end: number; 
  duration?: number; 
  suffix?: string; 
}) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Reset count and trigger new animation every time it comes into view
          setCount(0);
          setIsVisible(true);
          setAnimationKey(prev => prev + 1); // Force re-animation
        } else {
          // Reset when out of view so it can animate again
          setIsVisible(false);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []); // Remove isVisible dependency to allow re-triggering

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(easeOutQuart * end);
      
      setCount(currentCount);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isVisible, end, duration, animationKey]); // Added animationKey to dependencies

  return (
    <div ref={ref}>
      {count}{suffix}
    </div>
  );
};

function StatsSection() {
  return (
    <div className="w-full py-12 lg:py-20 bg-white dark:bg-white">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Section Header */}
        <div className="text-left mb-16">
          <h2 className="text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight mb-4">
            Real <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Impact</span>,
            <span className="text-gray-400"> Measurable Results</span>
          </h2>
          <p className="text-base font-normal tracking-[-0.07em] text-gray-500 max-w-2xl">
            See how Cyrenza Knowledge Workers are transforming businesses across industries
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid text-left grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full gap-1">
          <div className="relative p-8 flex flex-col justify-between bg-white border border-gray-200">
            <MoveUpRight className="w-4 h-4 mb-10 text-green-500" />
            <div className="mb-4 flex-1">
              <h2 className="text-3xl font-normal tracking-[-0.07em] text-black flex flex-row gap-4 items-end mb-2">
                <AnimatedCounter end={75} suffix="%" />
                <span className="text-sm font-normal tracking-[-0.07em] text-gray-400">
                  faster
                </span>
              </h2>
              <p className="text-sm font-normal tracking-[-0.07em] text-gray-500">
                Time to complete tasks
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col justify-between bg-white border border-gray-200">
            <MoveDownLeft className="w-4 h-4 mb-10 text-blue-500" />
            <div className="mb-4 flex-1">
              <h2 className="text-3xl font-normal tracking-[-0.07em] text-black flex flex-row gap-4 items-end mb-2">
                <AnimatedCounter end={60} suffix="%" />
                <span className="text-sm font-normal tracking-[-0.07em] text-gray-400">
                  reduction
                </span>
              </h2>
              <p className="text-sm font-normal tracking-[-0.07em] text-gray-500">
                Operational costs
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col justify-between bg-white border border-gray-200">
            <MoveUpRight className="w-4 h-4 mb-10 text-purple-500" />
            <div className="mb-4 flex-1">
              <h2 className="text-3xl font-normal tracking-[-0.07em] text-black flex flex-row gap-4 items-end mb-2">
                <div className="flex items-center">
                  <AnimatedCounter end={24} />
                  <span>/</span>
                  <AnimatedCounter end={7} />
                </div>
                <span className="text-sm font-normal tracking-[-0.07em] text-gray-400">
                  uptime
                </span>
              </h2>
              <p className="text-sm font-normal tracking-[-0.07em] text-gray-500">
                Availability guarantee
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col justify-between bg-white border border-gray-200">
            <MoveUpRight className="w-4 h-4 mb-10 text-orange-500" />
            <div className="mb-4 flex-1">
              <h2 className="text-3xl font-normal tracking-[-0.07em] text-black flex flex-row gap-4 items-end mb-2">
                <AnimatedCounter end={95} suffix="%" />
                <span className="text-sm font-normal tracking-[-0.07em] text-gray-400">
                  accuracy
                </span>
              </h2>
              <p className="text-sm font-normal tracking-[-0.07em] text-gray-500">
                Task completion rate
              </p>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}

export { StatsSection };
