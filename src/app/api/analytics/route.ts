import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { syncOverdueComplaints } from "@/lib/sla";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req, ["ADMIN", "RESIDENT"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    await syncOverdueComplaints();

    const [complaints, totalResidents] = await Promise.all([
      prisma.complaint.findMany({
        select: {
          id: true,
          category: true,
          status: true,
          priority: true,
          isOverdue: true,
          rating: true,
          estimatedCost: true,
          createdAt: true,
          resolvedAt: true,
        },
      }),
      prisma.user.count({ where: { role: "RESIDENT" } }),
    ]);

    const totalComplaints = complaints.length;
    const openComplaints = complaints.filter((c) => c.status === "OPEN").length;
    const inProgressComplaints = complaints.filter((c) => c.status === "IN_PROGRESS").length;
    const resolvedComplaints = complaints.filter((c) => c.status === "RESOLVED").length;
    const overdueComplaints = complaints.filter((c) => c.isOverdue).length;

    const resolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;
    const totalSpend = complaints.reduce((acc, c) => acc + (c.estimatedCost || 0), 0);

    // Calculate Average Resolution Time (in Days)
    const resolvedItemsWithTimes = complaints.filter(
      (c) => c.status === "RESOLVED" && c.resolvedAt
    );
    let averageResolutionDays = 0;
    if (resolvedItemsWithTimes.length > 0) {
      const totalResolutionMs = resolvedItemsWithTimes.reduce((acc, c) => {
        const diff = new Date(c.resolvedAt!).getTime() - new Date(c.createdAt).getTime();
        return acc + Math.max(0, diff);
      }, 0);
      averageResolutionDays = Number(
        (totalResolutionMs / (resolvedItemsWithTimes.length * 1000 * 60 * 60 * 24)).toFixed(1)
      );
    }

    // Complaints by Category
    const categoryMap: Record<string, { count: number; overdueCount: number; totalCost: number }> = {};
    complaints.forEach((c) => {
      if (!categoryMap[c.category]) {
        categoryMap[c.category] = { count: 0, overdueCount: 0, totalCost: 0 };
      }
      categoryMap[c.category].count += 1;
      categoryMap[c.category].totalCost += c.estimatedCost || 0;
      if (c.isOverdue) {
        categoryMap[c.category].overdueCount += 1;
      }
    });

    const byCategory = Object.entries(categoryMap).map(([category, data]) => ({
      category,
      count: data.count,
      overdueCount: data.overdueCount,
      totalCost: data.totalCost,
    }));

    // Complaints by Priority
    const priorityMap: Record<string, number> = { HIGH: 0, MEDIUM: 0, LOW: 0 };
    complaints.forEach((c) => {
      priorityMap[c.priority] = (priorityMap[c.priority] || 0) + 1;
    });

    const byPriority = Object.entries(priorityMap).map(([priority, count]) => ({
      priority,
      count,
    }));

    // Recent 7 Days Trend
    const past7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split("T")[0];
      const createdCount = complaints.filter(
        (c) => new Date(c.createdAt).toISOString().split("T")[0] === dateStr
      ).length;
      const resolvedCount = complaints.filter(
        (c) => c.resolvedAt && new Date(c.resolvedAt).toISOString().split("T")[0] === dateStr
      ).length;
      return {
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        created: createdCount,
        resolved: resolvedCount,
      };
    });

    // Weekday activity distribution (Mon - Sun)
    const weekdayMap = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    complaints.forEach((c) => {
      const dayName = weekdayNames[new Date(c.createdAt).getDay()];
      if (dayName in weekdayMap) {
        weekdayMap[dayName as keyof typeof weekdayMap] += 1;
      }
    });

    const dailyTrends = [
      { day: "Mon", count: weekdayMap.Mon },
      { day: "Tue", count: weekdayMap.Tue },
      { day: "Wed", count: weekdayMap.Wed },
      { day: "Thu", count: weekdayMap.Thu },
      { day: "Fri", count: weekdayMap.Fri },
      { day: "Sat", count: weekdayMap.Sat },
      { day: "Sun", count: weekdayMap.Sun },
    ];

    return NextResponse.json({
      analytics: {
        totalComplaints,
        openComplaints,
        inProgressComplaints,
        resolvedComplaints,
        overdueComplaints,
        resolutionRate,
        totalSpend,
        totalResidents,
        averageResolutionDays,
        byCategory,
        byPriority,
        recentTrends: past7Days,
        dailyTrends,
      },
    });
  } catch (error: any) {
    console.error("[Analytics API] Error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
