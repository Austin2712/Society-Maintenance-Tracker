import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { UserSession } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    const errorUrl = new URL("/login", req.url);
    errorUrl.searchParams.set("error", "missing_token");
    return NextResponse.redirect(errorUrl);
  }

  try {
    const verification = await prisma.loginVerification.findUnique({
      where: { token },
    });

    if (!verification || verification.used || new Date() > verification.expiresAt) {
      const errorUrl = new URL("/login", req.url);
      errorUrl.searchParams.set("error", "invalid_or_expired_token");
      return NextResponse.redirect(errorUrl);
    }

    // Mark token as used
    await prisma.loginVerification.update({
      where: { id: verification.id },
      data: { used: true },
    });

    const user = await prisma.user.findUnique({
      where: { id: verification.userId },
    });

    if (!user) {
      const errorUrl = new URL("/login", req.url);
      errorUrl.searchParams.set("error", "user_not_found");
      return NextResponse.redirect(errorUrl);
    }

    const sessionPayload: UserSession = {
      id: user.id,
      email: user.email,
      adminId: user.adminId,
      name: user.name,
      role: user.role,
      flatNumber: user.flatNumber,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      gender: user.gender,
    };

    const targetUrl = new URL(user.role === "ADMIN" ? "/admin" : "/resident", req.url);
    const response = NextResponse.redirect(targetUrl);

    return await setSessionCookie(response, sessionPayload);
  } catch (error) {
    console.error("[Verify Magic Link Error]:", error);
    const errorUrl = new URL("/login", req.url);
    errorUrl.searchParams.set("error", "verification_failed");
    return NextResponse.redirect(errorUrl);
  }
}
