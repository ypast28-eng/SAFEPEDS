/**
 * Enhanced-athlete Health Library catalog definitions.
 * Content is expanded by build-topic.ts into full educational articles.
 */

export type HealthLibraryCategory =
  | "Blood Health"
  | "Cardiovascular"
  | "Hormones"
  | "Liver"
  | "Kidney"
  | "Metabolic"
  | "Performance Drug Topics"
  | "General Health";

export interface TopicDefinition {
  slug: string;
  title: string;
  category: HealthLibraryCategory;
  summary: string;
  what_it_is: string;
  why_athletes: string;
  common_causes: string[];
  possible_symptoms: string[];
  why_it_matters: string;
  markers_to_monitor: string[];
  trends_to_watch: string[];
  risk_reduction: string[];
  when_to_discuss: string;
  related_compounds: string[];
  related_slugs: string[];
  insight_keywords?: string[];
}

export const HEALTH_LIBRARY_DISCLAIMER =
  "Educational information for enhanced athletes only. This is not medical advice, diagnosis, or a treatment plan. Do not start, stop, or change medications, compounds, or dosages based on this content. Discuss bloodwork and symptoms with a qualified healthcare professional.";

export const TOPIC_DEFINITIONS: TopicDefinition[] = [
  // —— Blood Health ——
  {
    slug: "high-haematocrit",
    title: "High Haematocrit",
    category: "Blood Health",
    summary: "Elevated haematocrit raises blood viscosity and is a priority monitoring finding on testosterone and EQ.",
    what_it_is: "Haematocrit is the percentage of blood volume occupied by red blood cells. Labs typically report it on a CBC.",
    why_athletes: "Exogenous testosterone and boldenone (EQ) commonly stimulate erythropoiesis. Dehydration can also inflate readings.",
    common_causes: ["Exogenous testosterone", "Equipoise / boldenone", "High-dose androgen exposure", "Dehydration at draw time", "Altitude / smoking / sleep apnoea"],
    possible_symptoms: ["Headaches", "Flushing", "Fatigue", "Elevated blood pressure readings", "Often asymptomatic"],
    why_it_matters: "Higher red-cell mass increases blood viscosity and is discussed alongside cardiovascular risk in enhanced athletes.",
    markers_to_monitor: ["Haematocrit", "Haemoglobin", "RBC", "Blood pressure"],
    trends_to_watch: ["Rising HCT across panels", "HCT remaining elevated after dose reductions", "Concurrent BP increases"],
    risk_reduction: ["Ensure adequate hydration before labs", "Trend CBC on a consistent schedule", "Discuss donation policies and dose/duration with a clinician", "Address sleep apnoea if present"],
    when_to_discuss: "Discuss with a clinician if haematocrit is rising, persistently above your lab’s high end, or accompanied by neurological/cardiovascular symptoms.",
    related_compounds: ["Testosterone", "Equipoise (EQ)", "Anadrol"],
    related_slugs: ["high-haemoglobin", "elevated-red-blood-cells", "thick-blood", "blood-donation-educational"],
    insight_keywords: ["hematocrit", "haematocrit", "hct"],
  },
  {
    slug: "high-haemoglobin",
    title: "High Haemoglobin",
    category: "Blood Health",
    summary: "Haemoglobin often rises with haematocrit during androgen-driven erythropoiesis.",
    what_it_is: "Haemoglobin is the oxygen-carrying protein in red blood cells.",
    why_athletes: "Androgen-stimulated RBC production commonly elevates haemoglobin alongside haematocrit.",
    common_causes: ["Testosterone / AAS exposure", "EQ", "Dehydration", "Living at altitude"],
    possible_symptoms: ["Often none", "Headache", "Plethora"],
    why_it_matters: "Tracks with haematocrit as a blood-viscosity monitoring marker.",
    markers_to_monitor: ["Haemoglobin", "Haematocrit", "RBC"],
    trends_to_watch: ["Parallel rises in Hb and HCT", "Failure to return toward baseline off-blast"],
    risk_reduction: ["Hydration before blood draws", "Trend CBC with protocol changes", "Clinical review of persistent elevation"],
    when_to_discuss: "Seek clinical review for persistent high haemoglobin with high haematocrit or symptoms.",
    related_compounds: ["Testosterone", "Equipoise (EQ)"],
    related_slugs: ["high-haematocrit", "elevated-red-blood-cells", "thick-blood"],
    insight_keywords: ["hemoglobin", "haemoglobin", "hgb", "hb"],
  },
  {
    slug: "elevated-red-blood-cells",
    title: "Elevated Red Blood Cells",
    category: "Blood Health",
    summary: "RBC count rises with androgen-driven erythropoiesis and should be trended with HCT/Hb.",
    what_it_is: "Red blood cell count estimates circulating erythrocytes.",
    why_athletes: "Testosterone and EQ can increase RBC production; training and hypoxia add minor effects.",
    common_causes: ["AAS / testosterone", "EQ", "Dehydration", "Hypoxia-related drivers"],
    possible_symptoms: ["Often asymptomatic", "Headache", "Fatigue"],
    why_it_matters: "Part of the viscosity triad with haematocrit and haemoglobin.",
    markers_to_monitor: ["RBC", "Haematocrit", "Haemoglobin"],
    trends_to_watch: ["Steady climb during long cycles", "Incomplete recovery on cruise"],
    risk_reduction: ["Consistent CBC timing", "Hydration", "Discuss long EQ/test exposures with a clinician"],
    when_to_discuss: "Discuss rising RBC with concurrent high HCT/Hb.",
    related_compounds: ["Testosterone", "Equipoise (EQ)"],
    related_slugs: ["high-haematocrit", "high-haemoglobin", "thick-blood"],
    insight_keywords: ["rbc", "red blood cell", "erythrocyte"],
  },
  {
    slug: "thick-blood",
    title: "Thick Blood",
    category: "Blood Health",
    summary: "Educational term athletes use for elevated haematocrit/viscosity risk context.",
    what_it_is: "“Thick blood” is informal language for elevated haematocrit/RBC mass increasing viscosity.",
    why_athletes: "Common discussion point on long testosterone or EQ protocols.",
    common_causes: ["Elevated HCT/Hb/RBC", "Dehydration", "Androgen exposure"],
    possible_symptoms: ["Headache", "Sluggishness", "Elevated BP", "Often none"],
    why_it_matters: "Viscosity context is a cardiovascular monitoring priority for enhanced athletes.",
    markers_to_monitor: ["Haematocrit", "Haemoglobin", "RBC", "Blood pressure"],
    trends_to_watch: ["Rising HCT over weeks/months", "BP climbing with HCT"],
    risk_reduction: ["Hydration", "CBC trending", "Sleep/apnoea review", "Clinical discussion of management options"],
    when_to_discuss: "If you notice headaches, visual changes, chest symptoms, or rising HCT — contact a clinician.",
    related_compounds: ["Testosterone", "Equipoise (EQ)"],
    related_slugs: ["high-haematocrit", "blood-donation-educational", "high-blood-pressure"],
    insight_keywords: ["viscosity", "thick blood"],
  },
  {
    slug: "blood-donation-educational",
    title: "Blood Donation (Educational)",
    category: "Blood Health",
    summary: "Educational overview of how donation is discussed for elevated haematocrit — not a recommendation.",
    what_it_is: "Therapeutic or voluntary donation is sometimes discussed when haematocrit is elevated.",
    why_athletes: "Enhanced athletes frequently ask about donation as HCT rises on cycle.",
    common_causes: ["Curiosity after high HCT results", "Local clinic policies"],
    possible_symptoms: ["Post-donation fatigue/dizziness if performed"],
    why_it_matters: "Donation policies, iron status, and medical eligibility matter — this is not DIY medical care.",
    markers_to_monitor: ["Haematocrit", "Ferritin", "Haemoglobin"],
    trends_to_watch: ["HCT rebound after donation", "Falling ferritin with repeated donations"],
    risk_reduction: ["Only pursue donation under clinical/blood-service guidance", "Monitor iron stores", "Address root drivers (dose, EQ, apnoea, hydration)"],
    when_to_discuss: "Ask a clinician or blood service about eligibility — do not self-manage based on forums.",
    related_compounds: ["Testosterone", "Equipoise (EQ)"],
    related_slugs: ["high-haematocrit", "thick-blood"],
  },
  {
    slug: "high-platelets",
    title: "High Platelets",
    category: "Blood Health",
    summary: "Platelet elevations need context — inflammation, iron deficiency, or less commonly androgen-related shifts.",
    what_it_is: "Platelets are cell fragments involved in clotting, reported on CBC.",
    why_athletes: "Less common than HCT rises, but CBC panels may show platelet changes athletes want explained.",
    common_causes: ["Inflammation", "Iron deficiency", "Recovery from blood loss", "Lab variability"],
    possible_symptoms: ["Usually none", "Rare clotting/bleeding concerns if extreme"],
    why_it_matters: "Marked or persistent thrombocytosis warrants clinical evaluation rather than PED assumption.",
    markers_to_monitor: ["Platelets", "Ferritin", "CRP", "CBC"],
    trends_to_watch: ["Persistent elevation across draws", "Concurrent inflammatory markers"],
    risk_reduction: ["Repeat CBC", "Assess iron status", "Avoid assuming AAS causation without clinical review"],
    when_to_discuss: "Discuss unexplained persistent high platelets with a clinician.",
    related_compounds: [],
    related_slugs: ["high-haematocrit"],
    insight_keywords: ["platelet"],
  },

  // —— Cardiovascular ——
  {
    slug: "low-hdl-cholesterol",
    title: "Low HDL Cholesterol",
    category: "Cardiovascular",
    summary: "HDL suppression is common with oral AAS, Masteron, tren, and other DHT-derived compounds.",
    what_it_is: "HDL is the “good” cholesterol fraction associated with reverse cholesterol transport.",
    why_athletes: "Many androgens — especially orals and DHT derivatives — suppress HDL during blast phases.",
    common_causes: ["Oral steroids", "Masteron", "Trenbolone", "Winstrol", "High androgen load", "Genetics / diet"],
    possible_symptoms: ["None — lab finding"],
    why_it_matters: "Low HDL worsens atherogenic risk profile and is a prioritized enhanced-athlete lipid finding.",
    markers_to_monitor: ["HDL", "LDL", "ApoB", "Triglycerides", "Total cholesterol"],
    trends_to_watch: ["HDL drop after adding orals/DHT compounds", "Incomplete recovery on cruise"],
    risk_reduction: ["Favor injectable-only protocols when possible", "Limit oral duration", "Cardio + diet quality", "Repeat fasting lipids"],
    when_to_discuss: "Discuss low HDL with a clinician, especially with rising LDL/ApoB or family history.",
    related_compounds: ["Masteron", "Trenbolone", "Winstrol", "Anavar", "Anadrol", "Dianabol"],
    related_slugs: ["high-ldl-cholesterol", "apob-explained", "cardiovascular-risk-on-cycle"],
    insight_keywords: ["hdl"],
  },
  {
    slug: "high-ldl-cholesterol",
    title: "High LDL Cholesterol",
    category: "Cardiovascular",
    summary: "LDL increases are prioritized cardiovascular findings for athletes on harsh androgen stacks.",
    what_it_is: "LDL carries cholesterol to tissues; elevated levels relate to atherogenic risk.",
    why_athletes: "Androgenic compounds and diet during blasts can raise LDL.",
    common_causes: ["Oral AAS", "Trenbolone", "Saturated-fat heavy diets", "Genetics", "Weight gain"],
    possible_symptoms: ["None"],
    why_it_matters: "LDL elevation is a high-priority lipid risk marker.",
    markers_to_monitor: ["LDL", "ApoB", "HDL", "Non-HDL cholesterol"],
    trends_to_watch: ["LDL rising across blast", "LDL staying high on cruise"],
    risk_reduction: ["Diet quality", "Limit oral exposure", "Aerobic work", "Clinical lipid management discussion"],
    when_to_discuss: "Bring persistent high LDL/ApoB to a clinician promptly.",
    related_compounds: ["Trenbolone", "Anadrol", "Winstrol", "Dianabol"],
    related_slugs: ["low-hdl-cholesterol", "apob-explained", "cardiovascular-risk-on-cycle"],
    insight_keywords: ["ldl"],
  },
  {
    slug: "high-total-cholesterol",
    title: "High Total Cholesterol",
    category: "Cardiovascular",
    summary: "Total cholesterol is a coarse marker — interpret with LDL, HDL, and ApoB.",
    what_it_is: "Sum of cholesterol fractions in blood.",
    why_athletes: "May rise when LDL rises or during caloric surplus blasts.",
    common_causes: ["Elevated LDL", "Diet", "Genetics", "Androgen lipid effects"],
    possible_symptoms: ["None"],
    why_it_matters: "Useful overview but ApoB/LDL carry more decision weight.",
    markers_to_monitor: ["Total cholesterol", "LDL", "HDL", "ApoB"],
    trends_to_watch: ["Rising total cholesterol with falling HDL"],
    risk_reduction: ["Focus on ApoB/LDL pattern", "Diet and training adjustments", "Clinical review"],
    when_to_discuss: "Discuss with clinician if total cholesterol and ApoB are both elevated.",
    related_compounds: ["Trenbolone", "Oral AAS"],
    related_slugs: ["high-ldl-cholesterol", "low-hdl-cholesterol", "apob-explained"],
    insight_keywords: ["total cholesterol", "cholesterol"],
  },
  {
    slug: "high-triglycerides",
    title: "High Triglycerides",
    category: "Cardiovascular",
    summary: "Triglycerides rise with diet, alcohol, body fat, and some metabolic stress on cycle.",
    what_it_is: "Blood fats that rise with carbohydrate/alcohol surplus and metabolic dysregulation.",
    why_athletes: "Bulking diets, alcohol, and insulin resistance patterns can elevate triglycerides during blasts.",
    common_causes: ["High sugar/alcohol intake", "Obesity / IR", "Poorly timed large meals", "Genetics"],
    possible_symptoms: ["Usually none", "Eruptive xanthomas if extreme"],
    why_it_matters: "Part of atherogenic dyslipidemia and pancreatitis risk at very high levels.",
    markers_to_monitor: ["Triglycerides", "HDL", "Fasting glucose", "HbA1c"],
    trends_to_watch: ["Post-blast triglyceride spikes", "Concurrent low HDL"],
    risk_reduction: ["Limit alcohol", "Improve carb quality", "Lose excess body fat", "Fasting draws"],
    when_to_discuss: "Very high triglycerides require urgent clinical advice.",
    related_compounds: ["HGH", "Insulin"],
    related_slugs: ["insulin-resistance", "cardiovascular-risk-on-cycle"],
    insight_keywords: ["triglyceride"],
  },
  {
    slug: "high-blood-pressure",
    title: "High Blood Pressure",
    category: "Cardiovascular",
    summary: "Blood pressure should be combined with haematocrit, lipids, and kidney markers.",
    what_it_is: "Arterial pressure measured in mmHg; hypertension is a major CV risk factor.",
    why_athletes: "Androgens, high haematocrit, stimulants (clen), sleep apnoea, and body weight can raise BP.",
    common_causes: ["Androgen exposure", "High HCT", "Stimulants", "Sleep apnoea", "Salt / body mass", "Anxiety at measurement"],
    possible_symptoms: ["Headache", "None", "Visual changes if severe"],
    why_it_matters: "BP multiplies risk when lipids and haematocrit are also adverse.",
    markers_to_monitor: ["Home BP log", "Haematocrit", "Creatinine", "eGFR", "Lipids"],
    trends_to_watch: ["Rising home averages", "BP climbing with HCT"],
    risk_reduction: ["Home BP monitoring", "Sleep / apnoea assessment", "Limit stimulants", "Clinical management"],
    when_to_discuss: "Seek care for severely elevated readings or symptoms of hypertensive emergency.",
    related_compounds: ["Trenbolone", "Testosterone", "Clenbuterol", "Anadrol"],
    related_slugs: ["blood-pressure-monitoring", "high-haematocrit", "cardiovascular-risk-on-cycle"],
    insight_keywords: ["blood pressure", "systolic", "diastolic"],
  },
  {
    slug: "apob-explained",
    title: "ApoB Explained",
    category: "Cardiovascular",
    summary: "ApoB estimates atherogenic particle number and is often more informative than LDL alone.",
    what_it_is: "Apolipoprotein B sits on atherogenic lipoproteins (LDL, VLDL, remnants).",
    why_athletes: "When HDL crashes and LDL shifts on cycle, ApoB clarifies particle burden.",
    common_causes: ["Same drivers as high LDL", "Remnant lipoproteins", "Metabolic syndrome"],
    possible_symptoms: ["None"],
    why_it_matters: "Strong predictor of atherosclerotic risk; prioritized in modern lipid education.",
    markers_to_monitor: ["ApoB", "LDL", "Non-HDL", "HDL"],
    trends_to_watch: ["ApoB rising during oral/tren blasts", "Incomplete cruise recovery"],
    risk_reduction: ["Improve lipids via diet/training", "Limit harsh orals", "Clinical lipid therapy discussion"],
    when_to_discuss: "Ask your clinician to interpret ApoB with your full lipid panel.",
    related_compounds: ["Trenbolone", "Masteron", "Oral AAS"],
    related_slugs: ["high-ldl-cholesterol", "low-hdl-cholesterol", "cardiovascular-risk-on-cycle"],
    insight_keywords: ["apob", "apo b", "apo-b"],
  },
  {
    slug: "cardiovascular-risk-on-cycle",
    title: "Cardiovascular Risk on Cycle",
    category: "Cardiovascular",
    summary: "How haematocrit, lipids, BP, and compounds combine into cycle cardiovascular risk context.",
    what_it_is: "An educational framework combining BP, lipids, haematocrit, and lifestyle on AAS.",
    why_athletes: "Blasts often worsen multiple CV markers simultaneously.",
    common_causes: ["Stacked androgen load", "Orals", "Stimulants", "Poor sleep", "High body weight"],
    possible_symptoms: ["Variable — often silent lab/BP changes"],
    why_it_matters: "Single markers understate combined risk; enhanced athletes need combined monitoring.",
    markers_to_monitor: ["BP", "HCT", "HDL", "LDL", "ApoB", "hs-CRP"],
    trends_to_watch: ["Multi-marker worsening on blast", "Recovery speed on cruise"],
    risk_reduction: ["Shorter oral windows", "Aerobic base", "Sleep", "Cruise baselines", "Clinical review"],
    when_to_discuss: "Discuss aggregate CV risk with a clinician familiar with PED monitoring.",
    related_compounds: ["Trenbolone", "Testosterone", "Oral AAS", "Clenbuterol"],
    related_slugs: ["low-hdl-cholesterol", "high-haematocrit", "high-blood-pressure", "ecg-basics"],
  },
];
