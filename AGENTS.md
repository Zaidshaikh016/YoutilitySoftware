# Project principles

- Next.js App Router, strict TypeScript, Tailwind and lightweight client islands. Prefer static server components.
- Product content lives in `src/content/apps.json`, validated by Zod. Never hardcode product routes or public navigation. Exclude hidden products everywhere.
- Never invent availability, URLs, screenshots, business claims, vacancies or company disclosures. Label concept artwork and planned features explicitly.
- Centralise tokens in `src/app/globals.css`. Maintain monochrome corporate branding and accessible keyboard, focus, reduced-motion and responsive behaviour.
- Phase 1 forms validate locally but never collect, store or transmit submissions. Display unavailability before input and never report submission success.
- Keep secrets server-only. Live services, production infrastructure, payments and deployment require the founder's configuration and authorization.
- Future backend: Supabase migrations/RLS/private quarantine storage, Resend, Turnstile, durable rate limiting, retention and deletion. Scan CVs before recruiter access. No public admin.
- Update README and ROADMAP with changes and limitations. Run lint, type checking, unit tests, Playwright and production build. Disclose checks that could not run.

## Initial implementation plan
1. Inspect repository and establish isolated development branch (repository confirmed empty).
2. Create tokens, shared layout and validated content models.
3. Implement homepage, reusable product showcases, directory and generated product routes.
4. Add accessible galleries, supporting pages and unavailable form previews.
5. Add metadata, security headers, CI, documentation and tests; verify production and responsive behaviour.
