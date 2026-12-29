# Remaining acceptance work

## Implemented locally

The shared footer links to Checkmate staff sign-in through `/sign-in`. The local Youtility simulator is not a public destination.

Interactive themed explorer, persistent switcher, per-app feedback drafts, continuous/tabs renderer, genuine-review wall, visual editor and shared responsive preview; content/media/admin/form/scanner/retention server routes; Supabase migrations and isolated database authorization tests. See README and verification report.

## Requires approved infrastructure

- Dedicated Supabase project, Auth administrator invitations, RLS/migrations and private storage configured and reviewed in staging.
- Real media upload/signing/deletion, authenticated save/publish/withdraw and new-slug behaviour verified against Supabase and Vercel. Local editor intentionally does not persist.
- Verified Resend sender and recipients, Turnstile keys/domains and real staging confirmation/unsubscribe/notification tests. No campaigns are implemented or authorized.
- Approved malware scanning worker, authenticated callback, clean/infected/error tests, private signed download and retention schedule.
- A CV transport compatible with the deployment host's body-size limit. The current server multipart path cannot satisfy a 5 MiB promise on a host allowing less than that.
- Review retention for non-recruitment enquiries/feedback and subscription suppression, backup deletion, privacy rights and consent-text versioning before collection. Recruitment expiry is implemented; general records do not yet expire automatically.

## Required founder content

Final light/dark corporate and product logos; actual screenshots and promotional artwork; verified release states, feature claims and store/web/beta links; genuine reviews with permission; real vacancies; canonical domain, registration details, registered office, social links and approved legal/privacy notices. Recruitment recipient and retention days must be explicitly confirmed.

## Further hardening before production

- End-to-end tests with isolated Supabase/Resend/Turnstile/scanner services, including concurrent form submissions, delivery failures, token expiry, scan failures and object cleanup recovery.
- Settings and job editing currently use last-save-wins; application drafts have optimistic revision conflicts. Add revision conflict handling to settings/jobs before multiple editors operate concurrently.
- Inbox and media library show latest 100 records; add pagination/export and approved deletion workflows before volume requires them.
- Media deletion checks current draft/published references. Historical versions contain JSON snapshots; do not delete assets required for historical restoration. No one-click historical rollback is exposed.
- Notifications retry at most five times; confirmation delivery failure asks the visitor to resubmit. Scanner errors stay quarantined for operator recovery. Schedule maintenance externally after approval.
- Full manual screen-reader audit, real-device Safari/Firefox checks, deployment Lighthouse and security review. Automated checks are evidence, not certification.

- Completed: four reusable application-page templates, named draft creation, curated layouts/themes/section order, responsive template library and shared live preview. Arbitrary corporate-page routing and user-saved template libraries remain future work.

- Completed: full browser regression teardown repair, isolated test builds, live Supabase template save/publish/privacy/conflict/cleanup verification, and full public page chrome in the responsive admin preview.

- Completed: app-store artwork carousel with original/portrait/landscape proportions, optional captions, uncropped images, and shared admin/public preview settings. Existing content retains its prior gallery defaults.

- Completed: consistent high-contrast black-and-white SVG tick badges on feature cards.

- [x] Import Checkmate Google Play branding and six phone screenshots into the saved Supabase draft, with eight feature cards and private-only five-star review samples.
- [x] Verify imported assets and carousel navigation in the authenticated admin live preview.

- [x] Add neutral brand-colour theme preset, subtle page lighting and logo halo; save Checkmate blue/charcoal draft through the admin UI.

- [x] Refine and publish Checkmate description; preserve paragraph breaks in shared public/admin rendering.

- [x] Add editable install milestone, platform SVG download buttons and original-proportion store artwork.
- [x] Owner confirmed youtilitysoftware.com and youtilitysoftware.co.uk are secured.
- [ ] Connect the secured domains to the chosen production host.

- [x] Share selected application between homepage hero and explorer; regression coverage for switching away from Checkmate.
- [x] Add per-app direct video URL and accessible ambient player below Application details.
- [ ] Supply actual application clips and verify real media/audio playback before publishing video content.

- [x] Refine video visibility threshold and cancel stale playback fallback attempts; default to sound and resume on scrolling back, per owner request.

- [x] Upload supplied Checkmate walkthrough to Supabase and publish the permanent HTTPS URL; verify streamed playback on the public product route.

- Completed per-application video upload and inline preview, signed Supabase transfer, and existing draft/publication integration. Replaced the video glow pseudo-element with an outer shadow and explicitly layered the video above its background to resolve blank rendering in the in-app browser.


- Completed removal of portrait-video side letterboxing: intrinsic-ratio player, centred rounded screen, inset controls and retained ambient glow.


- Prepared canonical domain redirects and admin security/cache headers for the initial Render deployment. DNS/TLS go-live verification pending.

- Fixed admin origin validation for Render TLS termination; deployment uses explicit public origins, while unconfigured local builds retain direct-origin matching.

- Added private admin traffic dashboard and first-party page-view/install-click tracking with UK daily totals, all-time totals, daily history, app/platform breakdown and public privacy disclosure.

- Added consent-based unique browser counts for today and all time, distinct from page views and store-link clicks.

- Added privacy-preserving source attribution and admin traffic-source breakdown.

- Flush sticky header/navigation and viewport-fitted app demos across devices.

- Compact mobile chrome and remove duplicate install/download and demo artwork blocks.

- [x] Fit-to-panel mobile, tablet and desktop admin preview sizes; remove introductory homepage artwork.

- [x] Passwordless admin email code flow with Resend delivery, expiring challenges and database rate limits.

- [x] Audience analytics, visitor messages and website section visibility controls implemented; see verification notes for rollout checks.

- [x] Render message previews on published app pages/homepage with real responsive viewports, inline edits, targeting and dismissal.

- [x] Fullscreen and zoom controls for real-page popup previews, preserving device dimensions, draft edits and keyboard access.

- [x] Publish HistorAI's branded CMS page with original listing assets, offline AI walkthrough, features and responsive admin previews.
- [ ] Replace the current Offline AI options walkthrough with a recording that shows an actual model download being triggered and running before using it as foreground-service declaration evidence.
- [ ] Add HistorAI installation links when the app is publicly released; enable launch registrations only when email collection is live.

- [x] Focused screenshot carousel, mobile swipes in inline/expanded views, selected-image descriptions, viewport-fit layouts, optional haptics and explicit Expand with Fit/Fill modes.

- [x] Editable social carousel below Applications, with personal LinkedIn/Instagram links and unavailable TikTok/X/GitHub states.

- [x] Independent featured trailers and optional, manually played secondary walkthroughs in the public page and admin live preview.
