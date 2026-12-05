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
      <h2>Website statistics</h2>
      <p>
        Website analytics also record a broad traffic-source category, such as
        Google, Instagram or direct / unknown, inferred in your browser from a
        referrer or recognised campaign tags. Full referring URLs and campaign
        values are not sent to our analytics service. With permission, the
        category is remembered in session storage for the current tab;
        withdrawing the choice clears it.
      </p>
      <p>
        We count page views, tab browsing visits and application download-link
        clicks to understand how this website is used. Statistics contain the
        page path, application, platform and event time, without query strings,
        names or email addresses. If you allow visitor measurement, we save a
        random browser identifier in local storage for up to one year and store
        its protected hash with analytics events. This recognises repeat
        browsers, not named people, and is not used across other websites. Use
        Privacy preferences to decline later; this removes the identifier from
        your browser and stops future visitor identification. Historical counts
        remain. Without consent, events have no visitor identifier. Different
        devices or cleared storage may count separately. We do not use
        cross-site tracking. A short-lived daily-changing network hash limits
        abuse; raw network addresses are not stored in analytics. We honour Do
        Not Track where available. Counts are approximate and download clicks do
        not confirm installations.
      </p>
      <h2>Country estimates and website messages</h2>
      <p>
        We estimate the country of a connection using a local IP-to-country
        database to show relevant website announcements and aggregate country
        statistics. This is not nationality and may be inaccurate for VPNs. Raw
        IP addresses are not saved in analytics or sent to an external
        geolocation service. We count visible app introductions and message
        views under the visitor measurement preferences above. A local message
        marker remembers which announcements this browser has already seen;
        clearing browser storage may show them again. Country and message
        statistics begin when these features are enabled.
      </p>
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
