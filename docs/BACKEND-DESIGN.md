# Backend setup and operating contract

No remote backend has been provisioned or tested. These instructions are for a separately approved staging project first.

## Database and administrator setup

Apply `supabase/migrations/202612010001_content_platform.sql`, then `202612010002_publication_safety.sql`, then `202612010003_application_crud.sql` using the Supabase SQL editor or migration CLI. Do not apply them to an unrelated production project. The migrations create:

- website_admins, application drafts, published_applications, application_versions, website_settings, media_assets, job_listings and audit_events;
- private submissions, subscriptions, email_outbox and durable rate_limits;
- optimistic save, publish, withdraw, archived deletion, atomic bootstrap, job replacement, referenced-media deletion and rate-limit functions;
- private website-media and recruitment-quarantine storage buckets.

Disable public signup in Supabase Auth. Invite the founder through the trusted project administration interface, verify the user's UUID, then insert that UUID into website_admins using the SQL console. There is no public self-enrolment route. Do not add membership based only on an email supplied by a browser.

Anonymous clients can read published application documents, published website settings and active jobs. They cannot read draft columns, private submissions, subscriber records, audit events or storage objects. The public repository intentionally uses the anonymous role even on the server. Administration verifies the Auth user with getUser and checks membership. Mutations also check same origin, validate schemas and apply durable rate limits.

After migrations, import existing content into an EMPTY approved project using `npm run db:seed` with server environment variables set and WEBSITE_SEED_APPROVED=true. This imports application drafts and the initial public corporate settings; it refuses to overwrite existing content and rolls back the entire import on failure. Do not leave the seed flag enabled. Sign in at /admin, review each draft and publish it. Until published, imported applications are absent from public listings.

## Environment variables

| Variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_SITE_URL | Verified HTTPS canonical origin; also confirmation/callback host |
| SUPABASE_URL | Dedicated website project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public anonymous/publishable database key; RLS is mandatory |
| SUPABASE_SERVICE_ROLE_KEY | Server-only privileged key; never expose to browser |
| WEBSITE_FORMS_ENABLED | Explicit `true` enables eligible configured forms; default false |
| RESEND_API_KEY / EMAIL_FROM | Server-only mail credential and verified sender |
| BUSINESS_ENQUIRY_EMAIL | Confirmed business notification recipient |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY / TURNSTILE_SECRET_KEY | Widget key and server verification secret for the correct domain |
| RECRUITMENT_EMAIL / RECRUITMENT_RECIPIENT_CONFIRMED | Confirmed recruitment recipient and explicit `true` acknowledgment |
| RECRUITMENT_RETENTION_DAYS | Approved integer from 1 to 3650; no invented default |
| CV_SCANNER_URL / CV_SCANNER_SECRET | Approved HTTPS scan endpoint and strong shared callback credential |
| MAINTENANCE_SECRET | Strong server-only credential for scheduled cleanup/retries |
| ADMIN_LOCAL_PREVIEW | Only honoured with development NODE_ENV; prefer dev:admin script |
| WEBSITE_SEED_APPROVED | One-time import acknowledgment, not needed by runtime |

Configure secrets through deployment settings or untracked local environment files. The seed script reads process environment; it does not load .env.local automatically. No real values belong in source, documentation, screenshots or chat.

## Publication and media

The editor saves application drafts with expected revision. Publication locks the draft, checks revision, removes reviews without matching application/permission/published status, then atomically writes the public snapshot and version/audit records. Withdraw/archive removes the public snapshot. An archived application can be permanently deleted with confirmation and a revision check; deletion is refused if it has private submissions or subscriptions. Its content versions are removed and the deletion is audited. Handlers invalidate the root layout; configured public fetches are no-store. New slugs use dynamic route fallback.

Media uploads require administrator membership before parsing. Images are bounded to 10 MiB/40 megapixels, validated with Sharp, resized to at most 2400 pixels and re-encoded to WebP to remove metadata. SVG with scripts, events or external references is rejected; accepted SVG is rasterized, not served raw. Private object names are random UUIDs. /media/<uuid> authorizes published references or an administrator before issuing a 60-second signed redirect with no-store. Asset deletion refuses current draft/published references. Review historical assets manually before deletion because version snapshots are not a complete restore workflow.

Host body-size limits also apply to media uploads. For deployments with lower limits than the UI supports, add a signed private direct-upload/processing gateway or reduce the supported upload size before launch.

## Public forms and email

The browser checks /api/forms/status. Missing configuration keeps forms visibly unavailable; local validation never claims a submission was sent. Live POST handlers require matching origin, Zod validation, Turnstile verification for the configured hostname and durable per-email rate limiting. Product-specific requests must refer to a published application. Private records are written before notification. Email notifications contain a protected admin link and record ID, never CV attachments or enquiry bodies.

Subscriptions are normalized and unique by email/scope. Company updates and application launch interest have separate scopes. A 32-byte random confirmation token is hashed at rest and expires after 24 hours. Unsubscribe uses a separate hashed token. Email links open a confirmation page; only an explicit POST changes preferences, avoiding email link-scanner side effects. Failed confirmation delivery is recorded and asks the visitor to retry; notification delivery retries reuse the same queue item and idempotency key, with five attempts maximum. No marketing broadcast or campaign sender is implemented.

## CV scanner contract

Recruitment stays disabled without all recruitment configuration. The multipart handler validates PDF/DOCX metadata and size (5 MiB), PDF header/EOF or bounded DOCX ZIP directory structure; encrypted archives, macros, excessive entries and expanded sizes are rejected. This is structural validation, not a substitute for malware scanning. The object goes to private quarantine under a random name; the application stores a scan status and approved retention expiry.

The website POSTs to CV_SCANNER_URL with `Authorization: Bearer <CV_SCANNER_SECRET>` and JSON:

```json
{"applicationId":"submission-uuid","bucket":"recruitment-quarantine","path":"random-object.pdf","callback":"https://verified-origin/api/scanner/callback"}
```

The independently deployed scanner must retrieve the object using its approved restricted server identity, perform actual malware scanning, and POST `{ "applicationId": "submission-uuid", "status": "clean" }` (or infected/error) to the callback with the same authenticated bearer header. The website does not implement or provision a scanner. Terminal clean/infected results are not overwritten by sequential replays. Error/timeout remains quarantined; operators must retry or delete according to policy. A conditional status update prevents concurrent terminal callback overwrites; scanner provenance/version retention still requires staging hardening.

Only authenticated website administrators can request /api/admin/cv/<id>, and only clean, non-expired records produce a 60-second signed download. Access is audited. Recruitment notifications are sent only after clean scanning and confirmed recipient configuration.

A deployment host must accept the entire multipart request or use a separate private direct-upload flow. The application-level 5 MiB limit does not override host limits. Verify this before enabling recruitment.

## Maintenance and acceptance

After policy approval, configure an external scheduler to POST /api/maintenance with `Authorization: Bearer <MAINTENANCE_SECRET>`. It deletes expired CV objects before deleting their records, cleans expired rate-limit entries and retries pending notifications in bounded batches. No scheduler was created. Monitor failures and queue backlog; confirmation failures and scanner retries require operator handling.

Before enabling collection, test RLS through actual anonymous/authenticated Supabase clients; draft isolation; authenticated upload/save/publish/new slug/withdraw; unique slugs and revision conflicts; confirmation expiry/unsubscribe; clean/infected/error callbacks; signed URL expiry; delivery retry; malformed files; and retention failures. Use synthetic staging records. Approve non-recruitment retention, privacy notices and backup deletion handling as well. The local PGlite tests exercise the migrations, but cannot prove Supabase Auth, PostgREST, storage or deployment configuration.
