# Sprint 16A — Production Acceptance Blocker Closure

Date: 2026-08-23  
Production URL: `https://www.ayebsolutions.com`  
Starting revision: `ae15c349326e9b152cddbf84af7ea6bc9c600bde`  
Decision: **BLOCKED — production acceptance is not complete**

## Classification rules

- **PASS** — directly verified during this sprint.
- **FIXED** — a proven defect was corrected and reverified.
- **BLOCKED** — the check could not be completed because an external credential, browser connection, or required local tool is unavailable.
- **NOT APPLICABLE** — no change or test was appropriate for this blocker-only sprint.

## Evidence matrix

| Item                                       | Classification | Evidence                                                                                                                                                                                                                                                                                                                                                        | Remaining action                                                                                                                                                                                                                             |
| ------------------------------------------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local service-role variable discovery      | PASS           | `.env.local` and `.env.example` contain `SUPABASE_SERVICE_ROLE_KEY`. `.env.local` is ignored by Git and is not committed.                                                                                                                                                                                                                                       | None.                                                                                                                                                                                                                                        |
| Local service-role credential validity     | BLOCKED        | The local value was decoded in memory and identified as a legacy JWT whose role is `anon`. It is not a service-role or secret credential and cannot authorize privileged server operations.                                                                                                                                                                     | Replace the local value securely with the current project's `sb_secret_…` key, or its legacy `service_role` key, from Supabase Dashboard → Project Settings → API Keys. Never use the anon/publishable key and never commit the replacement. |
| Correct Supabase credential availability   | PASS           | The linked project API-key inventory contains a legacy `service_role` key and a modern secret key in addition to anon/publishable keys. Values were not copied into source or documentation.                                                                                                                                                                    | Use the modern secret key for new server configuration where supported.                                                                                                                                                                      |
| Service-role isolation                     | PASS           | References are limited to `src/lib/database/client.ts`, `src/lib/actions/contact.ts`, and the server environment parser. No Client Component contains a privileged variable name; no privileged variable is prefixed `NEXT_PUBLIC_`; no committed assignment was found.                                                                                         | None.                                                                                                                                                                                                                                        |
| Local Resend credential shape              | PASS           | The configured value has the expected Resend key shape. This is syntax evidence only, not authorization evidence.                                                                                                                                                                                                                                               | None.                                                                                                                                                                                                                                        |
| Local Resend authorization                 | BLOCKED        | A read-only Resend API request returned HTTP 401. The key is invalid, revoked, copied incorrectly, or belongs to an inaccessible account/project. The application cannot repair an external provider credential.                                                                                                                                                | Create or retrieve an active API key in the authorized Resend account, configure it as server-only `RESEND_API_KEY` locally and in every required Vercel environment, and verify the `EMAIL_FROM` domain/sender.                             |
| Contact email architecture                 | PASS           | Contact submission validates first, persists the lead through `ContactLeadsRepository`, attempts acknowledgement and internal notification independently with `Promise.allSettled`, records both attempts, and returns a truthful saved-but-email-unavailable success message when delivery fails. Database persistence is not rolled back by provider failure. | None.                                                                                                                                                                                                                                        |
| Current CRM email evidence                 | BLOCKED        | Production data contains two outgoing email-history records; both are failed and neither contains a provider/message ID. This is correct failure recording, but it is not delivery evidence. No unsolicited email was sent during this sprint.                                                                                                                  | Repeat one controlled contact submission only after a valid key and authorized recipient are available. Confirm two distinct provider IDs, two history records, no duplicates, and clean up the lead.                                        |
| Production inbox delivery                  | BLOCKED        | No valid provider credential and no authorized inbox session were available. Inbox receipt was not inferred from database state.                                                                                                                                                                                                                                | Verify both the customer acknowledgement and internal notification in authorized inboxes.                                                                                                                                                    |
| Browser runtime discovery                  | PASS           | The prescribed browser runtime initialized successfully and reported zero available browser connections after troubleshooting discovery.                                                                                                                                                                                                                        | None.                                                                                                                                                                                                                                        |
| Browser-driven CMS acceptance              | BLOCKED        | No actual browser session was available. No alternate browser automation surface was substituted and no HTTP test was misrepresented as interactive acceptance.                                                                                                                                                                                                 | Connect the in-app browser or an approved browser extension, authenticate, and exercise all listed admin modules end to end.                                                                                                                 |
| Authenticated server-rendered admin routes | PASS           | A real production administrator session returned HTTP 200 and exactly one H1 for Dashboard, Site Settings, Contact Leads, CRM Analytics, Blog, Team, Founder, Portfolio, Testimonials, and Media.                                                                                                                                                               | Interactive create/edit/publish/archive/media flows remain separately BLOCKED.                                                                                                                                                               |
| Guest admin protection                     | PASS           | An unauthenticated `/admin` request returned a 307 redirect to `/admin/login` with the intended return path.                                                                                                                                                                                                                                                    | None.                                                                                                                                                                                                                                        |
| Public server-rendered routes              | PASS           | Home, About, Team, Services, Portfolio, Blog, Contact, and Search returned HTTP 200 with exactly one H1. Sitemap, sitemap index, RSS, and robots returned HTTP 200.                                                                                                                                                                                             | Browser visual/hydration acceptance remains BLOCKED.                                                                                                                                                                                         |
| Native PostgreSQL tools                    | BLOCKED        | Neither `pg_dump` nor `psql` is installed.                                                                                                                                                                                                                                                                                                                      | Provide an approved PostgreSQL client installation if an independent dump is required.                                                                                                                                                       |
| Docker-assisted schema dump                | BLOCKED        | Docker CLI is present, but the daemon is unavailable and Docker Desktop is not installed at the standard location. No unrelated infrastructure was installed.                                                                                                                                                                                                   | Start/provide an approved Docker daemon or install approved PostgreSQL client tooling.                                                                                                                                                       |
| Independent schema-drift comparison        | BLOCKED        | Without `pg_dump` or an operational Docker daemon, an independent production schema dump could not be produced.                                                                                                                                                                                                                                                 | Compare a schema-only linked dump against a fresh migration replay once tooling is available.                                                                                                                                                |
| Linked migration state                     | PASS           | `supabase db push --linked --dry-run` reports `upToDate: true` with no migrations, seeds, or roles pending. All 28 local and remote migration versions match.                                                                                                                                                                                                   | None.                                                                                                                                                                                                                                        |
| Linked database lint                       | PASS           | `supabase db lint --linked --level warning` returned no schema errors.                                                                                                                                                                                                                                                                                          | None.                                                                                                                                                                                                                                        |
| Categories, Tags, and Users                | NOT APPLICABLE | Explicitly excluded. No routes, schema, UI, or feature work was added.                                                                                                                                                                                                                                                                                          | Future feature sprint only if separately authorized.                                                                                                                                                                                         |
| Application behavior changes               | NOT APPLICABLE | No application defect attributable to these external blockers was found, so completed authentication, RLS, CMS, email, and provider architecture was not rewritten.                                                                                                                                                                                             | None.                                                                                                                                                                                                                                        |

## Supabase credential conclusion

The wrong local key is a configuration problem, not an application authorization defect. The linked Supabase project exposes an approved modern secret key and a legacy service-role key, but secret material must be transferred through the operator's secure environment-management path. The correct value belongs only in ignored local environment configuration and protected Vercel server environments. It must never appear in Git, terminal transcripts, browser bundles, API responses, or `NEXT_PUBLIC_*` variables.

No local secret file was rewritten in this sprint because doing so through the available file-editing channel would expose the value in an auditable patch. The exact operator action is:

1. Open the current Supabase project in Supabase Dashboard.
2. Navigate to Project Settings → API Keys.
3. Copy the active secret key (preferred) or legacy `service_role` key through a secure secret-management channel.
4. Replace only `SUPABASE_SERVICE_ROLE_KEY` in ignored `.env.local` and the corresponding protected Vercel environments.
5. Restart local processes and redeploy before repeating privileged acceptance.

## Resend conclusion

The local credential reaches Resend but is rejected with HTTP 401. The failure occurs before message creation, so there is no provider message ID and no basis for claiming delivery. Existing architecture behaves correctly: the lead is durable, each failed attempt is recorded, the user receives accurate guidance, and duplicate sends are not introduced.

Required external setup:

1. In the authorized Resend account, create or retrieve an active API key.
2. Verify the configured sender/domain and DNS status.
3. Store `RESEND_API_KEY` and `EMAIL_FROM` only as server secrets locally and in Vercel Production/Preview as required.
4. Use one authorized customer test address and the configured internal recipient.
5. Confirm the provider accepts exactly two messages, both history rows contain provider IDs, and both inboxes receive one message each.
6. Remove the controlled lead according to the existing cleanup policy.

## Schema-drift conclusion

The independent comparison remains blocked by tooling. This does not invalidate the existing positive evidence: linked migration dry-run is empty, all 28 migration versions align, database lint is clean, and STABILIZATION-1 replayed the complete migration history on a fresh database. It does mean an independent catalog dump covering tables, columns, types, enums, constraints, indexes, foreign keys, functions, triggers, RLS, and policies was not produced in this sprint.

During the tooling probe, the Supabase CLI's database-dump dry-run emitted a transient CLI login credential in terminal output. It was not copied into this report, persisted in the repository, or committed. Future dump attempts must avoid `--dry-run` output in shared transcripts and should use an approved local `pg_dump` execution path.

## Security audit

- No committed secret assignments were found.
- `.env.local` is ignored by `.gitignore`.
- No privileged secret is exposed under a `NEXT_PUBLIC_*` name.
- No Client Component references service-role, Resend, Cloudinary secret, or database URL variables.
- Cloudinary and Resend helpers are guarded by `server-only`.
- Service-role database construction and contact hashing remain server-side.
- No authentication, RLS, middleware, repository, schema, or provider architecture was weakened.

## Final health verification

| Check                     | Classification | Evidence                                                                                                                                                                        |
| ------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`            | PASS           | ESLint completed with zero warnings and zero errors.                                                                                                                            |
| `npm run typecheck`       | PASS           | Strict TypeScript completed with no emitted output and no errors.                                                                                                               |
| `npm run build`           | PASS           | Next.js production compilation completed and generated all 33 routes.                                                                                                           |
| `git diff --check`        | PASS           | No whitespace errors were reported.                                                                                                                                             |
| Forbidden source patterns | PASS           | Application and migration source contain zero `TODO`, `FIXME`, `console.log`, or explicit `any` matches under the acceptance scan.                                              |
| Production deployment     | PASS           | GitHub-triggered Vercel Production deployment reported `READY`, owned the production aliases, and its Git SHA matched both local `HEAD` and `origin/main` at verification time. |
| Working tree              | PASS           | No uncommitted files remained after the required report was committed.                                                                                                          |

## Acceptance decision

### Blockers closed

- The precise local Supabase key type was proven rather than inferred.
- Correct project-side credential types and server-only source boundaries were verified.
- The Resend failure was localized to provider authorization, while persistence/failure-history behavior was verified.
- Browser availability was conclusively tested and classified.
- Every possible HTTP/server-rendered production route check was repeated successfully.
- Migration parity and linked database lint were reconfirmed.

### Blockers remaining

- Secure replacement of the invalid local service-role credential.
- Valid Resend credential and verified sending domain.
- Controlled production provider and inbox delivery.
- Browser-driven CMS, hydration, keyboard, focus, responsive, dark-mode, and reduced-motion acceptance.
- Independent schema dump/diff using `pg_dump` or an operational Docker daemon.

Production is therefore **not fully accepted**. The remaining blockers are external credentials and tooling, not justification for unrelated application feature work.

## Recommended next feature sprint

Do not begin a feature sprint until an operator completes the credential and tooling prerequisites and a short acceptance rerun closes the remaining BLOCKED rows. After production acceptance is genuinely complete, roadmap owners may select the next documented feature sprint; Categories, Tags, and Users must not be inferred from this closure work.
