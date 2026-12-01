import type { Metadata } from "next";
import { Header, Footer } from "@/components/layout";
import { siteUrl } from "@/lib/seo";
import company from "@/content/company.json";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl || "http://localhost:3000"),
  title: {
    default: "Youtility Software — Software with purpose",
    template: "%s | Youtility Software",
  },
  description: company.description,
  robots: {
    index: !!siteUrl && process.env.VERCEL_ENV !== "preview",
    follow: !!siteUrl && process.env.VERCEL_ENV !== "preview",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {siteUrl && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                name: company.name,
                url: siteUrl,
                description: company.description,
              }).replace(/</g, "\\u003c"),
            }}
          />
        )}
      </body>
    </html>
  );
}
