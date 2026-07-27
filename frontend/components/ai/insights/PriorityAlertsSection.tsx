"use client";

import Link from "next/link";
import { AlertTriangle, BookOpen } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import type { InsightRiskLevel, PriorityFinding } from "@/types/ai-insights";

const SEVERITY_VARIANT = {
  Low: "default" as const,
  Moderate: "warning" as const,
  High: "danger" as const,
};

const RISK_VARIANT: Record<InsightRiskLevel, "default" | "success" | "warning" | "danger" | "info"> = {
  Expected: "info",
  Low: "default",
  Moderate: "warning",
  High: "danger",
};

export function PriorityAlertsSection({ findings }: { findings: PriorityFinding[] }) {
  if (findings.length === 0) {
    return (
      <Card variant="bordered" padding="md">
        <p className="text-sm text-muted">
          No priority clinical monitoring flags after accounting for expected enhanced-athlete pharmacology.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-secondary" />
        Priority Findings
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {findings.map((f) => (
          <Card key={f.title} variant="bordered" padding="md" className="border-secondary/20">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-sm font-semibold text-foreground">{f.finding || f.title}</h3>
              <div className="flex flex-wrap gap-1 justify-end">
                <Badge variant={SEVERITY_VARIANT[f.severity]} size="sm">{f.severity}</Badge>
                <Badge variant={RISK_VARIANT[f.risk_level]} size="sm">{f.risk_level}</Badge>
              </div>
            </div>
            <div className="space-y-1 text-xs text-muted">
              <p><strong>Why it matters:</strong> {f.why_it_matters}</p>
              <p>
                <strong>Expected for cycle?</strong>{" "}
                {f.expected_for_cycle === true
                  ? `Yes — ${f.expected_explanation ?? "expected effect"}`
                  : "No"}
              </p>
              <p><strong>Recommended follow-up:</strong> {f.recommended_follow_up || f.monitoring_advice}</p>
              {f.health_library_slug && (
                <p className="pt-1">
                  <Link
                    href={`/health-library/${f.health_library_slug}`}
                    className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Learn more in the Health Library
                  </Link>
                </p>
              )}
              <p className="text-[10px] text-muted/70 pt-1">{f.educational_disclaimer}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
