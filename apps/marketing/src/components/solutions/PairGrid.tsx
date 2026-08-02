"use client";

import { useRef, useState, useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  getPairsByVertical,
  type Vertical,
  VERTICAL_LABELS,
  VERTICAL_COLORS,
} from "@/data/pairs";
import PairCard from "@/components/ui/PairCard";

interface PairGridProps {
  vertical: Vertical;
  /** Optional override title; defaults to "Your {Vertical} pair grid". */
  title?: string;
  /** Optional sub-line; defaults to a strategy-aligned phrase. */
  subtitle?: string;
  /** Optional right-column description; defaults to a per-vertical bundle line. */
  description?: string;
  /** Skip the white-to-gray gradient seam. Use when the previous section is already gray. */
  seamlessTop?: boolean;
}

/**
 * Pair grid — drops onto solutions pages and the Workforce page. Mirrors the
 * exact layout of IndustryAgentsSection: gradient seam on top, #f5f5f5
 * section background, two-tone heading with industry-italic Newsreader,
 * arrow-controlled horizontal carousel of cards, right-aligned description
 * column. The cards inside are PairCards (specialist + deliverable + tools),
 * not AgentCards — that's the only structural difference.
 */
function PairGrid({ vertical, title, subtitle, description, seamlessTop }: PairGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const pairs = getPairsByVertical(vertical);
  const verticalLabel = VERTICAL_LABELS[vertical];
  const verticalColor = VERTICAL_COLORS[vertical];

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    const ref = scrollRef.current;
    if (ref) {
      ref.addEventListener("scroll", checkScroll);
      return () => ref.removeEventListener("scroll", checkScroll);
    }
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 764; // exactly 2 cards (380px) + 2px gap × 2
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Headline with industry name italicised in Newsreader — same pattern as
  // IndustryAgentsSection.renderTitle.
  const headlineText = title || `Your ${verticalLabel} bundle`;
  const renderHeadline = () => {
    if (headlineText.includes(verticalLabel)) {
      const parts = headlineText.split(verticalLabel);
      return (
        <>
          {parts[0]}
          <span
            className="italic text-3xl md:text-4xl lg:text-5xl"
            style={{ fontFamily: "var(--font-editorial)", color: verticalColor }}
          >
            {verticalLabel}
          </span>
          {parts[1]}
        </>
      );
    }
    return headlineText;
  };

  const sub = subtitle || "Specialists paired with their deliverables";
  const desc =
    description ||
    `When you license the ${verticalLabel} bundle, your tenant is provisioned with these specialists, the reviewers who audit them, the domain-native tools they use, and the compliance frameworks they're tuned to. Every pair below produces a named deliverable — not a summary, not a suggestion, but the work product your team reviews and ships.`;

  return (
    <>
      {!seamlessTop && (
        <div
          className="h-40 bg-gradient-to-b from-white to-[#f5f5f5]"
          aria-hidden="true"
        />
      )}
      <section className={`w-full bg-[#f5f5f5] ${seamlessTop ? 'pt-16 pb-24' : 'pb-24'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-normal tracking-[-0.025em] text-black leading-tight">
              {renderHeadline()}
            </h2>
            <p className="text-2xl md:text-3xl font-normal tracking-[-0.025em] text-gray-400 leading-tight">
              {sub}
            </p>
            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => scroll("left")}
                disabled={!canScrollLeft}
                style={{ width: "40px", height: "40px", minHeight: "40px" }}
                className={`flex-shrink-0 flex items-center justify-center rounded-full transition-all duration-200 ${
                  canScrollLeft
                    ? "bg-gray-200 text-black hover:bg-gray-300"
                    : "bg-gray-100 text-gray-300 cursor-not-allowed"
                }`}
                aria-label="Scroll pair grid left"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll("right")}
                disabled={!canScrollRight}
                style={{ width: "40px", height: "40px", minHeight: "40px" }}
                className={`flex-shrink-0 flex items-center justify-center rounded-full transition-all duration-200 ${
                  canScrollRight
                    ? "bg-gray-200 text-black hover:bg-gray-300"
                    : "bg-gray-100 text-gray-300 cursor-not-allowed"
                }`}
                aria-label="Scroll pair grid right"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Two-column: carousel left, description right (identical to IndustryAgentsSection) */}
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-8 items-start">
            <div className="w-full lg:w-[762px] lg:flex-shrink-0 overflow-hidden">
              <div
                ref={scrollRef}
                className="flex gap-[2px] overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {pairs.map((pair, i) => (
                  <PairCard key={pair.id} pair={pair} index={i} />
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center lg:min-h-[320px]">
              <div>
                <p className="text-xs font-normal tracking-[-0.025em] text-gray-400 uppercase mb-4">
                  Pairs in your {verticalLabel} bundle
                </p>
                <p className="text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
                  {desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export { PairGrid };
