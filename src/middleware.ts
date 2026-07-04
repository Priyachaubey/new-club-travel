import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

/**
 * Middleware runs on the Edge Runtime, which can't bundle Prisma's Node engine or
 * bcryptjs — so this builds a separate, minimal NextAuth instance from the edge-safe
 * authConfig (no providers, no adapter) rather than importing the full auth from
 * lib/auth.ts. The actual login/session verification still happens correctly because
 * sessions are JWT-based (see lib/auth.ts) and can be read without touching Prisma;
 * this instance is only used for the redirect-if-not-logged-in check below.
 */
export const { auth: middlewareAuth } = NextAuth(authConfig);

export default middlewareAuth((req) => {
  const isLoggedIn = !!req.auth?.user;
  const isProtected =
    req.nextUrl.pathname.startsWith("/dashboard") || req.nextUrl.pathname.startsWith("/admin");

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/auth/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return Response.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
