import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Privacy notice",
  "Draft privacy notice for the Youtility corporate website.",
  "/privacy",
);
export default function Privacy() {
  return (
    <LegalPage title="Privacy, considered.">
      <h2>About this preview</h2>
      <p>
        This website introduces Youtility Software Ltd and its product
        portfolio. Its form previews validate details in your browser only. They
        do not send or store those details. Selected CVs remain on your device.
      </p>
      <h2>Website access</h2>
      <p>
        The hosting provider may process technical request information to
        deliver and secure the website. Hosting arrangements, processing
        locations, retention periods and the controller’s verified contact
        details require confirmation before launch.
      </p>
      <h2>Future enquiries and recruitment</h2>
      <p>
        Before collecting submissions, the published notice must explain what
        information is collected, why it is necessary, the lawful basis,
        processors, international transfers, retention and deletion processes,
        and how people can exercise their rights. Recruitment needs a specific
        notice covering CV access, quarantine and scanning, review and deletion.
      </p>
      <h2>Marketing choices</h2>
      <p>
        General company marketing and product-specific launch notifications will
        have separate choices. The live system must provide appropriate
        confirmation and unsubscribe controls. No marketing registration occurs
        in this preview.
      </p>
      <h2>Cookies and analytics</h2>
      <p>
        No analytics or advertising scripts have been added. Review any hosting
        features or future integrations before enabling non-essential tracking.
      </p>
      <h2>Information still required</h2>
      <p>
        Controller and registered office details; verified privacy contact;
        purposes and lawful bases; retention schedules; service providers and
        transfers; rights request and complaints process. These are launch
        requirements, not completed policies.
      </p>
    </LegalPage>
  );
}
