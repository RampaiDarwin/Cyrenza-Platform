"use client";

import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import UnicornScene from "unicornstudio-react";

export const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    
    // Call handler right away so state gets updated with initial window size
    handleResize();

    // Remove event listener on cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
};

export const Component = () => {

  const { width, height } = useWindowSize();

  return (
    <div className={cn("relative flex flex-col items-center")}>
        <UnicornScene 
        production={true} projectId="1grEuiVDSVmyvEMAYhA6" width={width} height={height} />
        
        {/* Corner and side shading overlays */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top gradient */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white to-transparent"></div>
          
          {/* Bottom gradient */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
          
          {/* Left gradient */}
          <div className="absolute top-0 bottom-0 left-0 w-32 bg-gradient-to-r from-white to-transparent"></div>
          
          {/* Right gradient */}
          <div className="absolute top-0 bottom-0 right-0 w-32 bg-gradient-to-l from-white to-transparent"></div>
          
          {/* Corner gradients for smoother blending */}
          {/* Top-left corner */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-white via-white/80 to-transparent"></div>
          
          {/* Top-right corner */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-white via-white/80 to-transparent"></div>
          
          {/* Bottom-left corner */}
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-white via-white/80 to-transparent"></div>
          
          {/* Bottom-right corner */}
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-white via-white/80 to-transparent"></div>
        </div>
    </div>
  );
};
