import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, setSessionCookie } from "@/lib/auth";
import { broadcastRealtimeEvent } from "@/lib/realtime";
import { UserSession } from "@/types";

export const dynamic = "force-dynamic";

// GET /api/user/profile
export async function GET() {
  try {
    const userSession = await getCurrentUser();
    if (!userSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userSession.id },
      select: {
        id: true,
        name: true,
        email: true,
        adminId: true,
        role: true,
        flatNumber: true,
        phone: true,
        avatarUrl: true,
        gender: true,
        createdAt: true,
        _count: {
          select: {
            complaints: true,
            notices: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("[Profile API Error]:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PATCH /api/user/profile
export async function PATCH(req: NextRequest) {
  try {
    const userSession = await getCurrentUser();
    if (!userSession) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, flatNumber, avatarUrl, gender } = body;

    const updatedUser = await prisma.user.update({
      where: { id: userSession.id },
      data: {
        ...(name ? { name: name.trim() } : {}),
        ...(phone !== undefined ? { phone: phone.trim() || null } : {}),
        ...(flatNumber !== undefined ? { flatNumber: flatNumber.trim() || null } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl ? avatarUrl.trim() : null } : {}),
        ...(gender !== undefined ? { gender: gender ? gender.trim() : null } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        adminId: true,
        role: true,
        flatNumber: true,
        phone: true,
        avatarUrl: true,
        gender: true,
        createdAt: true,
      },
    });

    const newSession: UserSession = {
      id: updatedUser.id,
      email: updatedUser.email,
      adminId: updatedUser.adminId,
      name: updatedUser.name,
      role: updatedUser.role,
      flatNumber: updatedUser.flatNumber,
      phone: updatedUser.phone,
      avatarUrl: updatedUser.avatarUrl,
      gender: updatedUser.gender,
    };

    broadcastRealtimeEvent("profile:updated", { userId: updatedUser.id });

    const response = NextResponse.json({
      user: updatedUser,
      message: "Profile updated successfully",
    });

    return await setSessionCookie(response, newSession);
  } catch (error) {
    console.error("[Profile Update Error]:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
