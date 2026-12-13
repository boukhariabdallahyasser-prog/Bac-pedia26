# Supabase replacement plan

## Operational decision — 2026-12-11

**Do not replace Supabase at this time.** The existing production project `vgioqexpyvwmxwtuntaa` was restored and now reports `ACTIVE_HEALTHY`. Read-only verification succeeded against its live database and confirmed:

- 18 Auth users, all 18 email-confirmed.
- 18 student profiles and 18 student progress records.
- 5 collaborator applications.
- 1 existing `platform_roles` admin assignment.
- The private `bac-resource-pdfs` bucket is present; it contained no Storage objects at the time of inspection.
- All inspected application tables have RLS enabled; Supabase's health advisor returned no health findings. The security advisor reported leaked-password protection disabled, which remains a security follow-up.

**Supabase remains the production source of truth.** Keep the existing client configuration, user identities, database and Storage bucket. Do not switch runtime traffic to Neon, do not import or recreate users, and do not delete or pause Supabase. The Neon project is an empty development sandbox and is not a production replacement.

This PR stays Draft as a migration research record only. It must not be merged or used for a cutover unless a future decision is made after encrypted backups, a full inventory, working Cloudflare/Vercel deployment access, and end-to-end authentication/data/storage/AI acceptance tests.

The user-facing connection error was consistent with the project's paused state. After restoration, the project became healthy and its Auth service started. The frontend URL and publishable key were also verified to match the restored Supabase project.

## Status


- Planning branch: `migration/replace-supabase`
- Production status: **unchanged**
- Current production deployment: Cloudflare Workers is the repository's configured deployment target; the Cloudflare GitHub deploy workflow still lacks verified credentials.
- Existing Supabase project: `vgioqexpyvwmxwtuntaa` was reported as `INACTIVE` during the deployment audit. Its live schema, Auth users and Storage inventory remain uninspected because the project is paused/unavailable.
- Development replacement: Neon project `bac-pedia26-dev` is provisioned on the Free plan in `aws-eu-central-1`; PostgreSQL 17.12, branch `development`, database `bacpedia26`.
- Managed Better Auth and the Neon Data API are enabled for development. The private `bac-resource-pdfs` bucket exists but is empty.
- Development schema currently has 28 tables and 50 public RLS policies; all 19 application tables checked and the Neon Auth user table have zero rows.
- The `contributor_reputation` view has been restored via a prepared, tested Neon migration.
- No Supabase rows, Auth users, sessions, or storage objects have been imported. No production deployment or Cloudflare secret has been changed.
- This document tracks preparation and implementation status; it is not evidence of a completed application migration.

## Target architecture

| Responsibility | Target | Notes |
|---|---|---|
| Static site and API | Existing Cloudflare Worker | Keep the current Worker and static-asset hosting model. |
| Relational database | Neon PostgreSQL | Retain PostgreSQL to minimize SQL and data-model changes. |
| Authentication | Neon Managed Better Auth | Email/password and managed sessions; the Neon Supabase-migration guide states that existing Supabase password hashes cannot be imported because the hashing algorithms differ. Plan a secure password-reset/re-registration flow. |
| Private PDF storage | Cloudflare R2 | Private bucket; files are served only through authenticated Worker routes or short-lived signed URLs. |
| AI inference | Existing Deploy.com integration | Keep unchanged in the first migration; move authentication and quota enforcement to the new backend. |
| Database connectivity | Cloudflare Hyperdrive | Connect the Worker to Neon using the supported PostgreSQL driver. |

All database access must move behind the Worker API. The browser must not receive a database connection string, database password, Better Auth secret, AI provider key, or privileged database credential.

## Confirmed Supabase usage in the repository

The Supabase dependency is not limited to a single authentication call. The application currently uses:

- Email/password sign-up and sign-in, session restore, sign-out, account recovery, password changes, and auth-state events.
- User profile and last-activity data.
- Student progress snapshots.
- Student resource bookmarks.
- Flashcard decks and cards.
- Contributor applications and resource submissions.
- Contributor drafts, versions, feedback and reputation.
- Resource reviews, verification records and moderation audit entries.
- Admin notifications and platform roles.
- Curriculum units.
- Private PDF uploads and signed downloads in the `bac-resource-pdfs` Storage bucket.
- An atomic daily AI quota RPC.

The SQL files describe these tables (some are introduced by later migration files):

`student_profiles`, `student_progress`, `ai_usage_daily`, `student_resource_bookmarks`, `collaborator_applications`, `collaborator_resources`, `flashcard_decks`, `flashcard_cards`, `admin_notifications`, `contributor_drafts`, `contributor_resource_versions`, `contributor_private_feedback`, `contributor_reputation`, `resource_reviews`, `resource_pdf_attachments`, `resource_verifications`, `bac_curriculum_units`, `moderation_audit`, `platform_roles`, and `bac_private.owner_activation`.

The existing browser code also calls database RPCs for quota consumption, owner activation, contributor resubmission, moderation and admin editing. These operations must become explicit server-side application services. They must not be replaced by unrestricted generic SQL endpoints.

## Migration decisions and security rules

1. **Preserve identities.** Keep each existing user's UUID as the primary identifier wherever possible so existing rows that refer to a user retain their ownership relationships.
2. **Do not copy old sessions.** Sessions and refresh tokens from Supabase are provider-specific. Users should sign in again after cutover; this does not require deleting their accounts.
3. **Do not promise password portability.** Neon Managed Better Auth's current Supabase migration guide states that existing password-based users cannot migrate because the password hashing algorithms differ. Do not copy Supabase password hashes into Neon Auth or ask users to disclose passwords. Plan a secure password-reset/re-registration flow and test whether existing user UUIDs can be preserved independently of credentials.
4. **Keep authorization server-side.** Every API route must authenticate the session and authorize the requested action. Admin and contributor privileges must be read from protected database records, never trusted from browser fields, local storage or user-editable signup metadata.
5. **Keep database defense in depth.** Translate owner-scoped and admin-only access rules into PostgreSQL constraints/policies and server-side checks. Use a least-privilege Worker database role; do not use an owner or superuser connection for routine application requests.
6. **Keep PDFs private.** Copy each existing object to a private R2 bucket, preserve the storage-path-to-resource mapping, and authorize every download. Do not silently turn private files into public URLs.
7. **Keep AI quotas atomic.** Replace `consume_ai_quota` with a database transaction/function that admits at most 30 requests per user per UTC day, matching current behavior. The client must never be able to alter its own quota counter.
8. **Avoid a big-bang rewrite.** Introduce an application API layer and migrate one feature group at a time. Retire the Supabase SDK only after all call sites have moved and automated checks prove no Supabase URL, key, SDK or API call remains in the runtime.

## Important inconsistencies to resolve

- `supabase/SETUP.md` instructs the operator to turn email confirmation off, while the student authentication code and Worker reject accounts without `email_confirmed_at`. The README describes email confirmation differently. The new authentication policy must be decided and tested before launch.
- Both `cloudflare/worker.js` and the fallback `api/ai.js` verify Supabase sessions and call the Supabase quota RPC. The duplicate Vercel function must be retired or migrated too; otherwise it remains a hidden dependency.
- `auth-config.js` is copied to the public build by Vite and contains the current Supabase project URL and publishable key. It must be removed from the build only after the new client and Worker have passed acceptance tests.
- The current repository contains more than the four core tables in `supabase/schema.sql`; later SQL files add moderation, contributor workflows, notifications, curriculum, file attachments and role management. A migration must account for all of them.
- Supabase Realtime publication setup exists for admin notifications. Confirm whether a live subscription is still used by the UI. If not needed, use authenticated polling for the first release; do not add a new realtime system without a demonstrated requirement.

## Safe execution sequence

### Phase 0 — Inventory and backup

- Restore the existing Supabase project only when required to access its data, and only after the owner has approved any displayed cost or billing impact.
- Read the actual live schema, migration history, Auth user metadata and Storage inventory. Repository SQL files are not proof that every file was applied to production.
- Export a database backup and an object-storage inventory. Keep both immutable and encrypted.
- Record row counts, primary/foreign-key relationships, role assignments, profile ownership, and PDF object sizes/checksums.
- Do not run destructive SQL, reset the old database, or delete the old project.

### Phase 1 — Build the replacement in isolation

- Create a Neon development branch/database, not the production database.
- Configure Better Auth with email/password, secure cookies, allowed origins, email verification and password recovery.
- Run the Better Auth schema in its own schema or otherwise clearly namespaced tables; do not let auth migrations modify the application's existing tables.
- Create a private R2 bucket and test authenticated upload, read, replacement and deletion.
- Configure Hyperdrive and a least-privilege database role.
- Build authenticated Worker routes for profiles, progress, bookmarks, flashcards, contributor flows, moderation, curriculum, PDF access and AI quota.
- Keep the existing production Worker and Supabase project untouched during this phase.

### Phase 2 — Prove migration compatibility

- Test import into a disposable Neon database using anonymized data.
- Verify user UUID preservation, foreign keys, timestamps, JSON progress payloads, unique constraints, indexes and admin/contributor role behavior.
- Treat existing password hashes as non-portable unless Neon publishes a supported import path. Test a secure account-recovery/re-registration flow with a small consenting cohort; separately validate whether user UUIDs can be preserved without importing passwords.
- Copy PDFs to R2 and compare inventory counts and checksums.
- Test that student A cannot read or mutate student B's data, a contributor cannot perform admin actions, and only the designated owner can use admin routes.
- Run all existing repository tests, plus API integration tests against Neon/R2/Better Auth.

### Phase 3 — Controlled cutover

- Announce a short write-freeze window and take a final database and storage delta backup.
- Apply the final delta to Neon and R2; compare counts and checksums again.
- Update Cloudflare secrets/bindings and deploy the new Worker only after acceptance tests pass.
- Test registration, sign-in, sign-out, password recovery, verified-email rules, role access, progress sync, bookmarks, flashcards, contributor review, PDF downloads and AI quota with separate test accounts.
- Monitor errors and database/storage usage. Keep the old Supabase project and backups available during the agreed rollback period.
- Roll back Worker configuration and restore the previous data path if critical checks fail.

### Phase 4 — Remove Supabase

Only after the new system has passed production acceptance and the rollback period has ended:

- Remove `@supabase/supabase-js`, `auth-config.js` and the Vite copy rule.
- Remove Supabase calls from `cloudflare/worker.js`, `api/ai.js` and all browser scripts.
- Move historical SQL and setup notes into a clearly marked migration archive or remove them only after the replacement schema is documented and backed up.
- Remove Supabase secrets, URLs and dashboard instructions from active deployment configuration.
- Delete or close the old Supabase project only after a separate final data-retention check and explicit owner confirmation.

## Acceptance criteria

The migration is not complete until all of the following are true:

- No Supabase SDK, URL, publishable key, API call, Auth dependency, Storage dependency or RPC remains in runtime code.
- All previously supported student, contributor and admin workflows work against the replacement.
- Existing users retain their user IDs and all verified account/profile/progress/resource data.
- Password continuity is proven or a secure reset process has been delivered.
- PDF files remain private and every stored attachment resolves to the correct file.
- Quota enforcement remains atomic and capped at 30 requests per UTC day.
- Cross-user, contributor and admin authorization tests pass.
- CI, build, Worker preview and authenticated end-to-end tests pass.
- Production rollback remains possible until the owner approves final retirement of Supabase.

## Official integration references

- [Cloudflare: Neon integration](https://developers.cloudflare.com/workers/databases/third-party-integrations/neon/)
- [Cloudflare: Hyperdrive](https://developers.cloudflare.com/hyperdrive/)
- [Cloudflare: PostgreSQL drivers supported by Hyperdrive](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/)
- [Neon: Migrate from Supabase (including password-hash limitation)](https://neon.com/docs/auth/migrate/from-supabase)
- [Neon: Managed Better Auth and Data API SDK](https://neon.com/docs/reference/javascript-sdk)
- [Neon: Cloudflare Workers integration](https://neon.com/docs/guides/cloudflare-workers)
