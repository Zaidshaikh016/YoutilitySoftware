import Link from "next/link";
export default function NotFound() {
  return (
    <section className="container empty-state error-page">
      <p className="eyebrow">404 · Page not found</p>
      <h1>A different direction.</h1>
      <p>
        We couldn’t find that page. Explore the portfolio or return to the
        homepage.
      </p>
      <div className="button-row">
        <Link href="/" className="button">
          Back to home
        </Link>
        <Link href="/products" className="button secondary">
          Explore products
        </Link>
      </div>
    </section>
  );
}
