import { describe, expect, it } from "vitest";

function isPremiumStatus(status: string | null | undefined): boolean {
  return status === "active" || status === "trialing";
}

describe("premium subscription status", () => {
  it("grants premium only for active or trialing", () => {
    expect(isPremiumStatus("active")).toBe(true);
    expect(isPremiumStatus("trialing")).toBe(true);
    expect(isPremiumStatus("canceled")).toBe(false);
    expect(isPremiumStatus("past_due")).toBe(false);
    expect(isPremiumStatus("unpaid")).toBe(false);
    expect(isPremiumStatus("paused")).toBe(false);
    expect(isPremiumStatus("incomplete")).toBe(false);
    expect(isPremiumStatus("incomplete_expired")).toBe(false);
    expect(isPremiumStatus("inactive")).toBe(false);
  });
});
