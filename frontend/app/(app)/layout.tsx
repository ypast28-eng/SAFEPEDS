import { createClient } from "@/lib/supabase/server";
import { getUserSubscription } from "@/lib/subscription";
import { AppShell } from "@/components/layout";

/** Shared layout for all authenticated app pages */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let isPremium = false;

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const subscription = await getUserSubscription(user.id);
        isPremium = subscription.isPremium;
      }
    }
  } catch {
    isPremium = false;
  }

  return <AppShell isPremium={isPremium}>{children}</AppShell>;
}
