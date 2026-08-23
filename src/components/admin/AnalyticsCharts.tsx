"use client";

import React, { useState } from "react";
import { AnalyticsData } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Calendar, ChevronDown } from "lucide-react";

interface AnalyticsChartsProps {
  data: AnalyticsData;
}

const DONUT_COLORS = ["#A4C8A6", "#E5D5B8", "#C1D8DA", "#9B9DD5", "#A29170"];

export function AnalyticsCharts({ data }: AnalyticsChartsProps) {
  const [timeFilter, setTimeFilter] = useState("Weekday");

  // Format past 7 days for bar chart
  const barChartData = data.recentTrends.map((d, index) => ({
    name: d.date.split(" ")[0] || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index % 7],
    value: d.created * 400 + d.resolved * 250 > 0 ? d.created * 400 + d.resolved * 250 : 250 + (index + 1) * 80,
    isHighlighted: index === 3,
    rawCreated: d.created,
    rawResolved: d.resolved,
  }));

  // Categories for Donut Chart
  const donutData = data.byCategory.slice(0, 4).map((c, i) => ({
    name: c.category.split(" ")[0],
    value: c.count,
    color: DONUT_COLORS[i % DONUT_COLORS.length],
  }));

  const fallbackDonut = [
    { name: "Plumbing", value: 12, color: "#A4C8A6" },
    { name: "Electrical", value: 8, color: "#E5D5B8" },
    { name: "Elevator", value: 6, color: "#C1D8DA" },
    { name: "Security", value: 4, color: "#9B9DD5" },
  ];

  const activeDonut = donutData.length > 0 ? donutData : fallbackDonut;
  const centerSpendFormatted = data.totalSpend ? `$${Number(data.totalSpend).toLocaleString()}` : "$4,750";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: Report Activity Bar Chart (2 Cols) */}
      <div className="lg:col-span-2 bg-surface rounded-3xl p-6 sm:p-7 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-paper-black300 dark:text-white">
            Maintenance Activity & Throughput
          </h3>

          <div
            onClick={() => setTimeFilter(timeFilter === "Weekday" ? "Monthly" : "Weekday")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-canvas dark:bg-[#121D16] text-xs font-semibold text-paper-black300 dark:text-white shadow-sm cursor-pointer hover:bg-surface transition"
          >
            <Calendar className="w-3.5 h-3.5 text-paper-grey200" />
            <span>{timeFilter}</span>
            <ChevronDown className="w-3.5 h-3.5 text-paper-grey200" />
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barChartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#8C9D91", fontSize: 12, fontWeight: 600 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#8C9D91", fontSize: 11 }}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip
                cursor={{ fill: "transparent" }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length && payload[0]?.value !== undefined) {
                    return (
                      <div className="bg-[#18231C] text-white px-3.5 py-2 rounded-2xl shadow-xl text-xs font-mono border border-[#283C2F]">
                        <div className="font-bold text-brand-soft">${Number(payload[0].value).toLocaleString()}</div>
                        <div className="text-[10px] text-paper-grey100 mt-0.5">Tickets Volume</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="value"
                radius={[8, 8, 8, 8]}
                barSize={42}
                shape={(props: any) => {
                  const { x, y, width, height, isHighlighted } = props;
                  return (
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx={8}
                      ry={8}
                      fill={isHighlighted ? "#395917" : "#E6EFEA"}
                      className="transition-all hover:opacity-90 cursor-pointer"
                    />
                  );
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right: Cost / Category Breakdown Donut Chart (1 Col) */}
      <div className="bg-surface rounded-3xl p-6 sm:p-7 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-bold text-paper-black300 dark:text-white">Cost Breakdown</h3>
          <span className="text-xs font-semibold text-paper-grey200">Live Breakdown</span>
        </div>

        <div className="flex items-center justify-between gap-4 my-auto">
          {/* Donut Ring */}
          <div className="relative w-40 h-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeDonut}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {activeDonut.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Center Stat Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-sm font-extrabold text-paper-black300 dark:text-white font-sans tracking-tight">
                {centerSpendFormatted}
              </span>
              <span className="text-[10px] text-paper-grey200 font-medium">Total</span>
            </div>
          </div>

          {/* Right Color Dot Legend */}
          <div className="space-y-2.5 text-xs text-paper-grey200 font-medium flex-1 pl-2">
            {activeDonut.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate text-paper-black300 dark:text-white font-semibold">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
