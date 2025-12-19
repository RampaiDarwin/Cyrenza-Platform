import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AnimatedAIChat } from "@/components/ui/animated-ai-chat";

function HeroSection() {
  const [titleNumber, setTitleNumber] = useState(0);
  const [typewriterText, setTypewriterText] = useState("");
  
  const titles = useMemo(
    () => ["powerful", "intelligent", "efficient", "innovative", "seamless"],
    []
  );

  const queries = useMemo(
    () => [
      "Analyze our Q3 financial performance and identify key trends",
      "Create a comprehensive marketing campaign for our new product launch",
      "Review our real estate portfolio and suggest optimization strategies", 
      "Draft a legal compliance report for our upcoming audit",
      "Generate a business strategy presentation for the board meeting",
      "Develop a consulting proposal for client expansion",
      "Process insurance claims and update policy documentation"
    ],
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

  // Typewriter animation effect
  useEffect(() => {
    let isMounted = true;
    
    const startTypewriter = async () => {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Initial delay
      
      let queryIndex = 0;
      
      while (isMounted) {
        const currentQuery = queries[queryIndex];
        
        // Type out the current query
        for (let i = 0; i <= currentQuery.length && isMounted; i++) {
          if (isMounted) setTypewriterText(currentQuery.slice(0, i));
          await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 20)); // Variable typing speed
        }
        
        // Pause after typing
        if (isMounted) await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Clear text with backspace animation
        for (let i = currentQuery.length; i >= 0 && isMounted; i--) {
          if (isMounted) setTypewriterText(currentQuery.slice(0, i));
          await new Promise(resolve => setTimeout(resolve, 15)); // Faster deletion
        }
        
        // Pause before next query
        if (isMounted) await new Promise(resolve => setTimeout(resolve, 500));
        
        // Move to next query
        queryIndex = (queryIndex + 1) % queries.length;
      }
    };

    startTypewriter();
    
    // Cleanup on unmount
    return () => {
      isMounted = false;
      setTypewriterText("");
    };
  }, [queries]); // Include queries as dependency

  return (
    <div className="w-full bg-white dark:bg-white relative overflow-hidden">

      
      {/* Content */}
      <div className="container mx-auto relative z-10">
        <div className="flex gap-8 py-20 lg:py-40 items-center justify-center flex-col">
          <div className="flex gap-4 flex-col">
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

            <p className="text-body-large text-muted-foreground max-w-3xl text-center">
              Transform your business with AI Knowledge Workers that think, analyze, and execute complex tasks. 
              From strategic analysis to specialized workflows, Cyrenza's intelligent knowledge workforce 
              brings deep expertise to every project, scales with your ambitions, and delivers insights that drive results.
            </p>
          </div>

          {/* AI Chat Interface */}
          <div className="w-full max-w-2xl mx-auto">
            <AnimatedAIChat 
              placeholder="Ask Cy anything..."
              compact={false}
              defaultEmployeeId="cy-task-management-pilot"
              disabled={true}
              typewriterText={typewriterText}
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Button removed but spacing preserved */}
          </div>
        </div>
      </div>
    </div>
  );
}

export { HeroSection };
