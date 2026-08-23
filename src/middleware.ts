import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "society-maintenance-secret-key-super-secure-2026"
);

const COOKIE_NAME = "society_session";

interface UserJwtPayload {
  id: string;
  email: string;
  role: "ADMIN" | "RESIDENT";
  name: string;
  adminId?: string | null;
  flatNumber?: string | null;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Robust token extraction supporting both Next.js cookie jar and raw header
  let token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    const rawCookie = req.headers.get("cookie") || "";
    const match = rawCookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
    if (match) {
      token = decodeURIComponent(match[1]);
    }
  }

  if (token && token.startsWith('"') && token.endsWith('"')) {
    token = token.slice(1, -1);
  }

  let user: UserJwtPayload | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      user = payload as unknown as UserJwtPayload;
    } catch (e) {
      user = null;
    }
  }

  const isAdminRoute = pathname.startsWith("/admin");
  const isResidentRoute = pathname.startsWith("/resident");

  // 1. Unauthenticated users trying to access protected portals
  if (!user) {
    if (isAdminRoute) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("portal", "admin");
      loginUrl.searchParams.set("reason", "auth_required");
      return NextResponse.redirect(loginUrl);
    }
    if (isResidentRoute) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("portal", "resident");
      loginUrl.searchParams.set("reason", "auth_required");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 2. Strict Role-Based Portal Segregation:
  // - A resident cannot access the Admin portal
  if (isAdminRoute && user.role !== "ADMIN") {
    const residentUrl = new URL("/resident", req.url);
    residentUrl.searchParams.set("denied", "admin_portal");
    return NextResponse.redirect(residentUrl);
  }

  // - An admin accessing the Resident portal is routed back to Admin Console
  if (isResidentRoute && user.role !== "RESIDENT") {
    const adminUrl = new URL("/admin", req.url);
    adminUrl.searchParams.set("denied", "resident_portal");
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/resident/:path*",
  ],
};
