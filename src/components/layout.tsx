import Link from "next/link";
import company from "@/content/company.json";
import { products, upcomingProducts } from "@/lib/products";
import { MobileMenu } from "./mobile-menu";
import { FormPreview } from "./forms";
export const navigation = [
  ["Home", "/"],
  ["Products", "/products"],
  ["Upcoming", "/upcoming"],
  ["About", "/about"],
  ["Careers", "/careers"],
  ["Contact", "/contact"],
];
export function Logo() {
  return (
    <span className="wordmark" aria-label="Youtility Software Ltd">
      <span>YOUTILITY</span>
      <strong>YS</strong>
      <span>SOFTWARE</span>
      <span>LTD</span>
    </span>
  );
}
export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" aria-label="Youtility Software home">
          <Logo />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(([name, path]) => (
            <Link key={path} href={path}>
              {name}
            </Link>
          ))}
        </nav>
        <span className="header-note">
          Independent thinking.
          <br />
          Useful software.
        </span>
        <MobileMenu links={navigation} />
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <Link href="/" aria-label="Youtility Software home">
              <Logo />
            </Link>
            <p>
              Thoughtfully built.
              <br />
              For everyday life.
            </p>
          </div>
          <div>
            <h2>Explore</h2>
            <Link href="/products">All products</Link>
            {products
              .filter((p) => p.status === "released")
              .map((p) => (
                <Link key={p.id} href={`/products/${p.slug}`}>
                  {p.name}
                </Link>
              ))}
            <Link href="/upcoming">Upcoming projects</Link>
            {upcomingProducts.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                {p.name}
              </Link>
            ))}
          </div>
          <div>
            <h2>Company</h2>
            <Link href="/about">About Youtility</Link>
            <Link href="/careers">Careers</Link>
            <Link href="/contact">Business enquiries</Link>
          </div>
          <div className="footer-news">
            <h2>Good things take shape.</h2>
            <p>Product announcements and company news, when you want them.</p>
            <FormPreview kind="subscribe" compact />
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {company.name}
          </span>
          <nav aria-label="Legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/legal">Legal</Link>
          </nav>
          <span>Made with purpose, in the UK.</span>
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
