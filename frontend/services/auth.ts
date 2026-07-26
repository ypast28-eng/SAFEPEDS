import { isSupabaseEnvConfigured } from "@/lib/supabase/env";
import { tryCreateClient } from "@/lib/supabase/client";
import {
  AUTH_CALLBACK_PATH,
} from "@/lib/auth/routes";
import {
  buildAuthRedirectUrl,
  buildPasswordResetRedirectUrl,
} from "@/lib/auth/redirect-url";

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
    // Route through /auth/callback so the PKCE code is exchanged for a
    // recovery session before the reset-password page loads.
    const windowOrigin =
      typeof window !== "undefined" ? window.location.origin : null;
    return requireClient().auth.resetPasswordForEmail(email, {
      redirectTo: buildPasswordResetRedirectUrl(windowOrigin),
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
    return requireClient().auth.updateUser({ password });
  },

  async getSession() {
    const client = tryCreateClient();
    if (!client) return { data: { session: null }, error: null };
    return client.auth.getSession();
  },

  /**
   * Establish a recovery session when landing on /reset-password with a
   * leftover ?code= from older email links that skipped /auth/callback.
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
      return { ok: false, error: "Recovery session can only be established in the browser." };
    }

    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");

    if (code) {
      const { error } = await client.auth.exchangeCodeForSession(code);
      // Clean the code from the URL whether exchange succeeded or not
      url.searchParams.delete("code");
      window.history.replaceState({}, "", url.pathname + url.search);
      if (error) {
        return {
          ok: false,
          error:
            "This reset link is invalid or has expired. Request a new password reset email.",
        };
      }
    }

    const { data } = await client.auth.getSession();
    if (!data.session) {
      return {
        ok: false,
        error:
          "This reset link is invalid or has expired. Request a new password reset email.",
      };
    }

    return { ok: true, error: null };
  },
};
