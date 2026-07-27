import { describe, expect, it, vi } from "vitest";
import {
  completeAuthCallback,
  isPkceVerifierError,
  parseAuthCallbackUrl,
  resolvePostAuthPath,
  sanitizeNextPath,
} from "./complete-auth-callback";

describe("auth callback helpers", () => {
  it("sanitizes next paths", () => {
    expect(sanitizeNextPath("/dashboard")).toBe("/dashboard");
    expect(sanitizeNextPath("//evil.com")).toBe("/dashboard");
    expect(sanitizeNextPath("https://evil.com")).toBe("/dashboard");
    expect(sanitizeNextPath(null)).toBe("/dashboard");
  });

  it("routes recovery callbacks to reset-password", () => {
    expect(resolvePostAuthPath(null, "recovery")).toBe("/reset-password");
    expect(resolvePostAuthPath("/dashboard", "recovery")).toBe("/reset-password");
    expect(resolvePostAuthPath("/settings", "signup")).toBe("/settings");
  });

  it("parses code and token_hash callback urls", () => {
    const withCode = parseAuthCallbackUrl(
      "https://app.example.com/auth/callback?code=abc&next=%2Fdashboard"
    );
    expect(withCode.code).toBe("abc");
    expect(withCode.next).toBe("/dashboard");

    const withHash = parseAuthCallbackUrl(
      "https://app.example.com/auth/callback?token_hash=xyz&type=recovery"
    );
    expect(withHash.tokenHash).toBe("xyz");
    expect(withHash.type).toBe("recovery");
    expect(withHash.next).toBe("/reset-password");
  });

  it("detects PKCE verifier errors", () => {
    expect(isPkceVerifierError("PKCE code verifier not found in storage")).toBe(true);
    expect(isPkceVerifierError("Invalid login credentials")).toBe(false);
  });

  it("exchanges code via exchangeCodeForSession(href)", async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({ error: null });
    const getSession = vi
      .fn()
      .mockResolvedValue({ data: { session: { access_token: "t", user: { id: "1" } } } });
    const client = {
      auth: { exchangeCodeForSession, verifyOtp: vi.fn(), getSession },
    };

    const result = await completeAuthCallback(
      client as never,
      "https://app.example.com/auth/callback?code=pkce-code&next=%2Fdashboard"
    );

    expect(exchangeCodeForSession).toHaveBeenCalledWith(
      "https://app.example.com/auth/callback?code=pkce-code&next=%2Fdashboard"
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.next).toBe("/dashboard");
  });

  it("prefers token_hash verifyOtp for cross-device links", async () => {
    const verifyOtp = vi.fn().mockResolvedValue({ error: null });
    const exchangeCodeForSession = vi.fn();
    const getSession = vi
      .fn()
      .mockResolvedValue({ data: { session: { access_token: "t", user: { id: "1" } } } });
    const client = {
      auth: { exchangeCodeForSession, verifyOtp, getSession },
    };

    const result = await completeAuthCallback(
      client as never,
      "https://app.example.com/auth/callback?token_hash=th&type=email"
    );

    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: "th", type: "email" });
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
    expect(result.ok).toBe(true);
  });

  it("maps PKCE failures to a sign-in suggestion instead of raw error", async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({
      error: new Error("PKCE code verifier not found in storage"),
    });
    const client = {
      auth: {
        exchangeCodeForSession,
        verifyOtp: vi.fn(),
        getSession: vi.fn(),
      },
    };

    const result = await completeAuthCallback(
      client as never,
      "https://app.example.com/auth/callback?code=abc"
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.suggestLogin).toBe(true);
      expect(result.title.toLowerCase()).toContain("sign in");
      expect(result.detail.toLowerCase()).not.toContain("pkce code verifier not found");
    }
  });
});
