import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { sendEmail, getNoticeBroadcastEmail } from "@/lib/email";
import { broadcastRealtimeEvent } from "@/lib/realtime";

export const dynamic = "force-dynamic";

const createNoticeSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(150),
  content: z.string().min(10, "Content must be at least 10 characters"),
  isPinned: z.boolean().default(false),
  broadcastEmail: z.boolean().default(false),
});

// GET: Fetch all notices with pinned notices first, then sorted by date
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const notices = await prisma.notice.findMany({
      include: {
        admin: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: [
        { isPinned: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({ notices });
  } catch (error: any) {
    console.error("[Notices GET] Error:", error);
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}

// POST: Admin creates a notice (with optional broadcast email)
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuth(req, ["ADMIN"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const body = await req.json();
    const validated = createNoticeSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid notice payload" },
        { status: 400 }
      );
    }

    const { title, content, isPinned, broadcastEmail } = validated.data;

    const notice = await prisma.notice.create({
      data: {
        adminId: authResult.user.id,
        title,
        content,
        isPinned,
      },
      include: {
        admin: {
          select: { id: true, name: true },
        },
      },
    });

    // Broadcast email to all residents if requested or if marked important (pinned)
    if (broadcastEmail || isPinned) {
      try {
        const residents = await prisma.user.findMany({
          where: { role: "RESIDENT" },
          select: { email: true },
        });

        const emails = residents.map((r) => r.email).filter(Boolean);
        if (emails.length > 0) {
          sendEmail({
            to: emails,
            subject: `[Society Notice${isPinned ? ' - IMPORTANT' : ''}] ${title}`,
            html: getNoticeBroadcastEmail({
              title,
              content,
              adminName: authResult.user.name,
              isPinned,
            }),
          }).catch((err) => console.warn("[Notice broadcast email error]:", err));
        }
      } catch (err) {
        console.warn("[Notice email lookup failed]:", err);
      }
    }

    // Broadcast realtime event to all dashboards
    broadcastRealtimeEvent("notice:created", {
      noticeId: notice.id,
      title: notice.title,
      isPinned: notice.isPinned,
    });

    return NextResponse.json({ success: true, notice }, { status: 201 });
  } catch (error: any) {
    console.error("[Notices POST] Error:", error);
    return NextResponse.json({ error: "Failed to create notice" }, { status: 500 });
  }
}
