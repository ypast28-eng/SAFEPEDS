import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import {
  isStripeEventProcessed,
  markStripeEventProcessed,
} from "@/lib/stripe/webhook-events";
import {
  saveStripeCustomerId,
  syncStripeSubscription,
} from "@/lib/stripe/sync-subscription";

export const runtime = "nodejs";

async function handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  if (session.mode !== "subscription") return;

  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;

  if (!subscriptionId) return;

  const userId =
    session.client_reference_id?.trim() ||
    session.metadata?.supabase_user_id?.trim() ||
    null;

  if (userId && session.customer) {
    const customerId =
      typeof session.customer === "string" ? session.customer : session.customer.id;
    await saveStripeCustomerId(userId, customerId);
  }

  await syncStripeSubscription(subscriptionId);
}

async function handleSubscriptionEvent(subscription: Stripe.Subscription): Promise<void> {
  await syncStripeSubscription(subscription.id);
}

async function handleInvoiceEvent(invoice: Stripe.Invoice): Promise<void> {
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;
  await syncStripeSubscription(subscriptionId);
}

function getInvoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const withLegacy = invoice as Stripe.Invoice & {
    subscription?: string | Stripe.Subscription | null;
    parent?: { subscription_details?: { subscription?: string | null } };
  };
  const legacy = withLegacy.subscription;
  if (typeof legacy === "string") return legacy;
  if (legacy && typeof legacy === "object" && "id" in legacy) return legacy.id;
  return withLegacy.parent?.subscription_details?.subscription ?? null;
}

async function processEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await handleSubscriptionEvent(event.data.object as Stripe.Subscription);
      break;
    case "invoice.paid":
    case "invoice.payment_failed":
      await handleInvoiceEvent(event.data.object as Stripe.Invoice);
      break;
    default:
      break;
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[stripe/webhook] missing STRIPE_WEBHOOK_SECRET");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error(
      "[stripe/webhook] signature verification failed",
      err instanceof Error ? err.message : err
    );
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (await isStripeEventProcessed(event.id)) {
    return NextResponse.json({ received: true });
  }

  try {
    await processEvent(event);
    await markStripeEventProcessed(event.id, event.type);
  } catch (err) {
    console.error("[stripe/webhook] handler error", {
      type: event.type,
      message: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
