import { getContent } from "@/lib/server/content-repository";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Legal information",
  "Company disclosures and legal information for Youtility Software Ltd.",
  "/legal",
);
export default async function Legal() {
  const { settings } = await getContent();
  return (
    <LegalPage title={settings.copy.legalCopy1}>
      <h2>{settings.name}</h2>
      <dl>
        <dt>{settings.copy.legalCopy2}</dt>
        <dd>{settings.registrationNumber ?? "Awaiting verified details."}</dd>
        <dt>{settings.copy.legalCopy3}</dt>
        <dd>{settings.registeredOffice ?? "Awaiting verified details."}</dd>
        <dt>{settings.copy.legalCopy4}</dt>
        <dd>
          <a href={`mailto:${settings.businessEmail}`}>
            {settings.businessEmail}
          </a>
        </dd>
      </dl>
      <h2>{settings.copy.legalCopy5}</h2>
      <p>{settings.copy.legalCopy6}</p>
    </LegalPage>
  );
}
