import { authDevLog } from "@/lib/auth/dev-log";

export const EMAIL_RATE_LIMIT_MESSAGE =
  "Too many email requests have been made. Please wait an hour before trying again.";

export const GENERIC_AUTH_ERROR_MESSAGE =
  "Something went wrong. Please try again.";

/** Minimal shape covering Supabase AuthError / AuthApiError fields we use. */
export type AuthErrorLike = {
  message?: string | null;
  status?: number | null;
  code?: string | null;
  name?: string | null;
} | null | undefined;

const RATE_LIMIT_CODES = new Set([
  "over_email_send_rate_limit",
  "email_rate_limit_exceeded",
  "over_request_rate_limit",
  "too_many_requests",
]);

export function isEmailRateLimitError(error: AuthErrorLike): boolean {
  if (!error) return false;

  if (error.status === 429) return true;

  const code = (error.code ?? "").toLowerCase();
  if (code && RATE_LIMIT_CODES.has(code)) return true;
  if (code.includes("rate_limit") || code.includes("rate-limit")) return true;

  const message = (error.message ?? "").toLowerCase();
  return message.includes("rate limit");
}

/**
 * Map Supabase (or similar) auth errors to safe, user-facing copy.
 * Full provider errors are logged in development only — never shown in production UI.
 */
export function mapAuthError(
  error: AuthErrorLike,
  context: string = "auth"
): string {
  if (!error) return GENERIC_AUTH_ERROR_MESSAGE;

  authDevLog(`Supabase auth error (${context})`, {
    message: error.message ?? null,
    status: error.status ?? null,
    code: error.code ?? null,
    name: error.name ?? null,
  });

  if (isEmailRateLimitError(error)) {
    return EMAIL_RATE_LIMIT_MESSAGE;
  }

  const message = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();

  if (
    code === "user_already_exists" ||
    message.includes("already registered") ||
    message.includes("user already exists")
  ) {
    return "An account with this email already exists. Try signing in or resetting your password.";
  }

  if (
    code === "validation_failed" ||
    message.includes("invalid email") ||
    message.includes("unable to validate email")
  ) {
    return "Please enter a valid email address.";
  }

  if (
    code === "weak_password" ||
    message.includes("password should be") ||
    message.includes("password is too weak")
  ) {
    return "Please choose a stronger password that meets the minimum requirements.";
  }

  if (
    code === "same_password" ||
    message.includes("different from the old password")
  ) {
    return "Please choose a password that is different from your current one.";
  }

  // Never surface raw provider errors in the UI.
  return GENERIC_AUTH_ERROR_MESSAGE;
}
