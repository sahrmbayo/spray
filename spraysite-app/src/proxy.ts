import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, readSession } from "@/lib/session";

/**
 * Next.js 16 runs this file on every matched request.
 * It replaces the older middleware.ts convention.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await readSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      if (session?.role === "OWNER") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }
    if (session?.role !== "OWNER") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  if (pathname.startsWith("/super")) {
    if (pathname === "/super/login") {
      if (session?.role === "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/super", request.url));
      }
      return NextResponse.next();
    }
    if (session?.role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/super/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/super", "/super/:path*"],
};
