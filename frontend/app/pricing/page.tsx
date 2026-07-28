import type { Metadata } from "next";
import { PricingPageClient } from "@/components/premium/PricingPageClient";

export const metadata: Metadata = {
  title: "Pricing — SafePeds Premium",
  description: "SafePeds Premium — A$7.99 per week. Unlock Cycle Builder, Bloodwork, Risk, AI, and Health Library.",
};

interface PageProps {
  searchParams: Promise<{
    premiumRequired?: string;
    checkout?: string;
    canceled?: string;
    feature?: string;
  }>;
}

export default async function PricingPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const checkoutCancelled =
    params.canceled === "true" || params.checkout === "cancelled";

  return (
    <PricingPageClient
      premiumRequired={params.premiumRequired === "true"}
      checkoutCancelled={checkoutCancelled}
      feature={params.feature ?? null}
    />
  );
}
