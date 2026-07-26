import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_LOGIN_REDIRECT, RESET_PASSWORD_PATH } from "@/lib/auth/routes";

/**
 * OAuth / email-verification callback.
 * Exchanges auth code (or token_hash) for a session, then redirects.
 *
 * Password-reset emails redirect directly to /reset-password (client-side PKCE).
 * This route is preserved for signup verification and OAuth, and still supports
 * recovery if a link lands here with ?next=/reset-password.
 *
 * Configure redirect URLs in Supabase:
 * - {APP_URL}/auth/callback
 * - {APP_URL}/reset-password
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? DEFAULT_LOGIN_REDIRECT;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : DEFAULT_LOGIN_REDIRECT;

  const redirectWithError = (message: string, recovery = false) => {
    const target = recovery ? RESET_PASSWORD_PATH : "/login";
    const param = recovery ? "error" : "error";
    return NextResponse.redirect(
      `${origin}${target}?${param}=${encodeURIComponent(message)}`
    );
  };

  if (!code && !(tokenHash && type)) {
    return redirectWithError("Authentication failed. Please try again.");
  }

  const isRecovery =
    type === "recovery" || safeNext === RESET_PASSWORD_PATH || safeNext.startsWith(`${RESET_PASSWORD_PATH}?`);

  try {
    const supabase = await createClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return redirectWithError(
          error.message || "Authentication failed. Please try again.",
          isRecovery
        );
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (error) {
        return redirectWithError(
          error.message || "Authentication failed. Please try again.",
          isRecovery
        );
      }
    }

    return NextResponse.redirect(`${origin}${safeNext}`);
  } catch {
    return redirectWithError("Supabase is not configured.", isRecovery);
  }
}
