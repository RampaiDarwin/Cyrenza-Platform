import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RecommendationChartProps {
  title: string;
  description?: string;
  compact?: boolean;
  impact?: string;
  confidence?: number;
  actionItems?: string[];
}

export const RecommendationChart: React.FC<RecommendationChartProps> = ({ 
  title, 
  description,
  compact = false,
  impact,
  confidence = 85,
  actionItems = []
}) => {
  
  if (compact) {
    return (
      <div className="aspect-[5/3] bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg flex flex-col items-center justify-center p-2 relative overflow-hidden">
        {/* Lightbulb Icon */}
        <div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center opacity-60 mb-1">
          <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        
        {/* Impact Value */}
        {impact && (
          <div className="text-center">
            <div className="text-sm font-bold text-blue-700">
              {impact}
            </div>
          </div>
        )}
        
        {/* Confidence Bar */}
        <div className="w-full max-w-8 mt-1">
          <div className="w-full bg-blue-200 rounded-full h-1">
            <div 
              className="bg-blue-600 h-1 rounded-full transition-all duration-300"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-[480px] shadow-none">
      <CardHeader className="flex flex-row items-center gap-2">
        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
          <svg className="w-3 h-3 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {description && (
          <p className="text-sm text-muted-foreground mb-4">
            {description}
          </p>
        )}
        
        {/* Impact and Confidence */}
        <div className="space-y-3 mb-4">
          {impact && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Expected Impact</span>
              <span className="text-sm font-semibold text-green-600">{impact}</span>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Confidence</span>
            <span className="text-sm font-semibold">{confidence}%</span>
          </div>
          
          {/* Confidence Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>
        
        {/* Action Items */}
        {actionItems.length > 0 && (
          <div>
            <h4 className="text-xs font-medium text-muted-foreground mb-2">Action Items</h4>
            <ul className="space-y-1">
              {actionItems.slice(0, 3).map((item, index) => (
                <li key={index} className="flex items-start gap-2 text-xs">
                  <div className="w-1 h-1 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
