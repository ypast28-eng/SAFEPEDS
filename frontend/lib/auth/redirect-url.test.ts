import { describe, expect, it } from "vitest";
import {
  buildAuthRedirectUrl,
  buildPasswordResetRedirectUrl,
  getSiteOrigin,
} from "./redirect-url";

describe("auth redirect urls", () => {
  it("strips trailing slashes from origins", () => {
    expect(getSiteOrigin("https://example.com/")).toBe("https://example.com");
  });

  it("builds password reset redirect through auth callback", () => {
    expect(buildPasswordResetRedirectUrl("https://app.example.com")).toBe(
      "https://app.example.com/auth/callback?next=%2Freset-password"
    );
  });

  it("builds generic auth callback urls", () => {
    expect(buildAuthRedirectUrl("/auth/callback", "https://app.example.com/")).toBe(
      "https://app.example.com/auth/callback"
    );
  });
});
