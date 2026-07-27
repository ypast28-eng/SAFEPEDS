import { describe, expect, it } from "vitest";
import { analyzeInsightsData } from "./analyze";
import { buildAthleteProtocolContext } from "./athlete-context";
import { interpretMarkerForProtocol } from "./marker-interpretation";
import type { InsightsStructuredContext } from "@/types/ai-insights";

function baseCtx(
  overrides: Partial<InsightsStructuredContext> = {}
): InsightsStructuredContext {
  const current_cycle = {
    cycle_id: "c1",
    cycle_name: "Blast",
    goal: "bulk",
    start_date: null,
    end_date: null,
    notes: null,
    classification: "blast" as const,
    total_weekly_mg: 900,
    compounds: [
      {
        name: "Testosterone Enanthate",
        weekly_dose: 500,
        unit: "mg",
        duration_weeks: 12,
        category: "androgen",
        administration: "intramuscular",
        notes: null,
      },
      {
        name: "Trenbolone Enanthate",
        weekly_dose: 300,
        unit: "mg",
        duration_weeks: 10,
        category: "androgen",
        administration: "intramuscular",
        notes: null,
      },
      {
        name: "Anastrozole",
        weekly_dose: 1,
        unit: "mg",
        duration_weeks: 12,
        category: "ancillary",
        administration: "oral",
        notes: null,
      },
    ],
  };

  const draft = {
    health_profile: {
      age: 30,
      sex: "male",
      height: 180,
      weight: 90,
      body_fat: 12,
      training_experience: "advanced",
    },
    current_bloodwork: [],
    historical_bloodwork: [
      {
        marker_name: "Total Testosterone",
        result_value: 3500,
        unit: "ng/dL",
        reference_low: 264,
        reference_high: 916,
        status: "High",
        category: "hormones",
        collection_date: "2026-07-01",
        report_id: "r1",
        report_name: "Panel",
        phase: "blast" as const,
        result_text: null,
        reference_range: null,
        flag: null,
        comparator: null,
      },
      {
        marker_name: "LH",
        result_value: 0.1,
        unit: "IU/L",
        reference_low: 1.7,
        reference_high: 8.6,
        status: "Low",
        category: "hormones",
        collection_date: "2026-07-01",
        report_id: "r1",
        report_name: "Panel",
        phase: "blast" as const,
        result_text: null,
        reference_range: null,
        flag: null,
        comparator: null,
      },
      {
        marker_name: "Hematocrit",
        result_value: 54,
        unit: "%",
        reference_low: 40,
        reference_high: 50,
        status: "High",
        category: "blood",
        collection_date: "2026-07-01",
        report_id: "r1",
        report_name: "Panel",
        phase: "blast" as const,
        result_text: null,
        reference_range: null,
        flag: null,
        comparator: null,
      },
      {
        marker_name: "HDL Cholesterol",
        result_value: 28,
        unit: "mg/dL",
        reference_low: 40,
        reference_high: 60,
        status: "Low",
        category: "lipids",
        collection_date: "2026-07-01",
        report_id: "r1",
        report_name: "Panel",
        phase: "blast" as const,
        result_text: null,
        reference_range: null,
        flag: null,
        comparator: null,
      },
    ],
    bloodwork_reports: [
      {
        id: "r1",
        report_name: "Panel",
        collection_date: "2026-07-01",
        lab_name: "Lab",
        marker_count: 4,
        phase: "blast" as const,
      },
    ],
    current_cycle,
    previous_cycles: [],
    risk_assessment: null,
    previous_ai_reports: [],
    ...overrides,
  };

  const protocol = buildAthleteProtocolContext(draft);
  return {
    ...draft,
    athlete_protocol: {
      mode: protocol.mode,
      on_exogenous_androgens: protocol.on_exogenous_androgens,
      total_weekly_anabolic_mg: protocol.total_weekly_anabolic_mg,
      max_duration_weeks: protocol.max_duration_weeks,
      weekly_testosterone_mg: protocol.weekly_testosterone_mg,
      compounds: protocol.compounds.map((c) => ({
        name: c.name,
        weekly_dose: c.weekly_dose,
        unit: c.unit,
        duration_weeks: c.duration_weeks,
        role: c.role,
      })),
      ancillaries: protocol.ancillaries,
      has_testosterone: protocol.has_testosterone,
      has_trenbolone: protocol.has_trenbolone,
      has_nandrolone: protocol.has_nandrolone,
      has_equipoise: protocol.has_equipoise,
      has_masteron: protocol.has_masteron,
      has_oral_anabolic: protocol.has_oral_anabolic,
      has_ai: protocol.has_ai,
      has_serm: protocol.has_serm,
      has_cabergoline: protocol.has_cabergoline,
      summary: protocol.summary,
    },
    ...overrides,
  };
}

describe("enhanced athlete insights", () => {
  it("classifies blast stack with AI ancillary", () => {
    const ctx = baseCtx();
    expect(ctx.athlete_protocol.mode).toBe("blast");
    expect(ctx.athlete_protocol.on_exogenous_androgens).toBe(true);
    expect(ctx.athlete_protocol.has_ai).toBe(true);
    expect(ctx.athlete_protocol.has_trenbolone).toBe(true);
  });

  it("marks high testosterone and low LH as expected on cycle", () => {
    const protocol = buildAthleteProtocolContext(baseCtx());
    const t = interpretMarkerForProtocol({
      markerName: "Total Testosterone",
      status: "High",
      value: 3500,
      unit: "ng/dL",
      trend: "Stable",
      protocol,
      historyLength: 1,
    });
    expect(t.expected_for_cycle).toBe(true);
    expect(t.expected_explanation).toContain("Expected for current testosterone use");
    expect(t.exclude_from_health_penalty).toBe(true);

    const lh = interpretMarkerForProtocol({
      markerName: "LH",
      status: "Low",
      value: 0.1,
      unit: "IU/L",
      trend: "Stable",
      protocol,
      historyLength: 1,
    });
    expect(lh.expected_for_cycle).toBe(true);
    expect(lh.expected_explanation).toContain("negative feedback");
  });

  it("prioritizes hematocrit and low HDL in analysis score", () => {
    const analysis = analyzeInsightsData(baseCtx());
    const test = analysis.biomarker_analyses.find((m) => m.marker_name.includes("Testosterone"));
    const lh = analysis.biomarker_analyses.find((m) => m.marker_name === "LH");
    const hct = analysis.biomarker_analyses.find((m) => m.marker_name === "Hematocrit");
    const hdl = analysis.biomarker_analyses.find((m) => m.marker_name.includes("HDL"));

    expect(test?.risk_level).toBe("Expected");
    expect(lh?.risk_level).toBe("Expected");
    expect(hct?.risk_level).toBe("High");
    expect(hdl?.risk_level).toBe("High");

    expect(analysis.priority_findings.some((f) => f.marker_name === "Total Testosterone")).toBe(
      false
    );
    expect(analysis.priority_findings.some((f) => f.marker_name === "Hematocrit")).toBe(true);
    expect(analysis.health_score_explanation).toContain("not penalized");
  });
});
