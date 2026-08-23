import { NextRequest, NextResponse } from "next/server";
import { syncOverdueComplaints } from "@/lib/sla";

export const dynamic = "force-dynamic";

// Can be triggered by Vercel Cron or manual scheduled webhook
export async function GET(req: NextRequest) {
  try {
    const updatedCount = await syncOverdueComplaints();
    return NextResponse.json({
      success: true,
      message: `SLA Evaluation Complete. ${updatedCount} complaints updated.`,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[Cron Overdue] Error:", error);
    return NextResponse.json({ error: "Failed to evaluate overdue items" }, { status: 500 });
  }
}
