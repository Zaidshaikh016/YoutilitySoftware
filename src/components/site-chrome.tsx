import Link from "next/link";
import { MobileMenu } from "./mobile-menu";
import { FormPreview } from "./forms";
import { CorporateLogo } from "./corporate-logo";
import type { SiteSettings } from "@/lib/content-model";
import type { Product } from "@/lib/schemas";
export const visibleNavigation = (settings: SiteSettings) =>
  settings.navigation.filter(
    (n) =>
      (n.href !== "/about" || settings.visibility.about) &&
      (n.href !== "/careers" || settings.visibility.careers),
  );
export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" aria-label="Youtility Software home">
          <CorporateLogo settings={settings} />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {visibleNavigation(settings).map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link className="header-contact" href="/contact">
          Let’s talk
        </Link>
        <MobileMenu
          links={visibleNavigation(settings).map((n) => [n.label, n.href])}
        />
      </div>
    </header>
  );
}
export function SiteFooter({
  settings,
  applications,
  preview = false,
}: {
  settings: SiteSettings;
  applications: Product[];
  preview?: boolean;
}) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <Link href="/" aria-label="Youtility Software home">
              <CorporateLogo settings={settings} />
            </Link>
            <p>{settings.copy.footerTitle}</p>
          </div>
          {settings.visibility.footerApps && (
            <div>
              <h2>Applications</h2>
              {applications.map((a) => (
                <Link key={a.id} href={`/products/${a.slug}`}>
                  {a.name}
                </Link>
              ))}
            </div>
          )}
          {settings.visibility.footerCompany && (
            <div>
              <h2>Company</h2>
              {visibleNavigation(settings)
                .filter((n) => !["/", "/products"].includes(n.href))
                .map((n) => (
                  <Link key={n.href} href={n.href}>
                    {n.label}
                  </Link>
                ))}
              {settings.socialLinks.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {l.label}
                </a>
              ))}
            </div>
          )}
          {settings.visibility.newsletter && (
            <div className="footer-news">
              <h2>{settings.copy.mailingTitle}</h2>
              <p>{settings.copy.mailingDescription}</p>
              <FormPreview kind="subscribe" compact forcePreview={preview} />
            </div>
          )}
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.name}
          </span>
          <nav aria-label="Legal and staff access">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/legal">Legal</Link>
            <a
              href="/sign-in"
              aria-label="Sign in to Checkmate Command Centre"
              rel="nofollow noreferrer"
            >
              Sign in
            </a>
          </nav>
          <span>{settings.copy.footerNote}</span>
        </div>
      </div>
    </footer>
  );
}
