import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { sendEmail, getTechnicianAssignedEmail } from "@/lib/email";
import { broadcastRealtimeEvent } from "@/lib/realtime";

export const dynamic = "force-dynamic";

const assignSchema = z.object({
  technicianName: z.string().min(2, "Technician name required"),
  technicianPhone: z.string().min(5, "Technician phone required"),
  estimatedCost: z.number().optional().nullable(),
  scheduledTime: z.string().optional(),
  note: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await requireAuth(req, ["ADMIN"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { id } = params;
    const body = await req.json();
    const validated = assignSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid assignment data" },
        { status: 400 }
      );
    }

    const { technicianName, technicianPhone, estimatedCost, scheduledTime, note } = validated.data;

    const existing = await prisma.complaint.findUnique({
      where: { id },
      include: { resident: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    // Generate random 4-digit completion verification OTP
    const completionOtp = Math.floor(1000 + Math.random() * 9000).toString();

    const updated = await prisma.$transaction(async (tx) => {
      const complaint = await tx.complaint.update({
        where: { id },
        data: {
          assignedTechnicianName: technicianName,
          assignedTechnicianPhone: technicianPhone,
          estimatedCost: estimatedCost || null,
          completionOtp,
          isOtpVerified: false,
          status: "IN_PROGRESS",
          updatedAt: new Date(),
        },
        include: {
          resident: true,
          history: {
            include: {
              actor: { select: { id: true, name: true, role: true } },
            },
            orderBy: { timestamp: "asc" },
          },
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId: id,
          actorId: authResult.user!.id,
          previousStatus: existing.status,
          newStatus: "IN_PROGRESS",
          note: `Assigned to technician ${technicianName} (${technicianPhone}). ${note || "Verification OTP issued."}`,
        },
      });

      return complaint;
    });

    // Send dispatch notification email to resident with 4-digit completion OTP
    if (existing.resident.email) {
      sendEmail({
        to: existing.resident.email,
        subject: `[Technician Dispatched] #${existing.id.slice(0, 8).toUpperCase()} - ${technicianName} Assigned (OTP: ${completionOtp})`,
        html: getTechnicianAssignedEmail({
          residentName: existing.resident.name,
          complaintId: existing.id,
          title: existing.title,
          technicianName,
          technicianPhone,
          scheduledTime,
          estimatedCost: estimatedCost || undefined,
          completionOtp,
        }),
      });
    }

    // Broadcast realtime event
    broadcastRealtimeEvent("complaint:assigned", {
      complaintId: updated.id,
      technicianName,
      technicianPhone,
    });

    return NextResponse.json({ success: true, complaint: updated, completionOtp });
  } catch (error: any) {
    console.error("[Assign Technician API] Error:", error);
    return NextResponse.json({ error: "Failed to assign technician" }, { status: 500 });
  }
}
