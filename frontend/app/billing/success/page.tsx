import type { Metadata } from "next";
import { BillingSuccessClient } from "@/components/premium/BillingSuccessClient";

export const metadata: Metadata = {
  title: "Payment Successful",
};

export default function BillingSuccessPage() {
  return <BillingSuccessClient />;
}
