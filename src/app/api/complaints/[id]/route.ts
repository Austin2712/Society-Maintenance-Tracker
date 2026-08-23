import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { sendEmail, getStatusChangedEmail } from "@/lib/email";
import { broadcastRealtimeEvent } from "@/lib/realtime";

const updateComplaintSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  note: z.string().optional().nullable(),
});

// GET: Single complaint with full audit trail and resident details
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await requireAuth(req);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { id } = params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        resident: {
          select: {
            id: true,
            name: true,
            email: true,
            flatNumber: true,
            phone: true,
          },
        },
        history: {
          include: {
            actor: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            timestamp: "asc",
          },
        },
      },
    });

    if (!complaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    // Authorization: Resident can only view their own complaint
    if (authResult.user.role === "RESIDENT" && complaint.residentId !== authResult.user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    return NextResponse.json({ complaint });
  } catch (error: any) {
    console.error("[Complaint GET single] Error:", error);
    return NextResponse.json({ error: "Failed to fetch complaint details" }, { status: 500 });
  }
}

// PATCH: Admin updates status and/or priority with mandatory audit logging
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
    const validated = updateComplaintSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const { status: newStatus, priority: newPriority, note } = validated.data;

    const existingComplaint = await prisma.complaint.findUnique({
      where: { id },
      include: { resident: true },
    });

    if (!existingComplaint) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    const isStatusChanging = newStatus && newStatus !== existingComplaint.status;
    const isPriorityChanging = newPriority && newPriority !== existingComplaint.priority;

    if (!isStatusChanging && !isPriorityChanging && !note) {
      return NextResponse.json({ message: "No changes specified", complaint: existingComplaint });
    }

    // Execute atomic transaction for status update + history audit entry
    const updatedComplaint = await prisma.$transaction(async (tx) => {
      const updateData: any = {
        updatedAt: new Date(),
      };

      if (newPriority) updateData.priority = newPriority;

      if (newStatus) {
        updateData.status = newStatus;
        if (newStatus === "RESOLVED") {
          updateData.resolvedAt = new Date();
          updateData.isOverdue = false; // Resolved issues are not overdue
        } else {
          updateData.resolvedAt = null;
        }
      }

      const updated = await tx.complaint.update({
        where: { id },
        data: updateData,
        include: {
          resident: true,
          history: {
            include: {
              actor: {
                select: { id: true, name: true, role: true },
              },
            },
            orderBy: { timestamp: "asc" },
          },
        },
      });

      // Record audit history entry
      await tx.complaintHistory.create({
        data: {
          complaintId: id,
          actorId: authResult.user!.id,
          previousStatus: existingComplaint.status,
          newStatus: newStatus || existingComplaint.status,
          note: note || (isPriorityChanging ? `Priority changed to ${newPriority}` : `Status updated to ${newStatus}`),
        },
      });

      return updated;
    });

    // Send email notification to resident on status change
    if (isStatusChanging && updatedComplaint.resident.email) {
      sendEmail({
        to: updatedComplaint.resident.email,
        subject: `[Status Update: ${newStatus}] #${updatedComplaint.id.slice(0, 8)} - ${updatedComplaint.title}`,
        html: getStatusChangedEmail({
          residentName: updatedComplaint.resident.name,
          complaintId: updatedComplaint.id,
          title: updatedComplaint.title,
          previousStatus: existingComplaint.status,
          newStatus: newStatus!,
          note: note,
          actorName: authResult.user.name,
        }),
      }).catch((err) => console.warn("[Email error]:", err));
    }

    // Broadcast realtime event
    broadcastRealtimeEvent("complaint:updated", {
      complaintId: updatedComplaint.id,
      status: updatedComplaint.status,
      priority: updatedComplaint.priority,
    });

    return NextResponse.json({ success: true, complaint: updatedComplaint });
  } catch (error: any) {
    console.error("[Complaint PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update complaint" }, { status: 500 });
  }
}
