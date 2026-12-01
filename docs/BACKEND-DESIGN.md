# Phase 2 design — not implemented or connected

Keep public products as validated static content. Introduce server-only service modules and route handlers for `/api/subscribe`, `/api/interest`, `/api/contact`, `/api/careers/apply`, confirmation and unsubscribe. Frontend previews must be replaced with verified server workflows before accepting data.

## Data and authorization

Create reviewed migrations in `supabase/migrations` for subscribers, product_interest, business_enquiries, career_applications and email_logs. Use the fields in the original brief, normalized email uniqueness, product/email uniqueness, state constraints, foreign keys where appropriate and expiry indexes. Enable RLS on every table with no anonymous read/write/update/delete policies. Server-only privileged operations validate all inputs. Service role keys never reach client bundles. Use a separate website project unless shared isolation is explicitly reviewed.

## Request and notification pipeline

Bound body sizes; validate origin, Turnstile and durable rate limits; validate and normalize with shared Zod schemas; reject header injection and unknown/hidden product IDs. Write a durable record first, then enqueue a notification with retry and idempotency. Public responses expose no internal errors and do not enumerate subscribers. Logs use record IDs/statuses, not message bodies or personal data.

General marketing and product launch interest have separate consent records. Confirmation/unsubscribe tokens must be cryptographically random, hashed at rest, scoped and expiry-limited. Record consent version/timestamp and subscription state. Make confirmation and unsubscribe idempotent. Never send campaigns from development.

## CV quarantine and scanning

1. Validate size ≤5 MB, filename extension, MIME, signature and full structure server-side. DOCX requires bounded ZIP parsing and expected OOXML entries, not just ZIP magic; reject archive bombs/encrypted or malformed payloads as appropriate.
2. Generate a random object ID. Store in a private quarantine bucket with no public policies; never use supplied filenames as paths.
3. Persist application with `cv_scan_status=pending`, retention expiry and private object reference. No recruiter URL or attachment at this stage.
4. A restricted scanning worker retrieves the object, scans with an approved malware service and records scanner/version/result. Authenticate callbacks. Errors/timeouts remain quarantined and inaccessible.
5. Only clean results move to recruiter-accessible private storage or receive access authorization. Infected files stay inaccessible and follow the approved deletion policy.
6. Authenticated recruiters with explicit roles request short-lived signed URLs only after server-side authorization and clean-scan checks. Audit access. Notification emails contain a protected review link, never a CV attachment.

The recruitment placeholder mailbox must be confirmed before notifications are enabled. An unconfirmed address must fail closed.

## Retention and deletion

The founder must approve retention durations; do not invent a company policy. Store an explicit expiry per application. A scheduled server task selects expired records, deletes quarantined/clean objects, then removes or anonymizes related records according to the approved policy. Retry failures safely and log non-personal audit identifiers. Document rights requests, backups, processor deletion and recovery windows before launch.

## Required tests

Mock Supabase/Resend/Turnstile/scanner. Cover duplicate/parallel submission, rollback/outbox retry, invalid consent, expired/replayed tokens, unsubscribe, missing secrets, public RLS denial, authorization bypass, file bombs/signature mismatch, scanner unavailable/infected/clean states, signed URL expiry and retention failures. No real candidate records or emails in tests.
