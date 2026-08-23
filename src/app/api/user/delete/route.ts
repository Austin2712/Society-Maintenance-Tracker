import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, clearSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (!authResult.user) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const userId = authResult.user.id;
    const userEmail = authResult.user.email;

    // 1. Delete associated complaint histories
    await prisma.complaintHistory.deleteMany({
      where: {
        OR: [
          { actorId: userId },
          { complaint: { residentId: userId } },
        ],
      },
    });

    // 2. Delete associated complaints
    await prisma.complaint.deleteMany({
      where: { residentId: userId },
    });

    // 3. Delete admin notices if any
    await prisma.notice.deleteMany({
      where: { adminId: userId },
    });

    // 4. Delete login verification records
    await prisma.loginVerification.deleteMany({
      where: {
        OR: [
          { userId },
          { email: userEmail },
        ],
      },
    });

    // 5. Delete user from database
    await prisma.user.delete({
      where: { id: userId },
    });

    const response = NextResponse.json({
      success: true,
      message: "Your CivicSync account and all associated records have been permanently deleted.",
    });

    return clearSessionCookie(response);
  } catch (error: any) {
    console.error("[Delete Account API] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete account. Please try again or contact support." },
      { status: 500 }
    );
  }
}
