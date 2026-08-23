# Project Roadmap Audit

## Audit basis

This is a read-only roadmap reconstruction from the repository at commit `fe005365f65a6d0299d266aa70e8ef9ca3ddb851`. The audit inspected all 100 files in `docs/`, the 73 App Router files, feature-module inventory, all 29 forward migrations, the current Admin route surface, branches/tags, and Git history. `docs/PROJECT_OVERVIEW.md`, which was named as a desired source, does not exist.

Completion means that a completion report exists and/or Git records the corresponding implementation. It does not mean every historical implementation remains active: later cleanup or replacement work is called out explicitly. A missing route or unchecked legacy checkbox is not treated as an approved future sprint.

## Completed Sprints

### Foundation and public-site delivery

| Sprint                      | Delivered scope                                                                                              | Evidence                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Sprint 1                    | Project foundation                                                                                           | Git commit `a5bdb1f`; no dedicated completion report                                                               |
| Sprints 2–3                 | Design system and global shell foundations                                                                   | `SPRINT_2_COMPLETION.md`, `SPRINT_3_COMPLETION.md`; reports were last incorporated with Sprint 4A commit `f316096` |
| Sprints 4A–4I               | Homepage hero, trust, services, portfolio preview, AI showcase, process, industries, FAQ, and final CTA      | Nine completion reports; implementation commits from `f316096` through the Sprint 5A transition                    |
| Sprints 5A–5G               | Services index and six original service-detail experiences                                                   | Seven completion reports; commits `f5c5f31` through `cf60eab`                                                      |
| Sprints 6A–6F               | Portfolio index/details, About, Contact, Blog index/details                                                  | Six completion reports; commits `ae30ded` through `b30acf3`                                                        |
| Sprints 11A–11F             | Premium Home, Portfolio, Blog, About, Contact, and Testimonials presentations                                | Six completion reports; commits `e1688c0` through `3fe9c74`                                                        |
| Sprints 12A, 12A.1, 12B–12D | Solutions, navigation repair, reusable service details, design-system polish, and production-readiness audit | Completion reports and commits `cf750b5`, `9ab5fda`/`3f8f6c8`, `455d9a9`, `d41ee75`, `06a7eb7`                     |

### Admin, CMS, and dynamic public delivery

| Sprint          | Delivered scope                                                                                                                                    | Evidence                                                                                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sprints 7A–7H   | Static Admin shell and Portfolio, Blog, Services, Testimonials, Media, Contact Leads, and Settings previews                                        | Eight completion reports; commits `e3f252b` through `49c5acf`                                                                                                          |
| Sprint 8A       | Supabase authentication foundation                                                                                                                 | `SPRINT_8A_COMPLETION.md`; commit `9d7e071`                                                                                                                            |
| Sprint 8B       | Supabase database, repository, validation, seed, and RLS foundation                                                                                | `SPRINT_8B_COMPLETION.md`; commit `11eed50`                                                                                                                            |
| Sprints 8C–8H   | Real Portfolio, Blog, Services, Testimonials, Media, and Contact Leads integrations                                                                | Six completion reports; commits `790e8eb` through `4849645` (some historical commit subjects are mislabeled, but the reports and resulting modules establish delivery) |
| Sprints 9A–9F   | Dynamic public Portfolio, Blog, Services, Homepage, Testimonials, and production Contact workflow                                                  | Six completion reports; commits `8fab467` through `35493a9`                                                                                                            |
| Sprint 10A      | Cloudinary Media Library integration across public rendering and SEO                                                                               | `SPRINT_10A_COMPLETION.md`; commit `950d8ad`                                                                                                                           |
| Sprint 10B      | Initial global search, XML discovery, analytics preparation, and performance/accessibility layer                                                   | `SPRINT_10B_COMPLETION.md`; later search work was superseded and hardened by Sprint 16B                                                                                |
| Sprints 13A–13D | Team CMS, public Team page, Founder singleton CMS, and canonical Global Site Settings CMS                                                          | Four completion reports; commits `ed1c879`, `5f70a36`, `33cae57`, `0b76f14`                                                                                            |
| Sprints 14A–14C | Contact Leads CRM, email center, and analytics dashboard                                                                                           | Three completion reports; commits `3f68821` and `70551de`; 14B and 14C documentation landed together in the 14C commit                                                 |
| Sprints 15A–15B | Premium Blog CMS and published-only public Blog                                                                                                    | Completion reports; commits `1ca196a` and `fba0b72`                                                                                                                    |
| Sprint 16B      | Typed, public-only Global Search and Discovery across Blog, Portfolio, Services, Team, Founder, and Testimonials; cache invalidation; News sitemap | `SPRINT_16B_AUDIT.md`, `SPRINT_16B_COMPLETION.md`; commit `fe00536`                                                                                                    |

### Cleanup, infrastructure, and stabilization work

| Workstream                    | Delivered scope                                                                                                                                           | Evidence                                                                                                                          |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Cleanup CP1–CP4               | Static-shell restoration, static marketing restoration, removal of the then-current Settings implementation, and dead-code/admin Services cleanup         | Four CP completion reports; commits `89390e3` through `2d176ac`. Site Settings was later deliberately reintroduced by Sprint 13D. |
| INFRA-1                       | Supabase/environment/deployment infrastructure audit and setup documentation                                                                              | `INFRASTRUCTURE_AUDIT.md` and related setup guides; commit `a3a05ef`                                                              |
| Authentication root-cause fix | Restored role authority to active `public.profiles` rows rather than JWT metadata                                                                         | `AUTH_AUDIT.md`, `ROOT_CAUSE.md`, `AUTH_FIX.md`; commit `cc2d391`                                                                 |
| STABILIZATION-1               | Migration reconstruction, clean-project replay, feature/security audits, and release-candidate documentation                                              | Stabilization/database/migration/feature reports; commits `58a53e5` and `6231be8`                                                 |
| STABILIZATION-2               | Production acceptance verification and Server Action export correction                                                                                    | `FINAL_PRODUCTION_ACCEPTANCE.md`; commits `72bbe41` and `ae15c34`                                                                 |
| Sprint 16A blocker closure    | Credential/tooling investigation and evidence update; this is an acceptance-blocker workstream, not a documented product-feature Sprint 16A specification | `SPRINT_16A_BLOCKER_CLOSURE.md`; commits `867e187` and `edfd20b`                                                                  |

## Partially Completed Work

These items have an implemented foundation but a documented, bounded remainder. They are not automatically the next sprint.

1. **Categories administration:** `categories` exists in migrations, seed data, Blog/Portfolio repository queries, filters, and Blog authoring. There is no standalone `/admin/categories` route. Reports classify this as a gap that requires separate product authorization.
2. **Tags administration:** `tags`, `article_tags`, and `project_tags` exist, and public/admin Blog and Portfolio consume tags. There is no standalone `/admin/tags` route or separately authorized Tags management workflow.
3. **Users administration:** Supabase Auth, `public.profiles`, active status, Admin/Editor/Viewer roles, profile-trigger creation, permission helpers, and RLS are implemented. There is no `/admin/users` product surface. Creating it was explicitly excluded from stabilization work.
4. **Inbound CRM email:** the CRM timeline/schema is future-ready for incoming records, but `architecture.md` states that no inbound webhook transport is implemented or claimed.
5. **Production acceptance evidence:** repository documents still mark real Resend delivery/inbox confirmation, interactive browser CRUD/accessibility checks, and an independent catalog-level schema-drift comparison as blocked by credentials/tooling. Later conversation context says production was manually tested, but no source-controlled report closes these rows.
6. **Continuous integration:** `PRODUCTION_DEPLOYMENT.md` specifies a recommended GitHub Actions validation job, but INFRA-1 deliberately documented rather than implemented it.
7. **Founder rich text:** the Founder CMS uses a safe structured-text convention. Its completion report says a portable rich-text model may be considered only in a separately assigned future sprint.

The historical Services CMS is not classified as partially completed. CP4 intentionally removed its Admin route and mutation surface while retaining static public Services and the narrow published repository projection needed by discovery/media. Recreating Services administration would therefore require an explicit new requirement.

## Explicitly Planned Future Work

The following ideas are explicitly named, but none has a sprint number, acceptance contract, or authorization to implement:

- From `PRD.md` Volume 12: Client portal, billing, subscription plans, AI chatbot, ticketing, proposal generator, customer dashboard, knowledge base, automation marketplace, and SaaS products.
- From `PRODUCTION_DEPLOYMENT.md`/INFRA-1: GitHub Actions for lint, typecheck, and build using a non-production Supabase environment.
- From CRM architecture: inbound email webhook transport.
- From Founder completion: an optional portable rich-text document model.
- From release and stabilization reports: a future product decision and separate scope for Categories, Tags, and Users admin pages.

These are roadmap candidates only. The repository provides no priority, sequencing, complete requirements, or evidence that any one is Sprint 16C.

## Intentionally Excluded Work

- `/admin/categories`, `/admin/tags`, and `/admin/users` were explicitly excluded from stabilization and blocker-closure work. Their absence must not be converted into Sprint 16C without a formal specification.
- Auth users must not be fabricated or seeded; production administrator provisioning is an operator-controlled Auth task.
- Supabase Storage is intentionally not the media authority. Cloudinary plus `media_library` remains canonical.
- The old JWT `app_metadata` role model must not return; active `public.profiles.role` is authoritative.
- Public CRM/contact-lead/internal-note indexing is prohibited by the Sprint 16B search boundary.
- Search history is intentionally session-local and is not a database feature.
- An empty News sitemap is intentional when no eligible published News article exists.
- Careers, Guides, duplicate Case Studies, `/process`, and separate Solutions subpages were intentionally not created; navigation resolves to existing destinations/anchors.
- A second contact form, duplicate email sends, direct browser Supabase mutations, direct media uploads outside Cloudinary, and service-role exposure are outside the established architecture.
- Historical preview integration lists (for example Trustpilot, Slack, Zapier, or AI tagging) are not commitments; later completed modules supersede many preview documents, and the remaining labels are not approved requirements.

## Missing Requirements

1. There is no `docs/PROJECT_OVERVIEW.md`.
2. There is no Sprint 16C specification, audit, completion report, branch, tag, commit, or checklist section.
3. No document assigns a sprint number or priority to Categories, Tags, Users, CI, inbound email, or the PRD future-roadmap products.
4. The master plan describes broad phases only; it does not map remaining work to Sprint 16C.
5. `CHECKLIST.md` contains stale unchecked items that conflict with verified repository state—for example project creation, Git, Vercel, Services, Solutions, Dashboard, dark mode, animations, deployment, and domain connection. Those boxes require documentation reconciliation, not automatic feature implementation.
6. `architecture.md` retains historical layers that conflict with newer architecture sections, including the old three-domain search description versus Sprint 16B's six-domain RPC and old static/fallback Site Settings descriptions versus Sprint 13D's canonical singleton. Historical text should eventually be consolidated through a separately authorized documentation task.
7. Completion-report-to-commit history has some mislabeled or bundled commits (notably 4I/5A, 8E/8F, 14B/14C, and 10B's later settings reconciliation). Reports plus current code establish delivery, but the history is not a reliable source for future scope by itself.

## Current Project State

The current public application exposes Home, About, Accessibility, Contact, Cookies, FAQ, Portfolio and detail pages, Blog and article pages, Services and six detail pages, Solutions, Team, Testimonials, Search, RSS, robots, sitemap index, content sitemaps, image sitemap, and News sitemap. Public CMS projections enforce publication boundaries through repositories/RLS, and Sprint 16B adds a security-invoker search projection.

The protected Admin surface exposes Dashboard, Blog, Portfolio, Testimonials, Media, Team, Founder, Site Settings, Contact Leads, CRM Analytics, and Login. Authentication resolves roles from active `public.profiles`; middleware protects Admin routes; mutations use validated Server Actions and repositories; Cloudinary owns media delivery; Resend owns outgoing email; Supabase PostgreSQL and RLS own persistence and authorization.

The migration chain contains 29 migrations through `202608240001_public_search_discovery.sql`. The latest Sprint 16B report records a successful linked migration application and a subsequent zero-pending dry-run. Git `main` and `origin/main` both point to `fe00536` at audit start, and the working tree was clean.

Operational/documentation caveats remain: source-controlled acceptance reports do not close the Resend inbox, browser-interactive, service credential, or independent schema-drift evidence rows, and the checklist/architecture contain historical contradictions. These are known evidence/documentation issues, not permission to change application behavior.

## Recommended Next Sprint

No next product sprint can be determined from repository evidence.

There is insufficient authority to name Sprint 16C, choose among the future candidates, or define exact database, Admin, public, security/RLS, testing, and dependency requirements. Categories, Tags, Users, CI, inbound email, and the PRD expansion products all require a product-owner decision and a formal acceptance contract.

## If No Next Sprint Can Be Determined

The project needs a formal Sprint 16C specification before implementation can continue. That specification should identify one objective, explicitly state whether it is product, infrastructure, documentation, or acceptance work, define in/out of scope behavior, settle any database/RLS changes, identify Admin/public surfaces, list dependencies, and provide executable acceptance tests. Until then, no application code, migration, or deployment should be started.
