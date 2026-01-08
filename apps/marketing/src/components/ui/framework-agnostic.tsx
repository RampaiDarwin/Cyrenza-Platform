"use client";

"use client";

import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import type { SVGProps } from "react";

type FrameworkAgnosticProps = {
  cardTitle?: string;
  cardDescription?: string;
};

const FrameworkAgnostic = ({
  cardTitle = "Universal Integrations",
  cardDescription = "Connect Cyrenza with your existing tools and workflows. Seamlessly integrate with Slack, Salesforce, Google Workspace, and hundreds of other platforms.",
}: FrameworkAgnosticProps) => {
  return (
    <div
      className={cn(
        "relative",
        "flex flex-col justify-between",
        "h-[20rem] space-y-4",
        "rounded-md border border-gray-300 bg-gray-50",
      )}
    >
      <FrameworkCard />
      <div className="px-4 pb-4">
        <div className="text-sm font-semibold text-gray-900">{cardTitle}</div>
        <div className="mt-2 text-xs text-gray-600">{cardDescription}</div>
      </div>
    </div>
  );
};

export default FrameworkAgnostic;

const FrameworkCard = () => {
  const [googleDocsTransform, setGoogleDocsTransform] = useState("none");
  const [cyrenzaTransform, setCyrenzaTransform] = useState("none");
  const [googleSheetsTransform, setGoogleSheetsTransform] = useState("none");

  useEffect(() => {
    const cycleAnimations = async () => {
      const upStyle = "translateY(-3.71px) rotateX(10.71deg) translateZ(20px)";
      const downStyle = "none";

      const transitionDuration = 1100;

      const durationOfUpState = 1200;
      const delayBetweenCards = 600;

      while (true) {
        setGoogleDocsTransform(upStyle);
        await new Promise((resolve) => setTimeout(resolve, durationOfUpState));
        setGoogleDocsTransform(downStyle);
        await new Promise((resolve) =>
          setTimeout(resolve, transitionDuration + delayBetweenCards),
        );

        setCyrenzaTransform(upStyle);
        await new Promise((resolve) => setTimeout(resolve, durationOfUpState));
        setCyrenzaTransform(downStyle);
        await new Promise((resolve) =>
          setTimeout(resolve, transitionDuration + delayBetweenCards),
        );

        setGoogleSheetsTransform(upStyle);
        await new Promise((resolve) => setTimeout(resolve, durationOfUpState));
        setGoogleSheetsTransform(downStyle);
        await new Promise((resolve) =>
          setTimeout(resolve, transitionDuration + delayBetweenCards),
        );
      }
    };

    cycleAnimations();
  }, []);

  const cardClasses =
    "flex aspect-square items-center justify-center rounded-md border border-gray-300 bg-gradient-to-b from-gray-100 to-gray-200 p-4 " +
    "[@media(min-width:320px)]:h-20 [@media(min-width:500px)]:h-36 " +
    "transition-transform duration-1000 ease-out will-change-transform";

  return (
    <>
      <div
        className={cn(
          "relative",
          "flex flex-col items-center justify-center gap-1",
          "h-[14.5rem] w-full",
        )}
      >
        <div className="absolute flex h-full w-full items-center justify-center">
          <div className="h-full w-[15rem]">
            <svg
              className="h-full w-full"
              width="100%"
              height="100%"
              viewBox="0 0 100 100"
              fill="none"
            >
              <g stroke="#9ca3af" strokeWidth="0.1">
                <path d="M 1 0 v 5 q 0 5 5 5 h 39 q 5 0 5 5 v 71 q 0 5 5 5 h 39 q 5 0 5 5 v 5" />
              </g>
              <g mask="url(#framework-mask)">
                <circle
                  className="frameworkline framework-line"
                  cx="0"
                  cy="0"
                  r="12"
                  fill="url(#framework-blue-grad)"
                />
              </g>
              <defs>
                <mask id="framework-mask">
                  <path
                    d="M 1 0 v 5 q 0 5 5 5 h 39 q 5 0 5 5 v 71 q 0 5 5 5 h 39 q 5 0 5 5 v 5"
                    strokeWidth="0.3"
                    stroke="white"
                  />
                </mask>
                <radialGradient id="framework-blue-grad" fx="1">
                  <stop offset="0%" stopColor={"#3b82f6"} />
                  <stop offset="100%" stopColor="transparent" />
                </radialGradient>
              </defs>
            </svg>
          </div>
        </div>
        <div
          className={cn(
            "flex items-center justify-center gap-4",
            "[perspective:1000px] [transform-style:preserve-3d]",
          )}
        >
          <div className={cardClasses} style={{ transform: googleDocsTransform }}>
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg" 
              alt="Google Docs logo"
              className="size-6 [@media(min-width:500px)]:size-8 object-contain"
            />
          </div>
          <div className={cardClasses} style={{ transform: cyrenzaTransform }}>
            <CyrenzaIcon className="size-12 text-black [@media(min-width:500px)]:size-16" />
          </div>
          <div className={cardClasses} style={{ transform: googleSheetsTransform }}>
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg" 
              alt="Google Sheets logo"
              className="size-6 [@media(min-width:500px)]:size-8 object-contain"
            />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-3 w-full bg-gradient-to-t from-gray-50 to-transparent" />
      </div>
    </>
  );
};

const CyrenzaIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 1024.000000 1024.000000"
    preserveAspectRatio="xMidYMid meet"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g 
      transform="translate(0.000000,1024.000000) scale(0.100000,-0.100000)"
      fill="currentColor" 
      stroke="none"
    >
      <path d="M4637 7509 c-419 -41 -870 -231 -1211 -512 -189 -156 -403 -400 -524
-598 -187 -307 -293 -604 -344 -964 -20 -143 -17 -555 6 -690 89 -538 320
-995 678 -1341 287 -277 702 -511 1082 -610 33 -9 111 -25 171 -37 104 -20
149 -21 857 -24 l748 -4 25 25 25 25 0 541 c0 465 -2 545 -15 570 -9 17 -17
31 -18 32 -1 1 -333 5 -737 8 -721 6 -736 7 -813 29 -398 113 -709 418 -821
806 -52 179 -60 447 -18 630 84 366 325 669 655 825 196 93 201 93 762 98 351
2 501 0 530 -8 34 -10 126 -97 578 -548 296 -295 547 -554 558 -574 17 -34 19
-60 19 -313 0 -288 5 -323 45 -339 9 -3 268 -6 574 -6 550 0 559 0 585 21 l26
20 0 595 c0 498 -2 599 -14 622 -18 33 -1692 1705 -1723 1721 -26 13 -1548 13
-1686 0z"/>
    </g>
  </svg>
);
