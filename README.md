# Youtility Software Ltd

Interactive corporate portfolio and visual Content Manager, built with Next.js App Router, React, TypeScript, Zod, Embla, Motion, Supabase, Resend and Turnstile. This upgrade extends the existing Phase 1 repository. The complete supplied brief is preserved in SPECIFICATION.md.

## Preview

Use Node 22+ (verified with Node 24) and npm:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The public site needs no credentials. To explore the visual editor, stop that server and run:

```sh
npm run dev:admin
```

Open http://127.0.0.1:3000/admin. This explicitly enabled **development-only editor stores edits in memory**. Reloading discards them. Uploads, durable saves and publication are disabled. Production `/admin` stays locked without Supabase configuration and administrator authentication. Never use the local preview as a content publishing system.

For production mode, stop development, run `npm run build`, then `npm start`. Do not build and run development concurrently in the same checkout: both write `.next`. Windows scripts use webpack and a single build filesystem worker to avoid the observed sandbox junction/concurrency errors. Linux/Vercel uses the normal production builder.

## Implemented experience

- One selected application drives the swipeable carousel, arrows, keyboard selection, URL, theme, logo, artwork, content, installation links, reviews and per-application feedback. The expandable floating switcher appears while exploring the selected product and preserves local feedback drafts when switching.
- Each application supports solid, gradient or image backgrounds, focal points, overlays, typography colours, card/button tokens, spacing and logo sizing. Continuous scrolling is the default; editable section order/visibility and keyboard-accessible tabs use the same renderer.
- Reviews are original-text speech bubbles with rating, username and optional attribution. Only matching, approved, published and featured reviews appear, capped at six. **No customer reviews are seeded.** Motion respects reduced motion; content remains available without animation.
- The Content Manager supports application drafts, duplication, archive/restore, guarded permanent deletion, ordering, themes, media, screenshot captions, features, use cases, reviews, links, section layout, SEO, jobs, website branding/copy/navigation and private submission inboxes. Its iframe preview renders the actual public components at mobile/tablet/desktop widths.
- Configured publication uses separate draft and public database records, revision checks and cache invalidation. New slugs do not need source files or redeployment. Hidden/unpublished products and unapproved reviews stay out of public content.
- Server routes provide authenticated media processing, form validation, Turnstile, durable rate limits, double opt-in, unsubscribe, private CV quarantine, scanner callbacks, clean-only downloads, notification retry and recruitment retention cleanup. **These integrations are implemented but not live-verified or enabled.**

## Content and components

```text
src/app/                         Public pages, admin and server route handlers
  api/admin/                     Authenticated content, media and CV operations
  api/forms/                     Contact, feedback, interest, news and careers
  api/scanner/                   Authenticated scan result callback
  api/maintenance/               Retention cleanup and notification retries
src/components/explorer/         Selected-app state, shared sections and feedback
src/components/admin/            Visual editor, fields, theme controls, iframe preview
src/components/                  Shared branding, media fallback, gallery and forms
src/content/                     JSON bootstrap apps, settings and empty jobs
src/lib/content-model.ts         Themes, sections, reviews and website settings
src/lib/server/                  Published repository, auth, submissions and CV checks
supabase/migrations/             Content/RLS/storage and publication safety migrations
tests/                          Unit, database, browser and isolated component fixtures
```

JSON is the public fallback while no backend is configured. With Supabase configured, the public repository reads only published data using the anonymous database role and no-store queries. Database failures fail closed instead of falling back to stale JSON. React request caching deduplicates reads. Product details, sitemap, navigation and metadata derive from content.

Corporate text is editable under Website settings. Operational validation labels remain source-defined. System fonts and local CSS concept devices avoid external image/font dependencies. The provisional monogram and device artwork are explicitly labelled; replace them with approved assets through the media controls once the backend is connected. Features remain labelled planned until verified. Null store links are never fabricated.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright uses installed Chrome locally; CI installs Chromium. Tests use isolated synthetic fixtures, not real submissions or live services. See docs/VERIFICATION.md for measured results and limits.

## Configure and deploy

No Supabase project, paid service or production deployment was created. The founder confirmed that no approved dedicated project exists yet. Keep WEBSITE_FORMS_ENABLED=false. The public preview can be deployed independently of services.

1. Import the GitHub branch into Vercel using the Next.js preset, Node 24, `npm ci` and `npm run build`. Keep preview deployment protection enabled where available.
2. Set the verified NEXT_PUBLIC_SITE_URL for production. Preview deployments are noindex; without a verified origin canonical URLs, sitemap entries and organization URL are omitted.
3. After approval of a separate website Supabase project, follow docs/BACKEND-DESIGN.md: apply migrations, provision administrator membership, import drafts and validate publication. Disable public Auth signup.
4. Configure environment variables from .env.example in server settings. Never commit keys. The service-role key must never use a NEXT_PUBLIC prefix.
5. Validate Resend, Turnstile, scanner, CV upload transport and retention in an isolated staging environment before enabling forms. Review company/privacy/legal copy and provide actual assets and verified URLs before production.

The current multipart CV endpoint accepts up to 5 MiB at application level. Hosts with a smaller request-body limit require a signed private direct-upload workflow or a suitable upload gateway before recruitment launch. Do not enable recruitment on such a host until that transport is implemented and tested.

See ROADMAP.md for remaining acceptance work and docs/BACKEND-DESIGN.md for migration, scanner, retention and environment details.
