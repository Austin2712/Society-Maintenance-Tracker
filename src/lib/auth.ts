import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { Role, UserSession } from "@/types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "society-maintenance-secret-key-super-secure-2026"
);

const COOKIE_NAME = "society_session";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signToken(payload: UserSession): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<UserSession | null> {
  try {
    let cleanToken = token;
    if (cleanToken.startsWith('"') && cleanToken.endsWith('"')) {
      cleanToken = cleanToken.slice(1, -1);
    }
    const { payload } = await jwtVerify(cleanToken, JWT_SECRET);
    return payload as unknown as UserSession;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser(): Promise<UserSession | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return await verifyToken(token);
  } catch (error) {
    return null;
  }
}

const isSecureCookie = process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://");

export async function setSessionCookie(response: NextResponse, user: UserSession): Promise<NextResponse> {
  const token = await signToken(user);
  
  try {
    const cookieStore = cookies();
    cookieStore.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: !!isSecureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
  } catch (e) {}

  response.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: !!isSecureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  try {
    const cookieStore = cookies();
    cookieStore.delete(COOKIE_NAME);
  } catch (e) {}

  response.cookies.set({
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: !!isSecureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
  response.cookies.delete(COOKIE_NAME);
  return response;
}

export async function requireAuth(req: NextRequest, allowedRoles?: Role[]): Promise<{ user: UserSession | null; error?: string; status?: number }> {
  let token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    const rawCookie = req.headers.get("cookie") || "";
    const match = rawCookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
    if (match) {
      token = decodeURIComponent(match[1]);
    }
  }
  if (!token) {
    token = req.headers.get("authorization")?.replace("Bearer ", "");
  }

  if (!token) {
    return { user: null, error: "Authentication required", status: 401 };
  }

  const user = await verifyToken(token);
  if (!user) {
    return { user: null, error: "Invalid or expired session", status: 401 };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { user: null, error: "Access denied. Insufficient permissions", status: 403 };
  }

  return { user };
}
