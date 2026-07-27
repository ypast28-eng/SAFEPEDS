import { requirePremiumPage } from "@/lib/subscription";

export const dynamic = "force-dynamic";

/** Server-side Premium gate for all routes in this group. */
export default async function PremiumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePremiumPage();
  return <>{children}</>;
}
