import { config } from "@/lib/config";
import {
  AUTH_CALLBACK_PATH,
  RESET_PASSWORD_PATH,
} from "@/lib/auth/routes";

/** Prefer the live browser origin so reset links match the site the user is on. */
export function getSiteOrigin(
  windowOrigin?: string | null,
  fallback = config.app.url
): string {
  const origin = (windowOrigin ?? fallback).replace(/\/$/, "");
  return origin;
}

export function buildAuthRedirectUrl(
  path: string,
  windowOrigin?: string | null
): string {
  return `${getSiteOrigin(windowOrigin)}${path}`;
}

/** Password reset must go through /auth/callback so the session is established first. */
export function buildPasswordResetRedirectUrl(windowOrigin?: string | null): string {
  return buildAuthRedirectUrl(
    `${AUTH_CALLBACK_PATH}?next=${encodeURIComponent(RESET_PASSWORD_PATH)}`,
    windowOrigin
  );
}

/** Email confirmation / magic-link redirect — always the auth callback page. */
export function buildEmailAuthRedirectUrl(windowOrigin?: string | null): string {
  return buildAuthRedirectUrl(AUTH_CALLBACK_PATH, windowOrigin);
}
