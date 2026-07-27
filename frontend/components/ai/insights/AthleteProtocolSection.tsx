"use client";

import { FlaskConical } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import type { AthleteProtocolSummary } from "@/types/ai-insights";

export function AthleteProtocolSection({ protocol }: { protocol: AthleteProtocolSummary }) {
  return (
    <Card variant="elevated" padding="md">
      <h2 className="text-base font-semibold text-foreground mb-2 flex items-center gap-2">
        <FlaskConical className="h-5 w-5 text-primary" />
        Protocol Context
      </h2>
      <div className="flex flex-wrap gap-2 mb-3">
        <Badge variant="secondary" size="sm">{protocol.mode.toUpperCase()}</Badge>
        <Badge variant={protocol.on_exogenous_androgens ? "warning" : "success"} size="sm">
          {protocol.on_exogenous_androgens ? "Exogenous androgens" : "Natural / no AAS logged"}
        </Badge>
        {protocol.has_ai && <Badge variant="info" size="sm">AI logged</Badge>}
        {protocol.has_serm && <Badge variant="info" size="sm">SERM logged</Badge>}
        {protocol.has_cabergoline && <Badge variant="info" size="sm">Cabergoline logged</Badge>}
      </div>
      <p className="text-xs text-muted mb-3">
        Weekly anabolic load: <strong className="text-foreground">{protocol.total_weekly_anabolic_mg} mg</strong>
        {" · "}
        Testosterone: <strong className="text-foreground">{protocol.weekly_testosterone_mg} mg/wk</strong>
        {" · "}
        Duration: <strong className="text-foreground">{protocol.max_duration_weeks || "n/a"} w</strong>
      </p>
      {protocol.compounds.length > 0 ? (
        <ul className="space-y-1 mb-3">
          {protocol.compounds.map((c) => (
            <li key={`${c.name}-${c.weekly_dose}`} className="text-xs text-muted">
              • {c.name} — {c.weekly_dose}
              {c.unit}/wk × {c.duration_weeks || "?"}w ({c.role})
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted mb-3">No active compounds logged.</p>
      )}
      <p className="text-[10px] text-muted/70">
        Insights are adjusted for this protocol before applying laboratory reference ranges.
      </p>
    </Card>
  );
}
