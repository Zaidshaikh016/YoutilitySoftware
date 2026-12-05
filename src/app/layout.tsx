import { AudienceMessages } from "@/components/audience-messages";
import type { Metadata } from "next";
import { Header, Footer } from "@/components/layout";
import { siteUrl } from "@/lib/seo";
import company from "@/content/company.json";
import "./globals.css";
import "./platform.css";
import { getContent } from "@/lib/server/content-repository";
import { themeVariables, backgroundStyle } from "@/lib/theme";
import { WebsiteCopyProvider } from "@/components/website-copy";
import { AnalyticsTracker } from "@/components/analytics-tracker";
// Published content is read at request time; Supabase catches Next static bailout errors.
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    metadataBase: new URL(siteUrl || "http://localhost:3000"),
    title: {
      default: "Youtility Software — Software with purpose",
      template: "%s | Youtility Software",
    },
    description: settings.copy.companyDescription || company.description,
    icons: settings.favicon ? { icon: settings.favicon } : undefined,
    openGraph: settings.socialImage
      ? { images: [settings.socialImage] }
      : undefined,
    robots: {
      index: !!siteUrl && process.env.VERCEL_ENV !== "preview",
      follow: !!siteUrl && process.env.VERCEL_ENV !== "preview",
    },
  };
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings } = await getContent();
  return (
    <html lang="en-GB">
      <body
        style={{
          ...themeVariables(settings.theme),
          ...backgroundStyle(settings.theme),
        }}
      >
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <WebsiteCopyProvider copy={settings.copy}>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <AudienceMessages />
          <AnalyticsTracker
            enabled={
              !!process.env.SUPABASE_URL &&
              process.env.NODE_ENV === "production"
            }
          />
        </WebsiteCopyProvider>
        <noscript>
          <style>{`.review-bubble { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
        {siteUrl && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                name: settings.name,
                url: siteUrl,
                description:
                  settings.copy.companyDescription || company.description,
              }).replace(/</g, "\\u003c"),
            }}
          />
        )}
      </body>
    </html>
  );
}
