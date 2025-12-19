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
          <h2 className="heading-primary text-foreground mb-4">
            Real Impact,
            <span className="text-muted-foreground"> Measurable Results</span>
          </h2>
          <p className="text-body-large text-muted-foreground max-w-2xl">
            See how Cyrenza AI employees are transforming businesses across industries
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid text-left grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full gap-1">
          <div className="relative p-8 flex flex-col justify-between bg-[#F5F5F5] border border-[#F5F5F5]">
            <MoveUpRight className="w-4 h-4 mb-10 text-green-500" />
            <div className="mb-4 flex-1">
              <h2 className="heading-tertiary text-foreground flex flex-row gap-4 items-end mb-2">
                <AnimatedCounter end={75} suffix="%" />
                <span className="text-body-small text-muted-foreground">
                  faster
                </span>
              </h2>
              <p className="text-body-medium text-muted-foreground">
                Time to complete tasks
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col justify-between bg-[#F5F5F5] border border-[#F5F5F5]">
            <MoveDownLeft className="w-4 h-4 mb-10 text-blue-500" />
            <div className="mb-4 flex-1">
              <h2 className="heading-tertiary text-foreground flex flex-row gap-4 items-end mb-2">
                <AnimatedCounter end={60} suffix="%" />
                <span className="text-body-small text-muted-foreground">
                  reduction
                </span>
              </h2>
              <p className="text-body-medium text-muted-foreground">
                Operational costs
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col justify-between bg-[#F5F5F5] border border-[#F5F5F5]">
            <MoveUpRight className="w-4 h-4 mb-10 text-purple-500" />
            <div className="mb-4 flex-1">
              <h2 className="heading-tertiary text-foreground flex flex-row gap-4 items-end mb-2">
                <div className="flex items-center">
                  <AnimatedCounter end={24} />
                  <span>/</span>
                  <AnimatedCounter end={7} />
                </div>
                <span className="text-body-small text-muted-foreground">
                  uptime
                </span>
              </h2>
              <p className="text-body-medium text-muted-foreground">
                Availability guarantee
              </p>
            </div>
          </div>
          
          <div className="relative p-8 flex flex-col justify-between bg-[#F5F5F5] border border-[#F5F5F5]">
            <MoveUpRight className="w-4 h-4 mb-10 text-orange-500" />
            <div className="mb-4 flex-1">
              <h2 className="heading-tertiary text-foreground flex flex-row gap-4 items-end mb-2">
                <AnimatedCounter end={95} suffix="%" />
                <span className="text-body-small text-muted-foreground">
                  accuracy
                </span>
              </h2>
              <p className="text-body-medium text-muted-foreground">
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
