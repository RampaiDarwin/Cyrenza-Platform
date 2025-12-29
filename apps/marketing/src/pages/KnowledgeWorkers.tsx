import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { aiEmployees, getGradientForAgent } from '@/data/knowledgeWorkersData';

const industries = [
  "All Industries",
  "Business",
  "Consulting", 
  "Finance", 
  "Real Estate", 
  "CRE", 
  "Insurance", 
  "Legal", 
  "Marketing"
];



export const KnowledgeWorkers: React.FC = () => {
  const [selectedIndustry, setSelectedIndustry] = useState("All Industries");

  // Medium mix - more variety but still some grouping
  const mediumMix = (array: typeof aiEmployees) => {
    const result = [...array];
    
    // Do more random swaps to create more mixing
    const numSwaps = Math.floor(array.length * 0.5); // Mix up about 50% of positions
    
    for (let i = 0; i < numSwaps; i++) {
      const pos1 = Math.floor(Math.random() * array.length);
      const pos2 = Math.floor(Math.random() * array.length);
      [result[pos1], result[pos2]] = [result[pos2], result[pos1]];
    }
    
    return result;
  };

  const filteredEmployees = selectedIndustry === "All Industries" 
    ? mediumMix(aiEmployees)
    : aiEmployees.filter(employee => employee.industry === selectedIndustry);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Header */}
      <LandingHeader />
      
      {/* Header Section */}
      <div className="w-full py-16 bg-white">
        <div className="container px-4 max-w-6xl">
          <div className="text-left mb-12">
            <h1 className="heading-primary text-black mb-4">
              Knowledge Workers Catalog
            </h1>
            <p className="text-body-large text-secondary-content max-w-3xl">
              Explore our complete collection of AI Knowledge Workers spanning 
              8 industry verticals, each designed with specialized skills and expertise. 
              Browse through different industries to see what each AI worker can do.
            </p>
          </div>

          {/* Industry Filter */}
          <div className="mb-12">
            <div className="flex flex-wrap justify-start gap-8 border-b border-gray-200">
              {industries.map((industry) => (
                <button
                  key={industry}
                  onClick={() => setSelectedIndustry(industry)}
                  className={`pb-3 text-body-small transition-all duration-200 relative ${
                    selectedIndustry === industry
                      ? 'text-black font-medium'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {industry}
                  {selectedIndustry === industry && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black"></div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Knowledge Workers Grid */}
      <div className="w-full pb-20">
        <div className="container px-4 max-w-4xl">
          <div className="grid md:grid-cols-2 gap-1">
            {filteredEmployees.map((employee) => (
              <div
                key={employee.id}
                className="relative p-4 border h-48 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] transition-all duration-300 hover:shadow-lg cursor-pointer group"
              >
                {/* Industry Badge */}
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="outline" className="text-body-small text-black border-white bg-white">
                    {employee.industry.toUpperCase()}
                  </Badge>
                </div>

                {/* Employee Info */}
                <div className="mb-3 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {/* Gradient Avatar */}
                    <div 
                      className="w-6 h-6 min-w-[1.5rem] min-h-[1.5rem] rounded-full flex-shrink-0 overflow-hidden bg-gray-200"
                    >
                      <img 
                        src={getGradientForAgent(employee.id)} 
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="heading-quaternary text-black">
                      {employee.name}
                    </h3>
                  </div>
                  <p className="text-body-small text-gray-700 line-clamp-3">
                    {employee.description}
                  </p>
                </div>

                {/* Specialties */}
                <div className="flex flex-wrap gap-1 mt-auto">
                  {employee.specialties.slice(0, 3).map((specialty, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 text-caption bg-white text-gray-600 border border-white"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>

                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent pointer-events-none" />
              </div>
            ))}
          </div>


        </div>
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  );
};
