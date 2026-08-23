import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { CATEGORIES, Priority } from "@/types";
import { syncOverdueComplaints } from "@/lib/sla";
import { sendEmail, getComplaintCreatedEmail } from "@/lib/email";
import { broadcastRealtimeEvent } from "@/lib/realtime";

export const dynamic = "force-dynamic";

const createComplaintSchema = z.object({
  category: z.string().min(1, "Category is required"),
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().min(5, "Description must be at least 5 characters"),
  photoUrl: z.string().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"] as const).default("MEDIUM"),
});

// GET: Fetch complaints (filtered by role and query params)
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    // Sync overdue complaints dynamically before fetching
    await syncOverdueComplaints();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const priority = searchParams.get("priority");
    const isOverdue = searchParams.get("overdue");
    const search = searchParams.get("search");

    const where: any = {};

    // Role-based scoping: Residents only view their own complaints
    if (authResult.user.role === "RESIDENT") {
      where.residentId = authResult.user.id;
    }

    if (status && status !== "ALL") where.status = status;
    if (category && category !== "ALL") where.category = category;
    if (priority && priority !== "ALL") where.priority = priority;
    if (isOverdue === "true") where.isOverdue = true;

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
        { resident: { name: { contains: search, mode: "insensitive" } } },
        { resident: { flatNumber: { contains: search, mode: "insensitive" } } },
      ];
    }

    const complaints = await prisma.complaint.findMany({
      where,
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
      // Admins: Surface overdue items first, then by priority/recency
      orderBy: [
        { isOverdue: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({ complaints });
  } catch (error: any) {
    console.error("[Complaints GET] Error:", error);
    return NextResponse.json({ error: "Failed to fetch complaints" }, { status: 500 });
  }
}

// POST: Create a new complaint (Resident / Admin)
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuth(req, ["RESIDENT", "ADMIN"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const body = await req.json();
    const validated = createComplaintSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid input data" },
        { status: 400 }
      );
    }

    const { category, title, description, photoUrl, priority } = validated.data;

    // Create complaint in transaction with initial audit history
    const complaint = await prisma.$transaction(async (tx) => {
      const newComplaint = await tx.complaint.create({
        data: {
          residentId: authResult.user!.id,
          category,
          title,
          description,
          photoUrl: photoUrl || null,
          priority,
          status: "OPEN",
          isOverdue: false,
        },
        include: {
          resident: true,
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId: newComplaint.id,
          actorId: authResult.user!.id,
          previousStatus: null,
          newStatus: "OPEN",
          note: "Ticket initiated by resident",
        },
      });

      return newComplaint;
    });

    // Send confirmation email to resident
    if (authResult.user.email) {
      sendEmail({
        to: authResult.user.email,
        subject: `[Received] #${complaint.id.slice(0, 8)} - ${title}`,
        html: getComplaintCreatedEmail({
          residentName: authResult.user.name,
          complaintId: complaint.id,
          title: complaint.title,
          category: complaint.category,
          priority: complaint.priority,
        }),
      }).catch((err) => console.warn("[Email error]:", err));
    }

    // Broadcast realtime event to all connected dashboards
    if (title.startsWith("🚨 EMERGENCY SOS")) {
      broadcastRealtimeEvent("emergency:sos", {
        complaintId: complaint.id,
        title: complaint.title,
        description: complaint.description,
        residentName: authResult.user.name,
        flatNumber: authResult.user.flatNumber,
      });
    } else {
      broadcastRealtimeEvent("complaint:created", {
        complaintId: complaint.id,
        category: complaint.category,
        title: complaint.title,
        residentId: authResult.user.id,
      });
    }

    return NextResponse.json({ success: true, complaint }, { status: 201 });
  } catch (error: any) {
    console.error("[Complaints POST] Error:", error);
    return NextResponse.json({ error: "Failed to create complaint" }, { status: 500 });
  }
}
