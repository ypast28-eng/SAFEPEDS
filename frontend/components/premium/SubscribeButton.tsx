"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";

type SubscribeButtonProps = {
  label?: string;
  fullWidth?: boolean;
  variant?: "primary" | "outline" | "secondary";
};

export function SubscribeButton({
  label = "Upgrade to Premium",
  fullWidth = false,
  variant = "primary",
}: SubscribeButtonProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubscribe() {
    if (loading) return;
    setError(null);

    if (!user) {
      router.push("/login?redirect=/pricing");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/stripe/create-checkout-session", { method: "POST" });
      const json = (await res.json()) as { url?: string; error?: string; message?: string };

      if (res.status === 409 && json.error === "ALREADY_SUBSCRIBED") {
        setError(json.message ?? "You already have an active subscription.");
        router.push("/settings");
        return;
      }

      if (!res.ok) {
        setError(json.message ?? json.error ?? "Could not start checkout.");
        return;
      }

      if (!json.url) {
        setError("Checkout URL missing. Please try again.");
        return;
      }

      window.location.href = json.url;
    } catch {
      setError("Could not start checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={fullWidth ? "w-full" : undefined}>
      <Button
        variant={variant}
        fullWidth={fullWidth}
        onClick={handleSubscribe}
        isLoading={loading}
        disabled={loading}
        aria-label={label}
      >
        {label}
      </Button>
      {error && (
        <p className="text-xs text-accent mt-2" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
