"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui";
import { AuthForm } from "@/components/shared/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { useEmailRequestCooldown } from "@/hooks/useEmailRequestCooldown";
import { authService } from "@/services/auth";
import {
  GENERIC_AUTH_ERROR_MESSAGE,
  mapAuthError,
} from "@/lib/auth/map-auth-error";
import { redirectAfterAuth } from "@/lib/auth/redirect";

const MIN_PASSWORD_LENGTH = 8;

function clearPasswordFields(form: HTMLFormElement) {
  form
    .querySelectorAll<HTMLInputElement>('input[type="password"]')
    .forEach((input) => {
      input.value = "";
    });
}

export function SignupForm() {
  const router = useRouter();
  const { refreshSession } = useAuth();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const { remaining, isCoolingDown, startCooldown, cooldownLabel } =
    useEmailRequestCooldown("signup");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlightRef.current || isLoading || isCoolingDown) return;

    const form = e.currentTarget;
    setError(null);
    inFlightRef.current = true;
    setIsLoading(true);

    try {
      const formData = new FormData(form);
      const nextEmail = String(formData.get("email") ?? "").trim();
      const password = String(formData.get("password") ?? "");
      const confirmPassword = String(formData.get("confirmPassword") ?? "");

      setEmail(nextEmail);

      if (!nextEmail || !password) {
        setError("Please fill in all required fields.");
        clearPasswordFields(form);
        return;
      }

      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        clearPasswordFields(form);
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        clearPasswordFields(form);
        return;
      }

      // Single signUp call per submission — no automatic retries.
      const { data, error: signUpError } = await authService.signUp(
        nextEmail,
        password
      );

      if (signUpError) {
        setError(mapAuthError(signUpError, "signup"));
        clearPasswordFields(form);
        return;
      }

      if (data.user && !data.session) {
        // Confirmation email was sent — start client cooldown.
        startCooldown();
        clearPasswordFields(form);
        router.push(`/verify-email?email=${encodeURIComponent(nextEmail)}`);
        return;
      }

      clearPasswordFields(form);
      await refreshSession();
      redirectAfterAuth("/dashboard");
    } catch (err) {
      setError(
        mapAuthError(
          {
            message:
              err instanceof Error ? err.message : GENERIC_AUTH_ERROR_MESSAGE,
          },
          "signup"
        )
      );
      clearPasswordFields(form);
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <AuthForm
      submitLabel={cooldownLabel ?? "Create Account"}
      onSubmit={handleSubmit}
      isLoading={isLoading}
      disabled={isCoolingDown}
      error={error}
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
      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
        hint={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
        required
        disabled={isLoading || isCoolingDown}
      />
      <Input
        label="Confirm Password"
        name="confirmPassword"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
        required
        disabled={isLoading || isCoolingDown}
      />
    </AuthForm>
  );
}
