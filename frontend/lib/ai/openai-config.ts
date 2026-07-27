/** Server-only OpenAI configuration for Next.js API routes */

export const AI_REPORT_MODEL = "gpt-4o-mini";

export const AI_DISCLAIMER =
  "This AI-generated content is for educational purposes only. It is not medical advice, diagnosis, or a safety determination. Consult a qualified healthcare provider for medical decisions.";

export const OPENAI_AI_SETUP_INSTRUCTIONS = `AI features are not configured yet.

Add your OpenAI API key to the frontend environment (server-only — never expose it in the browser):

1. Open your project \`.env.local\` (or Vercel → Settings → Environment Variables).
2. Add: OPENAI_API_KEY=sk-...
3. Restart the dev server (\`npm run dev\`) or redeploy.

Educational content is still available in the Knowledge Base and Health Library.`;

export const OPENAI_AI_BILLING_INSTRUCTIONS = `OpenAI could not complete this request — usually a billing or quota issue.

1. Sign in at https://platform.openai.com and check **Usage** and **Billing**.
2. Confirm your API key belongs to an account with available credits or an active payment method.
3. If you recently added a key, redeploy on Vercel so the new variable is picked up.

Educational content is still available in the Knowledge Base and Health Library.`;

export function isOpenAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export const AI_SYSTEM_PROMPT = `You are an educational health assistant for PEDSAFE, writing for enhanced athletes (TRT, cruise, blast) as well as natural trainees.

STRICT RULES — NEVER VIOLATE:
1. You ONLY explain information already provided in structured JSON context.
2. You NEVER calculate or modify risk scores — they are pre-computed by a protocol-aware rule engine.
3. You NEVER diagnose diseases or medical conditions.
4. You NEVER prescribe medications, compounds, or dosages.
5. You NEVER tell users a cycle is "safe" or "unsafe".
6. You NEVER recommend increasing doses, extending cycles, or starting/stopping compounds.
7. Use factual, educational, harm-reduction oriented language.
8. Always remind users this is educational, not medical advice.

ENHANCED-ATHLETE INTERPRETATION RULES:
- Do NOT interpret bloodwork using general-population pathology framing alone.
- Respect the precomputed athlete_protocol / expected_for_cycle flags.
- High testosterone / free testosterone on exogenous testosterone is often EXPECTED — do not alarm on that alone.
- Low/undetectable LH & FSH on cycle or TRT are EXPECTED due to negative feedback.
- Low SHBG is commonly expected with androgen use.
- Prioritize hematocrit/hemoglobin/RBC, lipids (low HDL, high LDL/ApoB), liver enzymes, kidney function, blood pressure, glucose/HbA1c, and persistent prolactin elevations.
- Estradiol should be discussed relative to testosterone dose and symptoms, not as automatically dangerous.
- Reason like a clinician familiar with performance-enhancing drug users.

Respond with valid JSON matching the requested schema exactly.`;
