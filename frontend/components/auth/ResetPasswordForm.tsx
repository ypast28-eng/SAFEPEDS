"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui";
import { AuthForm } from "@/components/shared/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/auth";
import { mapAuthError } from "@/lib/auth/map-auth-error";
import { redirectAfterAuth } from "@/lib/auth/redirect";

const MIN_PASSWORD_LENGTH = 8;

export function ResetPasswordForm() {
  const { refreshSession } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isPreparing, setIsPreparing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function prepare() {
      setIsPreparing(true);
      setError(null);
      const result = await authService.establishRecoverySessionFromUrl();
      if (cancelled) return;
      if (!result.ok) {
        setSessionReady(false);
        setError(result.error);
      } else {
        setSessionReady(true);
        await refreshSession();
      }
      setIsPreparing(false);
    }

    void prepare();
    return () => {
      cancelled = true;
    };
  }, [refreshSession]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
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

      const { error: updateError } = await authService.updatePassword(password);

      if (updateError) {
        setError(mapAuthError(updateError, "update-password"));
        return;
      }

      await refreshSession();
      redirectAfterAuth("/dashboard");
    } finally {
      setIsLoading(false);
    }
  }

  if (isPreparing) {
    return (
      <p className="text-sm text-muted text-center py-6">
        Verifying your reset link…
      </p>
    );
  }

  if (!sessionReady) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-accent" role="alert">
          {error ?? "This reset link is invalid or has expired."}
        </p>
        <p className="text-sm text-muted">
          <Link href="/forgot-password" className="text-primary hover:underline font-medium">
            Request a new reset link
          </Link>
          {" · "}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <AuthForm
      submitLabel="Update Password"
      onSubmit={handleSubmit}
      isLoading={isLoading}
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
      />
      <Input
        label="Confirm New Password"
        name="confirmPassword"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
        required
      />
    </AuthForm>
  );
}
