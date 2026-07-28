import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserSubscription } from "@/lib/subscription";
import { AppShell } from "@/components/layout";

/** Shared layout for all authenticated app pages */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    redirect("/");
  }

  let isPremium = false;

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      redirect("/");
    }

    const subscription = await getUserSubscription(user.id);
    isPremium = subscription.isPremium;
  } catch {
    redirect("/");
  }

  return <AppShell isPremium={isPremium}>{children}</AppShell>;
}
