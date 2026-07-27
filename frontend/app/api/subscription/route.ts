import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getUserSubscription,
  publicSubscriptionPayload,
} from "@/lib/subscription";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscription = await getUserSubscription(user.id);
    return NextResponse.json(publicSubscriptionPayload(subscription));
  } catch (err) {
    console.error("[api/subscription] error", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to load subscription" }, { status: 500 });
  }
}
