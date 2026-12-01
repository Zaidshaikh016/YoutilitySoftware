# Verification — 1 December 2026

Verified on Windows with Node 24, installed Chrome and local Next.js production mode. No live credentials or customer records were used.

| Check | Observed result |
| --- | --- |
| ESLint | Passed, no warnings |
| TypeScript | Passed; also checked by final production build |
| Unit/database suite | 12 passed |
| Production build | Passed; 31 prerendered outputs plus dynamic server routes |
| Playwright | 35 passed, 3 intentional duplicate-work skips |
| Actual development admin smoke | Passed; editable title rendered inside the real iframe; zero page errors |
| Carousel drag smoke at 390px | Passed; selection changed from Checkmate to HistorAI |
| Automated axe checks | Passed for tested core pages on desktop/mobile |

The three Playwright skips avoid recapturing screenshots, repeating the desktop editor workflow and repeating the multi-width layout loop in the mobile project. They are not unimplemented test failures.

Coverage includes responsive widths 320/768/1440/1920; navigation; filters; conditional installation links; screenshot dialog focus/keyboard/fallback; URL and selected application synchronisation; theme and feedback association; rapid switches; persistent navigation; draft preservation; reduced motion; keyboard tabs; six-review cap; same-component editor preview; local validation; malformed CV preview; and unconfigured production admin/API denial.

The database test executes the actual three migrations in isolated PGlite/PostgreSQL with mocked Supabase auth/storage schemas and pgcrypto. It verifies anonymous draft/settings/submission denial, non-admin mutation denial, genuine-review publication filtering, revision conflicts, archive withdrawal and private bucket configuration. It does not exercise live Supabase Auth, PostgREST or Storage.

## Lighthouse

Production homepage on localhost, Lighthouse 13.6, Chrome headless, simulated throttling. These are local measurements, not deployed-field performance. Desktop used a 1440x1000 screen override with the same default simulated throttling, rather than a separate unthrottled desktop profile.

| Metric | Mobile | Desktop viewport |
| --- | --- | --- |
| Performance | 100 | 97 |
| Accessibility | 100 | 100 |
| Best practices | 96 | 96 |
| SEO | 63 | 63 |
| First contentful paint | 0.9 s | 0.9 s |
| Largest contentful paint | 0.9 s | 0.9 s |
| Total blocking time | 80 ms | 100 ms |
| Cumulative layout shift | 0 | 0 |

SEO is reduced by the intentional noindex/robots guard with no verified canonical origin. Best practices reports a Content Security Policy inspector issue; the policy is retained, and staging should inspect its exact deployed browser diagnostics before enabling external services. Scores do not imply a security or accessibility certification. Lighthouse also reports opportunities to reduce framework JavaScript and render-blocking CSS. No score target is asserted for a future deployment with real images/services.

Raw reports and updated desktop/mobile/explorer/editor screenshots are supplied alongside the source folder. Screenshots were visually inspected. The editor screenshot is a local in-memory preview, not an authenticated production backend.

## Not verified / not enabled

Supabase login/session refresh, actual hosted RLS and storage, real media uploads and publication, Resend delivery and retries, Turnstile challenges, double-opt-in delivery, malware scanning, CV downloads and retention scheduling need the approved dedicated project and services. No infrastructure was created. No production deployment or live data collection occurred.

No full Safari/Firefox/physical-device or manual screen-reader audit was performed. Recruitment needs a host-compatible private upload transport for the promised 5 MiB limit; large media uploads face the same host constraints. Settings/jobs concurrency, private-record pagination, non-recruitment retention and historical asset restoration remain documented in ROADMAP.md.

## Follow-up: icons and Supabase CRUD

VitAI now uses capability-specific icons (including footsteps and hydration droplets); the editor offers the same expanded icon choices. Legacy heart values render as an activity icon. Review tests verify five star glyphs with the correct filled-star count. Migration 003 adds guarded archived deletion and a service-only atomic bootstrap. Database tests cover non-admin denial, stale revisions, published-content deletion refusal, private-record protection, successful archived deletion, duplicate-import rollback and repeat-import refusal. The initial import no longer refers to a nonexistent applications.slug column. Live application of these migrations still requires the connected dedicated Supabase project.
