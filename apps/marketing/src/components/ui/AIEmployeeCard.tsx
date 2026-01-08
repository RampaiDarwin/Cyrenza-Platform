"use client";

import React from 'react'
import { Badge } from '@/components/ui/badge'

interface AIEmployee {
  id: number;
  name: string;
  industry: string;
  description: string;
  specialties: string[];
}

interface AIEmployeeCardProps {
  employee: AIEmployee;
  industryHoverColors: Record<string, string>;
}

const AIEmployeeCard: React.FC<AIEmployeeCardProps> = ({ employee, industryHoverColors }) => {
  return (
    <div
      className="relative p-4 border h-48 flex flex-col bg-[#F5F5F5] border-[#F5F5F5] transition-all duration-300 hover:shadow-lg cursor-pointer group"
      style={{
        '--hover-bg-color': industryHoverColors[employee.industry] || '#F5F5F5'
      } as React.CSSProperties}
      onMouseEnter={(e) => {
        const hoverColor = industryHoverColors[employee.industry];
        if (hoverColor) {
          e.currentTarget.style.backgroundColor = hoverColor;
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#F5F5F5';
      }}
    >
      {/* Industry Badge */}
      <div className="flex items-start justify-between mb-3">
        <Badge variant="outline" className="text-body-small text-black border-white bg-white group-hover:bg-white group-hover:text-black">
          {employee.industry.toUpperCase()}
        </Badge>
      </div>

      {/* Employee Info */}
      <div className="mb-3 flex-1">
        <h3 className="heading-quaternary text-black mb-1 group-hover:text-white transition-colors duration-300">
          {employee.name}
        </h3>
        <p className="text-body-small text-gray-700 line-clamp-3 group-hover:text-white/90 transition-colors duration-300">
          {employee.description}
        </p>
      </div>

      {/* Specialties */}
      <div className="flex flex-wrap gap-1 mt-auto">
        {employee.specialties.slice(0, 3).map((specialty, index) => (
          <span
            key={index}
            className="px-2 py-0.5 text-caption bg-white text-gray-600 border border-white group-hover:bg-white/20 group-hover:text-white group-hover:border-white/30 transition-all duration-300"
          >
            {specialty}
          </span>
        ))}
      </div>

      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent pointer-events-none" />
    </div>
  )
}

export default AIEmployeeCard
