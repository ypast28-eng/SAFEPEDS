import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function isStripeEventProcessed(eventId: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("stripe_webhook_events")
    .select("stripe_event_id")
    .eq("stripe_event_id", eventId)
    .maybeSingle();

  if (error) {
    console.error("[stripe/webhook] idempotency check failed", { eventId, code: error.code });
    return false;
  }

  return Boolean(data);
}

export async function markStripeEventProcessed(
  eventId: string,
  eventType: string
): Promise<void> {
  const { error } = await supabaseAdmin.from("stripe_webhook_events").insert({
    stripe_event_id: eventId,
    event_type: eventType,
  });

  if (error && error.code !== "23505") {
    console.error("[stripe/webhook] failed to mark event processed", {
      eventId,
      code: error.code,
    });
    throw error;
  }
}
