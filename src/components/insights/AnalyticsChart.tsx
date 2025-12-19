import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface AnalyticsChartProps {
  title: string;
  data?: any[];
  dataKey?: string;
  description?: string;
  compact?: boolean;
  color?: string;
}

const generateAnalyticsData = () => {
  const categories = ['Email', 'Social', 'Direct', 'Search', 'Referral'];
  return categories.map(category => ({
    category,
    value: Math.floor(Math.random() * 100) + 20,
  }));
};

const chartConfig: ChartConfig = {
  value: {
    label: "Analytics",
    color: "#f59e0b",
  },
};

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ 
  title, 
  data, 
  dataKey = 'value',
  description,
  compact = false,
  color = "#f59e0b"
}) => {
  const chartData = data || generateAnalyticsData();
  
  if (compact) {
    return (
      <div className="aspect-[5/3] bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg flex flex-col items-center justify-center p-2 relative overflow-hidden">
        {/* Chart Icon */}
        <div className="w-8 h-8 bg-amber-200 rounded-full flex items-center justify-center opacity-60 mb-1">
          <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        
        {/* Mini Chart */}
        <div className="w-full h-8 opacity-60">
          <ChartContainer config={chartConfig} className="w-full h-full aspect-auto">
            <BarChart data={chartData.slice(0, 4)}>
              <Bar
                dataKey={dataKey}
                fill={color}
                radius={[1, 1, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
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
        <ChartContainer config={chartConfig} className="h-[200px]">
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="category" />
            <YAxis />
            <ChartTooltip
              content={<ChartTooltipContent />}
            />
            <Bar
              dataKey={dataKey}
              fill={color}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
