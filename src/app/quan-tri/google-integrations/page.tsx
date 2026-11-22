import { redirect } from "next/navigation";

export default function LegacyGoogleIntegrationsRedirectPage() {
  redirect("/quan-tri/tich-hop?tab=google-workspace");
}
