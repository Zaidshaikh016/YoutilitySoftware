import { SiteHeader, SiteFooter } from "./site-chrome";
import { getContent } from "@/lib/server/content-repository";
export async function Header() {
  const { settings } = await getContent();
  return <SiteHeader settings={settings} />;
}
export async function Footer() {
  const { settings, applications } = await getContent();
  return <SiteFooter settings={settings} applications={applications} />;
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
