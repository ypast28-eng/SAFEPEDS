import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { CheckoutSuccessBanner } from "@/components/premium";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <>
      <Suspense fallback={null}>
        <CheckoutSuccessBanner />
      </Suspense>
      <DashboardView />
    </>
  );
}
