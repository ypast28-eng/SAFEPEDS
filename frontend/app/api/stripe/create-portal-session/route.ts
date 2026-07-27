import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe, getAppUrl, isStripePortalUrl } from "@/lib/stripe";
import { getUserSubscription } from "@/lib/subscription";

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

    const subscription = await getUserSubscription(user.id);
    if (!subscription.stripeCustomerId) {
      return NextResponse.json(
        {
          error: "NO_BILLING_ACCOUNT",
          message: "No billing account found. Subscribe to SafePeds Premium first.",
        },
        { status: 400 }
      );
    }

    const appUrl = getAppUrl(request);
    const portal = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${appUrl}/settings`,
    });

    if (!portal.url || !isStripePortalUrl(portal.url)) {
      console.error("[stripe/portal] invalid portal url returned");
      return NextResponse.json({ error: "Failed to open billing portal" }, { status: 500 });
    }

    return NextResponse.json({ url: portal.url });
  } catch (err) {
    console.error("[stripe/portal] error", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Failed to open billing portal. Please try again." },
      { status: 500 }
    );
  }
}
