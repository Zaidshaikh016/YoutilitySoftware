# Remaining acceptance work

## Implemented locally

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
