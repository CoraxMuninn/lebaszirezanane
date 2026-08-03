import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { isAtLeastAdmin } from "@/lib/rbac";
import { authSecret } from "@/lib/authConfig";
import { getLoginUrl } from "@/lib/authRedirect";

/**
 * Next.js 16 Proxy (replaces the deprecated `middleware` convention).
 *
 * This is the *optimistic* layer of our RBAC: it pre-filters unauthorized
 * requests before they reach the app. It reads the signed session JWT from
 * the cookie (no database round-trip) and redirects when necessary.
 *
 * The *secure* layer (defense in depth) lives in the Server Components,
 * Route Handlers and Server Actions, which re-check authorization against the
 * database. Never rely on this proxy alone.
 */

const ADMIN_PREFIX = "/admin";
const ACCOUNT_PREFIX = "/account";

function isMatchingPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(prefix + "/");
}

export async function proxy(request: NextRequest) {
  const { pathname, origin, search } = request.nextUrl;

  const isAdminRoute = isMatchingPrefix(pathname, ADMIN_PREFIX);
  const isAccountRoute = isMatchingPrefix(pathname, ACCOUNT_PREFIX);

  // Only act on the protected prefixes; let everything else pass through.
  if (!isAdminRoute && !isAccountRoute) {
    return NextResponse.next();
  }

  if (!authSecret) {
    // Auth.js cannot safely issue or verify persistent JWT sessions without a
    // stable secret. Fail loudly instead of treating every signed-in request
    // as anonymous and creating a redirect loop.
    throw new Error("Missing AUTH_SECRET (or legacy NEXTAUTH_SECRET).");
  }

  const token = await getToken({
    req: request,
    secret: authSecret,
    // Match Auth.js' default cookie name: `__Secure-authjs.session-token` on
    // HTTPS and `authjs.session-token` locally over HTTP.
    secureCookie: request.nextUrl.protocol === "https:",
  });

  const role = (token?.role as string | undefined) ?? undefined;

  // /admin requires at least an ADMIN (OWNER or ADMIN) role.
  if (isAdminRoute && !isAtLeastAdmin(role)) {
    return NextResponse.redirect(new URL(getLoginUrl(`${pathname}${search}`), origin));
  }

  // /account requires any authenticated user.
  if (isAccountRoute && !token) {
    return NextResponse.redirect(new URL(getLoginUrl(`${pathname}${search}`), origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
