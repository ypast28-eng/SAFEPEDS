import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import {
  AUTH_CALLBACK_PATH,
  DEFAULT_LOGIN_REDIRECT,
  isAuthRoute,
  isProtectedRoute,
  RESET_PASSWORD_PATH,
  VERIFY_EMAIL_PATH,
} from "@/lib/auth/routes";

/**
 * Public recovery / auth-entry paths that must never be blocked or redirected
 * while a Supabase session is being established from a link.
 */
const NEVER_REDIRECT_PATHS = new Set<string>([
  RESET_PASSWORD_PATH,
  AUTH_CALLBACK_PATH,
  VERIFY_EMAIL_PATH,
]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip when Supabase is not configured (e.g. CI build without secrets)
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.next();
  }

  // Refresh session cookies — do not drop them on public auth routes.
  const { supabaseResponse, user } = await updateSession(request);

  // Password recovery + callback must pass through without auth redirects.
  if (NEVER_REDIRECT_PATHS.has(pathname)) {
    return supabaseResponse;
  }

  // Protected app routes — require session
  if (isProtectedRoute(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Login / signup / forgot-password — redirect signed-in users into the app
  if (user && isAuthRoute(pathname)) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = DEFAULT_LOGIN_REDIRECT;
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
