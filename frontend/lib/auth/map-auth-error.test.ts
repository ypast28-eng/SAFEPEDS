import { describe, expect, it } from "vitest";
import {
  EMAIL_RATE_LIMIT_MESSAGE,
  GENERIC_AUTH_ERROR_MESSAGE,
  isEmailRateLimitError,
  mapAuthError,
} from "./map-auth-error";

describe("isEmailRateLimitError", () => {
  it("detects HTTP 429", () => {
    expect(isEmailRateLimitError({ status: 429, message: "anything" })).toBe(true);
  });

  it("detects known rate-limit codes", () => {
    expect(
      isEmailRateLimitError({ code: "over_email_send_rate_limit", message: "" })
    ).toBe(true);
  });

  it("detects case-insensitive rate limit message", () => {
    expect(
      isEmailRateLimitError({ message: "Email Rate Limit Exceeded" })
    ).toBe(true);
  });

  it("returns false for unrelated errors", () => {
    expect(isEmailRateLimitError({ message: "Invalid login credentials" })).toBe(
      false
    );
  });
});

describe("mapAuthError", () => {
  it("maps rate-limit errors to the friendly wait message", () => {
    expect(mapAuthError({ message: "email rate limit exceeded", status: 429 })).toBe(
      EMAIL_RATE_LIMIT_MESSAGE
    );
  });

  it("maps already-registered errors", () => {
    expect(mapAuthError({ message: "User already registered" })).toContain(
      "already exists"
    );
  });

  it("never returns the raw provider message for unknown errors", () => {
    const raw = "secret internal provider dump xyz";
    expect(mapAuthError({ message: raw })).toBe(GENERIC_AUTH_ERROR_MESSAGE);
    expect(mapAuthError({ message: raw })).not.toContain("secret");
  });
});
