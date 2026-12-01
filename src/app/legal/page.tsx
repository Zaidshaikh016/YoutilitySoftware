import company from "@/content/company.json";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Legal information",
  "Company disclosures and legal information for Youtility Software Ltd.",
  "/legal",
);
export default function Legal() {
  return (
    <LegalPage title="Company information.">
      <h2>{company.name}</h2>
      <dl>
        <dt>Company registration number</dt>
        <dd>{company.registrationNumber ?? "Awaiting verified details."}</dd>
        <dt>Registered office</dt>
        <dd>{company.registeredOffice ?? "Awaiting verified details."}</dd>
        <dt>Business contact</dt>
        <dd>
          <a href={`mailto:${company.businessEmail}`}>
            {company.businessEmail}
          </a>
        </dd>
      </dl>
      <h2>Before production launch</h2>
      <p>
        The company’s registration jurisdiction, number, registered office and
        any required additional disclosures must be verified and added. The
        typographic logo is temporary. Product artwork is illustrative until
        official assets are supplied.
      </p>
    </LegalPage>
  );
}
