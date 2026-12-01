# Phase 1 verification

Verified locally on Windows, Node 24.19.0, 1 December 2026.

| Check | Result |
| --- | --- |
| ESLint | Passed, no warnings |
| Strict TypeScript / Next route types | Passed |
| Unit tests | 8 passed |
| Production build | Passed; 22 prerendered outputs including six product detail routes |
| Playwright | 21 passed; 1 intentionally skipped duplicate viewport matrix in the mobile project |
| axe accessibility | No violations in the tested WCAG A/AA rules on homepage, directory, HistorAI, contact and application pages, desktop and mobile Chromium |
| Responsive overflow | Passed at 320, 768, 1440 and 1920 px for homepage, directory, Checkmate, contact and application pages |
| Dependency audit at installation | 0 reported vulnerabilities |

Browser tests cover navigation/mobile menu, carousel keyboard/arrows, directory filtering/reset, six generated product routes, missing-image/gallery states, missing store links, local forms/consent/CV signature rejection, no POST on validation, headers and missing-origin robots behavior. Isolated tests exercise actual gallery components with synthetic intercepted assets, keyboard navigation, Escape/focus restoration, conditional HTTPS store links, image-load failures, and one/two/many-card fixtures. These fixtures never ship as public routes or product content.

The first browser pass identified a low-contrast carousel counter and label-name instability when errors were shown. Both were corrected and verified. A Windows concurrent recursive-directory creation error affected Next's build exporter. The tracked build runner serialises libuv filesystem work on Windows with `UV_THREADPOOL_SIZE=1`; the final regular `npm run build` passed with normal Next worker count. Linux retains normal filesystem concurrency.

## Limits

- Tests use local Chrome/Chromium, including mobile emulation; physical iOS/Android, Safari, Firefox, foldables and manual screen-reader testing remain outstanding.
- No Lighthouse score is claimed. Performance must be measured again with real assets and production hosting.
- Public screenshot lists are intentionally empty. The gallery is verified with synthetic fixtures; actual portrait, landscape and tablet asset review remains necessary.
- No backend exists in Phase 1, so no Supabase RLS, email delivery, Turnstile, durable rate limiting, live failure recovery or malware scanner has been tested or enabled.
- Basic client file signatures are convenience validation, not a security boundary. Full server-side DOCX parsing and scanning are Phase 2 requirements.
- Legal/privacy pages are explicitly review drafts. No real submissions, emails, infrastructure changes or deployment were performed.
- GitHub CI and Vercel verification are separate from these local results and must be checked when those services run.
