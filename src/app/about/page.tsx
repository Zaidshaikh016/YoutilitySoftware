import Link from "next/link";
import { PageIntro } from "@/components/layout";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "About us",
  "Meet Youtility Software Ltd, a UK-based software company building useful digital products.",
  "/about",
);
export default function About() {
  return (
    <>
      <PageIntro eyebrow="About Youtility" title="Purpose in every product.">
        <p>
          We believe the best technology earns its place in your everyday life.
        </p>
      </PageIntro>
      <section className="dark-section section">
        <div className="container split-section">
          <p className="eyebrow">Our perspective</p>
          <div>
            <h2>
              Start with people.
              <br />
              Build with intention.
            </h2>
            <p className="large-copy">
              Youtility Software Ltd is a UK-based software company building
              consumer applications, artificial intelligence platforms and
              digital utilities.
            </p>
            <p>
              Our mission is to develop useful, accessible and intelligent
              digital products. From personal organisation to creative tools,
              our portfolio explores practical ways technology can support
              everyday life.
            </p>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <h2>What guides us.</h2>
        </div>
        <div className="feature-grid">
          <article>
            <h3>Usefulness first</h3>
            <p>Start with a clear purpose and build around what people need.</p>
          </article>
          <article>
            <h3>Considered simplicity</h3>
            <p>Make complexity easier to navigate through thoughtful design.</p>
          </article>
          <article>
            <h3>Room for possibility</h3>
            <p>Explore new ideas with curiosity and develop them with care.</p>
          </article>
        </div>
      </section>
      <section className="career-band">
        <div className="container">
          <h2>Let’s build something useful.</h2>
          <div className="button-row">
            <Link href="/products" className="button">
              Explore our work
            </Link>
            <Link href="/contact" className="button secondary">
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
