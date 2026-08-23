import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { UserSession } from "@/types";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  email: z.string().min(1, "Email is required"),
  code: z.string().min(6, "6-digit code is required"),
  token: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = verifySchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid verification input" },
        { status: 400 }
      );
    }

    const { email, code, token } = validated.data;
    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = code.trim();

    // 1. Search for matching active verification record
    const verification = await prisma.loginVerification.findFirst({
      where: {
        OR: [
          { email: { equals: cleanEmail, mode: "insensitive" }, code: cleanCode, used: false },
          ...(token ? [{ token, code: cleanCode, used: false }] : []),
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "Invalid verification code. Please check your email or request a new code." },
        { status: 400 }
      );
    }

    if (new Date() > verification.expiresAt) {
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    // 2. Mark code as used
    await prisma.loginVerification.update({
      where: { id: verification.id },
      data: { used: true },
    });

    // 3. Fetch user details
    const user = await prisma.user.findUnique({
      where: { id: verification.userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Associated user account not found." },
        { status: 404 }
      );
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

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
      portal: user.role === "ADMIN" ? "/admin" : "/resident",
      message: `Verified successfully. Welcome, ${user.name}!`,
    });

    return await setSessionCookie(response, sessionPayload);
  } catch (error: any) {
    console.error("[Verify Code API Error]:", error);
    return NextResponse.json(
      { error: "Failed to verify login code" },
      { status: 500 }
    );
  }
}
