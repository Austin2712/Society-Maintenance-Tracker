import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req, ["ADMIN"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const complaints = await prisma.complaint.findMany({
      include: {
        resident: {
          select: { name: true, email: true, flatNumber: true, phone: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Generate CSV Header
    const headers = [
      "Ticket Ref",
      "Resident Name",
      "Flat Number",
      "Resident Phone",
      "Category",
      "Title",
      "Priority",
      "Status",
      "Is Overdue",
      "Assigned Technician",
      "Technician Phone",
      "Rating (1-5)",
      "Resident Feedback",
      "Created At",
      "Resolved At",
    ];

    const rows = complaints.map((c) => [
      `#${c.id.slice(0, 8)}`,
      `"${(c.resident.name || "").replace(/"/g, '""')}"`,
      `"${c.resident.flatNumber || ""}"`,
      `"${c.resident.phone || ""}"`,
      `"${c.category}"`,
      `"${c.title.replace(/"/g, '""')}"`,
      c.priority,
      c.status,
      c.isOverdue ? "YES" : "NO",
      "Unassigned",
      "",
      c.rating || "N/A",
      `"${(c.feedback || "").replace(/"/g, '""')}"`,
      new Date(c.createdAt).toISOString(),
      c.resolvedAt ? new Date(c.resolvedAt).toISOString() : "Pending",
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="Society-Maintenance-Report-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error: any) {
    console.error("[Export Report API] Error:", error);
    return NextResponse.json({ error: "Failed to export report" }, { status: 500 });
  }
}
