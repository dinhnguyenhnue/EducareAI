import { redirect } from "next/navigation";

export default function LegacyGeminiConfigRedirectPage() {
  redirect("/quan-tri/tich-hop?tab=gemini-ai");
}
