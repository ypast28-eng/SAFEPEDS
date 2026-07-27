import "server-only";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type PremiumSubscription = {
  isPremium: boolean;
  status: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
};

const INACTIVE_SUBSCRIPTION: PremiumSubscription = {
  isPremium: false,
  status: "inactive",
  stripeCustomerId: null,
  stripeSubscriptionId: null,
  currentPeriodStart: null,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
};

function isPremiumStatus(status: string | null | undefined): boolean {
  return status === "active" || status === "trialing";
}

type SubscriptionRow = {
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
};

function mapRow(row: SubscriptionRow | null): PremiumSubscription {
  if (!row) return { ...INACTIVE_SUBSCRIPTION };
  const status = row.status ?? "inactive";
  return {
    isPremium: isPremiumStatus(status),
    status,
    stripeCustomerId: row.stripe_customer_id,
    stripeSubscriptionId: row.stripe_subscription_id,
    currentPeriodStart: row.current_period_start,
    currentPeriodEnd: row.current_period_end,
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
  };
}

export async function getUserSubscription(userId: string): Promise<PremiumSubscription> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { ...INACTIVE_SUBSCRIPTION };
  }

  try {
    const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select(
      "stripe_customer_id, stripe_subscription_id, status, current_period_start, current_period_end, cancel_at_period_end"
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("[subscription] failed to load subscription", { userId, code: error.code });
    return { ...INACTIVE_SUBSCRIPTION };
  }

  return mapRow(data as SubscriptionRow | null);
  } catch {
    return { ...INACTIVE_SUBSCRIPTION };
  }
}

export async function requirePremiumPage(
  redirectPath?: string
): Promise<{ user: { id: string; email?: string }; subscription: PremiumSubscription }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    const login = redirectPath
      ? `/login?redirect=${encodeURIComponent(redirectPath)}`
      : "/login";
    redirect(login);
  }

  const subscription = await getUserSubscription(user.id);
  if (!subscription.isPremium) {
    redirect("/pricing?premiumRequired=true");
  }

  return {
    user: { id: user.id, email: user.email },
    subscription,
  };
}

export type PremiumApiResult =
  | {
      ok: true;
      user: { id: string; email?: string };
      subscription: PremiumSubscription;
    }
  | {
      ok: false;
      response: Response;
    };

export async function requirePremiumApi(): Promise<PremiumApiResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const subscription = await getUserSubscription(user.id);
  if (!subscription.isPremium) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "PREMIUM_REQUIRED",
          message: "A SafePeds Premium subscription is required to use this feature.",
        },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    user: { id: user.id, email: user.email },
    subscription,
  };
}

export function publicSubscriptionPayload(subscription: PremiumSubscription) {
  return {
    isPremium: subscription.isPremium,
    status: subscription.status,
    currentPeriodStart: subscription.currentPeriodStart,
    currentPeriodEnd: subscription.currentPeriodEnd,
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
  };
}
