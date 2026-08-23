import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { sendEmail, getComplaintResolvedEmail } from "@/lib/email";
import { broadcastRealtimeEvent } from "@/lib/realtime";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  otp: z.string().length(4, "OTP must be 4 digits"),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await requireAuth(req, ["ADMIN", "RESIDENT"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { id } = params;
    const body = await req.json();
    const validated = verifySchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json({ error: "Invalid 4-digit OTP" }, { status: 400 });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: { resident: true },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    if (!complaint.completionOtp) {
      return NextResponse.json({ error: "No completion OTP was generated for this issue" }, { status: 400 });
    }

    if (complaint.completionOtp !== validated.data.otp.trim()) {
      return NextResponse.json({ error: "Incorrect OTP. Verification failed." }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const c = await tx.complaint.update({
        where: { id },
        data: {
          status: "RESOLVED",
          isOtpVerified: true,
          resolvedAt: new Date(),
          isOverdue: false,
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
          previousStatus: complaint.status,
          newStatus: "RESOLVED",
          note: `Resolved & verified via 4-digit resident OTP by ${authResult.user!.name}.`,
        },
      });

      return c;
    });

    // Send Resolution Confirmation Email to Resident
    if (complaint.resident?.email) {
      sendEmail({
        to: complaint.resident.email,
        subject: `[Resolved] #${complaint.id.slice(0, 8).toUpperCase()} - ${complaint.title} Completed & Closed`,
        html: getComplaintResolvedEmail({
          residentName: complaint.resident.name,
          complaintId: complaint.id,
          title: complaint.title,
          technicianName: complaint.assignedTechnicianName || undefined,
          isOtpVerified: true,
        }),
      });
    }

    // Broadcast realtime event
    broadcastRealtimeEvent("complaint:resolved", {
      complaintId: updated.id,
      title: updated.title,
      isOtpVerified: true,
    });

    return NextResponse.json({ success: true, message: "Work verified & ticket closed!", complaint: updated });
  } catch (error: any) {
    console.error("[Verify OTP API] Error:", error);
    return NextResponse.json({ error: "Failed to verify completion OTP" }, { status: 500 });
  }
}
