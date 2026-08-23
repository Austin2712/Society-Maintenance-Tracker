"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnalyticsData, ComplaintWithRelations } from "@/types";
import { AnalyticsCharts } from "@/components/admin/AnalyticsCharts";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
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
  Flame,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { formatShortDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<ComplaintWithRelations[]>([]);
  const [overdueComplaints, setOverdueComplaints] = useState<ComplaintWithRelations[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, complaintsRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/complaints"),
      ]);

      if (analyticsRes.ok) {
        const data = await analyticsRes.json();
        setAnalytics(data.analytics);
      }

      if (complaintsRes.ok) {
        const data = await complaintsRes.json();
        const all: ComplaintWithRelations[] = data.complaints || [];
        setRecentComplaints(all.slice(0, 5));
        setOverdueComplaints(all.filter((c) => c.isOverdue));
      }
    } catch (e) {
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Real-time synchronization on any background database change
  useRealtimeSync({
    onSync: fetchDashboardData,
    filterTypes: ["complaint:*", "notice:*", "emergency:sos", "settings:*"],
  });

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

  const activeWorkload = (analytics?.openComplaints || 0) + (analytics?.inProgressComplaints || 0);
  const totalUnits = (analytics as any)?.totalResidents ? `${(analytics as any).totalResidents} Units` : "12 Units";
  const totalSpendFormatted = (analytics as any)?.totalSpend
    ? `$${Number((analytics as any).totalSpend).toLocaleString()}`
    : "$4,250";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Overdue Alert Banner */}
      {overdueComplaints.length > 0 && (
        <div className="p-4 rounded-3xl border border-paper-red/30 dark:border-paper-red/40 bg-surface shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-paper-softRed dark:bg-[#281615] flex items-center justify-center text-paper-red shrink-0">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-paper-black300 dark:text-white">
                {overdueComplaints.length} Overdue Maintenance Issues Requiring Action
              </h3>
              <p className="text-xs text-paper-grey200 font-medium">
                These complaints have exceeded the society 3-day resolution threshold.
              </p>
            </div>
          </div>

          <Link
            href="/admin/complaints?overdue=true"
            className="px-4 py-2 rounded-full bg-brand-army hover:bg-brand-armyDark text-white font-semibold text-xs flex items-center gap-1.5 transition shadow-sm shrink-0"
          >
            <span>Triage Overdue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Top 3 KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Total Units / Property */}
        <div className="bg-surface rounded-3xl p-6 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E6EFEA] dark:bg-[#1A2E22] flex items-center justify-center text-brand-army dark:text-brand-soft">
                <Home className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-paper-black300 dark:text-white">Total Society Units</span>
            </div>
            <button className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-3xl font-extrabold text-paper-black300 dark:text-white tracking-tight font-sans">
              {totalUnits}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF5EC] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold text-[11px]">
                <TrendingUp className="w-3 h-3" />
                100%
              </span>
              <span className="text-paper-grey200 font-medium">Active residential occupancy</span>
            </div>
          </div>
        </div>

        {/* Card 2: Active Workload */}
        <div className="bg-surface rounded-3xl p-6 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F0F6F7] dark:bg-[#18282A] flex items-center justify-center text-brand-dark dark:text-brand-soft">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-paper-black300 dark:text-white">Active Workload</span>
            </div>
            <button className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-3xl font-extrabold text-paper-black300 dark:text-white tracking-tight font-sans">
              {activeWorkload}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF5EC] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold text-[11px]">
                <TrendingUp className="w-3 h-3" />
                {analytics?.resolvedComplaints || 0} Resolved
              </span>
              <span className="text-paper-grey200 font-medium">
                {analytics?.overdueComplaints || 0} overdue SLA
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Total Spend / Resolution Rate */}
        <div className="bg-surface rounded-3xl p-6 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FDF7EE] dark:bg-[#251F14] flex items-center justify-center text-paper-beige300">
                <Coins className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-paper-black300 dark:text-white">Facility Budget & SLA</span>
            </div>
            <button className="text-paper-grey200 hover:text-paper-black300 dark:hover:text-white p-1">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-3xl font-extrabold text-paper-black300 dark:text-white tracking-tight font-sans">
              {totalSpendFormatted}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF5EC] dark:bg-[#1E2E25] text-brand-army dark:text-brand-soft font-bold text-[11px]">
                <TrendingUp className="w-3 h-3" />
                {analytics?.resolutionRate ? `${analytics.resolutionRate}%` : "0%"}
              </span>
              <span className="text-paper-grey200 font-medium">SLA Resolution Rate</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row Charts */}
      {analytics && <AnalyticsCharts data={analytics} />}

      {/* Bottom Section Grid: Live Work Orders & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card: Live Spend & Financial Work Orders */}
        <div className="bg-surface rounded-3xl p-6 sm:p-7 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-paper-black300 dark:text-white">Live Maintenance Expenses</h3>
            <Link
              href="/admin/complaints"
              className="text-xs font-semibold text-paper-grey200 hover:text-paper-black300 dark:hover:text-white transition"
            >
              See All
            </Link>
          </div>

          <div className="space-y-3.5">
            {recentComplaints.length === 0 ? (
              <div className="p-8 text-center text-xs text-paper-grey200 font-mono">
                No maintenance work orders logged yet.
              </div>
            ) : (
              recentComplaints.slice(0, 3).map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-canvas dark:hover:bg-[#1E2E25] transition">
                  <div className="flex items-center gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 ${getCategoryBg(c.category)}`}>
                      {getCategoryIcon(c.category)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-paper-black300 dark:text-white line-clamp-1">
                        {c.category} Work Order &bull; Flat {c.resident?.flatNumber || "A-402"}
                      </h4>
                      <p className="text-[11px] text-paper-grey200 font-medium mt-0.5">
                        {formatShortDate(c.createdAt)} &bull; {c.assignedTechnicianName || "Pending Vendor"}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-paper-black300 dark:text-white font-mono">
                    {c.estimatedCost ? `$${c.estimatedCost.toFixed(0)}` : "$0"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Card: Live Maintenance Requests */}
        <div className="bg-surface rounded-3xl p-6 sm:p-7 shadow-card border border-[#D5DFD7] dark:border-[#283C2F] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-paper-black300 dark:text-white">Active Complaints Feed</h3>
            <Link
              href="/admin/complaints"
              className="text-xs font-semibold text-paper-grey200 hover:text-paper-black300 dark:hover:text-white transition"
            >
              See All
            </Link>
          </div>

          <div className="space-y-3.5">
            {recentComplaints.length === 0 ? (
              <div className="p-8 text-center text-xs text-paper-grey200 font-mono">
                No active complaints reported.
              </div>
            ) : (
              recentComplaints.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-4 p-2.5 rounded-2xl hover:bg-canvas dark:hover:bg-[#1E2E25] transition"
                >
                  {/* Left Column: Icon + Category + Flat */}
                  <div className="flex items-center gap-3 min-w-[170px]">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 ${getCategoryBg(
                        c.category
                      )}`}
                    >
                      {getCategoryIcon(c.category)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-paper-black300 dark:text-white">
                        {c.category} | {c.resident?.flatNumber || "A-402"}
                      </h4>
                      <p className="text-[11px] text-paper-grey200 font-mono mt-0.5">
                        Ref: #{c.id.slice(0, 6).toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {/* Middle Column: Issue Description */}
                  <div className="hidden sm:block flex-1 text-xs font-medium text-paper-black300 dark:text-white text-left line-clamp-1">
                    {c.title}
                  </div>

                  {/* Right Column: Status / Assignee */}
                  <div className="flex items-center gap-2.5 shrink-0 min-w-[110px] justify-end">
                    <div className="w-8 h-8 rounded-full bg-brand-army dark:bg-brand-soft text-white dark:text-paper-black300 flex items-center justify-center text-xs font-bold font-mono">
                      {(c.assignedTechnicianName || c.resident?.name || "U")[0].toUpperCase()}
                    </div>
                    <span className="text-xs font-bold text-paper-black300 dark:text-white truncate max-w-[90px]">
                      {c.assignedTechnicianName ? c.assignedTechnicianName.split(" ")[0] : c.resident?.name.split(" ")[0]}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
