# Development roadmap

## Phase 1 — frontend foundation

- [x] Inspect empty GitHub repository and create dedicated development branch.
- [x] Permanent project principles, README and roadmap.
- [x] Next.js, TypeScript, Tailwind, Zod, Embla and Lucide foundation.
- [x] Central design tokens, responsive header/mobile navigation/footer and temporary typographic identity.
- [x] Homepage, dynamic portfolio, featured carousel, product search and category/status/platform filters.
- [x] Six initial entries, generated detail pages, conditional store/beta links, planned feature grids and related products.
- [x] Screenshot carousel/lightbox component, empty and failed-image states.
- [x] Upcoming, about, careers, contact and draft legal pages, error and 404 UI.
- [x] Form interfaces, explicit unavailable state, local consent/data/CV validation with no transmission.
- [x] SEO titles, descriptions, verified-origin canonicals/OG/organisation data, sharing image, sitemap and preview robots protection.
- [x] Baseline security headers and GitHub quality workflow.
- [x] Local lint, typecheck, unit tests and production build.
- [x] Desktop/mobile browser tests, isolated gallery tests, automated accessibility and responsive overflow checks.
- [ ] Final founder design/content review.

## Phase 2 — backend integration (not operational)

- [ ] Confirm isolated Supabase account/project, email sender/recipients, Turnstile and retention policy.
- [ ] Versioned SQL migrations, RLS and private storage; no modifications to product databases.
- [ ] Server validation, request limits, origin checks, Turnstile and durable rate limits.
- [ ] Product interest and independent mailing list with idempotency, double opt-in, token hashing and unsubscribe.
- [ ] Persist business enquiries before notification; delivery retry/outbox and redacted logs.
- [ ] Recruitment private quarantine, strict file parsing, malware scan integration and authenticated recruiter access.
- [ ] Confirm recruitment recipient before any live messages; never attach CVs to notifications.
- [ ] Retention expiry and auditable deletion of database records, objects and related processing data.
- [ ] Mocked backend failure, abuse, permissions and security integration tests.

## Phase 3 — production readiness

- [ ] Final corporate/product assets, URLs, confirmed features and company details.
- [ ] Professional review of legal and privacy notices, including recruitment and marketing disclosures.
- [ ] Gallery verification against actual portrait, landscape and tablet assets.
- [ ] Manual screen-reader, Safari/Firefox, physical device and foldable testing.
- [ ] Measure Lighthouse and real asset performance; target 90+ where practical.
- [ ] Review CSP for live services and production HTTPS policy.
- [ ] Founder-approved Vercel production deployment and domain configuration.

## Later

- [ ] Protected CMS/admin with authentication, roles and audit logs; keep content repository abstraction.
