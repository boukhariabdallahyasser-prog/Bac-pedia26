# Neon development environment status

> **Operational update — 2026-12-11:** The original Supabase production project has been restored and now reports `ACTIVE_HEALTHY`. Its production inventory contains 18 Auth users (all 18 email-confirmed), 18 student profiles, 18 progress records, 5 collaborator applications, 1 admin role, and a private `bac-resource-pdfs` bucket. No Storage objects were present at the time of the check. Supabase remains the production source of truth. Neon remains an empty development sandbox; do not import, cut over, or merge this migration plan until a new decision is made after a verified backup and end-to-end replacement tests.

Last verified: 2026-12-11. This is a development environment only.

## Provisioned resources

- Neon organization: `ENZOROI` (Free plan).
- Project: `bac-pedia26-dev`.
- Project ID: `cold-firefly-85655013`.
- Region: `aws-eu-central-1` (AWS EU Central 1).
- PostgreSQL: 17.12.
- Default branch: `development` (`br-late-firefly-bgs7ujxx`).
- Database: `bacpedia26`.
- Neon Managed Better Auth is enabled in schema `neon_auth`.
- Email/password signup and sign-in are enabled. Email verification is currently disabled, matching the existing `supabase/SETUP.md` instruction to disable confirmation; the legacy Worker currently expects verified email and must be reconciled before AI cutover.
- Auth shared SMTP sender is `auth@mail.myneon.app`; this is suitable for development only until the production email-delivery requirements are reviewed.
- Trusted auth origins: the current Workers production hostname and the Vercel fallback hostname. Localhost is pre-authorized by Neon.
- Neon Data API is active, validates Managed Better Auth tokens, exposes only `public`, disables OpenAPI, and allows only localhost:5173 plus the two known app origins through CORS.
- Private object-storage bucket `bac-resource-pdfs` exists in the same region. It currently contains zero objects.
- The development database contains the application tables and functions, Better Auth tables, 50 public RLS policies, and the private admin-activation table.

## Verified database facts

- The connection query succeeded against PostgreSQL 17.12.
- There are 28 tables across `public`, `neon_auth`, and `bac_private`.
- All 19 application tables checked currently have zero rows.
- `neon_auth.user` currently has zero users.
- The PDF bucket currently has no objects.
- The `contributor_reputation` view was absent from the cloned database even though repository SQL defines it. It has now been created through a prepared Neon migration: the migration was tested on an isolated temporary branch, verified there, applied to `development`, and the temporary branch was removed.
- The database has no `anon` role, so the view migration grants access only to `authenticated` and revokes PUBLIC access.

## Security posture and open verification

- Existing public-table RLS policies and authenticated grants are present. They have not yet been proven with real Managed Better Auth JWTs and separate student/contributor/admin accounts.
- The single-admin role table is empty. Do not create or assign an administrator automatically; owner identity must be verified before an admin grant is introduced.
- Email verification is disabled in current Neon Auth settings. Decide whether to keep the old app's no-confirmation signup behavior or require verified addresses, then update the AI Worker policy consistently.
- The shared Neon SMTP sender must not be assumed production-ready.
- Data API authorization relies on PostgreSQL grants and RLS. Do not expose extra schemas or add anonymous grants.
- The existing Supabase private PDF storage workflow has not yet been copied. The Neon bucket is private and empty; no files have been transferred. Runtime storage integration is not chosen yet: Cloudflare R2 keeps the existing Worker architecture simple, while Neon Object Storage would require branch-scoped S3 credentials to be stored as Worker secrets.
- No Supabase database, Auth user, or Storage object has been imported. Password hashes and sessions have not been migrated.
- No Cloudflare Worker binding, production secret, GitHub Actions secret, production DNS, or live deployment has been changed.

## Remaining implementation phases

1. Replace the browser Supabase client with Neon's Supabase-compatible Managed Better Auth/Data API SDK, retaining current call shapes only after API compatibility tests. Neon documents that Supabase password hashes cannot be migrated to Managed Better Auth; a safe account recovery/re-registration path is required.
2. Replace Supabase Storage calls with a private object-storage flow. Test signed upload/download, MIME/size limits, authorization, and resource-to-object mapping.
3. Move AI session verification and the 30-per-UTC-day atomic quota check to the Worker/Neon backend. Keep Deploy.com inference unchanged initially.
4. Add integration tests for sign-up, sign-in, refresh, sign-out, password recovery, RLS isolation, contributor review, admin-only operations, PDF access, and quota boundaries.
5. Restore the old Supabase project only after confirming any billing implications; take encrypted database/Auth/Storage backups and compare actual production inventory with the repository schema.
6. Import anonymized test data, validate identity and foreign-key compatibility, then plan the final production data delta and rollback.
7. Cut over only after acceptance tests and Cloudflare deployment credentials are ready. Keep Supabase available throughout the rollback period.

## Links

- Neon project: https://console.neon.tech/app/projects/cold-firefly-85655013
- Development branch: https://console.neon.tech/app/projects/cold-firefly-85655013/branches/br-late-firefly-bgs7ujxx
- Auth API reference: https://ep-cool-morning-bg1ujxz6.neonauth.c-9.eu-central-1.aws.neon.tech/bacpedia26/auth/reference
