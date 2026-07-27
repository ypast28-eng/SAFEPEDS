import { HEALTH_LIBRARY_DISCLAIMER, type TopicDefinition } from "./catalog-part1";
import { TOPIC_DEFINITIONS as PART1 } from "./catalog-part1";
import { TOPIC_DEFINITIONS_PART2 } from "./catalog-part2";
import { TOPIC_DEFINITIONS_PART3 } from "./catalog-part3";
import type { HealthTopicDetail, HealthTopicSummary, SupportOption } from "@/types/health-library";

export const ALL_TOPIC_DEFINITIONS: TopicDefinition[] = [
  ...PART1,
  ...TOPIC_DEFINITIONS_PART2,
  ...TOPIC_DEFINITIONS_PART3,
];

const TS = "2026-07-01T00:00:00Z";

function supportOptions(def: TopicDefinition): SupportOption[] {
  return [
    {
      id: `${def.slug}-monitor`,
      title: "Markers & trends to watch",
      type: "Monitoring",
      details: [
        {
          id: `${def.slug}-monitor-d`,
          description: `Monitor: ${def.markers_to_monitor.join(", ")}. Trends: ${def.trends_to_watch.join("; ")}.`,
          scientific_references: [],
          notes: "Educational monitoring context only.",
        },
      ],
    },
    {
      id: `${def.slug}-lifestyle`,
      title: "Educational risk-reduction ideas",
      type: "Lifestyle",
      details: [
        {
          id: `${def.slug}-lifestyle-d`,
          description: def.risk_reduction.join(" "),
          scientific_references: [],
          notes: null,
        },
      ],
    },
    {
      id: `${def.slug}-edu`,
      title: "When to involve a clinician",
      type: "Educational",
      details: [
        {
          id: `${def.slug}-edu-d`,
          description: def.when_to_discuss,
          scientific_references: [],
          notes: HEALTH_LIBRARY_DISCLAIMER,
        },
      ],
    },
  ];
}

export function buildTopicDetail(
  def: TopicDefinition,
  allDefs: TopicDefinition[] = ALL_TOPIC_DEFINITIONS
): HealthTopicDetail {
  const related = allDefs
    .filter((t) => def.related_slugs.includes(t.slug))
    .map((t) => toSummary(t));

  const content = [
    HEALTH_LIBRARY_DISCLAIMER,
    "",
    `## What this is`,
    def.what_it_is,
    "",
    `## Why enhanced athletes commonly experience it`,
    def.why_athletes,
    "",
    `## Common causes`,
    ...def.common_causes.map((c) => `- ${c}`),
    "",
    `## Possible symptoms`,
    ...def.possible_symptoms.map((s) => `- ${s}`),
    "",
    `## Why it matters`,
    def.why_it_matters,
    "",
    `## Blood markers to monitor`,
    ...def.markers_to_monitor.map((m) => `- ${m}`),
    "",
    `## Trends to watch`,
    ...def.trends_to_watch.map((t) => `- ${t}`),
    "",
    `## Educational ways to reduce risk`,
    ...def.risk_reduction.map((r) => `- ${r}`),
    "",
    `## When to discuss with a healthcare professional`,
    def.when_to_discuss,
  ].join("\n");

  return {
    id: `hl-${def.slug}`,
    title: def.title,
    slug: def.slug,
    category: def.category,
    summary: def.summary,
    content,
    overview: def.what_it_is,
    why_it_matters: def.why_it_matters,
    why_athletes_experience_it: def.why_athletes,
    common_causes: def.common_causes,
    possible_symptoms: def.possible_symptoms,
    markers_to_monitor: def.markers_to_monitor,
    trends_to_watch: def.trends_to_watch,
    risk_reduction_education: def.risk_reduction,
    when_to_discuss: def.when_to_discuss,
    educational_disclaimer: HEALTH_LIBRARY_DISCLAIMER,
    view_count: 0,
    published: true,
    image_url: null,
    blood_markers_involved: def.markers_to_monitor,
    created_at: TS,
    updated_at: TS,
    support_options: supportOptions(def),
    related_blood_markers: def.markers_to_monitor.map((name, i) => ({
      id: `${def.slug}-bm-${i}`,
      name,
      category: def.category,
    })),
    related_compounds: def.related_compounds.map((name, i) => ({
      id: `${def.slug}-cp-${i}`,
      name,
      compound_type: null,
    })),
    related_knowledge_articles: [],
    related_topics: related,
  };
}

export function toSummary(def: TopicDefinition): HealthTopicSummary {
  return {
    id: `hl-${def.slug}`,
    title: def.title,
    slug: def.slug,
    category: def.category,
    summary: def.summary,
    view_count: 0,
    published: true,
    image_url: null,
    blood_markers_involved: def.markers_to_monitor,
    created_at: TS,
    updated_at: TS,
  };
}

export function getAllTopicDetails(): HealthTopicDetail[] {
  return ALL_TOPIC_DEFINITIONS.map((d) => buildTopicDetail(d));
}

export function getTopicBySlug(slug: string): HealthTopicDetail | null {
  const def = ALL_TOPIC_DEFINITIONS.find((t) => t.slug === slug);
  if (!def) return null;
  return buildTopicDetail(def);
}

export function searchCatalog(params: {
  q?: string;
  category?: string;
  blood_marker?: string;
}): { topics: HealthTopicSummary[]; total: number; categories: string[] } {
  let defs = [...ALL_TOPIC_DEFINITIONS];
  if (params.category) {
    defs = defs.filter((t) => t.category === params.category);
  }
  if (params.blood_marker) {
    const m = params.blood_marker.toLowerCase();
    defs = defs.filter((t) =>
      t.markers_to_monitor.some((x) => x.toLowerCase().includes(m)) ||
      (t.insight_keywords ?? []).some((k) => k.includes(m) || m.includes(k))
    );
  }
  if (params.q?.trim()) {
    const s = params.q.toLowerCase();
    defs = defs.filter(
      (t) =>
        t.title.toLowerCase().includes(s) ||
        t.summary.toLowerCase().includes(s) ||
        t.category.toLowerCase().includes(s) ||
        t.related_compounds.some((c) => c.toLowerCase().includes(s))
    );
  }
  const categories = [...new Set(ALL_TOPIC_DEFINITIONS.map((t) => t.category))];
  return {
    topics: defs.map(toSummary),
    total: defs.length,
    categories,
  };
}

/** Map an insight marker / finding to a Health Library slug when possible. */
export function resolveInsightHealthLibrarySlug(
  markerName: string,
  opts?: { finding?: string | null; status?: string | null }
): string | null {
  const marker = markerName.toLowerCase();
  const finding = (opts?.finding ?? "").toLowerCase();
  const status = (opts?.status ?? "").toLowerCase();
  const haystack = `${finding} ${marker} ${status}`.trim();

  // Status / finding-aware heuristics first (prefer specific direction).
  if (haystack.includes("haematocrit") || haystack.includes("hematocrit") || /\bhct\b/.test(haystack)) {
    return "high-haematocrit";
  }
  if (haystack.includes("haemoglobin") || haystack.includes("hemoglobin") || /\bhgb\b/.test(haystack) || /\bhb\b/.test(haystack)) {
    return "high-haemoglobin";
  }
  if (haystack.includes("hdl")) return "low-hdl-cholesterol";
  if (haystack.includes("ldl") && !haystack.includes("hdl")) return "high-ldl-cholesterol";
  if (haystack.includes("triglyceride")) return "high-triglycerides";
  if (haystack.includes("apob") || haystack.includes("apo b") || haystack.includes("apo-b")) {
    return "apob-explained";
  }
  if (haystack.includes("estradiol") || haystack.includes("oestradiol") || /\be2\b/.test(haystack)) {
    if (status === "low" || finding.includes("low")) return "low-estradiol";
    return "high-estradiol";
  }
  if (haystack.includes("creatinine")) return "high-creatinine";
  if (haystack.includes("egfr") || haystack.includes("e-gfr") || (haystack.includes("gfr") && !haystack.includes("egfr"))) {
    return "low-egfr";
  }
  if (haystack.includes("prolactin")) return "high-prolactin";
  if (/\balt\b/.test(haystack) || haystack.includes("alanine")) return "elevated-alt";
  if (/\bast\b/.test(haystack) || haystack.includes("aspartate")) return "elevated-ast";
  if (/\bggt\b/.test(haystack)) return "elevated-ggt";
  if (haystack.includes("shbg")) {
    if (status === "high" || finding.includes("high")) return "high-shbg";
    return "low-shbg";
  }
  if (haystack.includes("free testosterone") || haystack.includes("free t")) {
    return "high-free-testosterone";
  }
  if (haystack.includes("testosterone") && !haystack.includes("free")) {
    return "high-testosterone";
  }
  if (/\blh\b/.test(haystack) || /\bfsh\b/.test(haystack)) return "suppressed-lh-fsh";
  if (haystack.includes("glucose")) return "high-fasting-glucose";
  if (haystack.includes("hba1c") || haystack.includes("a1c")) return "high-hba1c";
  if (haystack.includes("platelet")) return "high-platelets";
  if (haystack.includes("rbc") || haystack.includes("red blood")) return "elevated-red-blood-cells";
  if (haystack.includes("blood pressure") || haystack.includes("systolic") || haystack.includes("diastolic")) {
    return "high-blood-pressure";
  }

  // Exact title / slug match on finding text
  for (const def of ALL_TOPIC_DEFINITIONS) {
    if (finding && (finding === def.title.toLowerCase() || finding.includes(def.title.toLowerCase()))) {
      return def.slug;
    }
  }

  // Keyword scoring — prefer longer / more specific keywords
  let best: { slug: string; score: number } | null = null;
  for (const def of ALL_TOPIC_DEFINITIONS) {
    const keys = [
      ...(def.insight_keywords ?? []),
      def.slug.replace(/-/g, " "),
      ...def.markers_to_monitor.map((m) => m.toLowerCase()),
    ];
    for (const k of keys) {
      if (!k) continue;
      if (haystack.includes(k) || marker.includes(k) || k.includes(marker)) {
        const score = k.length + (def.insight_keywords?.includes(k) ? 10 : 0);
        if (!best || score > best.score) best = { slug: def.slug, score };
      }
    }
  }
  return best?.slug ?? null;
}
