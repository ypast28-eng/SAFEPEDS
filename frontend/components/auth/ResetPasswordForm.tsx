"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Button } from "@/components/ui";
import { AuthForm } from "@/components/shared/AuthForm";
import { tryCreateClient } from "@/lib/supabase/client";
import { authService } from "@/services/auth";
import { authDevLog } from "@/lib/auth/dev-log";

const MIN_PASSWORD_LENGTH = 8;
const VERIFY_TIMEOUT_MS = 12_000;
const SUCCESS_REDIRECT_MS = 1_800;

type ResetUiState =
  | "verifying"
  | "ready"
  | "updating"
  | "success"
  | "invalid";

export function ResetPasswordForm() {
  const router = useRouter();
  const [uiState, setUiState] = useState<ResetUiState>("verifying");
  const [error, setError] = useState<string | null>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const supabase = tryCreateClient();

    function settleReady() {
      if (cancelled || settledRef.current) return;
      settledRef.current = true;
      setUiState("ready");
      setError(null);
    }

    function settleInvalid(message: string) {
      if (cancelled || settledRef.current) return;
      settledRef.current = true;
      setUiState("invalid");
      setError(message);
    }

    if (!supabase) {
      settleInvalid("Supabase is not configured.");
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (event === "PASSWORD_RECOVERY") {
        authDevLog("Recovery event received", { event: "PASSWORD_RECOVERY" });
        settleReady();
        return;
      }
      if (
        (event === "SIGNED_IN" || event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") &&
        session
      ) {
        // A recovery link may surface as SIGNED_IN after code exchange.
        authDevLog("Session event during recovery", { event });
        if (!settledRef.current) {
          settleReady();
        }
      }
    });

    const timeoutId = window.setTimeout(() => {
      if (!settledRef.current) {
        authDevLog("Recovery verification timed out");
        settleInvalid(
          "This reset link is invalid or has expired. Request a new password reset email."
        );
      }
    }, VERIFY_TIMEOUT_MS);

    void (async () => {
      const result = await authService.establishRecoverySessionFromUrl();
      if (cancelled || settledRef.current) return;
      if (result.ok) {
        settleReady();
      } else {
        // Give PASSWORD_RECOVERY a short window before marking invalid —
        // hash-based links may fire the event slightly after getSession.
        window.setTimeout(() => {
          if (!settledRef.current) {
            settleInvalid(
              result.error ??
                "This reset link is invalid or has expired. Request a new password reset email."
            );
          }
        }, 1_200);
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setUiState("updating");

    try {
      const { error: updateError } = await authService.updatePassword(password);

      if (updateError) {
        setUiState("ready");
        setError(
          updateError.message ||
            "Could not update password. Your reset link may have expired — request a new one."
        );
        return;
      }

      setUiState("success");
      window.setTimeout(() => {
        router.push("/login?reset=success");
      }, SUCCESS_REDIRECT_MS);
    } catch {
      setUiState("ready");
      setError("Could not update password. Please try again.");
    }
  }

  if (uiState === "verifying") {
    return (
      <p className="text-sm text-muted text-center py-6" role="status">
        Verifying reset link…
      </p>
    );
  }

  if (uiState === "invalid") {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-accent" role="alert">
          {error ?? "This reset link is invalid or has expired."}
        </p>
        <Button
          type="button"
          variant="primary"
          fullWidth
          onClick={() => router.push("/forgot-password")}
        >
          Request a new reset link
        </Button>
        <p className="text-sm text-muted">
          <Link href="/login" className="text-primary hover:underline font-medium">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  if (uiState === "success") {
    return (
      <div className="space-y-3 text-center" role="status">
        <p className="text-sm text-primary">
          Password updated successfully. Redirecting you to sign in…
        </p>
        <Link href="/login?reset=success" className="text-sm text-primary hover:underline font-medium">
          Continue to sign in
        </Link>
      </div>
    );
  }

  return (
    <AuthForm
      submitLabel="Update Password"
      onSubmit={handleSubmit}
      isLoading={uiState === "updating"}
      error={error}
    >
      <Input
        label="New Password"
        name="password"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
        hint={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
        required
        disabled={uiState === "updating"}
      />
      <Input
        label="Confirm New Password"
        name="confirmPassword"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
        required
        disabled={uiState === "updating"}
      />
    </AuthForm>
  );
}
