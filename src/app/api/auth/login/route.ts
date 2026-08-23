import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { comparePassword } from "@/lib/auth";
import { sendEmail, getLoginVerificationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

function maskEmail(email: string): string {
  const parts = email.split("@");
  if (parts.length !== 2) return email;
  const name = parts[0];
  const domain = parts[1];
  const maskedName = name.length > 2 ? `${name[0]}***${name[name.length - 1]}` : `${name[0]}*`;
  return `${maskedName}@${domain}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const identifier = (body.identifier || body.email || "").trim();
    const password = body.password || "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Please enter your Email, Admin ID, or Flat Number and Password" },
        { status: 400 }
      );
    }

    // 1. Search by exact match first (case-insensitive)
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: identifier, mode: "insensitive" } },
          { adminId: { equals: identifier, mode: "insensitive" } },
          { flatNumber: { equals: identifier, mode: "insensitive" } },
        ],
      },
    });

    // 2. Fallback search (contains)
    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          OR: [
            { flatNumber: { contains: identifier, mode: "insensitive" } },
            { email: { contains: identifier, mode: "insensitive" } },
            { adminId: { contains: identifier, mode: "insensitive" } },
            { name: { contains: identifier, mode: "insensitive" } },
          ],
        },
      });
    }

    if (!user) {
      return NextResponse.json(
        { error: `No CivicSync account found matching "${identifier}". Please verify your credentials or register your flat.` },
        { status: 401 }
      );
    }

    // 3. Validate Password Hash
    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Incorrect password. Please check your credentials or reset your password." },
        { status: 401 }
      );
    }

    // 4. Generate 6-Digit OTP Code and Secure Verification Token
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Invalidate previous unused codes for this email
    await prisma.loginVerification.updateMany({
      where: { email: user.email, used: false },
      data: { used: true },
    });

    await prisma.loginVerification.create({
      data: {
        userId: user.id,
        email: user.email,
        code,
        token: verificationToken,
        expiresAt,
      },
    });

    // 5. Send Real-Time Verification Email via Resend / Dispatcher
    await sendEmail({
      to: user.email,
      subject: `[CivicSync Verification] Your 6-Digit Login Code: ${code}`,
      html: getLoginVerificationEmail({
        userName: user.name,
        email: user.email,
        code,
        token: verificationToken,
        role: user.role,
      }),
    });

    return NextResponse.json({
      success: true,
      requiresVerification: true,
      email: user.email,
      maskedEmail: maskEmail(user.email),
      token: verificationToken,
      message: `Verification code sent to ${maskEmail(user.email)}. Please check your inbox.`,
    });
  } catch (error: any) {
    console.error("[Login API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error during login" },
      { status: 500 }
    );
  }
}
