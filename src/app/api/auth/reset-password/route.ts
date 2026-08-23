import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { UserSession } from "@/types";

export const dynamic = "force-dynamic";

const resetSchema = z.object({
  email: z.string().min(1, "Email or Flat # is required"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = resetSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { email: identifier, newPassword } = validated.data;
    const cleanIdentifier = identifier.trim();

    // Find user by email or flatNumber
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: cleanIdentifier, mode: "insensitive" } },
          { flatNumber: { equals: cleanIdentifier, mode: "insensitive" } },
          { flatNumber: { contains: cleanIdentifier, mode: "insensitive" } },
        ],
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "No account found matching this email or flat number." },
        { status: 404 }
      );
    }

    const newHash = await hashPassword(newPassword);

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    const sessionPayload: UserSession = {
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

    if (updatedUser.email) {
      sendEmail({
        to: updatedUser.email,
        subject: `[CivicSync] Password Reset Successfully Updated`,
        html: `
        <div style="font-family: sans-serif; padding: 20px; background: #DFE7E1;">
          <div style="max-width: 500px; margin: 0 auto; background: #fff; padding: 24px; border-radius: 16px;">
            <h2 style="color: #395917;">CivicSync Password Updated</h2>
            <p>Hello <strong>${updatedUser.name}</strong>,</p>
            <p>Your password for your CivicSync account (<strong>${updatedUser.email}</strong>) has been successfully reset.</p>
            <p>You can now sign in using your new password.</p>
          </div>
        </div>
        `,
      }).catch((err) => console.warn("[Reset Email Error]:", err));
    }

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
      message: `Password updated successfully. Signed in as ${updatedUser.name}.`,
    });

    return await setSessionCookie(response, sessionPayload);
  } catch (error) {
    console.error("[Reset Password API] Error:", error);
    return NextResponse.json(
      { error: "Failed to reset password. Please try again." },
      { status: 500 }
    );
  }
}
