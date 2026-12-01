# Youtility Software Ltd

Phase 1 corporate website for `Zaidshaikh016/YoutilitySoftware`. The repository was empty when inspected on 1 December 2026. Work is isolated on `feat/corporate-website-phase-1`.

## Run locally

Use Node.js 22 or newer (verified with Node 24) and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No environment variables or backend credentials are required. For a production server:

```sh
npm run build
npm start
```

Do not run a development server and production build in the same checkout concurrently; both write `.next`. The build script sets `UV_THREADPOOL_SIZE=1` on Windows to avoid observed concurrent recursive-directory write failures in this environment. Linux/Vercel uses normal filesystem concurrency.

## Implementation and architecture

- Next.js 16 App Router, React, strict TypeScript, Tailwind 4, Zod, Lucide and Embla 8. Exact runtime versions and npm lockfile are committed.
- Server-rendered, statically generated pages; client components only for navigation, filters, image fallbacks, carousel, dialog and local form validation.
- Central Zod-validated JSON content. Hidden products are removed before passing content to the client; client helpers never import raw content. Product pages and metadata are generated automatically.
- Tokens and responsive styles are in `src/app/globals.css`. System fonts eliminate external font requests. Monochrome CSS concept visuals have no remote dependencies and are explicitly labelled illustrative.
- Carousels support dragging, touch, arrows, pagination, keyboard browsing and reduced motion. They never autoplay, so no movement needs pausing. Native dialogs provide focus trapping, Escape dismissal and focus restoration for screenshots.
- Local-only form previews validate with Zod, show field errors and never POST, persist data or report submission success. CV checks inspect size, extension, MIME and basic PDF/ZIP signatures locally. ZIP magic alone is not full DOCX validation or malware scanning.
- Security headers include CSP, frame protection, MIME sniffing protection, referrer and permissions policies. CSP allows inline scripts/styles for Next static hydration; move to nonces/hashes when adding services. This is not a claim of a full production security audit.
- No analytics, marketing scripts, accounts, public admin, Supabase connections or emails are enabled.

```text
src/
  app/                 Shared layout, styles, public routes, SEO and error pages
    products/[slug]/   One generated template for every visible product
    careers/apply/     Recruitment form preview
  components/          Layout, cards, carousels, gallery, directory and forms
  content/
    apps.json          Portfolio source of truth
    company.json       Editable company information
    jobs.json          Empty until verified vacancies are supplied
  lib/                 Content schemas, product selectors, jobs and metadata
public/
  branding/            Final corporate assets belong here
  apps/<slug>/         Product assets belong here
tests/
  unit/                Content, filtering and validation regression tests
  e2e/                 Desktop/mobile Playwright and axe checks
.github/workflows/     Lint, typecheck, tests, build and browser CI
docs/                  Backend design and verification notes
```

Routes: `/`, `/products`, `/products/[slug]`, `/upcoming`, `/about`, `/careers`, `/careers/apply`, `/contact`, `/privacy`, `/terms`, `/legal`, custom 404/error UI, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`.

## Add or update a product

1. Create `public/apps/<slug>/`. Add approved logos, promotional imagery and screenshots, preferably WebP or AVIF.
2. Duplicate an object in `src/content/apps.json`. Give it a unique `id` and URL-safe `slug`.
3. Edit descriptions, category, tagline, display order and SEO. Choose `released`, `coming-soon`, `in-development`, `beta` or `hidden`.
4. Set `featured: true` to include it in the homepage carousel. All public entries enter the directory, generated detail routes and sitemap automatically. Upcoming entries also enter upcoming sections. No component or route edits are required.
5. Set `logo` and `heroImage` to local paths or `null`. Add screenshots with `image`, `title`, `description`, meaningful `alt`, and actual `width`/`height`. Portrait, landscape and tablet proportions are preserved. Empty galleries display a labelled notice; broken image loads display a fallback.
6. Set installation URLs to verified HTTPS addresses, or `null`. Released entries show only configured platform links. Beta uses `betaUrl`. Upcoming entries show interest links. Text links are used until approved official platform badge assets are supplied.
7. Set each feature's `availability` to `planned` until confirmed. Available features must have factual descriptions. Do not invent claims or dates.
8. Optional support email, privacy-policy HTTPS URL and ISO release date may remain null.
9. Run all checks below, commit and push the branch, review the Vercel preview, then merge only when approved.

Invalid schema values and duplicate IDs/slugs fail the build with paths into the JSON. Hidden entries have no generated public route, listing or sitemap entry. Do not store secrets in content, including hidden entries: source remains public in this repository.

Update `company.json` for verified company disclosures. Add a job to `jobs.json` with `id`, `title`, `department`, `location`, `employmentType`, `description` and `active`; publish only real approved vacancies. The initial configuration advertises no vacancies. Recruitment remains unavailable in Phase 1 even if a vacancy is added.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The local Playwright configuration uses installed Chrome. CI installs Playwright Chromium with `npx playwright install --with-deps chromium`. Tests use synthetic addresses and files, never real external services or recruitment records. See `docs/VERIFICATION.md` for observed results and remaining coverage limits. Automated accessibility checks are not a full WCAG certification or manual screen-reader audit. Lighthouse targets are not claimed without measurement.

## Vercel preview deployment

1. Push this branch to the GitHub repository. In Vercel, import `Zaidshaikh016/YoutilitySoftware` using the Next.js preset and repository root as the root directory.
2. Use Node 24, install command `npm ci`, build command `npm run build`, and the default Next.js output configuration.
3. Create a preview from this development branch. Keep Vercel deployment protection enabled for design review where available. Do not change production services, purchase a domain or enable paid features without approval.
4. No secrets are needed for Phase 1. Leave `NEXT_PUBLIC_SITE_URL` unset for a standalone local preview, or use the founder's verified canonical production origin when known. Preview deployments remain noindex through `VERCEL_ENV=preview` and robots disallow all. Without a verified origin the sitemap is empty and canonical URLs/organisation data are omitted rather than fabricated.
5. Before production, supply final brand/product assets, verify availability and company details, finalize legal notices, finish backend security and confirm collection is operational. Phase 1 must never be represented as a live recruitment or enquiry system.

No deployment has been made by this implementation. The `.env.example` file documents future credentials; setting them does not activate forms. Keep `.env.local` out of Git. Privileged keys must never use a `NEXT_PUBLIC_` prefix.

## Founder inputs and next phase

- Final logo in light/dark variants; six product logos and actual screenshots with captions and dimensions.
- Verified store/web/beta URLs, support and privacy links, released feature lists and product statuses.
- Company registration jurisdiction/number, registered office, verified canonical domain, social links and approved legal/privacy copy.
- Confirmed recruitment mailbox (the supplied placeholder is not active), verified email sender, retention policy and actual vacancies.
- Approved isolated Supabase project, Resend sender/account and Turnstile configuration before live integration.

See `ROADMAP.md` and `docs/BACKEND-DESIGN.md`. No paid infrastructure, production service changes, live data collection or marketing campaigns are part of Phase 1.

Implementation references: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) and [Embla stable v8 documentation](https://www.embla-carousel.com/docs/v8/get-started/).
