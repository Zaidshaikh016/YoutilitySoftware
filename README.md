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

- **Sign in** in the public footer opens `/sign-in`, a fixed redirect to the hosted Checkmate Command Centre. Bookmark `https://youtilitysoftware.com/sign-in` on mobile or desktop. Staff sign-in and email verification stay on the console; the website editor at `/admin` is separate. Console updates require a web deployment, not a new APK.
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

The founder has created the dedicated `youtility-website` Supabase project, and migrations 001–003 have been applied and checked for draft isolation. Runtime keys are stored in the Git-ignored .env.local file and the initial application drafts and public settings have been imported. The confirmed youtilitysoftware@gmail.com account has administrator membership. All four templates passed authenticated live save/publish/public-route checks, including draft isolation and cleanup. Keep WEBSITE_FORMS_ENABLED=false; no production deployment or live form collection has been enabled. The public preview can be deployed independently of services.

1. Import the GitHub branch into Vercel using the Next.js preset, Node 24, `npm ci` and `npm run build`. Keep preview deployment protection enabled where available.
2. Set the verified NEXT_PUBLIC_SITE_URL for production. Preview deployments are noindex; without a verified origin canonical URLs, sitemap entries and organization URL are omitted.
3. After approval of a separate website Supabase project, follow docs/BACKEND-DESIGN.md: apply migrations, provision administrator membership, import drafts and validate publication. Disable public Auth signup.
4. Configure environment variables from .env.example in server settings. Never commit keys. The service-role key must never use a NEXT_PUBLIC prefix.
5. Validate Resend, Turnstile, scanner, CV upload transport and retention in an isolated staging environment before enabling forms. Review company/privacy/legal copy and provide actual assets and verified URLs before production.

The current multipart CV endpoint accepts up to 5 MiB at application level. Hosts with a smaller request-body limit require a signed private direct-upload workflow or a suitable upload gateway before recruitment launch. Do not enable recruitment on such a host until that transport is implemented and tested.

See ROADMAP.md for remaining acceptance work and docs/BACKEND-DESIGN.md for migration, scanner, retention and environment details.

## Admin page templates
Choose **Page templates** in the admin panel, enter a page name and select Product showcase, Coming soon, Editorial story or Compact overview. These templates assemble application detail pages using the existing public renderer; they do not create arbitrary corporate routes. Customise copy, media, features, theme and section order, then save a draft and preview before publishing. Each instance has a unique identity; existing pages remain unchanged. Starter capabilities are planned, reviews/store links are empty and search indexing starts disabled.


The admin live website preview uses the public header, footer, breadcrumb, application renderer and theme. It updates unsaved edits at mobile (390px), tablet (768px) and desktop (1200px) widths. Navigation is contained and submissions are disabled in preview.

`npm run test:e2e` now builds an isolated `.next-test` with services disabled, runs desktop/mobile tests on port 3107, and shuts down its own server. It does not overwrite the live `.next` build. For explicitly approved temporary live template publication tests, run `node --env-file=.env.local --import tsx scripts/verify-live-templates.ts` with `LIVE_TEMPLATE_TEST_APPROVED=true`; it uses a short-lived login session without sending an email, and removes its own test records. Never run this against another project.

## App-store artwork carousel
In an application’s Media tab, select Screenshot presentation = store, then choose original, 9:16 portrait or 16:9 landscape. Uploaded promotional artwork retains all embedded text: the gallery uses contain rather than cover, with letterboxing where needed. Disable captions to avoid repeating headings already in the artwork; provide descriptive alt text. Existing screenshot upload, reorder, replacement and removal controls remain available. Save a draft to preserve settings and publish to update the website. The live preview uses the same carousel. Original image files are needed; a screenshot of the Google Play webpage is not imported as individual artwork.

Feature cards use a consistent black SVG tick in a white circular badge with a black border. This applies to the public site and live admin preview; planned/available labels remain explicit.

### Checkmate store content preview (1 December 2026)

The Checkmate private draft now includes its Google Play logo, six original phone screenshots in the store-style carousel, listing description, eight feature cards, and three explicitly labelled five-star design samples. Screenshots retain their original proportions and have captions disabled because the artwork includes its own copy. Sample reviews are visible only in private previews, cannot be approved as customer feedback, and are excluded from public rendering. Edit these in Applications > Checkmate; use Show live preview to review changes.

### Logo-inspired themes

Appearance now offers a Brand colour preset: choose the accent to complement the app logo, then apply neutral charcoal reading surfaces. Uploaded logos receive a soft accent-coloured halo, strongest in the hero, with a subtle wash behind the page header. Checkmate's private draft uses blue (#78a9ff), replacing its previous green palette.

Checkmate description now uses concise editorial copy. Shared public/admin rendering preserves paragraph and line breaks with a readable 70-character measure. The Checkmate content and blue/charcoal theme were published through the admin panel; sample reviews remain excluded from the public page.

### Download presentation and domains

Application General settings include an optional install badge. Checkmate uses the owner's supplied 100K+ combined install milestone. Android and iOS download actions use inline platform SVGs and appear alongside the first application image on the homepage and product hero. Store artwork with known dimensions is shown directly at its original aspect ratio, without a second phone bezel or cropped text.

The owner has secured youtilitysoftware.com and youtilitysoftware.co.uk. DNS/hosting connection is still pending; domain registration alone does not deploy this project.

### Selected-app header and application video

The homepage hero now shares the explorer's selected application, including its image, install milestone and store buttons. Application General settings include an optional direct HTTPS video URL. The video appears below Application details with theme-coloured ambient lighting, play/pause, mute and seek controls. Desktop controls reveal on hover/focus; touch and paused players retain visible controls. Playback attempts sound when visible, falls back to muted playback if blocked, pauses offscreen/background and respects reduced motion. No product video has been supplied yet; unset video fields render nothing publicly.

Video playback now follows the owner's requested scroll behavior: pause below 25% visibility, resume at the current position on re-entry, and request sound initially. Explicit user pause/mute choices are preserved. This explicit video autoplay preference supersedes the earlier reduced-motion pause rule; decorative animation still respects reduced motion. Browser sound restrictions still use a muted fallback.

Checkmate's owner-supplied walkthrough is now stored in the dedicated public Supabase bucket website-videos (50 MiB file limit; MP4/WebM only). The existing private image and recruitment buckets remain private. The SHA-256-versioned video URL is saved on the Checkmate draft and published document; uploading/replacing files requires privileged server access. The admin video URL can now be edited and saved normally using this permanent HTTPS source.

Admin video uploads: Applications > Edit > General now includes an MP4/WebM picker (50 MB maximum), transfer progress, playable inline preview and removal from the draft. Uploads use admin-authorized, single-path Supabase signed URLs; Save draft/Publish retains normal revision checks. Assets in website-videos are public before page publication. Save a new application once before uploading.


Application video players now fit the clip's intrinsic aspect ratio (up to 560px high/640px wide), with rounded screen edges and controls contained inside the footage. The shared admin website preview uses the same player.


Production routing: youtilitysoftware.com is canonical; .co.uk and both www aliases redirect permanently with paths and query strings preserved. Admin lives at /admin, uses existing verified Supabase administrator membership, password sign-in rate limits, HTTP-only secure cookies, and explicit no-store/noindex headers. Production secret values belong in Render environment settings, never Git.

Render uses NEXT_PUBLIC_SITE_URL and its RENDER_EXTERNAL_URL as the explicit admin request-origin allowlist. This supports TLS termination without trusting arbitrary forwarded headers. Keep these values limited to this website's public origins.

Admin Dashboard shows today/all-time unique consenting browsers, page views, install/open-link clicks, a 30-day breakdown and top pages. UK dates use Europe/London. With permission, a random browser ID persists in local storage for one year; the server stores only its HMAC. Refreshing adds page views without adding a unique visitor. Declining records anonymous totals without a persistent ID; privacy preferences can withdraw the choice. Separate devices, private browsing, cleared storage and ID expiry may count again. Old anonymous views cannot be backfilled into unique visitors. Admin activity, previews, known bots and DNT are excluded where detectable. Both analytics migrations were applied through the approved Supabase SQL dashboard; migration history was not registered by the CLI.

Traffic sources: admin Dashboard breaks down visitors, views and install/open clicks for today/all time. Only fixed source categories leave the browser; recognised utm_source/utm_medium override referrer classification. Consenting tabs retain attribution in session storage across navigation/refresh; direct/unknown covers unavailable referrers and legacy activity is Not recorded. Source visitor counts are not additive across sources.

Header and section navigation share responsive sticky offsets without gaps. Demo players preserve native aspect ratio and fit within the small viewport height after reserving space for navigation and margins; narrow players reflow controls.

Mobile header is 56px with 44px section-tab touch targets. Homepage app download/install information appears only after selection; video heroes omit the duplicate device screenshot, retaining the dedicated screenshots gallery.

Device preview update: Mobile (390 x 844), Tablet (768 x 1024) and Desktop (1200 x 800) use real iframe viewports scaled to fit the editor, with active state and dimensions shown. Unsaved edits remain live across device switches. Removed the decorative homepage screenshot between the intro and application picker.

Admin sign-in uses Supabase email OTP delivered by Resend with subject Youtilitysoftware.com. Configure server-only ADMIN_OTP_EMAIL and ADMIN_OTP_USER_ID for the existing website_admins member, RESEND_API_KEY and a verified EMAIL_FROM. Request/verification limits are database-backed; codes require a signed ten-minute HttpOnly challenge and verified membership. No public registration or password input is offered.

Audience analytics and messages: admin Dashboard adds application views, country estimates and a rolling 24-hour chart. Counts begin at rollout. Country lookup runs locally via geoip-country; no IP is sent to a geolocation provider. Unknown/VPN locations may be inaccurate. Messages has editable templates, draft/publication separation, page and country targeting, three placements, recent history, view counts, resend-as-new and recall (15-second visible-page polling). Message display markers are local browser preferences; statistics follow measurement choice and exclude signed-in admins. Website settings contains visibility toggles and section mocks/shared live app previews. About/Careers default locked, newsletter and expanded footer groups default hidden.

Message placement previews use published application pages and the shared homepage components inside the real device preview. Choose Homepage or an app under Messages > Preview page, then Mobile, Tablet or Desktop. Edits update the popup immediately; country/page matching remains active. Previewing does not publish messages or record visitor/message views.

Live previews include Fullscreen, zoom in/out, 25–200% presets, Fit to screen and a 100% shortcut. Zoom changes display scale without changing the selected device viewport. Scroll the preview pane to inspect enlarged pages; controls remain accessible in fullscreen. Exit fullscreen or press Escape to return to the editor with the same draft and page position.

HistorAI's public CMS page at `/products/historai` includes the supplied Google Play listing artwork (logo, eight screenshots and social image), eight features, four use cases and an Offline AI walkthrough hosted in Supabase Storage. Edit it under Admin > Applications > HistorAI. The app remains Coming soon while Play Console production is inactive. Registration is disabled until live launch-email collection is enabled; no store links or reviews have been invented. See verification notes for the video link and declaration-recording limitation.

Screenshot galleries focus a larger selected image, with its title and description underneath. Swipe or use arrows to browse; selecting an image stays on the page. Expand opens a viewport-filling, swipeable viewer with Fit image / Fill screen, keyboard navigation, Escape and restored focus. Preview crops preserve the stored originals. Optional short haptic pulses work only on supported devices and respect reduced motion. Screenshot descriptions remain editable in Admin > Applications > Media; selected-image details are always shown, including for older records with captions disabled.

Social profiles: Admin > Website settings > Social media carousel edits LinkedIn, Instagram, TikTok, X and GitHub in that order. Blank URLs leave a grey, non-linking profile; publish settings to activate a saved HTTPS URL. The homepage carousel sits after Applications and supports swipes, arrows, keyboard navigation and an enlarged selected logo. Preview section > Homepage shows the real page at Mobile/Tablet/Desktop sizes.

Applications can have a featured autoplay trailer and an optional secondary walkthrough. In General, upload/paste the main Application video URL, then set Secondary video title/URL (or upload another clip). The walkthrough is collapsed and plays manually; its direct URL remains available for app-store review. Both slots use the existing authenticated upload/save/publish flow.
