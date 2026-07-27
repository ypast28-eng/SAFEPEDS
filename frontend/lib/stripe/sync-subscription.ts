import "server-only";
import type Stripe from "stripe";
import { stripe, getStripePremiumPriceId } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";

function unixToIso(value: number | null | undefined): string | null {
  if (value == null || Number.isNaN(value)) return null;
  return new Date(value * 1000).toISOString();
}

function getSubscriptionPeriod(
  subscription: Stripe.Subscription
): { start: string | null; end: string | null } {
  const item = subscription.items.data[0];
  if (!item) return { start: null, end: null };
  return {
    start: unixToIso(item.current_period_start),
    end: unixToIso(item.current_period_end),
  };
}

function getPremiumPriceItem(
  subscription: Stripe.Subscription,
  premiumPriceId: string
): Stripe.SubscriptionItem | null {
  return (
    subscription.items.data.find((item) => item.price.id === premiumPriceId) ?? null
  );
}

async function resolveSupabaseUserId(
  subscription: Stripe.Subscription,
  customer: Stripe.Customer | Stripe.DeletedCustomer
): Promise<string | null> {
  const fromSubMeta = subscription.metadata?.supabase_user_id?.trim();
  if (fromSubMeta) return fromSubMeta;

  if (!("deleted" in customer && customer.deleted)) {
    const fromCustomerMeta = customer.metadata?.supabase_user_id?.trim();
    if (fromCustomerMeta) return fromCustomerMeta;
  }

  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer?.id;

  if (!customerId) return null;

  const { data } = await supabaseAdmin
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  return data?.user_id ?? null;
}

export async function syncStripeSubscription(subscriptionId: string): Promise<void> {
  const premiumPriceId = getStripePremiumPriceId();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["customer"],
  });

  const premiumItem = getPremiumPriceItem(subscription, premiumPriceId);
  if (!premiumItem) {
    console.warn("[stripe/sync] subscription missing premium price", {
      subscriptionId,
      premiumPriceId,
    });
    return;
  }

  const customer = subscription.customer;
  const customerObj =
    typeof customer === "string"
      ? await stripe.customers.retrieve(customer)
      : customer;

  const userId = await resolveSupabaseUserId(subscription, customerObj);
  if (!userId) {
    console.error("[stripe/sync] could not resolve supabase user id", { subscriptionId });
    return;
  }

  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const { start, end } = getSubscriptionPeriod(subscription);

  const { error } = await supabaseAdmin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      stripe_price_id: premiumItem.price.id,
      status: subscription.status,
      cancel_at_period_end: subscription.cancel_at_period_end,
      current_period_start: start,
      current_period_end: end,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    console.error("[stripe/sync] upsert failed", { subscriptionId, code: error.code });
    throw error;
  }
}

export async function saveStripeCustomerId(
  userId: string,
  stripeCustomerId: string
): Promise<void> {
  const { error } = await supabaseAdmin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: stripeCustomerId,
      status: "inactive",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    console.error("[stripe/sync] failed to save customer id", { userId, code: error.code });
    throw error;
  }
}

export async function findActivePremiumSubscriptionForCustomer(
  stripeCustomerId: string
): Promise<Stripe.Subscription | null> {
  const premiumPriceId = getStripePremiumPriceId();
  const list = await stripe.subscriptions.list({
    customer: stripeCustomerId,
    status: "all",
    limit: 20,
  });

  return (
    list.data.find(
      (sub) =>
        (sub.status === "active" || sub.status === "trialing") &&
        sub.items.data.some((item) => item.price.id === premiumPriceId)
    ) ?? null
  );
}
