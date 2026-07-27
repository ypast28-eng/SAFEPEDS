import type { InsightsCycleSummary, InsightsStructuredContext } from "@/types/ai-insights";

export type AthleteProtocolMode = "natural" | "trt" | "cruise" | "blast" | "unknown";

export type CompoundRole = "anabolic" | "ancillary" | "other";

export interface ProtocolCompound {
  name: string;
  weekly_dose: number;
  unit: string;
  duration_weeks: number;
  category: string | null;
  administration: string | null;
  role: CompoundRole;
}

export interface AthleteProtocolContext {
  mode: AthleteProtocolMode;
  on_exogenous_androgens: boolean;
  compounds: ProtocolCompound[];
  ancillaries: string[];
  total_weekly_anabolic_mg: number;
  max_duration_weeks: number;
  weekly_testosterone_mg: number;
  has_testosterone: boolean;
  has_trenbolone: boolean;
  has_nandrolone: boolean;
  has_equipoise: boolean;
  has_masteron: boolean;
  has_dht_derivative: boolean;
  has_oral_anabolic: boolean;
  has_ai: boolean;
  has_serm: boolean;
  has_cabergoline: boolean;
  summary: string;
}

function norm(value: string): string {
  return value.toLowerCase();
}

export function isTestosteroneName(name: string): boolean {
  return /testosterone|test\s*e|test\s*c|test\s*p|sustanon|cypionate|enanthate|propionate/.test(
    norm(name)
  ) && !/nandro|tren|primo|masteron|boldenone|equipoise/.test(norm(name));
}

export function isTrenboloneName(name: string): boolean {
  return /trenbolone|\btren\b/.test(norm(name));
}

export function isNandroloneName(name: string): boolean {
  return /nandrolone|\bdeca\b|\bnpp\b/.test(norm(name));
}

export function isEquipoiseName(name: string): boolean {
  return /equipoise|boldenone|\beq\b/.test(norm(name));
}

export function isMasteronName(name: string): boolean {
  return /masteron|drostanolone/.test(norm(name));
}

export function isDhtDerivativeName(name: string): boolean {
  return /masteron|drostanolone|winstrol|stanozolol|primobolan|primo|proviron|anavar|oxandrolone/.test(
    norm(name)
  );
}

export function isOralAnabolicName(name: string, administration?: string | null): boolean {
  if (administration && /oral/i.test(administration)) return true;
  return /anavar|oxandrolone|dianabol|dbol|winstrol|stanozolol|anadrol|turinabol|halotestin|superdrol/.test(
    norm(name)
  );
}

export function isAiName(name: string): boolean {
  return /anastrozole|arimidex|exemestane|aromasin|letrozole|femara|\bai\b|aromatase/.test(
    norm(name)
  );
}

export function isSermName(name: string): boolean {
  return /tamoxifen|nolvadex|clomiphene|clomid|toremifene|enclomiphene|\bserm\b/.test(
    norm(name)
  );
}

export function isCabergolineName(name: string): boolean {
  return /cabergoline|dostinex|pramipexole|caber/.test(norm(name));
}

export function classifyCompoundRole(
  name: string,
  administration?: string | null,
  category?: string | null
): CompoundRole {
  if (isAiName(name) || isSermName(name) || isCabergolineName(name)) return "ancillary";
  const cat = category ? norm(category) : "";
  if (cat.includes("ancillary") || cat.includes("pct") || cat.includes("support")) {
    return "ancillary";
  }
  if (
    isTestosteroneName(name) ||
    isTrenboloneName(name) ||
    isNandroloneName(name) ||
    isEquipoiseName(name) ||
    isMasteronName(name) ||
    isDhtDerivativeName(name) ||
    isOralAnabolicName(name, administration) ||
    /anabolic|androgen|sarm/.test(cat)
  ) {
    return "anabolic";
  }
  return "other";
}

export function classifyCycleMode(cycle: InsightsCycleSummary): AthleteProtocolMode {
  const text = `${cycle.cycle_name} ${cycle.goal ?? ""} ${cycle.notes ?? ""}`.toLowerCase();
  if (/\bnatural\b|\boff[\s-]?cycle\b|\bpct\b/.test(text) && cycle.compounds.length === 0) {
    return "natural";
  }
  if (/\btrt\b|replacement|hormone replacement/.test(text)) return "trt";
  if (/\bcruise\b|maintenance|low[\s-]?dose/.test(text)) return "cruise";
  if (/\bblast\b|\bbulk\b|heavy[\s-]?stack/.test(text)) return "blast";

  const anabolic = cycle.compounds.filter(
    (c) => classifyCompoundRole(c.name, c.administration, c.category) === "anabolic"
  );
  const totalMg = anabolic.reduce((s, c) => s + c.weekly_dose, 0);
  const onlyTest =
    anabolic.length > 0 && anabolic.every((c) => isTestosteroneName(c.name));

  if (onlyTest && totalMg > 0 && totalMg <= 200) return "trt";
  if (totalMg > 0 && totalMg <= 250) return "cruise";
  if (totalMg >= 450 || anabolic.length >= 3) return "blast";
  if (totalMg > 250) return "blast";
  if (totalMg > 0) return "cruise";
  return "unknown";
}

function modeFromCycles(
  current: InsightsCycleSummary | null,
  previous: InsightsCycleSummary[]
): AthleteProtocolMode {
  if (!current || current.compounds.length === 0) {
    const recent = previous[0];
    if (!recent || recent.compounds.length === 0) return "natural";
    return classifyCycleMode(recent);
  }
  return classifyCycleMode(current);
}

export function buildAthleteProtocolContext(
  ctx: Pick<InsightsStructuredContext, "current_cycle" | "previous_cycles">
): AthleteProtocolContext {
  const current = ctx.current_cycle;
  const source = current && current.compounds.length > 0 ? current : null;
  const mode = modeFromCycles(current, ctx.previous_cycles);

  const compounds: ProtocolCompound[] = (source?.compounds ?? []).map((c) => ({
    name: c.name,
    weekly_dose: c.weekly_dose,
    unit: c.unit,
    duration_weeks: c.duration_weeks,
    category: c.category,
    administration: c.administration,
    role: classifyCompoundRole(c.name, c.administration, c.category),
  }));

  const anabolics = compounds.filter((c) => c.role === "anabolic");
  const ancillaries = compounds.filter((c) => c.role === "ancillary").map((c) => c.name);

  const weeklyTestosteroneMg = anabolics
    .filter((c) => isTestosteroneName(c.name))
    .reduce((s, c) => s + c.weekly_dose, 0);

  const totalWeeklyAnabolicMg = anabolics.reduce((s, c) => s + c.weekly_dose, 0);
  const maxDurationWeeks = compounds.reduce((m, c) => Math.max(m, c.duration_weeks || 0), 0);

  const has_testosterone = anabolics.some((c) => isTestosteroneName(c.name));
  const has_trenbolone = anabolics.some((c) => isTrenboloneName(c.name));
  const has_nandrolone = anabolics.some((c) => isNandroloneName(c.name));
  const has_equipoise = anabolics.some((c) => isEquipoiseName(c.name));
  const has_masteron = anabolics.some((c) => isMasteronName(c.name));
  const has_dht_derivative = anabolics.some((c) => isDhtDerivativeName(c.name));
  const has_oral_anabolic = anabolics.some((c) =>
    isOralAnabolicName(c.name, c.administration)
  );
  const has_ai = compounds.some((c) => isAiName(c.name));
  const has_serm = compounds.some((c) => isSermName(c.name));
  const has_cabergoline = compounds.some((c) => isCabergolineName(c.name));

  const on_exogenous_androgens =
    mode !== "natural" &&
    (has_testosterone ||
      has_trenbolone ||
      has_nandrolone ||
      has_equipoise ||
      has_masteron ||
      has_dht_derivative ||
      has_oral_anabolic ||
      totalWeeklyAnabolicMg > 0);

  const compoundLine =
    compounds.length > 0
      ? compounds
          .map((c) => `${c.name} ${c.weekly_dose}${c.unit}/wk × ${c.duration_weeks || "?"}w`)
          .join("; ")
      : "No active compounds logged";

  const summary = [
    `Protocol mode: ${mode.toUpperCase()}`,
    `On exogenous androgens: ${on_exogenous_androgens ? "yes" : "no"}`,
    `Total weekly anabolic load: ${totalWeeklyAnabolicMg} mg`,
    `Max duration: ${maxDurationWeeks || "n/a"} weeks`,
    `Compounds: ${compoundLine}`,
    ancillaries.length ? `Ancillaries: ${ancillaries.join(", ")}` : "Ancillaries: none logged",
  ].join(". ");

  return {
    mode,
    on_exogenous_androgens,
    compounds,
    ancillaries,
    total_weekly_anabolic_mg: totalWeeklyAnabolicMg,
    max_duration_weeks: maxDurationWeeks,
    weekly_testosterone_mg: weeklyTestosteroneMg,
    has_testosterone,
    has_trenbolone,
    has_nandrolone,
    has_equipoise,
    has_masteron,
    has_dht_derivative,
    has_oral_anabolic,
    has_ai,
    has_serm,
    has_cabergoline,
    summary,
  };
}

export const EDUCATIONAL_DISCLAIMER =
  "Educational interpretation for enhanced-athlete monitoring context only. Not medical advice, diagnosis, or a safety determination. Discuss results with a qualified healthcare provider.";
