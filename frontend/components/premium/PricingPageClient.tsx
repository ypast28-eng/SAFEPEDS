"use client";

import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { Card, Badge } from "@/components/ui";
import { SubscribeButton } from "@/components/premium";
import { APP_NAME } from "@/lib/constants";

const PREMIUM_FEATURES = [
  "Cycle Builder",
  "My Cycles",
  "Bloodwork tracking and uploads",
  "Risk Dashboard",
  "AI Insights",
  "AI Chat",
  "Health Library",
];

interface PricingPageClientProps {
  premiumRequired?: boolean;
  checkoutCancelled?: boolean;
  feature?: string | null;
}

export function PricingPageClient({
  premiumRequired,
  checkoutCancelled,
  feature,
}: PricingPageClientProps) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          {premiumRequired && (
            <div
              role="status"
              className="mb-6 rounded-lg border border-secondary/30 bg-secondary/10 px-4 py-3 text-sm text-foreground"
            >
              SafePeds Premium is required to access this feature
              {feature ? ` (${feature.replace(/-/g, " ")})` : ""}.
            </div>
          )}

          {checkoutCancelled && (
            <div
              role="status"
              className="mb-6 rounded-lg border border-border bg-surface-elevated px-4 py-3 text-sm text-muted"
            >
              Checkout was cancelled. No payment was made — you can subscribe whenever you are ready.
            </div>
          )}

          <div className="text-center mb-10">
            <Badge variant="secondary" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              Premium
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">SafePeds Premium</h1>
            <p className="text-muted mt-3 max-w-xl mx-auto">
              Full enhanced-athlete monitoring for {APP_NAME}. Educational tools only — not medical advice.
            </p>
          </div>

          <Card variant="elevated" padding="lg" className="border border-primary/20">
            <div className="text-center mb-8">
              <p className="text-sm text-muted uppercase tracking-wider">MONTHLY SUBSCRIPTION</p>
              <p className="text-4xl font-bold text-foreground mt-2">
                A$19.99 <span className="text-lg font-normal text-muted">per month</span>
              </p>
              <p className="text-sm text-muted mt-2">Cancel anytime through the Stripe Customer Portal</p>
            </div>

            <ul className="space-y-3 mb-8">
              {PREMIUM_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>

            <SubscribeButton label="Subscribe to Premium" fullWidth />

            <p className="text-xs text-muted text-center mt-4">
              Already subscribed?{" "}
              <Link href="/settings" className="text-primary hover:underline">
                Manage billing in Settings
              </Link>
            </p>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  );
}
