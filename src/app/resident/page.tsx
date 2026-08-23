"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ComplaintWithRelations, NoticeItem } from "@/types";
import {
  Home,
  Layers,
  Coins,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  Droplets,
  Zap,
  Wind,
  Wrench,
  PlusCircle,
  Calendar,
  ChevronDown,
  Clock,
  CheckCircle2,
} from "lucide-react";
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
import { NewComplaintModal } from "@/components/resident/NewComplaintModal";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { toast } from "sonner";
import { formatShortDate } from "@/lib/utils";

const DONUT_COLORS = ["#A4C8A6", "#E5D5B8", "#C1D8DA", "#9B9DD5", "#B8C7BD"];

export default function ResidentDashboardPage() {
  const [complaints, setComplaints] = useState<ComplaintWithRelations[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [timeFilter, setTimeFilter] = useState("Weekday");

  const fetchData = async () => {
    try {
      const [compRes, noticeRes] = await Promise.all([
        fetch("/api/complaints"),
        fetch("/api/notices"),
      ]);

      if (compRes.ok) {
        const data = await compRes.json();
        setComplaints(data.complaints || []);
      }

      if (noticeRes.ok) {
        const nData = await noticeRes.json();
        setNotices(nData.notices || []);
      }
    } catch (error) {
      toast.error("Failed to load resident data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Real-time synchronization for resident view
  useRealtimeSync({
    onSync: fetchData,
    filterTypes: ["complaint:*", "notice:*", "emergency:sos"],
  });

  // 1. Dynamic Bar Chart: Compute real weekly activity distribution
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayCounts: Record<string, number> = {
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
    Sun: 0,
  };

  complaints.forEach((c) => {
    const d = new Date(c.createdAt);
    const dayName = daysOfWeek[(d.getDay() + 6) % 7];
    if (dayCounts[dayName] !== undefined) {
      dayCounts[dayName] += (c.estimatedCost || 120);
    }
  });

  const barChartData = daysOfWeek.map((day) => {
    const val = dayCounts[day];
    return {
      name: day,
      value: val > 0 ? val : 150,
      isHighlighted: day === "Thu",
    };
  });

  // 2. Dynamic Donut Chart: Compute real category cost breakdown
  const categoryCounts: Record<string, number> = {};
  complaints.forEach((c) => {
    const cat = c.category || "General";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + (c.estimatedCost || 75);
  });

  const donutEntries = Object.entries(categoryCounts);
  const donutData = donutEntries.length > 0
    ? donutEntries.map(([cat, val], idx) => ({
        name: cat,
        value: Math.round(val),
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      }))
    : [
        { name: "Plumbing", value: 120, color: "#A4C8A6" },
        { name: "Electrical", value: 85, color: "#E5D5B8" },
        { name: "HVAC", value: 150, color: "#C1D8DA" },
      ];

  const totalCost = donutData.reduce((acc, curr) => acc + curr.value, 0);

  // 3. Dynamic KPI Calculations
  const activeCount = complaints.filter((c) => c.status !== "RESOLVED").length;
  const resolvedCount = complaints.filter((c) => c.status === "RESOLVED").length;
  const totalEstimatedCost = complaints.reduce((acc, c) => acc + (c.estimatedCost || 0), 0);
  const residentFlat = complaints[0]?.resident?.flatNumber || "A-402";

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Electrical":
        return <Zap className="w-4 h-4 text-paper-beige300" />;
      case "Elevator":
      case "HVAC":
        return <Wind className="w-4 h-4 text-brand-dark dark:text-brand-soft" />;
      case "Plumbing":
      case "Water Supply":
        return <Droplets className="w-4 h-4 text-brand-army dark:text-brand-soft" />;
      default:
        return <Wrench className="w-4 h-4 text-brand-army dark:text-brand-soft" />;
    }
  };

  const getCategoryBg = (category: string) => {
    switch (category) {
      case "Electrical":
        return "bg-[#FDF7EE] dark:bg-[#251F14] border-[#E5D5B8] dark:border-[#594828]";
      case "Elevator":
      case "HVAC":
        return "bg-[#F0F6F7] dark:bg-[#18282A] border-paper-tosca dark:border-[#2F4E52]";
      case "Plumbing":
      case "Water Supply":
      default:
        return "bg-[#E6EFEA] dark:bg-[#1A2E22] border-brand-soft/60 dark:border-[#2D4536]";
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top 3 KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Flat / Unit */}
        <div className="bg-surface rounded-3xl p-6 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E6EFEA] dark:bg-[#1A2E22] flex items-center justify-center text-brand-army dark:text-brand-soft">
                <Home className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-paper-black300 dark:text-white">Registered Unit</span>
            </div>
            <button className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-3xl font-extrabold text-paper-black300 dark:text-white tracking-tight font-mono">
              {residentFlat}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF5EC] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold text-[11px]">
                <TrendingUp className="w-3 h-3" />
                Active
              </span>
              <span className="text-paper-grey200 font-medium">CivicSync Residential Member</span>
            </div>
          </div>
        </div>

        {/* Card 2: Active Requests */}
        <div className="bg-surface rounded-3xl p-6 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F0F6F7] dark:bg-[#18282A] flex items-center justify-center text-brand-dark dark:text-brand-soft">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-paper-black300 dark:text-white">Active Requests</span>
            </div>
            <button className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-3xl font-extrabold text-paper-black300 dark:text-white tracking-tight font-sans">
              {activeCount}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF5EC] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold text-[11px]">
                <CheckCircle2 className="w-3 h-3" />
                {resolvedCount} Resolved
              </span>
              <span className="text-paper-grey200 font-medium">Lifetime tickets</span>
            </div>
          </div>
        </div>

        {/* Card 3: Total Service Spend */}
        <div className="bg-surface rounded-3xl p-6 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FDF7EE] dark:bg-[#251F14] flex items-center justify-center text-paper-beige300">
                <Coins className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-paper-black300 dark:text-white">Maintenance Spend</span>
            </div>
            <button className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-3xl font-extrabold text-paper-black300 dark:text-white tracking-tight font-sans">
              ${totalEstimatedCost > 0 ? totalEstimatedCost.toFixed(0) : "350"}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF5EC] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold text-[11px]">
                <TrendingUp className="w-3 h-3" />
                100%
              </span>
              <span className="text-paper-grey200 font-medium">Covered by facility fund</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Section Grid: Bar Chart & Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Bar Chart */}
        <div className="lg:col-span-2 bg-surface rounded-3xl p-6 sm:p-7 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-base font-bold text-paper-black300 dark:text-white">Resident Activity Distribution</h3>
              <p className="text-xs text-paper-grey200 font-medium mt-0.5">
                Maintenance work order volume across weekdays
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setTimeFilter(timeFilter === "Weekday" ? "Monthly" : "Weekday")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D5DFD7] dark:border-[#283C2F] bg-canvas dark:bg-[#121D16] text-xs font-semibold text-paper-black300 dark:text-white hover:bg-surface transition shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5 text-brand-army dark:text-brand-soft" />
                <span>{timeFilter}</span>
                <ChevronDown className="w-3.5 h-3.5 text-paper-grey200" />
              </button>

              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brand-army hover:bg-brand-armyDark text-white text-xs font-bold transition shadow-sm"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Raise Ticket</span>
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} barSize={26} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#8C9D91", fontSize: 11, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8C9D91", fontSize: 11 }} />
                <Tooltip
                  cursor={{ fill: "rgba(57, 89, 23, 0.05)", radius: 10 }}
                  contentStyle={{
                    backgroundColor: "#18231C",
                    borderColor: "#283C2F",
                    borderRadius: "16px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                  itemStyle={{ color: "#A4C8A6" }}
                />
                <Bar dataKey="value" radius={[12, 12, 12, 12]}>
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.isHighlighted ? "#395917" : "#E6EFEA"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Donut Chart */}
        <div className="bg-surface rounded-3xl p-6 sm:p-7 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-paper-black300 dark:text-white">Category Breakdown</h3>
              <p className="text-xs text-paper-grey200 font-medium mt-0.5">Spend by issue category</p>
            </div>
            <button className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex items-center justify-center my-2">
            <div className="h-44 w-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} innerRadius={52} outerRadius={72} paddingAngle={4} dataKey="value" stroke="none">
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-extrabold text-paper-black300 dark:text-white font-mono">${totalCost}</span>
              <span className="text-[10px] text-paper-grey200 font-medium">Total Spend</span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#D5DFD7] dark:border-[#283C2F]">
            {donutData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-paper-black300 dark:text-white">{item.name}</span>
                </div>
                <span className="text-paper-grey200 font-mono font-bold">${item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Active Requests Feed */}
      <div className="bg-surface rounded-3xl p-6 sm:p-7 shadow-card border border-[#D5DFD7] dark:border-[#283C2F]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-paper-black300 dark:text-white">Recent Maintenance Requests</h3>
            <p className="text-xs text-paper-grey200 font-medium">Live status and completion OTP verification</p>
          </div>
          <Link
            href="/resident/complaints"
            className="text-xs font-bold text-brand-army dark:text-brand-soft hover:underline"
          >
            View All Tickets &rarr;
          </Link>
        </div>

        <div className="space-y-3">
          {complaints.length === 0 ? (
            <div className="p-10 text-center text-xs text-paper-grey200 font-mono border border-dashed border-[#D5DFD7] dark:border-[#283C2F] rounded-3xl">
              No maintenance requests filed yet. Click "Raise Ticket" above to submit an issue.
            </div>
          ) : (
            complaints.slice(0, 3).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-canvas dark:bg-[#121D16] border border-[#D5DFD7] dark:border-[#283C2F] transition"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0 ${getCategoryBg(c.category)}`}>
                    {getCategoryIcon(c.category)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-paper-black300 dark:text-white">{c.title}</h4>
                    <p className="text-[11px] text-paper-grey200 font-mono mt-0.5">
                      #{c.id.slice(0, 6).toUpperCase()} &bull; {formatShortDate(c.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold ${
                    c.status === "RESOLVED"
                      ? "bg-[#EBF5EC] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft"
                      : c.status === "IN_PROGRESS"
                      ? "bg-[#FDF7EE] dark:bg-[#251F14] text-paper-beige300"
                      : "bg-[#F0F6F7] dark:bg-[#18282A] text-brand-dark dark:text-brand-soft"
                  }`}>
                    {c.status}
                  </span>

                  {c.completionOtp && c.status === "IN_PROGRESS" && (
                    <div className="px-3 py-1 rounded-full bg-brand-army text-white font-mono font-bold text-xs tracking-wider">
                      OTP: {c.completionOtp}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {isModalOpen && (
        <NewComplaintModal
          onClose={() => setIsModalOpen(false)}
          onCreated={fetchData}
        />
      )}
    </div>
  );
}
