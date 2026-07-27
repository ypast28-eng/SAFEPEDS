import {
  getAllTopicDetails,
  getTopicBySlug,
  searchCatalog,
  toSummary,
  ALL_TOPIC_DEFINITIONS,
} from "@/lib/health-library/catalog";
import type { HealthTopicDetail, HealthTopicSummary } from "@/types/health-library";

export function mockHealthSummaries(): HealthTopicSummary[] {
  return ALL_TOPIC_DEFINITIONS.map(toSummary);
}

export function mockHealthTopicBySlug(slug: string): HealthTopicDetail | null {
  return getTopicBySlug(slug);
}

export function mockHealthSearch(params: {
  q?: string;
  category?: string;
  blood_marker?: string;
}) {
  return searchCatalog(params);
}

export function mockHealthTopicsForRisk(slug: string): HealthTopicSummary[] {
  const map: Record<string, string[]> = {
    liver: ["elevated-alt", "elevated-ast", "elevated-ggt", "oral-steroid-liver-stress"],
    lipids: ["low-hdl-cholesterol", "high-ldl-cholesterol", "apob-explained"],
    hematocrit: ["high-haematocrit", "high-haemoglobin", "thick-blood"],
    cardiovascular: ["cardiovascular-risk-on-cycle", "high-blood-pressure", "low-hdl-cholesterol"],
    blood_pressure: ["high-blood-pressure", "blood-pressure-monitoring"],
    estrogen: ["high-estradiol", "low-estradiol"],
    prolactin: ["high-prolactin"],
    kidney: ["high-creatinine", "low-egfr", "kidney-health-on-cycle"],
  };
  const slugs = map[slug] ?? [];
  return mockHealthSummaries().filter((t) => slugs.includes(t.slug));
}

export function mockAllHealthTopics(): HealthTopicDetail[] {
  return getAllTopicDetails();
}
