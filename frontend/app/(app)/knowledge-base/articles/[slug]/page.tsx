import { redirect } from "next/navigation";
import {
  getTopicBySlug,
  resolveInsightHealthLibrarySlug,
} from "@/lib/health-library/catalog";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Legacy Knowledge Base article URLs redirect into Health Library. */
export default async function KnowledgeBaseArticleRedirectPage({ params }: Props) {
  const { slug } = await params;
  if (getTopicBySlug(slug)) {
    redirect(`/health-library/${encodeURIComponent(slug)}`);
  }
  const mapped = resolveInsightHealthLibrarySlug(slug.replace(/-/g, " "));
  if (mapped) {
    redirect(`/health-library/${encodeURIComponent(mapped)}`);
  }
  redirect("/health-library");
}
