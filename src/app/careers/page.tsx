import Link from "next/link";
import { PageIntro } from "@/components/layout";
import { departments } from "@/lib/schemas";
import { jobs } from "@/lib/jobs";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Careers",
  "Bring your perspective to future opportunities at Youtility Software.",
  "/careers",
);
export default function Careers() {
  return (
    <>
      <PageIntro eyebrow="Careers at Youtility" title="Good ideas need people.">
        <p>
          Engineers, designers, thinkers and problem-solvers. We’re interested
          in the perspectives that make useful products possible.
        </p>
      </PageIntro>
      <section className="dark-section section">
        <div className="container split-section">
          <div>
            <p className="eyebrow">How we want to work</p>
            <h2>
              Curiosity.
              <br />
              Care. Craft.
            </h2>
          </div>
          <div>
            <p className="large-copy">
              Our ambition is to create an environment where thoughtful
              questions and considered decisions lead to better software.
            </p>
            <p>
              We value clear communication, accessible experiences and taking
              responsibility for the details. These principles guide the company
              we’re building.
            </p>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <h2>Find your area.</h2>
          <p>
            Different disciplines.
            <br />A shared interest in useful technology.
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
          <h2>Opportunities.</h2>
        </div>
        {jobs.length ? (
          jobs.map((job) => (
            <article className="job-card" key={job.id}>
              <h3>{job.title}</h3>
              <p>
                {job.department} · {job.location} · {job.employmentType}
              </p>
              <p>{job.description}</p>
              <Link className="text-link" href="/careers/apply">
                View application form
              </Link>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <h3>No active vacancies right now.</h3>
            <p>
              Future opportunities may include permanent roles, internships,
              freelance work and consultancy. Speculative applications will open
              when our recruitment system is ready.
            </p>
            <Link href="/careers/apply" className="button">
              Preview a speculative application
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
