import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { getSocietyConfig, syncOverdueComplaints } from "@/lib/sla";
import { broadcastRealtimeEvent } from "@/lib/realtime";

export const dynamic = "force-dynamic";

const updateSettingsSchema = z.object({
  societyName: z.string().min(2).optional(),
  overdueThresholdDays: z.number().int().min(1).max(30).optional(),
  autoEmailNotifications: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const config = await getSocietyConfig();
    return NextResponse.json({ config });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to load society config" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireAuth(req, ["ADMIN"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const body = await req.json();
    const validated = updateSettingsSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid settings payload" },
        { status: 400 }
      );
    }

    const updated = await prisma.societyConfig.upsert({
      where: { id: "default-config" },
      update: {
        ...validated.data,
        updatedAt: new Date(),
      },
      create: {
        id: "default-config",
        societyName: validated.data.societyName || "CivicSync Grand Residencies",
        overdueThresholdDays: validated.data.overdueThresholdDays ?? 3,
        autoEmailNotifications: validated.data.autoEmailNotifications ?? true,
      },
    });

    // Re-evaluate overdue statuses immediately with new threshold
    await syncOverdueComplaints();

    broadcastRealtimeEvent("settings:updated", { config: updated });

    return NextResponse.json({ success: true, config: updated });
  } catch (error: any) {
    console.error("[Settings PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
