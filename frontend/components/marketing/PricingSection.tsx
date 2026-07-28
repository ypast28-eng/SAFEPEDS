import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";

const PREMIUM_FEATURES = [
  "Cycle Builder",
  "My Cycles",
  "Bloodwork tracking and uploads",
  "Risk Dashboard",
  "AI Insights",
  "AI Chat",
  "Health Library",
] as const;

export function PricingSection() {
  return (
    <section id="pricing" className="py-24 lg:py-32 bg-surface/50 border-y border-border/30">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-semibold text-secondary uppercase tracking-wider mb-3">
            Premium Pricing
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            PEDSAFE Premium
          </h2>
          <p className="text-muted text-lg">
            Unlock the full PEDSAFE experience with advanced tracking, educational AI tools,
            and premium health monitoring features.
          </p>
        </div>

        <Card
          variant="elevated"
          padding="lg"
          className="max-w-3xl mx-auto border border-primary/20 shadow-[0_0_40px_rgba(20,184,166,0.10)]"
        >
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              Most Popular
            </Badge>
            <p className="text-sm text-muted uppercase tracking-wider">Monthly subscription</p>
            <p className="text-4xl font-bold text-foreground mt-2">
              A$19.99 <span className="text-lg font-normal text-muted">per month</span>
            </p>
            <p className="text-sm text-muted mt-2">
              Cancel anytime through the Stripe Customer Portal.
            </p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            {PREMIUM_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-sm">
                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-muted">{feature}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/signup" className="flex-1">
              <Button fullWidth>Get Started</Button>
            </Link>
            <Link href="/pricing" className="flex-1">
              <Button variant="outline" fullWidth>
                View Full Pricing
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
