import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_LOGIN_REDIRECT } from "@/lib/auth/routes";

/**
 * OAuth / email verification / password-recovery callback.
 * Exchanges auth code (or token_hash) for a session, then redirects.
 *
 * Configure redirect URLs in Supabase:
 * - {APP_URL}/auth/callback
 * - {APP_URL}/auth/callback?next=/reset-password
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? DEFAULT_LOGIN_REDIRECT;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : DEFAULT_LOGIN_REDIRECT;

  const redirectWithError = (message: string) =>
    NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(message)}`
    );

  if (!code && !(tokenHash && type)) {
    return redirectWithError("Authentication failed. Please try again.");
  }

  try {
    const supabase = await createClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return redirectWithError(
          error.message || "Authentication failed. Please try again."
        );
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (error) {
        return redirectWithError(
          error.message || "Authentication failed. Please try again."
        );
      }
    }

    return NextResponse.redirect(`${origin}${safeNext}`);
  } catch {
    return redirectWithError("Supabase is not configured.");
  }
}
