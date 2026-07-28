import { redirect } from "next/navigation";

/**
 * Legacy success URL — Checkout now returns to /dashboard?success=true.
 * Keep this route so old session bookmarks still work.
 */
export default function BillingSuccessRedirectPage() {
  redirect("/dashboard?success=true");
}
