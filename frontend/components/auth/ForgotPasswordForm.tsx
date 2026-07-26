"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui";
import { AuthForm } from "@/components/shared/AuthForm";
import { useEmailRequestCooldown } from "@/hooks/useEmailRequestCooldown";
import { authService } from "@/services/auth";
import { mapAuthError } from "@/lib/auth/map-auth-error";

const GENERIC_SUCCESS =
  "If an account exists for that email, you will receive a password reset link shortly.";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const { remaining, isCoolingDown, startCooldown, cooldownLabel } =
    useEmailRequestCooldown("forgot-password");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlightRef.current || isLoading || isCoolingDown) return;

    setError(null);
    setSuccess(null);
    inFlightRef.current = true;
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const nextEmail = String(formData.get("email") ?? "").trim();
      setEmail(nextEmail);

      if (!nextEmail) {
        setError("Please enter your email address.");
        return;
      }

      // Single resetPasswordForEmail call per submission — no automatic retries.
      const { error: resetError } = await authService.resetPassword(nextEmail);

      if (resetError) {
        setError(mapAuthError(resetError, "forgot-password"));
        return;
      }

      startCooldown();
      setSuccess(GENERIC_SUCCESS);
    } catch (err) {
      setError(
        mapAuthError(
          {
            message: err instanceof Error ? err.message : "Something went wrong.",
          },
          "forgot-password"
        )
      );
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <>
      <AuthForm
        submitLabel={cooldownLabel ?? "Send Reset Link"}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        disabled={isCoolingDown}
        error={error}
        success={success}
        helperText={
          isCoolingDown
            ? `Please wait ${remaining}s before requesting another email.`
            : null
        }
      >
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading || isCoolingDown}
        />
      </AuthForm>

      <p className="text-center text-sm text-muted mt-6">
        Remember your password?{" "}
        <Link href="/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </>
  );
}
