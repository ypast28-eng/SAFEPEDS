import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  stripe,
  getStripePremiumPriceId,
  getAppUrl,
  isStripeCheckoutUrl,
} from "@/lib/stripe";
import { getUserSubscription } from "@/lib/subscription";
import {
  findActivePremiumSubscriptionForCustomer,
  saveStripeCustomerId,
  syncStripeSubscription,
} from "@/lib/stripe/sync-subscription";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!user.email) {
      return NextResponse.json(
        { error: "EMAIL_REQUIRED", message: "A verified email address is required." },
        { status: 400 }
      );
    }

    const subscription = await getUserSubscription(user.id);
    if (subscription.isPremium) {
      return NextResponse.json(
        {
          error: "ALREADY_SUBSCRIBED",
          message: "You already have an active SafePeds Premium subscription.",
        },
        { status: 409 }
      );
    }

    const priceId = getStripePremiumPriceId();
    let stripeCustomerId = subscription.stripeCustomerId;

    if (stripeCustomerId) {
      const existing = await findActivePremiumSubscriptionForCustomer(stripeCustomerId);
      if (existing) {
        await syncStripeSubscription(existing.id);
        return NextResponse.json(
          {
            error: "ALREADY_SUBSCRIBED",
            message: "You already have an active SafePeds Premium subscription.",
          },
          { status: 409 }
        );
      }
    }

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      stripeCustomerId = customer.id;
      await saveStripeCustomerId(user.id, stripeCustomerId);
    }

    const appUrl = getAppUrl(request);
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: stripeCustomerId,
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: user.id,
      allow_promotion_codes: true,
      success_url: `${appUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/pricing?checkout=cancelled`,
      metadata: { supabase_user_id: user.id },
      subscription_data: {
        metadata: { supabase_user_id: user.id },
      },
    });

    if (!session.url || !isStripeCheckoutUrl(session.url)) {
      console.error("[stripe/checkout] invalid checkout url returned");
      return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[stripe/checkout] error", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Failed to start checkout. Please try again." },
      { status: 500 }
    );
  }
}
