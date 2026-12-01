import { getContent } from "@/lib/server/content-repository";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Terms of use",
  "Draft terms for the Youtility corporate website.",
  "/terms",
);
export default async function Terms() {
  const { settings } = await getContent();
  return (
    <LegalPage title={settings.copy.termsCopy1}>
      <h2>{settings.copy.termsCopy2}</h2>
      <p>{settings.copy.termsCopy3}</p>
      <h2>{settings.copy.termsCopy4}</h2>
      <p>{settings.copy.termsCopy5}</p>
      <h2>{settings.copy.termsCopy6}</h2>
      <p>{settings.copy.termsCopy7}</p>
      <h2>{settings.copy.termsCopy8}</h2>
      <p>{settings.copy.termsCopy9}</p>
    </LegalPage>
  );
}
