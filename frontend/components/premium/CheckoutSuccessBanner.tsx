"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";

/**
 * Shown after Stripe Checkout redirects to /dashboard?success=true.
 * Polls /api/subscription until Premium unlocks (webhook is source of truth).
 */
export function CheckoutSuccessBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const success = searchParams.get("success") === "true";
  const [isPremium, setIsPremium] = useState(false);
  const [polling, setPolling] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const attempts = useRef(0);

  useEffect(() => {
    if (!success) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setPolling(true);
    attempts.current = 0;

    async function poll() {
      if (cancelled || attempts.current >= 10) {
        if (!cancelled) {
          setPolling(false);
          setTimedOut(true);
        }
        return;
      }
      attempts.current += 1;
      try {
        const res = await fetch("/api/subscription", { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as { isPremium?: boolean };
          if (json.isPremium) {
            if (!cancelled) {
              setIsPremium(true);
              setPolling(false);
              router.refresh();
            }
            return;
          }
        }
      } catch {
        // ignore transient poll errors
      }
      timer = setTimeout(poll, 2000);
    }

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [success, router]);

  if (!success) return null;

  return (
    <div
      role="status"
      className="mb-6 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground"
    >
      <div className="flex items-start gap-3">
        {polling && !isPremium ? (
          <Loader2 className="h-5 w-5 text-primary shrink-0 animate-spin mt-0.5" aria-hidden />
        ) : (
          <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden />
        )}
        <div className="min-w-0">
          <p className="font-medium">Payment successful</p>
          {isPremium ? (
            <p className="text-muted mt-1">
              SafePeds Premium is active. Cycle Builder, Bloodwork, Risk, AI, and Health Library are unlocked.
            </p>
          ) : polling ? (
            <p className="text-muted mt-1">
              Confirming your subscription with Stripe… Premium features unlock as soon as payment is verified.
            </p>
          ) : timedOut ? (
            <p className="text-muted mt-1">
              Your payment was received, but access is still being confirmed.{" "}
              <Link href="/settings" className="text-primary hover:underline">
                Check Settings
              </Link>{" "}
              or refresh shortly.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
