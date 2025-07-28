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
    <div className="w-full py-20 lg:py-40 bg-white dark:bg-black">
      <div className="container mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-regular tracking-tight text-gray-900 dark:text-gray-100 mb-4">
            Real Impact,
            <span className="text-gray-600 dark:text-gray-400"> Measurable Results</span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            See how Cyrenza AI employees are transforming businesses across industries
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid text-left grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full gap-4 lg:gap-8">
          <div className="flex gap-0 flex-col justify-between p-6 border border-gray-200 dark:border-gray-800 rounded-md bg-white dark:bg-black">
            <MoveUpRight className="w-4 h-4 mb-10 text-green-500" />
            <h2 className="text-4xl tracking-tighter max-w-xl text-left font-regular flex flex-row gap-4 items-end">
              <AnimatedCounter end={75} suffix="%" />
              <span className="text-muted-foreground text-sm tracking-normal">
                faster
              </span>
            </h2>
            <p className="text-base leading-relaxed tracking-tight text-muted-foreground max-w-xl text-left">
              Time to complete tasks
            </p>
          </div>
          
          <div className="flex gap-0 flex-col justify-between p-6 border border-gray-200 dark:border-gray-800 rounded-md bg-white dark:bg-black">
            <MoveDownLeft className="w-4 h-4 mb-10 text-blue-500" />
            <h2 className="text-4xl tracking-tighter max-w-xl text-left font-regular flex flex-row gap-4 items-end">
              <AnimatedCounter end={60} suffix="%" />
              <span className="text-muted-foreground text-sm tracking-normal">
                reduction
              </span>
            </h2>
            <p className="text-base leading-relaxed tracking-tight text-muted-foreground max-w-xl text-left">
              Operational costs
            </p>
          </div>
          
          <div className="flex gap-0 flex-col justify-between p-6 border border-gray-200 dark:border-gray-800 rounded-md bg-white dark:bg-black">
            <MoveUpRight className="w-4 h-4 mb-10 text-purple-500" />
            <h2 className="text-4xl tracking-tighter max-w-xl text-left font-regular flex flex-row gap-4 items-end">
              <div className="flex items-center">
                <AnimatedCounter end={24} />
                <span>/</span>
                <AnimatedCounter end={7} />
              </div>
              <span className="text-muted-foreground text-sm tracking-normal">
                uptime
              </span>
            </h2>
            <p className="text-base leading-relaxed tracking-tight text-muted-foreground max-w-xl text-left">
              Availability guarantee
            </p>
          </div>
          
          <div className="flex gap-0 flex-col justify-between p-6 border border-gray-200 dark:border-gray-800 rounded-md bg-white dark:bg-black">
            <MoveUpRight className="w-4 h-4 mb-10 text-orange-500" />
            <h2 className="text-4xl tracking-tighter max-w-xl text-left font-regular flex flex-row gap-4 items-end">
              <AnimatedCounter end={95} suffix="%" />
              <span className="text-muted-foreground text-sm tracking-normal">
                accuracy
              </span>
            </h2>
            <p className="text-base leading-relaxed tracking-tight text-muted-foreground max-w-xl text-left">
              Task completion rate
            </p>
          </div>
        </div>

        {/* Bottom Text */}
        <div className="text-center mt-16">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            *Based on average results from 1,000+ businesses using Cyrenza AI employees
          </p>
        </div>
      </div>
    </div>
  );
}

export { StatsSection };
