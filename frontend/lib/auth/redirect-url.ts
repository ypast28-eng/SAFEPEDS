import { config } from "@/lib/config";
import { RESET_PASSWORD_PATH } from "@/lib/auth/routes";

/** Prefer the live browser origin so reset links match the site the user is on. */
export function getSiteOrigin(
  windowOrigin?: string | null,
  fallback = config.app.url
): string {
  return (windowOrigin ?? fallback).replace(/\/$/, "");
}

export function buildAuthRedirectUrl(
  path: string,
  windowOrigin?: string | null
): string {
  return `${getSiteOrigin(windowOrigin)}${path}`;
}

/**
 * Password-reset email redirect.
 * Resolves to `{origin}/reset-password` (e.g. https://safepeds.vercel.app/reset-password).
 */
export function buildPasswordResetRedirectUrl(windowOrigin?: string | null): string {
  return buildAuthRedirectUrl(RESET_PASSWORD_PATH, windowOrigin);
}
