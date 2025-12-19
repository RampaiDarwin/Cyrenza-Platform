import { useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis, Area, AreaChart } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Task Completion Rate Chart
const generateTaskCompletionData = (period: "1d" | "1w" | "1m" | "3m" | "1y") => {
  const baseRate = 85;
  const dataPoints =
    period === "1d"
      ? 24
      : period === "1w"
        ? 7
        : period === "1m"
          ? 30
          : period === "3m"
            ? 90
            : 365;

  return Array.from({ length: dataPoints }, (_, i) => ({
    time: i,
    completion: baseRate + (Math.random() - 0.5) * 20 + Math.sin(i * 0.2) * 8,
    timestamp: new Date(
      Date.now() - (dataPoints - i) * (period === "1d" ? 3600000 : 86400000),
    ).toISOString(),
  }));
};

const taskCompletionConfig: ChartConfig = {
  completion: {
    label: "Completion Rate",
    color: "#000000",
  },
};

export const TaskCompletionChart = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<"1d" | "1w" | "1m" | "3m" | "1y">("1m");
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all-employees");

  const taskData = generateTaskCompletionData(selectedPeriod);

  const periods: { label: string; value: "1d" | "1w" | "1m" | "3m" | "1y" }[] = [
    { label: "1D", value: "1d" },
    { label: "1W", value: "1w" },
    { label: "1M", value: "1m" },
    { label: "3M", value: "3m" },
    { label: "1Y", value: "1y" },
  ];

  const averageCompletion = taskData.reduce((sum, d) => sum + d.completion, 0) / taskData.length;
  const highestCompletion = Math.max(...taskData.map((d) => d.completion));

  return (
    <Card className="flex w-full flex-col gap-4 p-4 shadow-none border border-gray-200">
      <CardHeader className="flex flex-col items-start gap-3 p-0 md:flex-row md:items-center md:justify-between md:gap-0">
        <CardTitle className="flex items-center gap-2 text-sm leading-none font-semibold">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            className="size-4"
            aria-hidden="true"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </g>
          </svg>
          <span>Task Completion Rate</span>
        </CardTitle>

        <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
          <SelectTrigger className="w-full md:w-[140px] h-8">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all-employees">All AI Employees</SelectItem>
              <SelectItem value="ai-sarah">AI-Sarah</SelectItem>
              <SelectItem value="ai-marcus">AI-Marcus</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 p-0">
        <div className="group flex w-full -space-x-[1.5px] divide-x overflow-hidden rounded-lg border">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              data-active={selectedPeriod === period.value}
              className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50 data-[active=true]:bg-muted/60 data-[active=true]:text-foreground"
            >
              {period.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-semibold tracking-[-0.006em] tabular-nums">
              {averageCompletion.toFixed(1)}%
            </span>
            <span className="inline-flex h-6 items-center justify-center gap-1.5 rounded-md bg-[#E0FAEC] px-2 text-xs font-medium tracking-[-0.006em] whitespace-nowrap text-[#22C55E] dark:bg-emerald-900/50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                className="size-3.5"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M6 18L18 6m0 0H9m9 0v9"
                />
              </svg>
              +12.3%
            </span>
          </div>
          <p className="text-sm font-normal tracking-[-0.006em] text-muted-foreground uppercase">
            {selectedEmployee === "all-employees"
              ? "Average Completion Rate"
              : selectedEmployee.replace("-", " ")}
          </p>
        </div>

        <ChartContainer
          config={taskCompletionConfig}
          className="aspect-auto h-[180px] w-full"
        >
          <LineChart accessibilityLayer data={taskData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
            <ChartTooltip
              content={<ChartTooltipContent hideIndicator hideLabel />}
              cursor={{ stroke: "#000000", strokeWidth: 1 }}
            />
            <Line
              type="monotone"
              dataKey="completion"
              stroke="#000000"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: "#000000",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ChartContainer>

        <div className="group flex w-full -space-x-[1.5px] divide-x overflow-hidden rounded-lg border">
          <button className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50">
            <span className="font-normal text-muted-foreground">Highest</span>
            <span className="ml-1.5 text-foreground">
              {highestCompletion.toFixed(1)}%
            </span>
          </button>

          <button className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50">
            <span className="font-normal text-muted-foreground">Target</span>
            <span className="ml-1.5 text-foreground">
              90.0%
            </span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
};

// Cost Savings Chart
const generateCostSavingsData = (period: "1d" | "1w" | "1m" | "3m" | "1y") => {
  const baseSavings = 15000;
  const dataPoints =
    period === "1d"
      ? 24
      : period === "1w"
        ? 7
        : period === "1m"
          ? 30
          : period === "3m"
            ? 90
            : 365;

  return Array.from({ length: dataPoints }, (_, i) => ({
    time: i,
    savings: baseSavings + (Math.random() - 0.3) * 5000 + Math.sin(i * 0.15) * 2000,
    timestamp: new Date(
      Date.now() - (dataPoints - i) * (period === "1d" ? 3600000 : 86400000),
    ).toISOString(),
  }));
};

const costSavingsConfig: ChartConfig = {
  savings: {
    label: "Cost Savings",
    color: "#6b7280",
  },
};

export const CostSavingsChart = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<"1d" | "1w" | "1m" | "3m" | "1y">("3m");
  const [selectedCategory, setSelectedCategory] = useState<string>("operational");

  const savingsData = generateCostSavingsData(selectedPeriod);

  const periods: { label: string; value: "1d" | "1w" | "1m" | "3m" | "1y" }[] = [
    { label: "1D", value: "1d" },
    { label: "1W", value: "1w" },
    { label: "1M", value: "1m" },
    { label: "3M", value: "3m" },
    { label: "1Y", value: "1y" },
  ];

  const totalSavings = savingsData.reduce((sum, d) => sum + d.savings, 0);
  const averageSavings = totalSavings / savingsData.length;

  return (
    <Card className="flex w-full flex-col gap-4 p-4 shadow-none border border-gray-200">
      <CardHeader className="flex flex-col items-start gap-3 p-0 md:flex-row md:items-center md:justify-between md:gap-0">
        <CardTitle className="flex items-center gap-2 text-sm leading-none font-semibold">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            className="size-4"
            aria-hidden="true"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </g>
          </svg>
          <span>Cost Savings</span>
        </CardTitle>

        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-[140px] h-8">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="operational">Operational</SelectItem>
              <SelectItem value="personnel">Personnel</SelectItem>
              <SelectItem value="infrastructure">Infrastructure</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 p-0">
        <div className="group flex w-full -space-x-[1.5px] divide-x overflow-hidden rounded-lg border">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              data-active={selectedPeriod === period.value}
              className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50 data-[active=true]:bg-muted/60 data-[active=true]:text-foreground"
            >
              {period.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-semibold tracking-[-0.006em] tabular-nums">
              ${totalSavings.toLocaleString()}
            </span>
            <span className="inline-flex h-6 items-center justify-center gap-1.5 rounded-md bg-[#E0FAEC] px-2 text-xs font-medium tracking-[-0.006em] whitespace-nowrap text-[#22C55E] dark:bg-emerald-900/50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                className="size-3.5"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M6 18L18 6m0 0H9m9 0v9"
                />
              </svg>
              +34.2%
            </span>
          </div>
          <p className="text-sm font-normal tracking-[-0.006em] text-muted-foreground uppercase">
            Total {selectedCategory} savings
          </p>
        </div>

        <ChartContainer
          config={costSavingsConfig}
          className="aspect-auto h-[180px] w-full"
        >
          <AreaChart accessibilityLayer data={savingsData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis hide domain={["dataMin - 1000", "dataMax + 1000"]} />
            <ChartTooltip
              content={<ChartTooltipContent hideIndicator hideLabel />}
              cursor={{ stroke: "#6b7280", strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="savings"
              stroke="#6b7280"
              strokeWidth={2}
              fill="#6b7280"
              fillOpacity={0.1}
            />
          </AreaChart>
        </ChartContainer>

        <div className="group flex w-full -space-x-[1.5px] divide-x overflow-hidden rounded-lg border">
          <button className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50">
            <span className="font-normal text-muted-foreground">Monthly Avg</span>
            <span className="ml-1.5 text-foreground">
              ${averageSavings.toLocaleString()}
            </span>
          </button>

          <button className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50">
            <span className="font-normal text-muted-foreground">ROI</span>
            <span className="ml-1.5 text-foreground">
              327%
            </span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
};

// Employee Performance Chart
const generatePerformanceData = (period: "1d" | "1w" | "1m" | "3m" | "1y") => {
  const dataPoints =
    period === "1d"
      ? 24
      : period === "1w"
        ? 7
        : period === "1m"
          ? 30
          : period === "3m"
            ? 90
            : 365;

  return Array.from({ length: dataPoints }, (_, i) => ({
    time: i,
    "AI-Sarah": 85 + (Math.random() - 0.5) * 20 + Math.sin(i * 0.1) * 5,
    "AI-Marcus": 82 + (Math.random() - 0.5) * 18 + Math.cos(i * 0.1) * 6,
    "AI-David": 78 + (Math.random() - 0.5) * 22 + Math.sin(i * 0.15) * 4,
    "AI-Emma": 88 + (Math.random() - 0.5) * 16 + Math.cos(i * 0.12) * 7,
    timestamp: new Date(
      Date.now() - (dataPoints - i) * (period === "1d" ? 3600000 : 86400000),
    ).toISOString(),
  }));
};

const performanceConfig: ChartConfig = {
  "AI-Sarah": {
    label: "AI-Sarah",
    color: "#000000",
  },
  "AI-Marcus": {
    label: "AI-Marcus", 
    color: "#6b7280",
  },
  "AI-David": {
    label: "AI-David",
    color: "#9ca3af", 
  },
  "AI-Emma": {
    label: "AI-Emma",
    color: "#d1d5db",
  },
};

export const EmployeePerformanceChart = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<"1d" | "1w" | "1m" | "3m" | "1y">("1m");
  const [selectedMetric, setSelectedMetric] = useState<string>("efficiency");

  const performanceData = generatePerformanceData(selectedPeriod);

  const periods: { label: string; value: "1d" | "1w" | "1m" | "3m" | "1y" }[] = [
    { label: "1D", value: "1d" },
    { label: "1W", value: "1w" },
    { label: "1M", value: "1m" },
    { label: "3M", value: "3m" },
    { label: "1Y", value: "1y" },
  ];

  const topPerformer = "AI-Emma";
  const averageScore = 83.5;

  return (
    <Card className="flex w-full flex-col gap-4 p-4 shadow-none border border-gray-200">
      <CardHeader className="flex flex-col items-start gap-3 p-0 md:flex-row md:items-center md:justify-between md:gap-0">
        <CardTitle className="flex items-center gap-2 text-sm leading-none font-semibold">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            className="size-4"
            aria-hidden="true"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M16 4v12l-4-2-4 2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2z" />
            </g>
          </svg>
          <span>AI Employee Performance</span>
        </CardTitle>

        <Select value={selectedMetric} onValueChange={setSelectedMetric}>
          <SelectTrigger className="w-full md:w-[150px]">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="efficiency">Efficiency</SelectItem>
              <SelectItem value="accuracy">Accuracy</SelectItem>
              <SelectItem value="speed">Speed</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 p-0">
        <div className="group flex w-full -space-x-[1.5px] divide-x overflow-hidden rounded-lg border">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              data-active={selectedPeriod === period.value}
              className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50 data-[active=true]:bg-muted/60 data-[active=true]:text-foreground"
            >
              {period.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-semibold tracking-[-0.006em] tabular-nums">
              {averageScore}%
            </span>
            <span className="inline-flex h-6 items-center justify-center gap-1.5 rounded-md bg-[#E0FAEC] px-2 text-xs font-medium tracking-[-0.006em] whitespace-nowrap text-[#22C55E] dark:bg-emerald-900/50">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                className="size-3.5"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M6 18L18 6m0 0H9m9 0v9"
                />
              </svg>
              +8.7%
            </span>
          </div>
          <p className="text-sm font-normal tracking-[-0.006em] text-muted-foreground uppercase">
            Average team {selectedMetric}
          </p>
        </div>

        <ChartContainer
          config={performanceConfig}
          className="aspect-auto h-[180px] w-full"
        >
          <LineChart accessibilityLayer data={performanceData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
            <ChartTooltip
              content={<ChartTooltipContent hideIndicator hideLabel />}
              cursor={{ stroke: "#000000", strokeWidth: 1 }}
            />
            {Object.keys(performanceConfig).map((employee) => (
              <Line
                key={employee}
                type="monotone"
                dataKey={employee}
                stroke={performanceConfig[employee as keyof typeof performanceConfig].color}
                strokeWidth={2}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: performanceConfig[employee as keyof typeof performanceConfig].color,
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />
            ))}
          </LineChart>
        </ChartContainer>

        <div className="group flex w-full -space-x-[1.5px] divide-x overflow-hidden rounded-lg border">
          <button className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50">
            <span className="font-normal text-muted-foreground">Top Performer</span>
            <span className="ml-1.5 text-foreground">
              {topPerformer}
            </span>
          </button>

          <button className="relative flex h-8 flex-1 items-center justify-center bg-transparent text-sm font-semibold tracking-[-0.006em] text-muted-foreground outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-accent/50">
            <span className="font-normal text-muted-foreground">Team Size</span>
            <span className="ml-1.5 text-foreground">
              4 AI Employees
            </span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
};
