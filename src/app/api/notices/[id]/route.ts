import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { broadcastRealtimeEvent } from "@/lib/realtime";

const updateNoticeSchema = z.object({
  title: z.string().min(3).optional(),
  content: z.string().min(10).optional(),
  isPinned: z.boolean().optional(),
});

// PATCH: Toggle pin status or edit notice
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
    const validated = updateNoticeSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const notice = await prisma.notice.update({
      where: { id },
      data: validated.data,
      include: {
        admin: {
          select: { id: true, name: true },
        },
      },
    });

    broadcastRealtimeEvent("notice:updated", { noticeId: notice.id, isPinned: notice.isPinned });

    return NextResponse.json({ success: true, notice });
  } catch (error: any) {
    console.error("[Notice PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update notice" }, { status: 500 });
  }
}

// DELETE: Remove a notice
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await requireAuth(req, ["ADMIN"]);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const { id } = params;
    await prisma.notice.delete({
      where: { id },
    });

    broadcastRealtimeEvent("notice:deleted", { noticeId: id });

    return NextResponse.json({ success: true, message: "Notice deleted" });
  } catch (error: any) {
    console.error("[Notice DELETE] Error:", error);
    return NextResponse.json({ error: "Failed to delete notice" }, { status: 500 });
  }
}
