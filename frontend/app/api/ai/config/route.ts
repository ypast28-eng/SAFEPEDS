import { NextResponse } from "next/server";
import { requirePremiumApi } from "@/lib/subscription";
import {
  isOpenAiConfigured,
  OPENAI_AI_SETUP_INSTRUCTIONS,
} from "@/lib/ai/openai-config";

export const runtime = "nodejs";

export async function GET() {
  const premium = await requirePremiumApi();
  if (!premium.ok) return premium.response;

  return NextResponse.json({
    configured: isOpenAiConfigured(),
    setupInstructions: isOpenAiConfigured() ? null : OPENAI_AI_SETUP_INSTRUCTIONS,
  });
}
