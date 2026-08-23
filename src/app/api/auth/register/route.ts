import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { sendEmail, getLoginAlertEmail } from "@/lib/email";
import { UserSession } from "@/types";

export const dynamic = "force-dynamic";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  flatNumber: z.string().optional().nullable(),
  adminId: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  avatarUrl: z.string().optional().nullable(),
  gender: z.string().optional().nullable(),
  role: z.enum(["RESIDENT", "ADMIN"]).default("RESIDENT"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = registerSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid input data" },
        { status: 400 }
      );
    }

    const { name, email, password, flatNumber, phone, role, avatarUrl, gender } = validated.data;
    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    let finalAdminId: string | null = null;
    if (role === "ADMIN") {
      finalAdminId = validated.data.adminId?.trim() || `ADM-CIVIC-${Math.floor(1000 + Math.random() * 9000)}`;
      const existingAdminId = await prisma.user.findUnique({
        where: { adminId: finalAdminId },
      });
      if (existingAdminId) {
        finalAdminId = `ADM-CIVIC-${Date.now().toString().slice(-4)}`;
      }
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email: cleanEmail,
        adminId: finalAdminId,
        passwordHash,
        role,
        flatNumber: flatNumber || (role === "ADMIN" ? "Management Office" : "A-101"),
        phone: phone || null,
        avatarUrl: avatarUrl || null,
        gender: gender || "PREFER_NOT_TO_SAY",
      },
    });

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

    // Send Welcome & Security Registration Alert Email
    const nowStr = new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC";

    if (user.email) {
      sendEmail({
        to: user.email,
        subject: `[Welcome to CivicSync] Your ${user.role} Account is Ready ${user.adminId ? `(Admin ID: ${user.adminId})` : `(Flat: ${user.flatNumber})`}`,
        html: getLoginAlertEmail({
          userName: user.name,
          email: user.email,
          role: user.role,
          adminId: user.adminId,
          flatNumber: user.flatNumber,
          loginTime: nowStr,
        }),
      }).catch((err) => console.warn("[Register Email Alert error]:", err));
    }

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
      message: `Account created successfully. Security confirmation sent to ${user.email}.`,
    });

    return await setSessionCookie(response, sessionPayload);
  } catch (error: any) {
    console.error("[Register API] Error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
