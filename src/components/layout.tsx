import Link from "next/link";
import { MobileMenu } from "./mobile-menu";
import { FormPreview } from "./forms";
import { CorporateLogo } from "./corporate-logo";
import { getContent } from "@/lib/server/content-repository";
export async function Header() {
  const { settings } = await getContent();
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" aria-label="Youtility Software home">
          <CorporateLogo settings={settings} />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {settings.navigation.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link className="header-contact" href="/contact">
          Let’s talk
        </Link>
        <MobileMenu links={settings.navigation.map((n) => [n.label, n.href])} />
      </div>
    </header>
  );
}
export async function Footer() {
  const { settings, applications } = await getContent();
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
          <div>
            <h2>Applications</h2>
            {applications.map((a) => (
              <Link key={a.id} href={`/products/${a.slug}`}>
                {a.name}
              </Link>
            ))}
          </div>
          <div>
            <h2>Company</h2>
            {settings.navigation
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
          <div className="footer-news">
            <h2>{settings.copy.mailingTitle}</h2>
            <p>{settings.copy.mailingDescription}</p>
            <FormPreview kind="subscribe" compact />
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.name}
          </span>
          <nav aria-label="Legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/legal">Legal</Link>
          </nav>
          <span>{settings.copy.footerNote}</span>
        </div>
      </div>
    </footer>
  );
}
export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="page-intro container">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <div className="intro-copy">{children}</div>}
    </section>
  );
}
