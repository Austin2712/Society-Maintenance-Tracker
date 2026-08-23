import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { broadcastRealtimeEvent } from "@/lib/realtime";

const actionSchema = z.object({
  action: z.enum(["RATING", "REOPEN"]),
  rating: z.number().int().min(1).max(5).optional(),
  feedback: z.string().optional(),
  reopenReason: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await requireAuth(req, ["RESIDENT"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { id } = params;
    const body = await req.json();
    const validated = actionSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    if (complaint.residentId !== authResult.user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (complaint.status !== "RESOLVED") {
      return NextResponse.json({ error: "Only resolved complaints can be rated or reopened" }, { status: 400 });
    }

    const { action, rating, feedback, reopenReason } = validated.data;

    if (action === "RATING") {
      if (!rating) {
        return NextResponse.json({ error: "Rating between 1 and 5 is required" }, { status: 400 });
      }

      const updated = await prisma.complaint.update({
        where: { id },
        data: {
          rating,
          feedback: feedback || null,
        },
      });

      broadcastRealtimeEvent("complaint:updated", {
        complaintId: updated.id,
        rating: updated.rating,
      });

      return NextResponse.json({ success: true, message: "Feedback submitted", complaint: updated });
    }

    if (action === "REOPEN") {
      // Reopen SLA: within 48 hours of resolution
      const resolvedAt = complaint.resolvedAt ? new Date(complaint.resolvedAt).getTime() : 0;
      const now = Date.now();
      const hoursSinceResolved = (now - resolvedAt) / (1000 * 60 * 60);

      if (resolvedAt > 0 && hoursSinceResolved > 48) {
        return NextResponse.json(
          { error: "Reopen SLA expired (allowed within 48 hours of resolution). Please file a new complaint." },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        const c = await tx.complaint.update({
          where: { id },
          data: {
            status: "OPEN",
            reopenedAt: new Date(),
            resolvedAt: null,
            isOverdue: false,
          },
        });

        await tx.complaintHistory.create({
          data: {
            complaintId: id,
            actorId: authResult.user!.id,
            previousStatus: "RESOLVED",
            newStatus: "OPEN",
            note: `Reopened by resident: ${reopenReason || "Issue persists after resolution."}`,
          },
        });

        return c;
      });

      broadcastRealtimeEvent("complaint:updated", {
        complaintId: updated.id,
        status: updated.status,
        reopened: true,
      });

      return NextResponse.json({ success: true, message: "Complaint reopened", complaint: updated });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("[Complaint Reopen API] Error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
