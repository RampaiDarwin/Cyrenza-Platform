"use client";

import React from "react";
import { motion } from "framer-motion";
import { Link } from "@/lib/navigation";
import {
  type SpecialistPair,
  VERTICAL_LABELS,
  gradientForPair,
  isCssGradient,
} from "@/data/pairs";

interface PairCardProps {
  pair: SpecialistPair;
  index: number;
}

/**
 * Pair card — visual twin of AgentCard from IndustryAgentsSection. Same
 * 380x320 footprint, same neutral white card, same 40px circular gradient
 * avatar, same hover-reveal of the description block, same tracking and
 * type scale. Difference: the body shows the named deliverable + tools row
 * + reviewer line so the specialist is always paired with what they ship.
 */
function PairCard({ pair, index }: PairCardProps) {
  const gradient = gradientForPair(pair);
  const usesCss = isCssGradient(gradient);

  return (
    <Link to="/knowledge-workers">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, delay: index * 0.03 }}
        viewport={{ once: true }}
        className="flex-shrink-0 w-[380px] p-4 border h-80 flex flex-col bg-white border-white cursor-pointer group snap-start transition-colors"
      >
        {/* Top row — industry label */}
        <div className="flex items-start justify-between">
          <span className="text-xs font-normal tracking-[-0.07em] text-gray-500">
            {VERTICAL_LABELS[pair.vertical]}
          </span>
        </div>

        {/* Centered avatar — matches AgentCard's 40px circular gradient */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full overflow-hidden">
            {usesCss ? (
              <div
                className="w-full h-full transition-all duration-700 ease-out group-hover:rotate-90 group-hover:scale-125 group-hover:saturate-150 group-hover:contrast-110"
                style={{ backgroundImage: gradient }}
                role="img"
                aria-label={`${pair.specialist} avatar`}
              />
            ) : (
              <img
                src={gradient}
                alt={`${pair.specialist} avatar`}
                className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:rotate-90 group-hover:scale-125 group-hover:saturate-150 group-hover:contrast-110"
              />
            )}
          </div>
        </div>

        {/* Specialist + deliverable — the pair */}
        <div className="overflow-hidden">
          <h3 className="text-sm font-normal tracking-[-0.07em] text-black mb-0.5 text-left">
            {pair.specialist}
          </h3>
          <p className="text-xs font-normal tracking-[-0.07em] text-gray-500 text-left">
            Produces:{" "}
            <span className="text-black">{pair.deliverable}</span>
          </p>
          {/* What's-in-it slides up from under the pair on hover (matches AgentCard pattern) */}
          <div className="h-0 group-hover:h-14 overflow-hidden transition-all duration-300 ease-out">
            <p className="mt-2 text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 ease-out">
              {pair.whatsInIt}
            </p>
          </div>
        </div>

        {/* Footer — same styling as AgentCard, but names what's reviewed */}
        <div className="mt-auto pt-3 border-t border-gray-200">
          <p className="text-xs font-normal tracking-[-0.07em] text-gray-500">
            Specialist · Reviewed by domain reviewer
          </p>
        </div>
      </motion.div>
    </Link>
  );
}

export default PairCard;
