"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { searchHealthTopics } from "@/services/health-library";
import type { HealthTopicSummary } from "@/types/health-library";
import { TopicCard } from "@/components/health-library/TopicCard";

const FEATURED_SLUGS = [
  "high-haematocrit",
  "low-hdl-cholesterol",
  "high-estradiol",
  "high-creatinine",
  "cardiovascular-risk-on-cycle",
  "testosterone",
];

export function FeaturedArticlesSection() {
  const [topics, setTopics] = useState<HealthTopicSummary[]>([]);

  useEffect(() => {
    searchHealthTopics({})
      .then((result) => {
        const bySlug = new Map(result.topics.map((t) => [t.slug, t]));
        const featured = FEATURED_SLUGS.map((s) => bySlug.get(s)).filter(
          (t): t is HealthTopicSummary => Boolean(t)
        );
        setTopics(featured.length ? featured : result.topics.slice(0, 6));
      })
      .catch(() => setTopics([]));
  }, []);

  if (topics.length === 0) return null;

  return (
    <section className="py-20 px-4 border-t border-border/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-secondary/15 text-secondary border border-secondary/30">
            Health Library
          </span>
          <h2 className="text-3xl font-bold text-foreground mt-4">Enhanced Athlete Education</h2>
          <p className="text-muted mt-3 max-w-2xl mx-auto">
            Practical topics on bloodwork findings, compounds, and harm-reduction monitoring — written for
            athletes on TRT, cruise, and blast protocols.
          </p>
          <Link
            href="/health-library"
            className="inline-flex items-center gap-2 mt-6 text-sm text-primary hover:underline"
          >
            <Heart className="h-4 w-4" />
            Browse the Health Library
          </Link>
        </div>
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Sparkles className="h-5 w-5 text-secondary" />
          Featured topics
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topics.map((t, i) => (
            <TopicCard key={t.id} topic={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
