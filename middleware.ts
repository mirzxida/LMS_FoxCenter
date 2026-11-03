import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const secret = process.env.NEXTAUTH_SECRET || "fox_center_super_secret_jwt_key_2026_!@#";
  const token = await getToken({ req, secret });
  const pathname = req.nextUrl.pathname;

  // 1. Root page (/) handling
  if (pathname === "/") {
    if (token?.role) {
      return NextResponse.redirect(new URL(`/${token.role}`, req.url));
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // 2. If accessing login page:
  if (pathname === "/login") {
    if (token?.role) {
      // Already authenticated -> redirect to their designated role dashboard
      return NextResponse.redirect(new URL(`/${token.role}`, req.url));
    }
    return NextResponse.next();
  }

  // 2. Protected Role Routes
  const isProtected =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/curator") ||
    pathname.startsWith("/teacher") ||
    pathname.startsWith("/student") ||
    pathname.startsWith("/parent");

  if (!isProtected) {
    return NextResponse.next();
  }

  // Not logged in -> redirect to /login with callbackUrl
  if (!token?.role) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = token.role as string;

  // 3. Strict Role-based access control:
  // An authenticated user can ONLY access routes matching their role:
  // e.g. Teacher can only access /teacher/*, Admin only /admin/*, etc.
  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL(`/${role}`, req.url));
  }

  if (pathname.startsWith("/curator") && role !== "curator") {
    return NextResponse.redirect(new URL(`/${role}`, req.url));
  }

  if (pathname.startsWith("/teacher")) {
    // Special rule: Administrator is allowed to view teacher lesson form in read-only mode
    if (pathname.startsWith("/teacher/lessons/") && role === "admin") {
      return NextResponse.next();
    }
    if (role !== "teacher") {
      return NextResponse.redirect(new URL(`/${role}`, req.url));
    }
  }

  if (pathname.startsWith("/student") && role !== "student") {
    return NextResponse.redirect(new URL(`/${role}`, req.url));
  }

  if (pathname.startsWith("/parent") && role !== "parent") {
    return NextResponse.redirect(new URL(`/${role}`, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/admin/:path*",
    "/curator/:path*",
    "/teacher/:path*",
    "/student/:path*",
    "/parent/:path*",
    "/login",
  ],
};
