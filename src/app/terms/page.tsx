import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Terms of use",
  "Draft terms for the Youtility corporate website.",
  "/terms",
);
export default function Terms() {
  return (
    <LegalPage title="Terms of use.">
      <h2>Website purpose</h2>
      <p>
        This website provides company and product information. Upcoming
        products, concept visuals and planned capabilities describe development
        intentions rather than confirmed availability.
      </p>
      <h2>Product services</h2>
      <p>
        Individual applications may have their own terms, privacy notices and
        platform requirements. Verified links will be supplied when available.
      </p>
      <h2>Materials and links</h2>
      <p>
        Corporate and product materials are presented for information. Final
        ownership, permitted use, third-party links and other terms must be
        reviewed before launch.
      </p>
      <h2>Review required</h2>
      <p>
        Verified company identity, contact details, acceptable use, intellectual
        property, liability, governing law and dispute provisions remain to be
        completed by the company and its adviser. This draft does not create a
        final set of contractual terms.
      </p>
    </LegalPage>
  );
}
