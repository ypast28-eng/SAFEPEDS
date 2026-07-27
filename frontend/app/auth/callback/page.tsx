import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCallbackClient } from "@/components/auth/AuthCallbackClient";

export const metadata: Metadata = {
  title: "Confirming…",
};

function CallbackFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <p className="text-sm text-muted animate-pulse">Confirming your email…</p>
    </div>
  );
}

/**
 * Client-side auth callback for email confirmation, password recovery,
 * and magic links. Exchanges the code / token_hash for a session in the
 * browser, then redirects to the dashboard (or /reset-password).
 */
export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<CallbackFallback />}>
      <AuthCallbackClient />
    </Suspense>
  );
}
