"use client";

import { DotLoader } from "@/components/ui/dot-loader";
import { DotFlow } from "@/components/ui/dot-flow";

// Example usage of the enhanced DotLoader with proper dots

// Sample animation frames - you can customize these patterns
const sampleFrames = [
  [0, 1, 2],
  [7, 8, 9],
  [14, 15, 16],
  [21, 22, 23],
  [28, 29, 30],
  [35, 36, 37],
  [42, 43, 44],
];

const pulsatingFrames = [
  [24], // Center dot
  [17, 23, 25, 31], // Cross pattern
  [10, 16, 18, 30, 32, 38], // Expanding
  [3, 9, 11, 23, 25, 37, 39, 45], // Further expanding
];

const waveFrames = [
  [0, 7, 14, 21, 28, 35, 42], // Left column
  [1, 8, 15, 22, 29, 36, 43], // Second column
  [2, 9, 16, 23, 30, 37, 44], // Third column
  [3, 10, 17, 24, 31, 38, 45], // Fourth column
  [4, 11, 18, 25, 32, 39, 46], // Fifth column
  [5, 12, 19, 26, 33, 40, 47], // Sixth column
  [6, 13, 20, 27, 34, 41, 48], // Right column
];

// Sample items for DotFlow - Cyrenza themed
const cyrenzaFlowItems = [
  {
    title: "Initializing Cyrenza Platform...",
    frames: pulsatingFrames,
    duration: 200,
    repeatCount: 2,
  },
  {
    title: "Connecting Knowledge Workers...",
    frames: waveFrames,
    duration: 150,
    repeatCount: 1,
  },
  {
    title: "Setting up workspace...",
    frames: sampleFrames,
    duration: 180,
    repeatCount: 2,
  },
  {
    title: "Ready to work!",
    frames: [[24], [17, 23, 25, 31], [24]],
    duration: 300,
    repeatCount: 1,
  },
];

export const LoaderExamples = () => {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-4">Diagonal Animation</h3>
        <DotLoader 
          frames={sampleFrames}
          isPlaying={true}
          duration={200}
          className="mx-auto"
          dotClassName="bg-gray-300 [&.active]:bg-blue-600"
        />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Pulsating Center</h3>
        <DotLoader 
          frames={pulsatingFrames}
          isPlaying={true}
          duration={300}
          className="mx-auto"
          dotClassName="bg-gray-200 [&.active]:bg-green-500"
        />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Wave Effect</h3>
        <DotLoader 
          frames={waveFrames}
          isPlaying={true}
          duration={150}
          className="mx-auto"
          dotClassName="bg-gray-200 [&.active]:bg-purple-500"
        />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Custom Larger Dots</h3>
        <DotLoader 
          frames={pulsatingFrames}
          isPlaying={true}
          duration={400}
          dotClassName="bg-gray-200 [&.active]:bg-red-500 h-3 w-3"
          className="mx-auto gap-1"
        />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">DotFlow Component</h3>
        <DotFlow items={cyrenzaFlowItems} />
      </div>
    </div>
  );
};
