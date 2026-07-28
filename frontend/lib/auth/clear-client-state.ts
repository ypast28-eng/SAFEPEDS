"use client";

import { clearClientChatStorage } from "@/lib/ai/chat-storage";

const STORAGE_PREFIXES = ["sb-", "supabase.", "pedsafe:", "ped-health:"];

function clearMatchingStorage(storage: Storage | undefined) {
  if (!storage) return;

  const keysToRemove: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key) continue;
    if (STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix))) {
      keysToRemove.push(key);
    }
  }

  for (const key of keysToRemove) {
    storage.removeItem(key);
  }
}

export function clearClientUserState(): void {
  if (typeof window === "undefined") return;

  clearClientChatStorage();
  clearMatchingStorage(window.localStorage);
  clearMatchingStorage(window.sessionStorage);
  window.dispatchEvent(new Event("pedsafe:signed-out"));
}
