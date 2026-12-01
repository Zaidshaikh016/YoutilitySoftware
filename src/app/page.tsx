import Link from "next/link";
import { AppCard, AppIcon } from "@/components/products";
import { Carousel } from "@/components/carousel";
import { featuredProducts, products, upcomingProducts } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Software with purpose",
  "Intelligent applications designed to make everyday life simpler, smarter and more connected.",
  "/",
);
export default function Home() {
  return (
    <>
      <section className="home-hero container">
        <div className="hero-topline">
          <p className="eyebrow">Youtility Software Ltd</p>
          <span className="category">Software with purpose.</span>
        </div>
        <h1>
          Building software.
          <br />
          <span>Empowering people.</span>
        </h1>
        <div className="hero-bottom">
          <p>
            Intelligent applications designed to make everyday life simpler,
            smarter and more connected.
          </p>
          <div className="button-row">
            <Link href="/products" className="button">
              Explore our products
            </Link>
            <Link href="/about" className="button secondary">
              Discover Youtility
            </Link>
          </div>
        </div>
      </section>
      <section className="featured-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The portfolio</p>
              <h2>Ideas made useful.</h2>
            </div>
            <p>
              Different possibilities.
              <br />
              The same thoughtful approach.
            </p>
          </div>
          <Carousel
            label="Featured applications"
            count={featuredProducts.length}
          >
            {featuredProducts.map((p) => (
              <div className="carousel-slide" key={p.id}>
                <AppCard product={p} showcase />
              </div>
            ))}
          </Carousel>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Made for your everyday</p>
            <h2>A world of possibilities.</h2>
          </div>
          <Link className="text-link" href="/products">
            Explore the full portfolio
          </Link>
        </div>
        <div className="portfolio-list">
          {products.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`}>
              <AppIcon product={p} />
              <h3>{p.name}</h3>
              <span>{p.category}</span>
              <span className="portfolio-tagline">{p.tagline}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="dark-section section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Looking ahead</p>
              <h2>
                What comes next
                <br />
                starts with an idea.
              </h2>
            </div>
            <div>
              <p>
                A first look at the products taking shape.
                <br />
                Built with curiosity. Developed with purpose.
              </p>
              <Link href="/upcoming" className="text-link">
                Discover upcoming projects
              </Link>
            </div>
          </div>
          <div className="upcoming-strip">
            {upcomingProducts.map((p) => (
              <article key={p.id}>
                <AppIcon product={p} />
                <p className="category">{p.category}</p>
                <h3>{p.name}</h3>
                <p>{p.tagline}</p>
                <Link
                  href={`/products/${p.slug}#interest`}
                  className="text-link"
                >
                  Register interest
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section container company-section">
        <p className="eyebrow">The company behind the ideas</p>
        <div>
          <h2>
            Technology should make
            <br />
            life feel simpler.
          </h2>
          <p>
            We’re Youtility Software Ltd, a UK-based software company exploring
            what useful, accessible and intelligent digital products can do for
            everyday life.
          </p>
          <Link href="/about" className="text-link">
            Get to know Youtility
          </Link>
        </div>
      </section>
      <section className="career-band">
        <div className="container">
          <div>
            <p className="eyebrow">Build what matters</p>
            <h2>Bring your perspective.</h2>
            <p>Curious minds. Considered ideas. Meaningful work.</p>
          </div>
          <Link href="/careers" className="button">
            Explore careers
          </Link>
        </div>
      </section>
    </>
  );
}
