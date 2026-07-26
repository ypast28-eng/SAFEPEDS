import { isSupabaseEnvConfigured } from "@/lib/supabase/env";
import { tryCreateClient } from "@/lib/supabase/client";
import { AUTH_CALLBACK_PATH } from "@/lib/auth/routes";
import {
  buildAuthRedirectUrl,
  buildPasswordResetRedirectUrl,
} from "@/lib/auth/redirect-url";
import { authDevLog } from "@/lib/auth/dev-log";

function getRedirectUrl(path: string): string {
  const windowOrigin =
    typeof window !== "undefined" ? window.location.origin : null;
  return buildAuthRedirectUrl(path, windowOrigin);
}

function requireClient() {
  const client = tryCreateClient();
  if (!client) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable authentication."
    );
  }
  return client;
}

function stripAuthParamsFromUrl(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const keys = ["code", "token_hash", "type", "error", "error_description", "error_code"];
  let changed = false;
  for (const key of keys) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  // Also strip hash fragments that may contain tokens (never log these).
  if (url.hash) {
    url.hash = "";
    changed = true;
  }
  if (changed) {
    window.history.replaceState({}, "", url.pathname + url.search);
  }
}

/** Client-side Supabase auth operations */
export const authService = {
  isConfigured: () => isSupabaseEnvConfigured(),

  async signInWithPassword(email: string, password: string) {
    return requireClient().auth.signInWithPassword({ email, password });
  },

  async signUp(email: string, password: string) {
    return requireClient().auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: getRedirectUrl(AUTH_CALLBACK_PATH),
      },
    });
  },

  async signOut() {
    const client = tryCreateClient();
    if (!client) return { error: null };
    return client.auth.signOut();
  },

  async resetPassword(email: string) {
    const windowOrigin =
      typeof window !== "undefined" ? window.location.origin : null;
    const redirectTo = buildPasswordResetRedirectUrl(windowOrigin);
    authDevLog("Sending password reset email", { redirectTo });
    return requireClient().auth.resetPasswordForEmail(email, {
      redirectTo,
    });
  },

  async resendVerificationEmail(email: string) {
    return requireClient().auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: getRedirectUrl(AUTH_CALLBACK_PATH),
      },
    });
  },

  async updatePassword(password: string) {
    const result = await requireClient().auth.updateUser({ password });
    if (result.error) {
      authDevLog("Password update failed", { message: result.error.message });
    } else {
      authDevLog("Password update succeeded");
    }
    return result;
  },

  async getSession() {
    const client = tryCreateClient();
    if (!client) return { data: { session: null }, error: null };
    return client.auth.getSession();
  },

  /**
   * Establish a recovery session on /reset-password.
   * - Exchanges ?code= when present (PKCE)
   * - Supports token_hash + type=recovery
   * - Relies on existing session / PASSWORD_RECOVERY when the browser client
   *   already consumed the URL (avoid double-exchange).
   */
  async establishRecoverySessionFromUrl(): Promise<{
    ok: boolean;
    error: string | null;
  }> {
    const client = tryCreateClient();
    if (!client) {
      return { ok: false, error: "Supabase is not configured." };
    }

    if (typeof window === "undefined") {
      return {
        ok: false,
        error: "Recovery session can only be established in the browser.",
      };
    }

    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const tokenHash = url.searchParams.get("token_hash");
    const type = url.searchParams.get("type");
    const linkError =
      url.searchParams.get("error_description") ||
      url.searchParams.get("error");

    if (linkError) {
      stripAuthParamsFromUrl();
      authDevLog("Recovery link reported an error");
      return {
        ok: false,
        error:
          "This reset link is invalid or has expired. Request a new password reset email.",
      };
    }

    // If a session already exists (e.g. AuthProvider / detectSessionInUrl
    // already exchanged the code), do not exchange again.
    const existing = await client.auth.getSession();
    if (existing.data.session) {
      authDevLog("Session found during recovery check");
      stripAuthParamsFromUrl();
      return { ok: true, error: null };
    }

    authDevLog("Session missing during recovery check", {
      hasCode: Boolean(code),
      hasTokenHash: Boolean(tokenHash),
      type: type ?? null,
    });

    if (code) {
      const { error } = await client.auth.exchangeCodeForSession(code);
      stripAuthParamsFromUrl();
      if (error) {
        // Another listener (e.g. AuthProvider detectSessionInUrl) may have
        // already consumed the code — re-check session before failing.
        const retry = await client.auth.getSession();
        if (retry.data.session) {
          authDevLog("Session found after concurrent code exchange");
          return { ok: true, error: null };
        }
        authDevLog("Code exchange failed", { message: error.message });
        return {
          ok: false,
          error:
            "This reset link is invalid or has expired. Request a new password reset email.",
        };
      }
      authDevLog("Code exchange succeeded");
      return { ok: true, error: null };
    }

    if (tokenHash && type === "recovery") {
      const { error } = await client.auth.verifyOtp({
        type: "recovery",
        token_hash: tokenHash,
      });
      stripAuthParamsFromUrl();
      if (error) {
        authDevLog("Recovery OTP verify failed", { message: error.message });
        return {
          ok: false,
          error:
            "This reset link is invalid or has expired. Request a new password reset email.",
        };
      }
      authDevLog("Recovery OTP verify succeeded");
      return { ok: true, error: null };
    }

    return {
      ok: false,
      error:
        "This reset link is invalid or has expired. Request a new password reset email.",
    };
  },
};
