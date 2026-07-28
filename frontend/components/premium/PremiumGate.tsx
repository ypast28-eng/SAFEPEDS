"use client";

import Link from "next/link";
import { Lock, Sparkles } from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";

export type PremiumGateProps = {
  isPremium: boolean;
  featureName: string;
  children: React.ReactNode;
};

export function PremiumGate({ isPremium, featureName, children }: PremiumGateProps) {
  if (isPremium) return <>{children}</>;

  return (
    <Card variant="elevated" padding="lg" className="max-w-lg mx-auto text-center">
      <div className="flex justify-center mb-4">
        <div className="h-12 w-12 rounded-xl bg-secondary/15 border border-secondary/30 flex items-center justify-center">
          <Lock className="h-6 w-6 text-secondary" aria-hidden />
        </div>
      </div>
      <Badge variant="secondary" className="mb-3">
        <Sparkles className="h-3 w-3 mr-1" />
        Premium feature
      </Badge>
      <h2 className="text-lg font-semibold text-foreground mb-2">{featureName}</h2>
      <p className="text-sm text-muted mb-1">PEDSAFE Premium</p>
      <p className="text-2xl font-bold text-foreground mb-4">A$19.99 per month</p>
      <p className="text-sm text-muted mb-6">
        Upgrade to unlock this feature and the full enhanced-athlete toolkit.
      </p>
      <Link href="/pricing">
        <Button fullWidth>Upgrade to Premium</Button>
      </Link>
    </Card>
  );
}
