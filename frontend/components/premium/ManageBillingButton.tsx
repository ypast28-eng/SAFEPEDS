"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

export function ManageBillingButton({
  label = "Manage Billing",
  variant = "outline" as const,
}: {
  label?: string;
  variant?: "primary" | "outline" | "secondary";
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function openPortal() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/create-portal-session", { method: "POST" });
      const json = (await res.json()) as { url?: string; message?: string; error?: string };
      if (!res.ok || !json.url) {
        setError(json.message ?? json.error ?? "Could not open billing portal.");
        return;
      }
      window.location.href = json.url;
    } catch {
      setError("Could not open billing portal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button variant={variant} onClick={openPortal} isLoading={loading} disabled={loading}>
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
