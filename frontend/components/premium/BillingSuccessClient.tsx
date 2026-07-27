"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { Button, Card } from "@/components/ui";

type SubscriptionState = {
  isPremium: boolean;
  status: string;
};

export function BillingSuccessClient() {
  const [subscription, setSubscription] = useState<SubscriptionState | null>(null);
  const [polling, setPolling] = useState(true);
  const attempts = useRef(0);
  const maxAttempts = 10;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      if (cancelled || attempts.current >= maxAttempts) {
        setPolling(false);
        return;
      }
      attempts.current += 1;
      try {
        const res = await fetch("/api/subscription", { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as SubscriptionState;
          if (!cancelled) setSubscription(json);
          if (json.isPremium) {
            setPolling(false);
            return;
          }
        }
      } catch {
        // ignore transient errors while polling
      }
      timer = setTimeout(poll, 2000);
    }

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const activated = subscription?.isPremium === true;

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-20 px-4">
        <Card variant="elevated" padding="lg" className="max-w-lg mx-auto text-center">
          {polling && !activated ? (
            <Loader2 className="h-10 w-10 text-primary mx-auto animate-spin mb-4" aria-hidden />
          ) : (
            <CheckCircle2 className="h-10 w-10 text-primary mx-auto mb-4" aria-hidden />
          )}

          <h1 className="text-2xl font-bold text-foreground mb-3">Payment successful</h1>
          <p className="text-sm text-muted leading-relaxed mb-6">
            Your SafePeds Premium subscription is being confirmed. Your Premium features will unlock
            as soon as Stripe confirms the payment.
          </p>

          {polling && !activated && (
            <p className="text-xs text-muted mb-4" role="status">
              Checking activation…
            </p>
          )}

          {activated && (
            <p className="text-sm text-primary mb-4" role="status">
              Premium is active — welcome aboard!
            </p>
          )}

          {!polling && !activated && (
            <p className="text-sm text-secondary mb-4" role="status">
              Your payment was received, but your access is still being confirmed. Refresh your
              account page shortly.
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/dashboard">
              <Button fullWidth>Return to Dashboard</Button>
            </Link>
            <Link href="/settings">
              <Button variant="outline" fullWidth>
                View Account
              </Button>
            </Link>
          </div>
        </Card>
      </main>
      <Footer />
    </>
  );
}
