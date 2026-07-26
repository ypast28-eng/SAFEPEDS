"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui";
import { AuthForm } from "@/components/shared/AuthForm";
import { authService } from "@/services/auth";

const GENERIC_SUCCESS =
  "If an account exists for that email, you will receive a password reset link shortly.";

function isSafeToShowResetError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("rate limit") ||
    lower.includes("too many") ||
    lower.includes("not configured") ||
    lower.includes("network") ||
    lower.includes("fetch")
  );
}

export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const email = String(formData.get("email") ?? "").trim();

      if (!email) {
        setError("Please enter your email address.");
        return;
      }

      const { error: resetError } = await authService.resetPassword(email);

      // Never reveal whether the email exists. Only surface infrastructure errors.
      if (resetError && isSafeToShowResetError(resetError.message)) {
        setError(resetError.message);
        return;
      }

      setSuccess(GENERIC_SUCCESS);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message && isSafeToShowResetError(message)) {
        setError(message);
      } else {
        setSuccess(GENERIC_SUCCESS);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <AuthForm
        submitLabel="Send Reset Link"
        onSubmit={handleSubmit}
        isLoading={isLoading}
        error={error}
        success={success}
      >
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          disabled={isLoading}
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
