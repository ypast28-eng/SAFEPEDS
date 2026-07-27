import { redirect } from "next/navigation";

/** Knowledge Base removed — send users to Health Library. */
export default function KnowledgeBaseRedirectPage() {
  redirect("/health-library");
}
