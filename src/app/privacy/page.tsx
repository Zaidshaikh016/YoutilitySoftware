import { getContent } from "@/lib/server/content-repository";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Privacy notice",
  "Draft privacy notice for the Youtility corporate website.",
  "/privacy",
);
export default async function Privacy() {
  const { settings } = await getContent();
  return (
    <LegalPage title={settings.copy.privacyCopy1}>
      <h2>{settings.copy.privacyCopy2}</h2>
      <p>{settings.copy.privacyCopy3}</p>
      <h2>{settings.copy.privacyCopy4}</h2>
      <p>{settings.copy.privacyCopy5}</p>
      <h2>{settings.copy.privacyCopy6}</h2>
      <p>{settings.copy.privacyCopy7}</p>
      <h2>{settings.copy.privacyCopy8}</h2>
      <p>{settings.copy.privacyCopy9}</p>
      <h2>{settings.copy.privacyCopy10}</h2>
      <p>{settings.copy.privacyCopy11}</p>
      <h2>{settings.copy.privacyCopy12}</h2>
      <p>{settings.copy.privacyCopy13}</p>
    </LegalPage>
  );
}
