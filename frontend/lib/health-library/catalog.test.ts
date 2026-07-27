import { describe, expect, it } from "vitest";
import {
  ALL_TOPIC_DEFINITIONS,
  getTopicBySlug,
  resolveInsightHealthLibrarySlug,
  searchCatalog,
} from "@/lib/health-library/catalog";

describe("Health Library catalog", () => {
  it("includes at least 50 enhanced-athlete topics", () => {
    expect(ALL_TOPIC_DEFINITIONS.length).toBeGreaterThanOrEqual(50);
  });

  it("covers the required educational categories", () => {
    const cats = new Set(ALL_TOPIC_DEFINITIONS.map((t) => t.category));
    const required = [
      "Blood Health",
      "Cardiovascular",
      "Hormones",
      "Liver",
      "Kidney",
      "Metabolic",
      "Performance Drug Topics",
      "General Health",
    ] as const;
    for (const name of required) {
      expect(cats.has(name)).toBe(true);
    }
  });

  it("builds full article sections for a topic", () => {
    const topic = getTopicBySlug("high-haematocrit");
    expect(topic).not.toBeNull();
    expect(topic!.educational_disclaimer).toBeTruthy();
    expect(topic!.overview).toBeTruthy();
    expect(topic!.why_athletes_experience_it).toBeTruthy();
    expect(topic!.common_causes?.length).toBeGreaterThan(0);
    expect(topic!.possible_symptoms?.length).toBeGreaterThan(0);
    expect(topic!.why_it_matters).toBeTruthy();
    expect(topic!.markers_to_monitor?.length).toBeGreaterThan(0);
    expect(topic!.trends_to_watch?.length).toBeGreaterThan(0);
    expect(topic!.risk_reduction_education?.length).toBeGreaterThan(0);
    expect(topic!.when_to_discuss).toBeTruthy();
    expect(topic!.related_compounds.length).toBeGreaterThan(0);
    expect(topic!.related_topics.length).toBeGreaterThan(0);
  });

  it("supports search and category filtering", () => {
    const blood = searchCatalog({ category: "Blood Health" });
    expect(blood.topics.length).toBeGreaterThan(0);
    expect(blood.topics.every((t) => t.category === "Blood Health")).toBe(true);

    const hct = searchCatalog({ q: "haematocrit" });
    expect(hct.topics.some((t) => t.slug === "high-haematocrit")).toBe(true);
  });

  it("maps AI Insights flags to Health Library articles", () => {
    expect(resolveInsightHealthLibrarySlug("Haematocrit", { finding: "High Haematocrit", status: "High" })).toBe(
      "high-haematocrit"
    );
    expect(resolveInsightHealthLibrarySlug("HDL", { finding: "Low HDL", status: "Low" })).toBe(
      "low-hdl-cholesterol"
    );
    expect(resolveInsightHealthLibrarySlug("Estradiol", { finding: "High Estradiol", status: "High" })).toBe(
      "high-estradiol"
    );
    expect(resolveInsightHealthLibrarySlug("Creatinine", { finding: "High Creatinine", status: "High" })).toBe(
      "high-creatinine"
    );
  });
});
