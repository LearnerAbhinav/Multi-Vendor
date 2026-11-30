import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = !!session?.user;
  const role = session?.user?.role;

  // Auth routes - redirect if already logged in
  if (pathname.startsWith("/auth/") && isLoggedIn) {
    const redirectTo =
      role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/vendor" : "/customer/profile";
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  // Protected customer routes
  if (pathname.startsWith("/customer") && !isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/auth/login?callbackUrl=${encodeURIComponent(pathname)}`, req.url)
    );
  }

  // Public vendor informational / application routes
  if (pathname === "/vendor/guidelines" || pathname === "/vendor/apply") {
    return NextResponse.next();
  }

  // Protected vendor dashboard & management routes
  if (pathname === "/vendor" || pathname.startsWith("/vendor/")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL(`/auth/login?callbackUrl=${encodeURIComponent(pathname)}`, req.url)
      );
    }
    if (role !== "VENDOR" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/vendor/apply", req.url));
    }
  }

  // Protected admin routes
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(
        new URL(`/auth/login?callbackUrl=${encodeURIComponent(pathname)}`, req.url)
      );
    }
    if (role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads|images).*)",
  ],
};
