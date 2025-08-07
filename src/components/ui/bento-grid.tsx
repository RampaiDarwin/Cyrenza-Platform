"use client";

import { cn } from "@/utils";
import { Tooltip } from "./tooltip";
import {
    CheckCircle,
    TrendingUp,
    Video,
    Globe,
} from "lucide-react";

export interface BentoItem {
    title: string;
    description: string;
    icon: React.ReactNode;
    status?: string;
    tags?: string[];
    meta?: string;
    cta?: string;
    colSpan?: number;
    hasPersistentHover?: boolean;
    isCTA?: boolean;
    onClick?: () => void;
    tooltip?: string;
}

interface BentoGridProps {
    items: BentoItem[];
}

const itemsSample: BentoItem[] = [
    {
        title: "Analytics Dashboard",
        meta: "v2.4.1",
        description:
            "Real-time metrics with AI-powered insights and predictive analytics",
        icon: <TrendingUp className="w-4 h-4 text-blue-500" />,
        status: "Live",
        tags: ["Statistics", "Reports", "AI"],
        colSpan: 2,
        hasPersistentHover: true,
    },
    {
        title: "Task Manager",
        meta: "84 completed",
        description: "Automated workflow management with priority scheduling",
        icon: <CheckCircle className="w-4 h-4 text-emerald-500" />,
        status: "Updated",
        tags: ["Productivity", "Automation"],
    },
    {
        title: "Media Library",
        meta: "12GB used",
        description: "Cloud storage with intelligent content processing",
        icon: <Video className="w-4 h-4 text-purple-500" />,
        tags: ["Storage", "CDN"],
        colSpan: 2,
    },
    {
        title: "Global Network",
        meta: "6 regions",
        description: "Multi-region deployment with edge computing",
        icon: <Globe className="w-4 h-4 text-sky-500" />,
        status: "Beta",
        tags: ["Infrastructure", "Edge"],
    },
];

function BentoGrid({ items = itemsSample }: BentoGridProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 max-w-6xl mx-auto">
            {items.map((item, index) => {
                const gridItem = (
                    <div
                        key={index}
                        onClick={item.onClick}
                        className={cn(
                            "group relative p-4 rounded-xl overflow-hidden transition-all duration-300",
                            item.isCTA 
                                ? "border border-emerald-200/30 dark:border-emerald-400/10 bg-gradient-to-br from-emerald-50/40 via-white to-green-50/20 dark:from-emerald-950/15 dark:via-black dark:to-green-950/10"
                                : "border border-gray-100/80 dark:border-white/10 bg-white dark:bg-black",
                            item.isCTA
                                ? "hover:shadow-[0_8px_30px_rgba(16,185,129,0.12)] dark:hover:shadow-[0_8px_30px_rgba(16,185,129,0.25)]"
                                : "hover:shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:hover:shadow-[0_2px_12px_rgba(255,255,255,0.03)]",
                            "hover:-translate-y-0.5 will-change-transform",
                            item.colSpan || "col-span-1",
                            item.colSpan === 2 ? "md:col-span-2" : "",
                            item.onClick ? "cursor-pointer" : "",
                            {
                                "shadow-[0_2px_12px_rgba(0,0,0,0.03)] -translate-y-0.5":
                                    item.hasPersistentHover && !item.isCTA,
                                "dark:shadow-[0_2px_12px_rgba(255,255,255,0.03)]":
                                    item.hasPersistentHover && !item.isCTA,
                                "shadow-[0_8px_30px_rgba(16,185,129,0.12)] -translate-y-0.5":
                                    item.hasPersistentHover && item.isCTA,
                                "dark:shadow-[0_8px_30px_rgba(16,185,129,0.25)]":
                                    item.hasPersistentHover && item.isCTA,
                            }
                        )}
                    >
                        <div
                            className={`absolute inset-0 ${
                                item.hasPersistentHover
                                    ? "opacity-100"
                                    : "opacity-0 group-hover:opacity-100"
                            } transition-opacity duration-300`}
                        >
                            {item.isCTA ? (
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.01)_1px,transparent_1px)] dark:bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.04)_1px,transparent_1px)] bg-[length:6px_6px]" />
                            ) : (
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[length:4px_4px]" />
                            )}
                        </div>

                        <div className="relative flex flex-col space-y-3">
                            <div className="flex items-center justify-between">
                                <div className={cn(
                                    "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300",
                                    item.isCTA 
                                        ? "bg-emerald-100/30 dark:bg-emerald-900/15 group-hover:bg-gradient-to-br group-hover:from-emerald-200/40 group-hover:to-green-200/30 dark:group-hover:from-emerald-800/25 dark:group-hover:to-green-800/20"
                                        : "bg-black/5 dark:bg-white/10 group-hover:bg-gradient-to-br"
                                )}>
                                    {item.icon}
                                </div>
                                <span
                                    className={cn(
                                        "text-xs font-medium px-2 py-1 rounded-lg backdrop-blur-sm transition-colors duration-300",
                                        item.isCTA
                                            ? "bg-emerald-100/30 dark:bg-emerald-900/15 text-emerald-700 dark:text-emerald-300 group-hover:bg-emerald-200/40 dark:group-hover:bg-emerald-800/25"
                                            : "bg-black/5 dark:bg-white/10 text-gray-600 dark:text-gray-300 group-hover:bg-black/10 dark:group-hover:bg-white/20"
                                    )}
                                >
                                    {item.status || "Active"}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-medium text-gray-900 dark:text-gray-100 tracking-tight text-[15px]">
                                    {item.title}
                                    <span className="ml-2 text-xs text-gray-500 dark:text-gray-400 font-normal">
                                        {item.meta}
                                    </span>
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-300 leading-snug font-[425]">
                                    {item.description}
                                </p>
                            </div>

                            <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                                    {item.tags?.map((tag, i) => (
                                        <span
                                            key={i}
                                            className="px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 backdrop-blur-sm transition-all duration-200 hover:bg-black/10 dark:hover:bg-white/20"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                                <span className="text-xs text-gray-500 dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {item.cta || "Explore →"}
                                </span>
                            </div>
                        </div>

                        <div
                            className={cn(
                                "absolute inset-0 -z-10 rounded-xl p-px transition-opacity duration-300",
                                item.isCTA
                                    ? "bg-gradient-to-br from-emerald-200/30 via-emerald-300/20 to-green-200/30 dark:from-emerald-400/15 dark:via-emerald-500/10 dark:to-green-400/15"
                                    : "bg-gradient-to-br from-transparent via-gray-100/50 to-transparent dark:via-white/10",
                                item.hasPersistentHover
                                    ? "opacity-100"
                                    : "opacity-0 group-hover:opacity-100"
                            )}
                        />
                    </div>
                );

                // Wrap with tooltip if tooltip content exists
                return item.tooltip ? (
                    <Tooltip 
                        key={index}
                        content={item.tooltip}
                        position="top"
                        variant="dark"
                        delay={300}
                        className="backdrop-blur-sm"
                    >
                        {gridItem}
                    </Tooltip>
                ) : (
                    gridItem
                );
            })}
        </div>
    );
}

export { BentoGrid };
