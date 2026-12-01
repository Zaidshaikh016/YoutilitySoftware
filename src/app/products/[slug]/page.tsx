import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/server/content-repository";
import { ApplicationExplorer } from "@/components/explorer/application-explorer";
import { pageMetadata } from "@/lib/seo";
export const revalidate = 60;
export const dynamicParams = true;
export async function generateStaticParams() {
  const { applications } = await getContent();
  return applications.map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { applications } = await getContent();
  const app = applications.find((a) => a.slug === slug);
  return app
    ? {
        ...pageMetadata(app.name, app.seo.description, `/products/${slug}`),
        title: { absolute: app.seo.title },
        robots: { index: app.seo.index },
        ...(app.seo.canonical
          ? { alternates: { canonical: app.seo.canonical } }
          : {}),
        ...(app.seo.image ? { openGraph: { images: [app.seo.image] } } : {}),
      }
    : {};
}
export default async function Product({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { applications, settings } = await getContent();
  const app = applications.find((a) => a.slug === slug);
  if (!app) notFound();
  return (
    <>
      <div className="container detail-heading">
        <nav aria-label="Breadcrumb" className="breadcrumbs">
          <Link href="/products">Applications</Link>
          <span>/</span>
          <span>{app.name}</span>
        </nav>
        <h1 className="sr-only">{app.name}</h1>
      </div>
      <ApplicationExplorer
        apps={applications}
        initialId={app.id}
        settings={settings}
        standalone
      />
    </>
  );
}
