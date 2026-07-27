import type { SupabaseClient } from "@supabase/supabase-js";
import { searchCatalog } from "@/lib/health-library/catalog";

type EducationArticle = {
  slug: string;
  title: string;
  category: string;
  summary: string;
};

type HealthTopic = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  overview?: string | null;
};

function catalogTopicsForQuery(message: string, markerNames: string[]): HealthTopic[] {
  const keywords = [
    ...extractKeywords(message),
    ...markerNames.map((m) => m.toLowerCase()),
  ];
  const seen = new Set<string>();
  const out: HealthTopic[] = [];

  for (const kw of keywords) {
    const { topics } = searchCatalog({ q: kw });
    for (const t of topics) {
      if (seen.has(t.slug)) continue;
      seen.add(t.slug);
      out.push({
        slug: t.slug,
        title: t.title,
        category: t.category,
        summary: t.summary ?? "",
      });
      if (out.length >= 8) return out;
    }
  }

  if (out.length < 4) {
    for (const t of searchCatalog({}).topics.slice(0, 8)) {
      if (seen.has(t.slug)) continue;
      seen.add(t.slug);
      out.push({
        slug: t.slug,
        title: t.title,
        category: t.category,
        summary: t.summary ?? "",
      });
      if (out.length >= 6) break;
    }
  }
  return out;
}

function extractKeywords(message: string): string[] {
  const tokens = message
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
  return [...new Set(tokens)].slice(0, 8);
}

export async function loadEducationContent(
  supabase: SupabaseClient,
  message: string,
  markerNames: string[] = []
): Promise<{ healthTopics: HealthTopic[]; articles: EducationArticle[] }> {
  const catalogTopics = catalogTopicsForQuery(message, markerNames);
  const keywords = [...extractKeywords(message), ...markerNames.map((m) => m.toLowerCase())];

  let remoteTopics: HealthTopic[] = [];
  let articles: EducationArticle[] = [];

  try {
    const topicsQuery = keywords.length
      ? supabase
          .from("health_topics")
          .select("slug, title, category, summary, overview")
          .eq("published", true)
          .or(keywords.map((k) => `title.ilike.%${k}%,summary.ilike.%${k}%`).join(","))
          .limit(6)
      : supabase
          .from("health_topics")
          .select("slug, title, category, summary, overview")
          .eq("published", true)
          .limit(6);

    const articlesQuery = keywords.length
      ? supabase
          .from("educational_articles")
          .select("slug, title, category, summary")
          .eq("published", true)
          .or(keywords.map((k) => `title.ilike.%${k}%,summary.ilike.%${k}%`).join(","))
          .order("display_order")
          .limit(6)
      : supabase
          .from("educational_articles")
          .select("slug, title, category, summary")
          .eq("published", true)
          .order("display_order")
          .limit(6);

    const [topicsResult, articlesResult] = await Promise.all([topicsQuery, articlesQuery]);
    remoteTopics = (topicsResult.data as HealthTopic[] | null) ?? [];
    articles = (articlesResult.data as EducationArticle[] | null) ?? [];
  } catch {
    // Catalog remains source of truth when Supabase is unavailable.
  }

  // Prefer the rich enhanced-athlete catalog; merge any remote-only topics.
  const bySlug = new Map<string, HealthTopic>();
  for (const t of catalogTopics) bySlug.set(t.slug, t);
  for (const t of remoteTopics) {
    if (!bySlug.has(t.slug)) bySlug.set(t.slug, t);
  }
  const healthTopics = [...bySlug.values()].slice(0, 8);

  // Map legacy KB rows into Health Library URLs via slug when present.
  const mappedArticles: EducationArticle[] =
    articles.length > 0
      ? articles
      : healthTopics.map((t) => ({
          slug: t.slug,
          title: t.title,
          category: t.category,
          summary: t.summary,
        }));

  return {
    healthTopics,
    articles: mappedArticles,
  };
}
