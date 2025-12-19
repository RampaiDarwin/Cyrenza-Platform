import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface InsightChartProps {
  title: string;
  data?: any[];
  description?: string;
  compact?: boolean;
  mainValue?: string | number;
  insight?: string;
}

const generateInsightData = () => {
  return [
    { name: 'Converted', value: 65, color: '#22c55e' },
    { name: 'Engaged', value: 25, color: '#3b82f6' },
    { name: 'Churned', value: 10, color: '#ef4444' },
  ];
};

const chartConfig: ChartConfig = {
  value: {
    label: "Insight",
    color: "#8b5cf6",
  },
};

export const InsightChart: React.FC<InsightChartProps> = ({ 
  title, 
  data, 
  description,
  compact = false,
  mainValue,
  insight
}) => {
  const chartData = data || generateInsightData();
  
  if (compact) {
    return (
      <div className="aspect-[5/3] bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg flex flex-col items-center justify-center p-2 relative overflow-hidden">
        {/* Main insight value */}
        {mainValue && (
          <div className="text-center mb-2">
            <div className="text-lg font-bold text-purple-700">
              {mainValue}
            </div>
          </div>
        )}
        
        {/* Mini Pie Chart */}
        <div className="w-12 h-12 opacity-70">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={8}
                outerRadius={20}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-[480px] shadow-none">
      <CardHeader>
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        {description && (
          <p className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </CardHeader>
      <CardContent>
        {mainValue && (
          <div className="text-2xl font-bold mb-2">{mainValue}</div>
        )}
        {insight && (
          <p className="text-sm text-muted-foreground mb-4">
            {insight}
          </p>
        )}
        <ChartContainer config={chartConfig} className="h-[200px]">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <ChartTooltip
              content={<ChartTooltipContent />}
            />
          </PieChart>
        </ChartContainer>
        
        {/* Legend */}
        <div className="flex justify-center gap-4 mt-4">
          {chartData.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
