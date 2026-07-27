"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { tryCreateClient } from "@/lib/supabase/client";
import { completeAuthCallback } from "@/lib/auth/complete-auth-callback";
import { DEFAULT_LOGIN_REDIRECT } from "@/lib/auth/routes";

type ViewState =
  | { kind: "working"; label: string }
  | { kind: "success"; next: string }
  | { kind: "error"; title: string; detail: string; suggestLogin: boolean };

export function AuthCallbackClient() {
  const router = useRouter();
  const ran = useRef(false);
  const [view, setView] = useState<ViewState>({
    kind: "working",
    label: "Confirming your email…",
  });

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    let cancelled = false;

    async function run() {
      const supabase = tryCreateClient();
      if (!supabase) {
        if (!cancelled) {
          setView({
            kind: "error",
            title: "Supabase is not configured",
            detail: "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
            suggestLogin: true,
          });
        }
        return;
      }

      const result = await completeAuthCallback(supabase, window.location.href);
      if (cancelled) return;

      // Strip sensitive query/hash params from the address bar.
      window.history.replaceState({}, "", window.location.pathname);

      if (!result.ok) {
        setView({
          kind: "error",
          title: result.title,
          detail: result.detail,
          suggestLogin: result.suggestLogin,
        });
        return;
      }

      setView({ kind: "success", next: result.next });
      // Brief success state, then navigate — never bounce to /login on success.
      router.replace(result.next || DEFAULT_LOGIN_REDIRECT);
      router.refresh();
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      <div className="absolute inset-0 grid-pattern opacity-30" />
      <div className="glow-orb glow-orb-teal w-[400px] h-[400px] -top-32 -right-32" />

      <Card variant="elevated" padding="lg" className="relative w-full max-w-md">
        {view.kind === "working" && (
          <div className="text-center space-y-4 py-4">
            <Loader2 className="h-10 w-10 text-primary mx-auto animate-spin" />
            <h1 className="text-xl font-semibold text-foreground">{view.label}</h1>
            <p className="text-sm text-muted">
              Establishing your session. You will be redirected automatically.
            </p>
          </div>
        )}

        {view.kind === "success" && (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">You&apos;re signed in</h1>
            <p className="text-sm text-muted">Redirecting…</p>
          </div>
        )}

        {view.kind === "error" && (
          <div className="text-center space-y-4 py-2">
            <AlertTriangle className="h-10 w-10 text-secondary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">{view.title}</h1>
            <p className="text-sm text-muted leading-relaxed text-left">{view.detail}</p>
            <div className="flex flex-col gap-2 pt-2">
              {view.suggestLogin && (
                <Link href="/login">
                  <Button fullWidth>Continue to sign in</Button>
                </Link>
              )}
              <Link href="/verify-email">
                <Button variant="outline" fullWidth>
                  Resend verification email
                </Button>
              </Link>
              <Link href="/forgot-password">
                <Button variant="ghost" fullWidth>
                  Reset password
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
