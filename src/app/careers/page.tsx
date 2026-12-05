import { notFound } from "next/navigation";
import Link from "next/link";
import { PageIntro } from "@/components/layout";
import { departments } from "@/lib/schemas";
import { getContent } from "@/lib/server/content-repository";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Careers",
  "Bring your perspective to future opportunities at Youtility Software.",
  "/careers",
);
export default async function Careers() {
  const { settings } = await getContent();
  if (!settings.visibility.careers) notFound();
  const content = await getContent();
  const jobs = content.jobs.filter((j) => j.active);
  return (
    <>
      <PageIntro
        eyebrow={settings.copy.careersCopy1}
        title={content.settings.copy.careersPageTitle}
      >
        <p>{settings.copy.careersCopy2}</p>
      </PageIntro>
      <section className="dark-section section">
        <div className="container split-section">
          <div>
            <p className="eyebrow">{settings.copy.careersCopy3}</p>
            <h2>
              {settings.copy.careersCopy4}
              <br />
              {settings.copy.careersCopy5}
            </h2>
          </div>
          <div>
            <p className="large-copy">{settings.copy.careersCopy6}</p>
            <p>{settings.copy.careersCopy7}</p>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <h2>{settings.copy.careersCopy8}</h2>
          <p>
            {settings.copy.careersCopy9}
            <br />
            {settings.copy.careersCopy10}
          </p>
        </div>
        <div className="department-grid">
          {departments.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
      </section>
      <section className="container section-bottom">
        <div className="section-heading">
          <h2>{settings.copy.careersCopy11}</h2>
        </div>
        {jobs.length ? (
          jobs.map((job) => (
            <article className="job-card" key={job.id}>
              <h3>{job.title}</h3>
              <p>
                {job.department}
                {settings.copy.careersCopy12}
                {job.location}
                {settings.copy.careersCopy13}
                {job.employmentType}
              </p>
              <p>{job.description}</p>
              <Link className="text-link" href="/careers/apply">
                {settings.copy.careersCopy14}
              </Link>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <h3>{settings.copy.careersCopy15}</h3>
            <p>{settings.copy.careersCopy16}</p>
            <Link href="/careers/apply" className="button">
              {settings.copy.careersCopy17}
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
