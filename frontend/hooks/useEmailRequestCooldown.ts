"use client";

import { useCallback, useEffect, useState } from "react";

const DEFAULT_SECONDS = 60;

function storageKey(key: string): string {
  return `pedsafe:email-request-cooldown:${key}`;
}

function readRemaining(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = sessionStorage.getItem(storageKey(key));
    if (!raw) return 0;
    const endsAt = Number(raw);
    if (!Number.isFinite(endsAt)) return 0;
    return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

/**
 * 60-second client-side cooldown after a successful auth email request.
 * Persists for the browser tab via sessionStorage.
 */
export function useEmailRequestCooldown(
  key: string,
  seconds: number = DEFAULT_SECONDS
) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    setRemaining(readRemaining(key));
    const id = window.setInterval(() => {
      setRemaining(readRemaining(key));
    }, 250);
    return () => window.clearInterval(id);
  }, [key]);

  const startCooldown = useCallback(() => {
    if (typeof window === "undefined") return;
    const endsAt = Date.now() + seconds * 1000;
    try {
      sessionStorage.setItem(storageKey(key), String(endsAt));
    } catch {
      // ignore quota / private-mode failures — in-memory still works this tick
    }
    setRemaining(seconds);
  }, [key, seconds]);

  const isCoolingDown = remaining > 0;

  return {
    remaining,
    isCoolingDown,
    startCooldown,
    cooldownLabel: isCoolingDown ? `Try again in ${remaining}s` : null,
  };
}
