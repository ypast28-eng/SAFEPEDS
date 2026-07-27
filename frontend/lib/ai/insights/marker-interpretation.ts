import type { MarkerStatusLabel } from "@/types/ai-insights";
import {
  EDUCATIONAL_DISCLAIMER,
  type AthleteProtocolContext,
} from "@/lib/ai/insights/athlete-context";

export type InsightRiskLevel = "Expected" | "Low" | "Moderate" | "High";

export interface MarkerInterpretation {
  finding: string;
  why_it_matters: string;
  expected_for_cycle: boolean | null;
  expected_explanation: string | null;
  risk_level: InsightRiskLevel;
  recommended_follow_up: string;
  educational_disclaimer: string;
  /** If true, do not reduce the overall health score for this finding alone. */
  exclude_from_health_penalty: boolean;
  /** Relative weight used when this finding DOES reduce the score. */
  score_penalty: number;
  educational_significance: string;
  possible_ped_associations: string;
}

function lower(name: string): string {
  return name.toLowerCase();
}

function isMarker(name: string, ...keys: string[]): boolean {
  const n = lower(name);
  return keys.some((k) => n.includes(k));
}

function isTotalTestosterone(name: string): boolean {
  const n = lower(name);
  return (
    (n.includes("testosterone") || n === "total t" || n.includes("total testosterone")) &&
    !n.includes("free")
  );
}

function isFreeTestosterone(name: string): boolean {
  return isMarker(name, "free testosterone", "free t");
}

function isLh(name: string): boolean {
  return isMarker(name, "luteinizing", " lh", "lh ", "lh/") || lower(name) === "lh";
}

function isFsh(name: string): boolean {
  return isMarker(name, "follicle", " fsh", "fsh ", "fsh/") || lower(name) === "fsh";
}

function isEstradiol(name: string): boolean {
  return isMarker(name, "estradiol", "oestradiol", "e2");
}

function isShbg(name: string): boolean {
  return isMarker(name, "shbg");
}

function isProlactin(name: string): boolean {
  return isMarker(name, "prolactin");
}

function isHematocrit(name: string): boolean {
  return isMarker(name, "hematocrit", "haematocrit", "hct");
}

function isHemoglobin(name: string): boolean {
  return isMarker(name, "hemoglobin", "haemoglobin", "hb ", "hgb");
}

function isRbc(name: string): boolean {
  return isMarker(name, "rbc", "red blood cell", "erythrocyte");
}

function isHdl(name: string): boolean {
  return isMarker(name, "hdl");
}

function isLdl(name: string): boolean {
  return isMarker(name, "ldl") && !isMarker(name, "hdl");
}

function isApoB(name: string): boolean {
  return isMarker(name, "apob", "apo b", "apo-b");
}

function isLiverEnzyme(name: string): boolean {
  return isMarker(name, "alt", "ast", "ggt");
}

function isCreatinine(name: string): boolean {
  return isMarker(name, "creatinine");
}

function isEgfr(name: string): boolean {
  return isMarker(name, "egfr", "e-gfr", "estimated gfr");
}

function isGlucose(name: string): boolean {
  return isMarker(name, "glucose") && !isMarker(name, "hba1c");
}

function isHba1c(name: string): boolean {
  return isMarker(name, "hba1c", "hb a1c", "a1c");
}

function isBloodPressure(name: string): boolean {
  return isMarker(name, "blood pressure", "systolic", "diastolic");
}

function base(
  partial: Omit<MarkerInterpretation, "educational_disclaimer">
): MarkerInterpretation {
  return {
    ...partial,
    educational_disclaimer: EDUCATIONAL_DISCLAIMER,
  };
}

/**
 * Interpret a marker in the context of the athlete's reported protocol.
 * Does NOT use general-population pathology framing alone.
 */
export function interpretMarkerForProtocol(params: {
  markerName: string;
  status: MarkerStatusLabel;
  value: number;
  unit: string;
  trend: string;
  protocol: AthleteProtocolContext;
  historyLength: number;
}): MarkerInterpretation {
  const { markerName, status, value, unit, trend, protocol, historyLength } = params;
  const onAndrogens = protocol.on_exogenous_androgens;
  const abnormal = status === "High" || status === "Low";
  const rapid = trend.includes("Rapid") || trend.includes("Large");

  // --- Expected pharmacological effects (do not primary-flag / do not score-penalize) ---
  if (onAndrogens && isTotalTestosterone(markerName) && status === "High") {
    return base({
      finding: `Elevated ${markerName} (${value} ${unit})`,
      why_it_matters:
        "Circulating testosterone reflects exogenous androgen exposure and binding capacity; lab ranges are calibrated for endogenous production.",
      expected_for_cycle: true,
      expected_explanation: "Expected for current testosterone use.",
      risk_level: "Expected",
      recommended_follow_up:
        "Track trends against dose changes and prior panels. Discuss with a clinician if values are disproportionate to dose or rising abruptly.",
      exclude_from_health_penalty: true,
      score_penalty: 0,
      educational_significance: "Expected for current testosterone use.",
      possible_ped_associations: `Logged testosterone exposure ≈ ${protocol.weekly_testosterone_mg} mg/week.`,
    });
  }

  if (onAndrogens && isFreeTestosterone(markerName) && status === "High") {
    return base({
      finding: `Elevated free testosterone (${value} ${unit})`,
      why_it_matters:
        "Free testosterone often rises when SHBG falls and exogenous androgens increase circulating androgen activity.",
      expected_for_cycle: true,
      expected_explanation: "Elevated free testosterone is expected on testosterone cycles.",
      risk_level: "Expected",
      recommended_follow_up:
        "Interpret with total testosterone and SHBG. Do not treat free testosterone elevation alone as high risk.",
      exclude_from_health_penalty: true,
      score_penalty: 0,
      educational_significance: "Elevated free testosterone is expected on testosterone cycles.",
      possible_ped_associations: "Common with exogenous testosterone and lowered SHBG.",
    });
  }

  if (onAndrogens && (isLh(markerName) || isFsh(markerName)) && status === "Low") {
    return base({
      finding: `Suppressed ${markerName} (${value} ${unit})`,
      why_it_matters:
        "Gonadotropins fall when the hypothalamic–pituitary–gonadal axis receives negative feedback from exogenous androgens.",
      expected_for_cycle: true,
      expected_explanation:
        "Suppression is expected due to negative feedback from exogenous androgens.",
      risk_level: "Expected",
      recommended_follow_up:
        "Expected while on cycle or TRT. Reassess after a clinician-guided off-cycle or recovery plan if fertility or recovery is a goal.",
      exclude_from_health_penalty: true,
      score_penalty: 0,
      educational_significance:
        "Suppression is expected due to negative feedback from exogenous androgens.",
      possible_ped_associations:
        "Expected with exogenous testosterone, AAS, SARMs, and other suppressive compounds.",
    });
  }

  if (onAndrogens && isShbg(markerName) && status === "Low") {
    return base({
      finding: `Low SHBG (${value} ${unit})`,
      why_it_matters:
        "Androgens commonly suppress SHBG, which increases the free androgen fraction.",
      expected_for_cycle: true,
      expected_explanation: "Low SHBG is commonly seen with androgen use.",
      risk_level: "Expected",
      recommended_follow_up:
        "Interpret alongside total and free testosterone rather than in isolation.",
      exclude_from_health_penalty: true,
      score_penalty: 0,
      educational_significance: "Low SHBG is commonly seen with androgen use.",
      possible_ped_associations: "Common educational association with androgen exposure.",
    });
  }

  // --- High-priority clinical monitoring domains ---
  if ((isHematocrit(markerName) || isHemoglobin(markerName) || isRbc(markerName)) && abnormal) {
    const severity: InsightRiskLevel =
      status === "High" ? (rapid ? "High" : "High") : "Moderate";
    return base({
      finding: `${status} ${markerName} (${value} ${unit})`,
      why_it_matters:
        "Elevated red-cell mass increases blood viscosity and is a key cardiovascular monitoring priority for enhanced athletes, especially with testosterone or EQ.",
      expected_for_cycle: false,
      expected_explanation: null,
      risk_level: severity,
      recommended_follow_up:
        "Trend hematocrit/hemoglobin/RBC over time. Discuss hydration, donation policies, dose/duration context, and cardiovascular review with a qualified clinician.",
      exclude_from_health_penalty: false,
      score_penalty: status === "High" ? 14 : 6,
      educational_significance:
        "High-priority finding for enhanced athletes — increased blood viscosity and cardiovascular risk context.",
      possible_ped_associations: protocol.has_equipoise
        ? "EQ and testosterone are commonly discussed alongside hematocrit rises."
        : protocol.has_testosterone
          ? "Exogenous testosterone is commonly discussed alongside hematocrit/RBC monitoring."
          : "Androgen exposure can influence erythropoiesis in educational monitoring contexts.",
    });
  }

  if (isHdl(markerName) && status === "Low") {
    return base({
      finding: `Low HDL (${value} ${unit})`,
      why_it_matters:
        "HDL suppression worsens atherogenic risk profile and is a priority lipid finding in enhanced athletes.",
      expected_for_cycle: protocol.has_oral_anabolic || protocol.has_dht_derivative || protocol.has_masteron,
      expected_explanation:
        protocol.has_oral_anabolic || protocol.has_masteron || protocol.has_dht_derivative
          ? "HDL suppression is commonly discussed with oral steroids, Masteron, and other DHT-derived compounds — still a priority monitoring finding."
          : null,
      risk_level: "High",
      recommended_follow_up:
        "Repeat fasting lipids. Prioritize ApoB/LDL context and cardiovascular risk discussion with a clinician.",
      exclude_from_health_penalty: false,
      score_penalty: 12,
      educational_significance:
        "Significant weighting: HDL suppression from androgens/orals/DHT derivatives.",
      possible_ped_associations:
        "Oral AAS, Masteron, trenbolone, and other DHT-derived compounds are commonly discussed with HDL declines.",
    });
  }

  if ((isLdl(markerName) || isApoB(markerName)) && status === "High") {
    return base({
      finding: `Elevated ${markerName} (${value} ${unit})`,
      why_it_matters:
        "LDL/ApoB elevation reflects atherogenic particle burden and is a prioritized cardiovascular marker.",
      expected_for_cycle: false,
      expected_explanation: null,
      risk_level: "High",
      recommended_follow_up:
        "Trend lipids across panels and discuss cardiovascular risk management with a qualified clinician.",
      exclude_from_health_penalty: false,
      score_penalty: 12,
      educational_significance: "LDL/ApoB increases receive significant educational weighting.",
      possible_ped_associations:
        "Androgenic compounds and oral AAS are commonly discussed alongside adverse lipid shifts.",
    });
  }

  if (isLiverEnzyme(markerName) && (status === "High" || rapid)) {
    return base({
      finding: `${status === "High" ? "Elevated" : "Rising"} ${markerName} (${value} ${unit})`,
      why_it_matters:
        "Persistent or marked ALT/AST/GGT elevation warrants liver monitoring. AST may also rise from heavy training and should be interpreted with CK when available.",
      expected_for_cycle: protocol.has_oral_anabolic && status === "High",
      expected_explanation: protocol.has_oral_anabolic
        ? "Oral anabolics are commonly associated with enzyme monitoring needs — elevations still matter."
        : null,
      risk_level: status === "High" && rapid ? "High" : status === "High" ? "Moderate" : "Moderate",
      recommended_follow_up:
        "Repeat liver panel. If AST is isolated, compare with CK and training load. Discuss persistent elevations with a clinician.",
      exclude_from_health_penalty: false,
      score_penalty: status === "High" ? 10 : 5,
      educational_significance:
        "Increase concern when elevations are persistent or marked; AST may reflect training stress.",
      possible_ped_associations: protocol.has_oral_anabolic
        ? "Oral compounds are commonly discussed alongside ALT/AST monitoring."
        : "Training, alcohol, medications, and orals can all influence liver enzymes.",
    });
  }

  if (isCreatinine(markerName) && status === "High") {
    return base({
      finding: `Elevated creatinine (${value} ${unit})`,
      why_it_matters:
        "Creatinine can rise with higher muscle mass, creatine use, or reduced filtration — interpret with eGFR rather than assuming kidney disease from a mild rise alone.",
      expected_for_cycle: false,
      expected_explanation: null,
      risk_level: "Moderate",
      recommended_follow_up:
        "Review eGFR, hydration, creatine supplementation, and muscle mass context with a clinician before assuming pathology.",
      exclude_from_health_penalty: false,
      score_penalty: 6,
      educational_significance:
        "Avoid assuming kidney disease solely from mildly elevated creatinine in muscular athletes.",
      possible_ped_associations:
        "Muscle mass and creatine use commonly confound creatinine in enhanced athletes.",
    });
  }

  if (isEgfr(markerName) && status === "Low") {
    return base({
      finding: `Reduced eGFR (${value} ${unit})`,
      why_it_matters: "Lower eGFR suggests reduced estimated filtration and needs clinical follow-up.",
      expected_for_cycle: false,
      expected_explanation: null,
      risk_level: "High",
      recommended_follow_up:
        "Confirm with repeat labs, review creatinine confounders, and discuss kidney function with a clinician.",
      exclude_from_health_penalty: false,
      score_penalty: 12,
      educational_significance: "Reduced kidney function is a prioritized health-score finding.",
      possible_ped_associations: "Interpret with creatinine, hydration, and muscle-mass context.",
    });
  }

  if (isProlactin(markerName) && status === "High") {
    const weighted = protocol.has_trenbolone || protocol.has_nandrolone;
    const persistent = historyLength >= 2 && rapid;
    return base({
      finding: `Elevated prolactin (${value} ${unit})`,
      why_it_matters:
        "Prolactin elevations are more relevant with 19-nor compounds (tren/nandrolone). Mild rises alone should not automatically trigger severe warnings.",
      expected_for_cycle: weighted && !persistent,
      expected_explanation: weighted
        ? "Greater weighting applied because nandrolone/trenbolone are logged — still trend and contextualize."
        : null,
      risk_level: persistent || (weighted && rapid) ? "High" : weighted ? "Moderate" : "Low",
      recommended_follow_up:
        "Trend prolactin. Discuss symptoms, 19-nor exposure, and whether cabergoline or other management is appropriate with a clinician.",
      exclude_from_health_penalty: !persistent && !weighted,
      score_penalty: persistent ? 10 : weighted ? 6 : 2,
      educational_significance:
        "Apply greater weighting with tren/deca; mild elevations alone are not automatically severe.",
      possible_ped_associations: weighted
        ? "19-nor compounds (trenbolone/nandrolone) are commonly discussed with prolactin monitoring."
        : "Prolactin can rise for many non-PED reasons as well.",
    });
  }

  if (isEstradiol(markerName) && status === "High") {
    return base({
      finding: `Elevated estradiol (${value} ${unit})`,
      why_it_matters:
        "Estradiol should be evaluated relative to testosterone dose, symptoms, and trends — elevation alone is not automatically dangerous.",
      expected_for_cycle: protocol.has_testosterone,
      expected_explanation: protocol.has_testosterone
        ? "Some estradiol rise can accompany aromatizable testosterone use; concern increases with symptoms or marked/persistent elevation."
        : null,
      risk_level: rapid ? "Moderate" : "Low",
      recommended_follow_up:
        "Correlate with symptoms (e.g. water retention, mood, libido changes) and testosterone dose. Discuss AI use only with a clinician.",
      exclude_from_health_penalty: !rapid,
      score_penalty: rapid ? 5 : 1,
      educational_significance:
        "Evaluate relative to testosterone dose and symptoms; not automatically high risk.",
      possible_ped_associations: protocol.has_ai
        ? "An AI is logged — interpret estradiol in that management context."
        : "Aromatizable androgens are commonly discussed with estradiol monitoring.",
    });
  }

  if ((isGlucose(markerName) || isHba1c(markerName)) && status === "High") {
    return base({
      finding: `Elevated ${markerName} (${value} ${unit})`,
      why_it_matters:
        "Glycemic markers relate to metabolic and cardiovascular risk and should not be ignored in enhanced-athlete panels.",
      expected_for_cycle: false,
      expected_explanation: null,
      risk_level: "High",
      recommended_follow_up:
        "Repeat fasting glucose/HbA1c and discuss metabolic risk with a clinician.",
      exclude_from_health_penalty: false,
      score_penalty: 10,
      educational_significance: "Elevated glucose/HbA1c increases educational health-score reductions.",
      possible_ped_associations: "HGH and high-calorie blast phases are sometimes discussed with glycemic shifts.",
    });
  }

  if (isBloodPressure(markerName) && status === "High") {
    return base({
      finding: `Elevated blood pressure marker (${value} ${unit})`,
      why_it_matters:
        "Blood pressure combines with hematocrit, lipids, and kidney markers when estimating cardiovascular risk.",
      expected_for_cycle: false,
      expected_explanation: null,
      risk_level: "High",
      recommended_follow_up:
        "Confirm with repeated readings and discuss cardiovascular monitoring with a clinician.",
      exclude_from_health_penalty: false,
      score_penalty: 12,
      educational_significance:
        "Combine BP with hematocrit, lipids, and kidney markers for cardiovascular context.",
      possible_ped_associations: "Androgens and high hematocrit are commonly discussed with BP monitoring.",
    });
  }

  // --- Generic fallback (still avoid raw general-pop panic framing) ---
  if (!abnormal && !rapid) {
    return base({
      finding: `${markerName} within supplied reference context (${value} ${unit})`,
      why_it_matters: "Within the supplied lab reference range on the latest panel.",
      expected_for_cycle: null,
      expected_explanation: null,
      risk_level: "Low",
      recommended_follow_up: "Continue routine educational monitoring.",
      exclude_from_health_penalty: true,
      score_penalty: 0,
      educational_significance: `${markerName} is within supplied reference range based on latest result.`,
      possible_ped_associations:
        "General educational monitoring marker — discuss trends with a qualified healthcare provider.",
    });
  }

  return base({
    finding: `${status} ${markerName} (${value} ${unit})`,
    why_it_matters: `Educational monitoring context for ${markerName} in enhanced-athlete health tracking.`,
    expected_for_cycle: false,
    expected_explanation: null,
    risk_level: status === "High" || rapid ? "Moderate" : "Low",
    recommended_follow_up:
      "Discuss persistent changes with a qualified healthcare provider using your lab's reference ranges and protocol context.",
    exclude_from_health_penalty: false,
    score_penalty: status === "High" || status === "Low" ? 4 : rapid ? 3 : 1,
    educational_significance:
      status === "High" || status === "Low"
        ? `${markerName} is outside your supplied reference range. Interpret in protocol context — not a diagnosis.`
        : `${markerName} shows a notable trend across logged tests — review with your clinician.`,
    possible_ped_associations:
      "Interpret against logged compounds, dose, duration, and prior panels rather than population ranges alone.",
  });
}

export function isExpectedPharmacologicalEffect(interp: MarkerInterpretation): boolean {
  return interp.expected_for_cycle === true && interp.exclude_from_health_penalty;
}
