import type { EmailOtpType, Session, SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_LOGIN_REDIRECT,
  RESET_PASSWORD_PATH,
} from "@/lib/auth/routes";

export function sanitizeNextPath(next: string | null | undefined): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return DEFAULT_LOGIN_REDIRECT;
}

/** Choose destination after a successful email/auth callback. */
export function resolvePostAuthPath(
  next: string | null | undefined,
  type: string | null | undefined
): string {
  if (type === "recovery") return RESET_PASSWORD_PATH;
  return sanitizeNextPath(next);
}

export function isPkceVerifierError(message: string | null | undefined): boolean {
  if (!message) return false;
  return /pkce|code verifier/i.test(message);
}

/**
 * Friendly copy when PKCE exchange fails (common when the email is opened
 * in a different browser/app than the one used to sign up).
 * Email is often already confirmed by Supabase before the redirect.
 */
export function pkceFailureCopy(): { title: string; detail: string } {
  return {
    title: "Email confirmed — sign in to continue",
    detail:
      "Your verification link was opened in a different browser or device than the one used to sign up, so an automatic session could not be created. Your email is usually already confirmed — sign in with your password to continue.",
  };
}

export type AuthCallbackParams = {
  code: string | null;
  tokenHash: string | null;
  type: EmailOtpType | null;
  next: string;
  error: string | null;
  errorDescription: string | null;
  hasImplicitHash: boolean;
};

export function parseAuthCallbackUrl(href: string): AuthCallbackParams {
  const url = new URL(href);
  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));
  const typeParam = url.searchParams.get("type") ?? hashParams.get("type");

  return {
    code: url.searchParams.get("code"),
    tokenHash: url.searchParams.get("token_hash") ?? hashParams.get("token_hash"),
    type: (typeParam as EmailOtpType | null) ?? null,
    next: resolvePostAuthPath(url.searchParams.get("next"), typeParam),
    error: url.searchParams.get("error") ?? hashParams.get("error"),
    errorDescription:
      url.searchParams.get("error_description") ?? hashParams.get("error_description"),
    hasImplicitHash: Boolean(
      hashParams.get("access_token") || hashParams.get("refresh_token")
    ),
  };
}

export async function waitForSession(
  client: SupabaseClient,
  attempts = 8,
  delayMs = 100
): Promise<Session | null> {
  for (let i = 0; i < attempts; i++) {
    const { data } = await client.auth.getSession();
    if (data.session) return data.session;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return null;
}

export type CompleteAuthCallbackResult =
  | { ok: true; next: string; session: Session }
  | { ok: false; title: string; detail: string; suggestLogin: boolean };

/**
 * Establish a session from an auth email / magic-link / recovery callback URL.
 * Prefers token_hash (works across devices). Falls back to PKCE code exchange.
 */
export async function completeAuthCallback(
  client: SupabaseClient,
  href: string
): Promise<CompleteAuthCallbackResult> {
  const params = parseAuthCallbackUrl(href);

  if (params.error || params.errorDescription) {
    return {
      ok: false,
      title: "Authentication failed",
      detail: params.errorDescription || params.error || "Please try again.",
      suggestLogin: true,
    };
  }

  try {
    if (params.tokenHash && params.type) {
      const { error } = await client.auth.verifyOtp({
        token_hash: params.tokenHash,
        type: params.type,
      });
      if (error) throw error;
    } else if (params.code) {
      // Pass the full URL — supported by supabase-js v2 / @supabase/ssr.
      const { error } = await client.auth.exchangeCodeForSession(href);
      if (error) throw error;
    } else if (params.hasImplicitHash) {
      // createBrowserClient may already parse the hash; just wait for session.
    } else {
      return {
        ok: false,
        title: "Missing verification details",
        detail:
          "This link is missing authentication parameters. Request a new email and try again.",
        suggestLogin: true,
      };
    }

    const session = await waitForSession(client);
    if (!session) {
      return {
        ok: false,
        title: "Session not established",
        detail:
          "We could not create a signed-in session from this link. Please sign in with your email and password.",
        suggestLogin: true,
      };
    }

    return { ok: true, next: params.next, session };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication failed.";
    if (isPkceVerifierError(message)) {
      const copy = pkceFailureCopy();
      return {
        ok: false,
        title: copy.title,
        detail: copy.detail,
        suggestLogin: true,
      };
    }
    return {
      ok: false,
      title: "Could not complete verification",
      detail: message,
      suggestLogin: true,
    };
  }
}
