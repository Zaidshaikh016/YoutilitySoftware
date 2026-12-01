# Project principles

- Next.js App Router, strict TypeScript, Zod schemas and reusable public/editor components.
- JSON is bootstrap content only. Configured public content comes from anonymous-role published database records; drafts and private submissions must never enter public props.
- Never invent availability, store URLs, screenshots, reviews, vacancies or company disclosures. Keep concept imagery and planned capabilities explicitly labelled.
- Preserve one authoritative selected application across carousel, content, theme, forms and persistent navigation.
- Theme tokens live in src/lib/theme.ts and styles in globals.css/platform.css. Preserve focus, keyboard, reduced-motion and responsive behaviour.
- Until an approved website Supabase project exists, live services stay disabled. Local editor changes are in memory only and never exposed as a production mock administrator.
- Administrative mutations require verified membership, origin checks and server validation. Service keys remain server-only. Quarantined CVs must never be recruiter-accessible before a clean scan.
- Review RPCs and RLS alongside server changes. Preserve optimistic application revision checks, genuine-review publication filtering and private storage.
- Update README, ROADMAP and verification notes. Run lint, type checking, unit/database tests, Playwright and production build. Disclose integration tests that cannot run without approved services.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
