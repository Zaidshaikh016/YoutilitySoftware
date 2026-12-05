import { notFound } from "next/navigation";
import { getContent } from "@/lib/server/content-repository";
import { PageIntro } from "@/components/layout";
import { FormPreview } from "@/components/forms";
import { pageMetadata } from "@/lib/seo";
export const metadata = {
  ...pageMetadata(
    "Speculative application",
    "Preview the Youtility recruitment application form.",
    "/careers/apply",
  ),
  robots: { index: false, follow: false },
};
export default async function Apply() {
  const { settings } = await getContent();
  if (!settings.visibility.careers) notFound();
  return (
    <>
      <PageIntro
        eyebrow={settings.copy.careers_applyCopy1}
        title={settings.copy.careers_applyCopy2}
      >
        <p>{settings.copy.careers_applyCopy3}</p>
      </PageIntro>
      <section className="container section-bottom narrow">
        <FormPreview kind="careers" />
      </section>
    </>
  );
}
