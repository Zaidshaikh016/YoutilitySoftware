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

Supabase login/session refresh, real media uploads and publication, Resend delivery and retries, Turnstile challenges, double-opt-in delivery, malware scanning, CV downloads and retention scheduling still need runtime credentials, administrator setup and service configuration. The founder has now created the dedicated Supabase project; see the live migration verification below. No production deployment or live data collection occurred.

No full Safari/Firefox/physical-device or manual screen-reader audit was performed. Recruitment needs a host-compatible private upload transport for the promised 5 MiB limit; large media uploads face the same host constraints. Settings/jobs concurrency, private-record pagination, non-recruitment retention and historical asset restoration remain documented in ROADMAP.md.

## Follow-up: icons and Supabase CRUD

VitAI now uses capability-specific icons (including footsteps and hydration droplets); the editor offers the same expanded icon choices. Legacy heart values render as an activity icon. Review tests verify five star glyphs with the correct filled-star count. Migration 003 adds guarded archived deletion and a service-only atomic bootstrap. Database tests cover non-admin denial, stale revisions, published-content deletion refusal, private-record protection, successful archived deletion, duplicate-import rollback and repeat-import refusal. The initial import no longer refers to a nonexistent applications.slug column. The three migrations have now been applied to the dedicated website project.

## Live Supabase migration verification

On 1 December 2026, after explicit approval, migrations 001–003 were applied as one transaction through the Supabase SQL Editor to `youtility-website` (`wgjnnxorzvlncsihadzn`). The public schema was empty before execution. Supabase reported success. Follow-up queries verified 12 public website tables, zero tables without RLS, two private storage buckets, no anonymous read access to the settings draft column, and no anonymous execution privilege on the bootstrap function.

A transaction-scoped synthetic draft verified anonymous and non-admin draft isolation and rejection of a non-admin save operation. The transaction was rolled back, leaving no test content. Runtime API keys have been saved in the Git-ignored .env.local and successfully used to bootstrap application drafts and initial public settings. The requested admin email is youtilitysoftware@gmail.com; the account has a confirmed email and its website_admins membership was provisioned and read back successfully. Six application drafts are present. End-to-end authenticated browser CRUD still requires signing into the website. Migrations were applied through the SQL Editor, not the CLI migration-history mechanism; reconcile migration history before a future CLI db push.

## Page template validation
Added four application-page templates with fresh IDs, safe draft defaults, curated sections, themes and live editor previews. Lint, type checking, 17 unit/database tests and an isolated production build passed. The targeted desktop/mobile editor suite passed 11 tests with one intentional desktop-only duplicate skipped. The full 46-case browser regression run reported successful checks but stalled during completion/teardown; it was interrupted and is not counted as a clean full-suite pass. A build with live Supabase configuration failed fetching published content in this environment. Live authenticated template save/publish has not been verified; no template was published to production during testing.


## Completed template integration verification
The previous full-suite teardown stall is resolved: Windows now runs the test server directly under scripts/test-e2e.mjs rather than Playwright’s shell process-tree teardown. The complete suite returned exit code 0 (45 passed, 3 intentional duplicate skips). The runner now also builds isolated .next-test output on port 3107.

All four templates passed a live authenticated browser workflow against wgjnnxorzvlncsihadzn: create through admin, preview public chrome, save draft, verify private storage and anonymous publication absence, publish, read through the anonymous API and public product route, save an unpublished edit without changing public content, and reject stale revisions. Each synthetic record was withdrawn, deleted through the guarded application endpoint, and checked absent from anonymous publication. The temporary authentication session was signed out; no password or session was saved. Existing content was not modified.

The live-configured production build now passes after making the layout and sitemap explicitly request-rendered, avoiding static-render bailout errors swallowed by the Supabase fetch wrapper. The preview uses the shared public header/footer, breadcrumb, application renderer, themes and responsive styles. Preview navigation stays contained; form submission remains deliberately disabled. Responsive preview and shared chrome checks pass on desktop/mobile. These results cover the implemented template flows, not every possible browser, third-party service or content combination.

## App-store screenshot carousel
Added per-application screenshotGallery settings (store/cards, original/9:16/16:9, captions) with backward-compatible defaults. Media editor controls feed the public renderer and iframe preview; original artwork is contained without clipping embedded text. Existing swipe/arrow carousel and keyboard-accessible enlargement remain available. Schema tests cover legacy defaults and invalid values; browser checks cover aspect ratios, contain sizing, captions, lightbox focus and editable admin settings on desktop/mobile. Production build, lint/type checks and 19 unit/database tests passed. Original store artwork has not yet been supplied/imported.
Final screenshot-carousel regression: 47 browser tests passed, 3 intentional duplicate skips, exit code 0. All 19 unit/database tests, lint, typecheck and connected/isolated production builds passed.

Feature icons now render as black SVG ticks on white circular badges, shared by public and preview renderers. The old feature icon selector has been replaced by explanatory text; use-case icon controls remain. Browser assertions check tick presence and computed black/white colours.
Tick-badge verification: lint, typecheck, 19 unit/database tests, both builds and 47 browser tests passed (3 intentional skips).

## Checkmate Google Play import — 1 December 2026

- Source: https://play.google.com/store/apps/details?id=com.youtilitiescheckmate.app&hl=en_GB
- Uploaded seven assets through the authenticated admin media endpoint (logo and six distinct phone screenshots); saved Checkmate through the admin content endpoint, revision 3. No publication was performed.
- Reopened Checkmate in the authenticated admin UI and confirmed the saved description, eight features, and three clearly labelled five-star samples. All six carousel images and the logo loaded successfully. Next/previous carousel controls worked in the mobile live preview.
- Placeholder reviews are constrained to unapproved draft/archived states, hidden from public rendering, and excluded from published content. Tests cover these safeguards and their preview labels/star icons.
- Validation: lint and typecheck passed; 21 unit/database tests passed; 49 browser checks passed with three intentional skips. Isolated test build and connected production build passed.

## Logo-inspired theme update — 1 December 2026

- Added editable Brand colour preset in Appearance, neutral defaults, accent-tinted page lighting and static logo glow. Feature ticks retain their monochrome styling.
- Saved Checkmate privately using the authenticated admin UI; confirmed the success message and rendered blue glow (#78a9ff) against charcoal in the shared live preview. Preview for this build is available on localhost:3001/admin. No publication performed.
- Lint, typecheck and production build passed. All 21 unit/database tests and 49 browser checks passed (three intentional skips).

## Checkmate description publication — 1 December 2026

Shortened the listing copy into an introduction and three readable sections, saved and published via the authenticated admin UI. Confirmed the public Checkmate route renders the new copy, theme and screenshots with no placeholder reviews. Updated the shared renderer to preserve paragraph and line breaks and limit reading width. Lint, typecheck, production build, 21 unit/database tests and 49 browser checks passed (three intentional skips).

## Download badge and artwork — 1 December 2026

Added optional editable installBadge to validated application content. Saved and published Checkmate's owner-supplied "100K+ installs across Google Play and iOS" milestone and its verified UK App Store URL through the authenticated admin UI. Verified publication success and both store destinations on the public homepage. UK Apple listing: https://apps.apple.com/gb/app/checkmate-lists-notes-ai/id6771587960 (Checkmate, developer Zaid Shaikh).

Platform download actions use inline Apple/Android SVGs. Homepage first image and product hero render source artwork without an extra phone bezel when dimensions are known. Desktop screenshot inspection and 390px mobile DOM checks confirmed loaded artwork retains the original 853:1844 aspect ratio. Viewport override was reset afterwards.

Lint, typecheck, production build, 21 unit/database tests and 49 browser checks passed (three intentional skips). Domains recorded as owner-secured; DNS and hosting were not changed.

## Selected header and ambient video — 1 December 2026

Homepage corporate copy remains global, while the application image, badge and download actions now consume the same selected app as the explorer. Added regression assertions for HistorAI/VitAI selections. Added optional HTTPS videoUrl schema/admin field and player with theme glow, seek, mute/play controls, hover/focus/touch behavior, visible-only autoplay, sound-blocked muted fallback, reduced-motion support and background pause. CSP permits HTTPS media only; no script/frame permissions changed.

21 unit/database tests and 51 browser tests passed (three intentional skips). Video control tests simulate browser autoplay rejection; they do not verify a real product recording. No recording was supplied, so real media/codec/audio validation remains pending. Lint and type checking passed.

## Supplied recording test — 1 December 2026

Tested the owner's lv_0_20261201181425.mp4 (43,800,577 bytes, player duration 227.44 seconds) in an unsaved Checkmate admin preview using /preview-video/checkmate.mp4?test=3. Local preview assets are ignored by Git. No video document was saved or published to Supabase. The current schema intentionally requires HTTPS for saved video URLs, so production hosting is still needed before saving this source.

Verified decoded moving frames, pause/resume, mute/unmute state, and keyboard seeking from 0:00 to 3:47 and back. The in-app browser reports prefers-reduced-motion: reduce, so automatic playback correctly remained paused; manual playback works. Left clip playing muted for review. Actual audible output was not independently heard. Earlier automated tests cover the autoplay-blocked muted fallback. Initial cached missing-file response resolved after restarting the local server and loading a fresh test URL; endpoint returns video/mp4 with byte-range support.

## Scroll playback and default audio — 1 December 2026

Per explicit owner preference, video now autoplays independent of reduced-motion preference. Pauses below 25% viewport visibility and resumes on return; manual pause/mute persist. Added request invalidation to prevent stale autoplay rejection callbacks restarting offscreen video. Automated scroll-away/back regression included: 51 browser checks and 21 unit/database tests passed; lint, typecheck and production build passed.

Real supplied clip checked in refreshed unsaved admin preview: autoplay active with sound enabled at 0:05; navigating down to Features paused at 0:05; returning focus into the video (without pressing Play) resumed to 0:09 with sound still enabled. Video remains local and unpublished.

## Checkmate video publication — 1 December 2026

Uploaded 43,800,577-byte MP4 to website-videos/checkmate/5394a034f74168d46cfe.mp4 in the approved project wgjnnxorzvlncsihadzn. Dedicated public video bucket has a 52,428,800-byte limit and only video/mp4, video/webm MIME types; no write policies were added. Existing private buckets were not altered. Permanent source uses a content-hash filename and immutable cache lifetime.

Saved through authenticated admin content API with optimistic revision check, then published Checkmate revision 11. Anonymous-role query confirmed the published document contains the exact permanent video URL. Storage returned HTTP 206 for a byte-range request and video/mp4 MIME. Opened the public product page, confirmed the Supabase source, duration 227.44 seconds and advancing playback (0:04) with decoded frames. Browser initially used muted autoplay fallback; Enable sound worked. No application code changed for this publication, so existing passing suites were not repeated.

## Admin video upload and blank playback fix (2026-12-01)
- Lint/typecheck and connected production build passed; 21 unit/database tests passed. Existing desktop/mobile suite: 51 passed, 3 intentional skips; new upload tests: 2 passed (wrong type rejection, successful transfer/preview, remove from draft).
- Real authenticated signed upload of the supplied 43,800,577-byte clip succeeded; anonymous upload preparation returned 403. Anonymous HTTP Range returned 206. Existing save/publish API persisted the resulting URL, confirmed in published_applications (saved revision 13).
- Reproduced blank video with advancing audio in the in-app browser. After replacing the blurred pseudo-element and setting video/control stacking, actual footage was visible in the same browser. Admin native preview also displayed decoded frames.
- Service keys stay server-only; signed paths are random per application, no upsert; bucket enforces 50 MiB and MP4/WebM MIME types. No RLS policies broadened. Client metadata validation is a usability check; only verified administrators can obtain upload URLs.

- Final real browser check: selected the user's MP4 through the new admin file picker, observed successful Supabase upload, clicked Publish changes and observed publication success. Reloaded the public Checkmate page and confirmed its video URL exactly matches the admin upload. Opened the website live preview in the editor. The editor is left open for use.


## Intrinsic video screen fit (2026-12-01)
- Lint, typecheck, production build and 21 unit/database tests passed; Playwright: 53 passed, 3 intentional skips.
- Real published Checkmate clip tested at 1440px, 390px and 320px viewport widths. Rendered aspect ratio matches 540/716, frame width equals footage width, all controls remain within the frame.
- In-app browser screenshot confirmed visible moving footage with no left/right letterboxing, rounded screen corners and retained outer glow. Local production server restarted on port 3001.


## Production launch preparation (2026-12-01)
- Confirmed Git origin and approved dedicated Render workspace. Domain nameservers are GoDaddy.
- Added host-based permanent redirects for .co.uk/www variants and no-store/noindex admin headers. Automated regression covers path/query preservation and anonymous video upload denial.
- Credential-value scan passed across tracked/new source; .env.local remains Gitignored.

## Render proxy regression (2026-12-01)
- Live pre-fix same-origin empty login request incorrectly returned 403 behind Render. Added explicit configured-origin comparison without trusting forwarded headers.
- New unit coverage rejects missing/null, attacker, HTTP downgrade, lookalike and internal origins, and verifies local fallback.

- Post-fix validation: lint/typecheck/build passed; 23 unit/database tests passed; 55 Playwright tests passed, 3 intentional skips. Render release 8f0d1c7 is serving the fix.
- HTTPS youtilitysoftware.com homepage, Checkmate and admin returned 200. Public pages contain the published Supabase video; anonymous admin has no app/video content and returns private/no-store/noindex headers. Empty same-origin login returns validation 400; unrelated-origin login returns 403. www redirects 301 preserving path/query.
- GoDaddy .com A and www CNAME saved. .co.uk DNS remains pending GoDaddy email verification; do not report that redirect complete yet.

## Website analytics (2026-12-01)
- Added schema validation, duplicate-event protection, London date boundaries, anonymous/non-admin access tests and dashboard loading/refresh error tests.
- Applied analytics migration through signed-in Supabase SQL editor. Live query confirmed RLS enabled, anonymous SELECT/summary disabled, authenticated INSERT disabled and initial totals zero. No synthetic production events inserted.

- Validation passed: production build, lint, typecheck, 25 unit/database tests and 59 browser tests (3 intentional skips). Desktop/mobile dashboard tests cover populated totals and failed refresh recovery.

- Live Render deploy dep-dc7pgip7lnhs73ftvic0 (fe462b0) verified. A real homepage load and Checkmate Android-link click produced one visit/view/click. Authenticated admin summary returned matching totals and 30 daily rows with private/no-store headers. Anonymous summary returned 403. Signed-in administrator event returned 204 without increasing the event count. The initial one visit/click is deployment verification activity.

## Unique visitor counts — 2 December 2026

Random browser identity persists across refreshes with permission, expires after one year, and is hashed before database insertion. SQL counts distinct identities per UK day and across all time; legacy anonymous events remain in view totals. Production migration 20261202040636 applied transactionally via Supabase Dashboard. Unit/database checks passed (26 tests), including repeat visitors across days. Desktop/mobile browser checks cover refresh stability and withdrawal. Lint, typecheck and production build passed.

Final browser suite: 61 passed, 3 intentional skips (64 cases).

Live verification — 5 December 2026: Render deploy dep-dca7shavcj2c73do0140 is live at commit e159b03. Actual browser consent produced one identified view and one unique visitor; reloading produced two identified views with the unique count still one. Aggregate page views increased from 26 to 28. Authenticated admin RPC returned today/all-time visitors and 30 daily rows; anonymous RPC rejected with 401. The two new views are verification traffic.

## Traffic sources — 5 December 2026

Added allowlisted referrer/UTM categories, consenting tab attribution, and today/all-time visitors, views and clicks per source. Full URLs are never submitted or stored. Migration retains existing admin-only RLS and security-invoker aggregation. Legacy events remain Not recorded.

Validation: lint, typecheck, production build, 28 unit/database tests and 61 browser tests passed; 3 intentional skips. Production migration applied transactionally through Dashboard. Authenticated RPC returns source totals and anonymous RPC is denied (401). Supabase advisor connector was unavailable due to account permissions; existing RLS and security-invoker boundaries were retained and tested.

Live verification: Render deploy dep-dca89fdg1s2s73asttrg is live at f1aa4f8. An actual browser tagged Instagram visit, internal product navigation and refresh produced 3 Instagram page views and 1 unique visitor in the authenticated summary. These three views are verification activity; older 28 views remain Not recorded.

## Header and video sizing — 5 December 2026

Removed floating header top margins, aligned sticky section navigation with header height, and sized demo players using viewport height and native video aspect ratio. Narrow player controls reflow inside the screen.

Validation passed: lint, typecheck, production build and 28 unit/database tests. Browser suite: 64 passed and 3 intentional skips; the new mobile size fixture initially lacked a viewport meta tag. After correcting that fixture, both desktop/mobile size checks passed on rerun (all 65 distinct applicable checks passed). Header alignment was checked at 390, 768 and 1440px widths; video bounds and controls at 390x844, 844x390, 768x1024 and 1440x900.

Live deployment dep-dca8qod9el5s738j085g / 0abe845 verified on Checkmate: header top 0px, navigation gap 0.15px (fractional rendering), and entire video visible below navigation in a 650px-high viewport (video top 151.6px, bottom 617.6px).

## Compact mobile chrome and duplicate content — 5 December 2026

Mobile header reduced to 56px, section navigation to 45px including border, with 44px touch targets. Removed homepage hero install badge/download buttons so the app carousel precedes the remaining app-specific information. Removed automatic device artwork from video-enabled app heroes; screenshots gallery remains available.

Validation: production build, lint, typecheck, 28 unit/database tests and 65 browser tests passed; 3 intentional skips. Typecheck was rerun after the build to avoid a generated-types file race during concurrent commands.

Live verification (2026-12-05): Render deployment dep-dca90o8u01pc73cavmig is live at commit 2e0556064a140771608c971fdf3754e93d02acd4. At a 672 x 650 browser viewport, the header measures 55.84px and section navigation 44.92px. The homepage has exactly one install badge, below the application picker; the introductory hero has no install badge or store links. The Checkmate video hero has no extra device/store screenshot, while the Screenshots gallery remains present.

## Device preview and homepage artwork (2026-12-05)
Added actual width/height device presets with automatic fit scaling and active state. Removed introductory homepage screenshot. Verification pending below.

Validation: lint, typecheck, production build, 28 unit/database tests and 65 browser tests passed (3 intentional skips). Device viewport dimensions, selected buttons and scaled fit were verified on desktop/mobile admin hosts.

Live: Render dep-dca95268bjmc739b1uv0 at 8cd892c is live. Homepage browser check confirms zero introductory artwork images, app selector present and exactly one install badge. Live admin visual check requires sign-in; all device preview checks passed in the isolated browser suite.

## Admin email OTP (2026-12-05)
Password login replaced by request/verify steps using Supabase-generated codes sent through Resend. Bound to configured existing admin account; membership checked before delivery and after verification. Signed HttpOnly challenges expire after ten minutes; request and verification limits persist in the database. Delivery configuration and live verification pending.

Validation: lint, typecheck and production build passed. All 30 unit/database tests and 67 browser tests passed (3 intentional skips), including OTP endpoint guards, challenge expiry/tampering, request/verify UI, invalid codes and resend errors. Resend account verification is pending before activation.

Configuration: existing founder UUID retained; admin email changed to zaidshaikh016@gmail.com. Dedicated sending-only Resend credential saved in ignored .env.local and Render environment. Sender is Youtility Software <onboarding@resend.dev> (no custom domain verified). Live delivery verification follows deployment.

Live Supabase integration: generated email OTP verified successfully for the configured existing admin; membership query passed under the authenticated role; replaying the consumed code was rejected. Temporary test session signed out. No codes, keys or session tokens logged.

Live verification: Render deploy dep-dca9e8gic9ks73fdt9pg at commit 55d7e699 is live. Public /admin shows Send sign-in code without password fields. Browser request succeeded and displayed code entry; Resend confirmed Delivered to zaidshaikh016@gmail.com with exact subject Youtilitysoftware.com (email 01a24870-b8bc-713e-8049-621aa085c923). Browser code entry left for the user; live Supabase verification and replay rejection separately passed.

## Audience, messages and visibility (2026-12-05)
New RLS-protected campaign drafts/published records and audience events; aggregate invoker RPC. Existing authenticated admin role only. Migration applied in Supabase SQL editor after connector SQL access was unavailable. Added local country lookup with patched ip-address override (npm audit: zero vulnerabilities). Unit migration checks pass for counts, 24 hours, unique browsers and anonymous/non-admin access denial. Browser and live integration checks completed below.

Validation: lint, typecheck and production build passed; 32 unit/database tests passed. Full browser suite: 73 passed, 3 intentional skips. After edge-case fixes, audience/admin browser checks: 29 passed, 1 intentional skip. Includes typed multi-country input, preview dismissal, live recall polling, hidden page routing and section preview toggles. Live Supabase anonymous access denial, authenticated admin campaign reads and 24-hour summary passed; both new tables have RLS enabled. Existing unrelated advisor findings remain unchanged. IPv4/IPv6 local country lookups verified. New audience counters begin with this rollout; no historical countries are inferred. Production deployment verified below.

Live release 02469c00 / dep-dca9uk59el5s738mdqd0 verified: authenticated analytics, draft privacy, targeted publish, stale revision rejection, published-version preservation while editing, recall and resend-as-draft all passed through live HTTP endpoints. Audience insert and duplicate event ID handling passed; country lookup returned GB. Temporary integration records removed and test session signed out. Live admin dashboard, message templates/history and section preview selector checked in browser; an unpublished Welcome to Youtility draft was saved for the owner. Final homepage inspection found two promotional sections bypassing visibility flags; corrected and covered by a zero-hidden-links assertion. Follow-up production build, lint/typecheck and 50 browser checks passed (2 intentional skips); additional feedback/support iframe visibility checks passed on desktop and mobile after correcting the test locator.

Final deployment: Render dep-dcaa1h97lnhs73aqjdh0 at code commit 2f659edf is live. HTTP and browser checks confirm zero Careers/About homepage links or promotional sections, no newsletter block, compact footer, 404 for all locked routes and 200 for Checkmate. Admin message editor left open on the saved, unpublished welcome draft.

## Actual-page message previews (2026-12-05)
Replaced the placeholder phone mock with shared public app/homepage components, published content and the public MessageCard inside the preview iframe. Preserves real device viewport sizes while scaling the complete preview to the editor. Country/page targeting, dismissal, live edits and shared header/footer included; preview events do not enter audience analytics. Validation and live deployment checks follow.

Validation: lint, typecheck, production build and 32 unit/database tests passed. Full browser run passed 74 checks with 3 intentional skips and exposed a desktop iframe-scroll issue in the dismissal test. The preview now scales to available height, and the test scrolls the iframe into view before interacting. The two dismissal/save/publish/recall checks then passed; all other 28 admin checks passed in the follow-up run (one intentional skip). New coverage verifies all three device widths, every placement stays within the iframe, fixed position during scroll, real Checkmate/HistorAI/homepage content, live title updates, targeting and zero analytics requests from previews.

Live: Render deploy dep-dcaa93brjlhs739a1q00 at commit 3198099e is live. Browser confirmed the saved welcome draft over the actual published Checkmate content, video, screenshots and site chrome in Mobile (390x844), Tablet (768x1024) and Desktop (1200x800) preview viewports. Native scrollbar accounts for 15px of client width. Visual mobile inspection passed; editor left open on the unpublished welcome draft.

## Fullscreen and zoom previews (2026-12-05)
Shared live preview supports full-window modal presentation without remounting its iframe, Fit to screen, 25–200% zoom presets, plus/minus controls and 100% shortcut. Fixed device viewport dimensions remain independent of display scale. Oversized content scrolls inside the preview; fullscreen keeps controls visible and locks background interaction/scroll. Escape works from the iframe and returns focus to the fullscreen button. Draft edits and page scroll survive fullscreen transitions. Validation and deployment checks follow.

Validation: production build, lint, typecheck and 32 unit/database tests passed. Final full browser suite: 77 passed, 3 intentional skips. New checks cover all three device layouts, actual zoom dimensions, zoom limits, scroll reachability, fullscreen bounds, landscape resizing, preserved iframe/page position and unsaved edits, Escape from iframe focus, focus restoration and exit button. Test fixtures now include the real viewport meta tag; mobile application-preview tests explicitly open the preview toggle. Live rollout verification follows.

Live: Render deploy dep-dcaag4m8bjmc739f5smg at commit d71cac69 is live. Authenticated browser checks confirmed the saved welcome message over published Checkmate content in fullscreen Mobile, Tablet and Desktop modes. Verified 75%, 100%, 125% and 150% zoom, Fit to screen, unchanged iframe device dimensions, and Escape from the popup restoring the editor. Desktop 150% displays the 1200px viewport at 1800px. Draft left unpublished; live admin tab left on Mobile fullscreen at 75%.

## HistorAI content publication (2026-12-06)

Published https://youtilitysoftware.com/products/historai through the existing authenticated CMS save/publish endpoints, preserving revision checks and publication history (initial revision 3, final revision 7). The dedicated website Supabase project was accessed using its existing local server credentials because the connector's project inventory did not include it. No schema, credentials, access policies, Render deployment or other applications were changed. Temporary verification sessions were signed out locally.

Source: the owner's signed-in Google Play Console default listing for `com.Youtility.HistorAi`; extracted description and screenshot names/dimensions, then used the matching full-resolution local originals. Uploaded ten images through the existing image API: logo, feature graphic, and eight phone screenshots. The page contains eight listing-based features, four use cases, original artwork, a subtle purple theme and a monochrome logo glow. Play Console showed Draft app / Production inactive, so availability is Coming soon with no fabricated installation links or reviews. Disabled registration because the public form currently reports that collection is not open. Short section titles preserve compact navigation.

Video: https://wgjnnxorzvlncsihadzn.supabase.co/storage/v1/object/public/website-videos/historai/historai-v16-offline-ai-77d60a333eee.mp4

The supplied `HistorAI-v16-offline-ai.mp4` was remuxed without re-encoding to remove non-video metadata tracks and enable fast-start playback. H.264, 720×1280, 35.67 seconds, no audio track; full decode succeeded. The footage opens Settings > Offline AI and shows access/model options and requirements. It does **not** demonstrate starting or running a download; the owner was told that additional footage may be needed for the foreground-service declaration. No Play Console declaration was edited or submitted.

Live checks: anonymous published record contains the expected eight screenshots/eight features; all ten image URLs return HTTP 200 with image/webp; public video supports HTTP 206 byte ranges and video/mp4. Browser playback advanced with visible video frames, the whole portrait player fits below the sticky navigation, and scrolling away pauses it. Screenshot carousel and enlargement of image 8/8 passed. Authenticated HistorAI editor contains the saved content and video URL, with Mobile (390×844), Tablet (768×1024) and Desktop (1200×800) previews inspected. A small 5px body overflow was measured in the mobile iframe; tablet and desktop had no body overflow. No application code was changed in this content publication.

Repository regression checks: lint, typecheck, production build and all 32 unit/database tests passed. Full Playwright suite: 77 passed, 3 intentional skips. These regression tests use isolated fixture content; the separate live checks above verify the actual published HistorAI record and assets.

## Focused screenshot galleries (2026-12-06)

Replaced the thumbnail-strip interaction with a centred Embla selection, larger active crop and always-visible selected title/description. Selecting an image no longer opens a modal. Explicit Expand opens a viewport-filling native dialog; horizontal pointer/touch swipes, arrow keys, Home/End, Fit/Fill, close/Escape, body scroll lock and focus restoration share selection with the inline carousel. Original assets remain intact. Optional 8ms haptic feedback only occurs after user navigation, has an off switch, skips reduced motion and tolerates unavailable APIs. Hardware vibration cannot be physically verified from the desktop test environment.

Reduced screenshot section spacing and compensated for the existing document scroll padding so the sticky header offset is not applied twice. Small landscape viewports place details beside the image. The admin Media help describes crop and expand behaviour; obsolete caption-hiding UI was removed while retaining schema compatibility. Published useful descriptions for all six Checkmate and eight HistorAI screenshots through authenticated, revision-checked CMS endpoints (Checkmate revision 18, HistorAI revision 9). Existing private placeholder reviews remain unpublished.

Validation: 32 unit/database tests and all 79 browser tests passed, with 3 intentional skips. New tests dispatch actual touch input to inline and expanded galleries, assert selection synchronisation, haptics on/off/reduced-motion behaviour, fit/fill image modes, scroll/focus restoration and bounds at 320×568, 390×844, 844×390, 768×1024 and 1440×900. Initial opening-focus regression was fixed with explicit close-button focus. Local browser inspection used real HistorAI artwork and verified the complete section fits below navigation. A temporary Turbopack preview hit a Windows junction-permission error in an unrelated API route; the temporary cache was removed and production verification uses the project's existing webpack build. Production build and typecheck passed; final lint and live rollout results follow.

Live rollout: Render deploy dep-dcabvnrm8hqs73atuq90 is live at commit 4f24b72b1ec0c3c35fb4a146fa365db57320431c. Final lint passed after removing the temporary generated cache. Public Checkmate and HistorAI galleries show the new selected-image descriptions and controls; expanded image loading and Fill screen were verified on the live site. The live admin preview uses the same component: gallery/controls fit within Mobile 390×844 (bottom 733px), Tablet 768×1024 (bottom 884px) and Desktop 1200×800 (bottom 693px). Published records retain six/eight screenshots respectively and zero public placeholder reviews. Admin was left on HistorAI's mobile preview without changing its draft.

## Social profiles and message recall (2026-12-06)

Recalled the active all-visitors test through the live admin UI. Added a shared social carousel after the homepage application explorer: fixed LinkedIn, Instagram, TikTok, X, GitHub order; selected logo enlargement/glow, visible name and separate external link; empty profiles remain grey and never link. Existing settings.socialLinks storage and authenticated save/publish flow are reused; no database migration or permission changes. Website settings provides named URL fields and a shared live carousel; the section preview includes the full homepage at all three device sizes. Bootstrap content uses the two owner-supplied personal accounts; live CMS publication is verified separately below.

Validation: production webpack build, typecheck, lint and 32 unit/database tests passed. Initial full browser run: 82 passed, 4 intentional skips, 2 contrast failures in the new description. Corrected description/label contrast and reran affected public/admin suites: 59 passed, 3 intentional skips, including desktop/mobile accessibility, responsive widths 320–1440, real touch swipe, keyboard Home/End/arrows, disabled profiles, unsafe draft URL suppression and editable preview links. Local browser visual inspection confirmed the selected LinkedIn logo and CTA. Live rollout and CMS persistence verification follow.

Live: commit 7828e2f6ba682fc3544af1f18715a4d9a0cba6af deployed successfully as Render dep-dcacfpbrjlhs739gn00g. Published the supplied LinkedIn and Instagram URLs through the authenticated Website settings UI. Reloaded admin confirms persisted named fields, with TikTok/X/GitHub empty. Live homepage selection changes the prominent icon, name and correct outbound URL; all three unavailable profiles remain grey and GitHub exposes no link. The latest test campaign is Recalled (history shows one consenting view). Admin left at the editable social fields, public carousel at LinkedIn.

## HistorAI featured trailer and secondary walkthrough (2026-12-06)

Added backward-compatible secondaryVideoUrl/title fields to application JSON validation and the General editor, reusing the existing authenticated signed video upload endpoint. The featured video still uses the existing Checkmate player (sound-first autoplay, browser-muted fallback, viewport pause/resume). The optional supporting video opens below the trailer, loads only when expanded and pauses/unmounts when collapsed; it does not autoplay. No database schema, RLS, credentials or storage permissions changed.

The owner-supplied historai-trailer.mp4 is 34.09 seconds, H.264/yuv420p at 1080x1430 and 30fps, with stereo AAC audio. Remuxed without re-encoding, removed editing metadata and moved the MP4 index to the front; full decode passed. Existing offline AI walkthrough is retained at its original public URL. Validation and live publication checks follow.

Validation: production webpack build, lint, typecheck and all 33 unit/database tests passed. Full desktop/mobile browser suite: 86 passed, four intentional skips. New coverage verifies independent featured/secondary editing, lazy manual playback, collapse cleanup and URL validation. Fixed safeUrl refinement to return a validation error for malformed URLs instead of throwing. Prepared trailer uploaded via authenticated admin UI; Supabase returned HTTP 206 video/mp4 byte ranges for the 21,614,201-byte asset. Live publication follows.

## Checkmate Command Centre sign-in (2026-12-29)

The shared footer opens `/sign-in` in the same tab. The server redirects to the existing HTTPS console without forwarding query parameters or collecting staff credentials. Website lint, typecheck, production build and 33 unit/database tests passed. Five focused Playwright checks passed, with one duplicate viewport matrix intentionally skipped. A fresh browser reached Checkmate's sign-in form; authenticated operations were not tested.
