import React from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface MetricChartProps {
  title: string;
  value: string | number;
  trend?: 'up' | 'down' | 'stable';
  data?: any[];
  description?: string;
  compact?: boolean;
}

const generateTrendData = (points: number = 12) => {
  return Array.from({ length: points }, (_, i) => ({
    time: i,
    value: 40 + Math.random() * 20 + Math.sin(i * 0.3) * 10,
  }));
};

const chartConfig: ChartConfig = {
  value: {
    label: "Value",
    color: "#3b82f6",
  },
};

export const MetricChart: React.FC<MetricChartProps> = ({ 
  title, 
  value, 
  trend = 'stable', 
  data, 
  description,
  compact = false 
}) => {
  const chartData = data || generateTrendData();
  
  const getTrendIcon = () => {
    if (trend === 'up') return '↗';
    if (trend === 'down') return '↘';
    return '→';
  };

  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-600';
    if (trend === 'down') return 'text-red-600';
    return 'text-gray-600';
  };

  if (compact) {
    return (
      <div className="aspect-[5/3] bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg flex flex-col items-center justify-center p-2 relative overflow-hidden">
        {/* Main Value */}
        <div className="text-center">
          <div className={`text-lg font-bold ${getTrendColor()}`}>
            {value}
          </div>
          <div className={`text-xs ${getTrendColor()}`}>
            {getTrendIcon()}
          </div>
        </div>
        
        {/* Mini Chart Background */}
        <div className="absolute inset-0 opacity-20">
          <ChartContainer config={chartConfig} className="w-full h-full aspect-auto">
            <LineChart data={chartData}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                strokeWidth={1}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        </div>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-[480px] shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        <div className={`text-xs ${getTrendColor()}`}>
          {getTrendIcon()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">
            {description}
          </p>
        )}
        <ChartContainer config={chartConfig} className="mt-4 h-[80px]">
          <LineChart data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis hide />
            <ChartTooltip
              content={<ChartTooltipContent hideIndicator hideLabel />}
              cursor={{ stroke: "#3b82f6", strokeWidth: 1 }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 3,
                fill: "#3b82f6",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
