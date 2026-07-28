"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button, Card, CardDescription, CardHeader, CardTitle, Badge } from "@/components/ui";
import { ManageBillingButton, SubscribeButton } from "@/components/premium";

type PublicSubscription = {
  isPremium: boolean;
  status: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

export function SettingsAccountSection() {
  const { user, signOut } = useAuth();
  const [subscription, setSubscription] = useState<PublicSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/subscription", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: PublicSubscription | null) => setSubscription(data))
      .catch(() => setSubscription(null))
      .finally(() => setLoading(false));
  }, []);

  const isPremium = subscription?.isPremium === true;

  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle>Account & Billing</CardTitle>
        <CardDescription>Manage your session and PEDSAFE Premium subscription</CardDescription>
      </CardHeader>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Signed in as</p>
            <p className="text-xs text-muted mt-0.5">{user?.email ?? "—"}</p>
          </div>
          <Badge variant="success" dot>
            Active
          </Badge>
        </div>

        <div className="pt-2 border-t border-border/50 space-y-3">
          {loading ? (
            <p className="text-sm text-muted animate-pulse">Loading subscription…</p>
          ) : isPremium ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-secondary" />
                    PEDSAFE Premium
                  </p>
                  <p className="text-xs text-muted mt-0.5">A$19.99 per month</p>
                </div>
                <Badge variant="secondary">Premium</Badge>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-muted">Status</dt>
                  <dd className="text-foreground font-medium capitalize">{subscription?.status}</dd>
                </div>
                <div>
                  <dt className="text-muted">
                    {subscription?.cancelAtPeriodEnd ? "Access ends" : "Next billing"}
                  </dt>
                  <dd className="text-foreground font-medium">
                    {formatDate(subscription?.currentPeriodEnd ?? null)}
                  </dd>
                </div>
              </dl>
              {subscription?.cancelAtPeriodEnd && (
                <p className="text-xs text-secondary" role="status">
                  Your Premium access is scheduled to end on{" "}
                  {formatDate(subscription.currentPeriodEnd)}.
                </p>
              )}
              <ManageBillingButton label="Manage Billing" />
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Current Plan</p>
                  <p className="text-xs text-muted mt-0.5">Free plan</p>
                </div>
                <Badge variant="default">Free</Badge>
              </div>
              <p className="text-sm text-muted">
                Upgrade to PEDSAFE Premium — <strong className="text-foreground">A$19.99 per month</strong>
              </p>
              <SubscribeButton label="Upgrade to Premium" />
              <Link href="/pricing" className="text-xs text-primary hover:underline inline-block">
                View pricing details
              </Link>
            </>
          )}
        </div>

        <Button variant="danger" onClick={() => void signOut()} className="w-full sm:w-auto">
          Logout
        </Button>
      </div>
    </Card>
  );
}
