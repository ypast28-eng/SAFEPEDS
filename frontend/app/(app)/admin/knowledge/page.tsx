import { redirect } from "next/navigation";

/** Knowledge Base admin retired — use Health Library admin. */
export default function KnowledgeAdminRedirectPage() {
  redirect("/admin/health-library");
}
