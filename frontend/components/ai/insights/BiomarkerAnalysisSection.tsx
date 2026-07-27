"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import type { BiomarkerAnalysis, InsightRiskLevel } from "@/types/ai-insights";

const RISK_VARIANT: Record<InsightRiskLevel, "default" | "success" | "warning" | "danger" | "info"> = {
  Expected: "info",
  Low: "success",
  Moderate: "warning",
  High: "danger",
};

export function BiomarkerAnalysisSection({ markers }: { markers: BiomarkerAnalysis[] }) {
  if (markers.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-foreground">Current Bloodwork Analysis</h2>
      <p className="text-xs text-muted">
        Interpreted in enhanced-athlete protocol context — not general-population ranges alone.
      </p>
      <div className="space-y-3">
        {markers.map((m) => (
          <Card key={m.marker_name} variant="bordered" padding="md">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{m.marker_name}</h3>
                <p className="text-lg font-bold text-foreground mt-1">
                  {m.current_value} <span className="text-sm font-normal text-muted">{m.unit}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default" size="sm">Ref: {m.reference_range}</Badge>
                <Badge
                  variant={
                    m.status === "Borderline"
                      ? "warning"
                      : m.status === "Normal"
                        ? "success"
                        : m.status === "Low"
                          ? "info"
                          : "danger"
                  }
                  size="sm"
                >
                  {m.status}
                </Badge>
                <Badge variant={RISK_VARIANT[m.risk_level]} size="sm">
                  {m.risk_level}
                </Badge>
                <Badge variant="info" size="sm">{m.trend}</Badge>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-muted">
              <p><strong>Finding:</strong> {m.finding}</p>
              <p><strong>Why it matters:</strong> {m.why_it_matters}</p>
              <p>
                <strong>Expected for reported cycle?</strong>{" "}
                {m.expected_for_cycle === true
                  ? `Yes — ${m.expected_explanation ?? "expected pharmacological effect"}`
                  : m.expected_for_cycle === false
                    ? "No — treat as a monitoring priority in protocol context"
                    : "Not applicable"}
              </p>
              <p><strong>Risk level:</strong> {m.risk_level}</p>
              <p><strong>Recommended follow-up:</strong> {m.recommended_follow_up}</p>
              <p className="text-muted/80"><strong>Associations:</strong> {m.possible_ped_associations}</p>
              {m.health_library_slug &&
                (m.risk_level === "High" ||
                  m.risk_level === "Moderate" ||
                  m.status === "High" ||
                  m.status === "Low" ||
                  m.status === "Borderline") && (
                  <p className="pt-1">
                    <Link
                      href={`/health-library/${m.health_library_slug}`}
                      className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Learn more in the Health Library
                    </Link>
                  </p>
                )}
              <p className="text-[10px] text-muted/70 pt-1">{m.educational_disclaimer}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
