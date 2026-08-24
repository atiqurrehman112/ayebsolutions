# Architecture

## Principles

- Server Components are the default. A file uses `"use client"` only at an interaction boundary.
- Product code is grouped by feature rather than by technical layer alone.
- Shared primitives remain small, stable, and independent of product features.
- Environment access is centralized and validated with Zod.
- Imports use the `@/` alias for application code.

## Boundaries

- `src/app`: routing, layouts, metadata routes, and global styles.
- `src/features`: vertically sliced product capabilities. Features may depend on shared code but must not depend on each other implicitly.
- `src/features/home`: homepage sections and presentation. Sprint 4A provides the hero, Sprint 4B provides trust and social proof, Sprint 4C provides the services overview, Sprint 4D provides the portfolio and case-study preview, Sprint 4E provides the interactive AI automation showcase, Sprint 4F provides the development process, engineering approach, and quality-practices presentation, Sprint 4G provides industry solution areas, industry benefits, and technology mapping, Sprint 4H provides frequently asked questions and FAQ structured data, and Sprint 4I provides the final conversion CTA and non-submitting consultation preview. Each composition is exposed through the feature's public barrel; client state is isolated to established interaction primitives such as workflow selection, accessible disclosure, and form-control primitives.
- `src/features/services`: the services vertical slice. Sprint 5A owns the `/services` landing presentation; Sprint 5B owns `/services/web-development`; Sprint 5C owns `/services/ai-automation`; Sprint 5D owns `/services/custom-saas`; Sprint 5E owns `/services/ui-ux-design`; Sprint 5F owns `/services/api-integration`; and Sprint 5G owns `/services/maintenance-support`. Detail pages own their content, disclosures, FAQ source, and schemas while sharing service-page composition patterns. Interactive detail pages use narrow feature entry points so client code is not added to unrelated service routes; the Sprint 5C workflow explorer remains the only page-specific client boundary.
- `src/features/portfolio`: the portfolio vertical slice. Sprint 6A owns the static `/portfolio` landing page, immutable project disclosures, native interactive comparisons and FAQs, and portfolio-specific CollectionPage, ItemList, WebPage, and FAQPage schemas. Sprint 6B owns eight static project-detail routes backed by one typed immutable registry and one shared `PortfolioProjectPage`; detail routes contain only project selection and unique metadata export. Portfolio content does not import another feature; it composes shared design-system, shell, and SEO primitives.
- `src/features/about`: the About vertical slice. Sprint 6C owns the static `/about` page, immutable values, differentiators, process, technology, working-principle, and FAQ content, plus AboutPage, WebPage, and FAQPage schemas. Native disclosures preserve server-only FAQ interaction; the feature depends only on shared design-system, shell, SEO, configuration, and utility layers.
- `src/features/contact`: the Contact vertical slice. Sprint 6D established the `/contact` presentation, contact methods, project brief, service-interest fieldset, timeline, FAQ content, and structured data. Sprint 9F preserves that composition while isolating the form as the feature's only client boundary; validation, anti-spam controls, persistence, and email delivery remain server-only.
- `src/features/blog`: the Insights vertical slice. Sprint 6E owns the static `/blog` landing page, featured editorial preview, immutable categories and article previews, learning path, editorial principles, non-collecting newsletter notice, native preview and FAQ disclosures, and CollectionPage, Blog, WebPage, and FAQPage schemas. Content status remains explicit; the feature creates no article routes, subscription form, fetch, API, external asset, or client boundary.
- `src/features/blog` article boundary: Sprint 6F adds eight static article-detail routes backed by one strict immutable registry and one shared `BlogArticlePage`. Detail routes contain only a literal slug, generated metadata, and shared composition call. The registry owns unique editorial content, related navigation, FAQs, and SEO source data; the template owns semantic article structure plus BlogPosting, WebPage, FAQPage, and breadcrumb composition. Native disclosures preserve a zero-hydration article experience.
- `src/features/admin`: the administrative presentation boundary. Sprint 7A owns the `/admin` dashboard foundation, reusable workspace shell, immutable navigation, disconnected module cards, non-numeric status widgets, and activity states. Sprints 7B–7H add server-rendered management previews for portfolio, blog, services, testimonials, media, contact leads, and settings. Sprint 8A replaces the login preview with Supabase Auth, makes the shell session-aware, and adds real sign-in and sign-out actions while leaving every content module read-only. The nested admin layout and routes retain `noindex,nofollow`.
- `src/lib/supabase`: Supabase browser, server, and middleware adapters. Browser code receives only the public project URL and anonymous key. Server and middleware clients use `@supabase/ssr` cookie adapters; middleware refreshes authentication cookies before route decisions. The service-role key is server-only configuration and is not consumed by Sprint 8A.
- `src/lib/auth`: authentication use cases and policy. `session.ts` maps verified Supabase users and their active `profiles` row into the shared auth contract; `auth.ts` owns sign-in, sign-out, and `requireAdmin`; `permissions.ts` maps the database-owned `admin`, `editor`, and `viewer` roles into immutable capabilities. Missing or inactive profiles fail closed, and RLS evaluates the same profile authority.
- `src/middleware.ts`: protects `/admin/:path*`, redirects guests to `/admin/login`, redirects authenticated users away from the login route, and leaves public routes outside its matcher. It also supplies the matched admin path to the nested layout so the login route can omit authenticated workspace chrome without client-side path detection. Content persistence, CRUD, uploads, lead storage, and settings writes remain explicitly outside Sprint 8A.
- `supabase/migrations`: the authoritative PostgreSQL CMS schema. Sprint 8B defines twelve normalized tables, enum contracts, foreign keys, constraints, indexes, timestamp/profile triggers, role helper functions, and Row Level Security policies. Schema changes must be forward-only migrations; Prisma is not part of the CMS persistence boundary.
- `supabase/seed.sql`: development-only, idempotent internal content. Seed records use explicit internal concept, prototype, draft, and configuration labels and must never be applied to production.
- `src/lib/database`: the typed database access boundary. `client.ts` binds the Supabase SSR client to the generated-style `Database` contract; repositories expose consistent query and lifecycle methods without being consumed by UI in Sprint 8B. RLS remains the final authorization boundary regardless of repository caller.
- `src/lib/validation`: Zod schemas for portfolio, blog, services, testimonials, contact leads, and settings. Validation contracts operate before future repository calls and do not perform persistence themselves.
- `src/components/ui`: shadcn/ui primitives.
- `src/components/cards`: compositional and domain-neutral card patterns.
- `src/components/layout`: reusable application shells and structural components.
- `src/components/navigation`: responsive navigation building blocks.
- `src/components/shell`: global header, footer, search, consent, announcements, breadcrumbs, transitions, and system states.
- `src/components/brand`: reusable identity marks.
- `src/components/seo`: safe structured-data rendering.
- `src/components/motion`: reduced-motion-aware animation primitives.
- `src/components/providers`: minimal client-side provider composition.
- `src/lib`: framework-agnostic helpers and infrastructure adapters.
- `src/actions`: shared server-action exports. Feature-specific actions stay with their feature.
- `src/hooks`: reusable client hooks. Feature-specific hooks stay with their feature.
- `src/config`: immutable application configuration.
- `src/types`: genuinely shared TypeScript contracts.
- `src/config/design-tokens.ts`: runtime-safe token values shared with animation code.
- `supabase`: PostgreSQL migrations and development-only seed data.
- `public`: static assets organized by asset type.

## Adding a feature

## Sprint 8C portfolio integration

The `/admin/portfolio` route is a database-backed Server Component. It delegates paginated search and filtering to `PortfolioRepository`; interactive create, edit, lifecycle, and delete controls are narrow Client Components. `src/lib/actions/portfolio.ts` validates every mutation with Zod, checks authenticated role permissions, calls the repository, and revalidates both admin and public portfolio paths. Editors manage content, administrators may also permanently delete, viewers remain read-only, and PostgreSQL RLS remains the final authorization boundary.

## Sprint 8D blog integration

The `/admin/blog` route follows the same persistence boundary: the Server Component loads paginated articles and category options through `BlogRepository`, while accessible article and lifecycle dialogs are the only client boundaries. `src/lib/actions/blog.ts` validates form data with the shared Blog Zod contracts, verifies role capabilities, calls the repository, and revalidates the admin index, public Blog index, and affected old/new article slugs. Blog search uses a database-maintained search projection covering title, excerpt, content, and tag keywords; author-role filtering resolves authenticated profile ownership on the server. Editors create, edit, review, publish, unpublish, archive, and restore; permanent deletion remains administrator-only under both application checks and RLS.

## Sprint 8E services integration

The `/admin/services` route is a database-backed Server Component that delegates filtered, sorted, count-aware pagination and category retrieval to `ServicesRepository`. `src/lib/actions/services.ts` is the sole mutation boundary: it reuses the service Zod contracts, checks role capabilities, delegates writes and lifecycle transitions to the repository, and revalidates the admin catalogue, public Services index, and affected old/new service slugs. Accessible create/edit and row lifecycle dialogs are narrow client boundaries. Existing feature and technology arrays are preserved by the editor even though their dedicated editing experience remains outside this sprint. Editors manage content and publication states, administrators may also permanently delete, viewers remain read-only, and RLS remains authoritative.

## Sprint 8F testimonials integration

The `/admin/testimonials` route loads authenticated, paginated moderation data through `TestimonialsRepository`; components never access Supabase directly. The repository owns search, filters, deterministic sorting, CRUD, approval, publication, archive, restore, and featured-placement persistence. `src/lib/actions/testimonials.ts` validates input, checks role permissions, applies consent-aware workflow rules, records approver identity, and revalidates the admin route plus homepage testimonial consumers. Accessible create/edit, lifecycle, featured, and destructive-confirmation controls are the only client boundaries. A database constraint independently prevents publication without approval, verified consent, and a publication timestamp. Administrators may permanently delete, editors manage content and moderation, viewers remain read-only, and RLS remains authoritative.

## Sprint 8G media integration

The `/admin/media` route server-renders paginated Supabase metadata through `MediaRepository`. Cloudinary secrets and binary operations are isolated in `src/lib/cloudinary/media.ts`; browser code never receives credentials. `src/lib/actions/media.ts` is the only upload, replace, rename, and deletion boundary and combines role checks, file/metadata validation, Cloudinary operations, repository persistence, compensating cleanup, and application-wide cache revalidation. Upload and replacement files are limited to an explicit allowlist and 25 MB. Editors and administrators manage media, viewers remain read-only, and the media RLS delete policy intentionally permits content editors for this module.

## Sprint 8H contact-leads integration

The `/admin/contact-leads` route server-renders count-aware, paginated lead records through `ContactLeadsRepository`. Search, status/priority/assignment/date filters, deterministic sorting, assignee discovery, status history, and email history remain in the repository boundary. `src/lib/actions/contact-leads.ts` is the sole mutation and delivery boundary: it validates input with Zod, applies authenticated role checks, calls the repository, invokes the server-only Resend adapter, records successful delivery history, and revalidates the CRM route. Sprint 8H originally normalized legacy preview states into the first production pipeline; Sprint 14A subsequently evolves those values in place as documented below. Status and email events use append-only related tables so audit history is queryable without rewriting the lead record. Administrators and editors manage, assign, respond, and archive; permanent deletion remains administrator-only; viewers remain read-only; RLS remains authoritative.

## Sprint 14A Contact Leads CRM

Sprint 14A evolves the existing Contact Leads boundary without creating a second form, table, repository, or email path. Migration `202608160003_contact_leads_crm_14a.sql` renames the legacy enum values in place so existing `contacted`, `qualified`, and `proposal_sent` rows become `read`, `in_progress`, and `replied` without data loss. The same table gains important/read/replied state plus bounded request context. Only a one-way HMAC IP fingerprint is stored; raw IP addresses are never persisted.

## Sprint 14B CRM Email Center

Sprint 14B extends the existing Contact Leads boundary rather than introducing a second CRM or mail path. Migration `202608160004_crm_email_center.sql` preserves existing lead and email records while adding delivery metadata, recipient headers, direction, scheduled follow-ups, immutable note history, and reusable singleton-independent email templates. System templates are seeded idempotently; custom templates remain editable.

The protected route loads leads, filters, communication history, templates, reminders, and aggregate operational counters through `ContactLeadsRepository`. UI components never access Supabase. All email, template, note, and follow-up mutations pass through validated Server Actions, an explicit same-origin check, the existing authenticated role model, and database RLS. Communication actions are administrator-only; existing editor lead-management and viewer read-only behavior are preserved. Resend secrets remain server-only, outgoing messages are rate-limited per administrator, template variables are interpolated from the selected lead, and rich text is converted to safe generated HTML rather than accepting arbitrary markup. Incoming email records are supported in the timeline schema for a future webhook sprint, but no inbound transport is claimed here.

## Sprint 14C CRM Dashboard and Analytics

The protected `/admin/contact-leads/analytics` route is the reporting surface for the existing Contact Leads domain. A single repository call invokes the stable, security-invoker `crm_dashboard_analytics` PostgreSQL function introduced by migration `202608160005_crm_analytics.sql`. The function verifies `can_view_admin()`, respects table RLS, applies the requested reporting range once, and returns one JSON payload containing lead totals, status/source/month buckets, KPIs, follow-up windows, recent activity, smart signals, and per-user ownership metrics. This prevents N+1 access and avoids repeating large record queries in presentation components.

The route and dashboard shell remain Server Components. Only Chart.js canvases and browser-initiated CSV, Excel-compatible, and print-to-PDF exports hydrate. Viewer, editor, and administrator roles can inspect and filter analytics; viewers remain read only. The leaderboard is omitted when fewer than two eligible active users exist. Estimated revenue deliberately remains unavailable until the CRM gains an authorized numeric closed-value field; free-text budget ranges are never treated as revenue.

## Sprint 15A Premium Blog CMS

Sprint 15A retains the existing BlogRepository → Server Actions → Admin UI architecture and the existing cached public `/blog` and `/blog/[slug]` routes. Migrations `202608160006_premium_blog_cms.sql` and `202608160007_premium_blog_schema.sql` deliberately separate the PostgreSQL enum commit from its dependent schema. The Blog status lifecycle now includes scheduled publication, and articles gain canonical, OpenGraph media, comment preference, and schedule fields. `blog_article_media` provides ordered, foreign-keyed Media Library gallery relationships with public-due/editor RLS.

The editor stores a constrained plain-text authoring format inside the existing JSON content field. It supports headings, paragraphs, lists, quotes, tables, fenced code, callouts, internal/external links, buttons, and Media Library image/video references. The public Server Component parses these tokens into escaped React nodes; arbitrary HTML is neither stored as trusted markup nor injected. Heading sections generate the table of contents automatically. Slugs, reading time, canonical URLs, related articles, and adjacent navigation are derived automatically. Draft edits autosave through the existing validated Server Action, while unsaved browser navigation receives a native warning. Public repository queries expose scheduled articles only after their due timestamp, using the existing five-minute ISR and blog cache tag.

The public Contact Server Action still performs one transactional lead submission and the existing two best-effort Resend deliveries. After the stored procedure returns, the repository attaches country, referrer, user-agent, and the already-computed IP fingerprint to that lead. The admin Server Component delegates ILIKE search, status/date/service/budget/priority/assignment filters, sorting, pagination, filter-option discovery, and batched history loading to `ContactLeadsRepository`. Row and bulk mutations use authenticated Server Actions; editors manage pipeline state and replies, administrators additionally view/edit internal notes and permanently delete, and viewers remain read-only. Notes are removed from the serialized projection for non-admin roles.

## Sprint 8I site-settings integration

Sprint 8B originally created `site_settings` as a generic key/value foundation. Sprint 8I deliberately superseded it with the singleton `site_configuration` table as the typed production configuration source. Scalar concerns use dedicated PostgreSQL columns, Media Library selections use foreign keys, and only inherently structured header/footer navigation uses validated JSON. `SettingsRepository` owns the configuration and referenced public-media projection; `src/lib/actions/settings.ts` is the sole write boundary and requires the administrator role before Zod validation output reaches Supabase. Editor and viewer roles remain read-only under both application controls and RLS.

Migration `202608110002_reconcile_site_settings.sql` is the compatibility boundary for deployments that applied Sprint 8B but missed Sprint 8I. It idempotently creates or repairs the final typed singleton, copies recognized legacy keys, retains `site_settings` unchanged for rollback/audit, and restores RLS, triggers, indexes, homepage fields, and analytics fields. Application runtime code must not be switched back to the legacy key/value table.

Public rendering consumes one cached, published settings projection through `getPublicSiteSettings()`. The root layout, metadata defaults, Organization schema, language, logo/favicon/OpenGraph media, header, search, footer, contact/social information, feature-aware sitemap, robots policy, newsletter visibility, homepage AI visibility, and maintenance state share that projection. Immutable source configuration remains only as a fail-safe when Supabase is unconfigured or temporarily unavailable. The cache uses a settings tag and a bounded revalidation interval; successful writes invalidate the tag and application layout.

## Sprint 9A dynamic public portfolio

The public `/portfolio` route and `/portfolio/[slug]` detail boundary use `PortfolioRepository` exclusively. The listing delegates published-only ILIKE search, category/tag filters, deterministic newest/oldest/featured/alphabetical sorting, and bounded pagination to PostgreSQL. Detail reads compose a published project with its category, tags, normalized Media Library gallery, and related published projects. Missing or non-published slugs resolve through `notFound()` and RLS remains authoritative.

`src/lib/portfolio/public-portfolio.ts` isolates the anonymous Supabase client and wraps listing, filter, slug, and detail projections in tagged five-minute caches. Dynamic slugs use database-backed `generateStaticParams` plus ISR fallback. Portfolio mutations invalidate the shared `portfolio` tag, listing paths, and both old/new slug paths. The homepage featured-work preview and sitemap consume the same published CMS source; the former static project registries and eight literal route modules no longer exist.

## Sprint 9B dynamic public blog

The public `/blog` index and `/blog/[slug]` detail route use `BlogRepository` as their only persistence boundary. The repository owns published-only ILIKE search, category and keyword-tag filtering, deterministic newest/oldest/featured ordering, bounded pagination, published slug lookup, Media Library projection, related articles, and chronological previous/next navigation. Draft, review, archived, and unknown slugs cannot cross the published query boundary and resolve through `notFound()`.

`src/lib/blog/public-blog.ts` isolates anonymous, RLS-governed reads behind five-minute caches tagged `blog`. Article mutations invalidate that tag plus the index and affected old/new slug paths. The sitemap now derives article URLs and modification dates from published rows. One dynamic template replaced all eight literal article routes and renders body, byline, media, tags, FAQ, newsletter, related, and navigation regions only when their CMS data exists.

## Sprint 9C dynamic public services

The public `/services` listing and `/services/[slug]` detail boundary use `ServicesRepository` exclusively. Published listing queries provide PostgreSQL ILIKE search, category and featured filtering, deterministic display-order/reverse/title sorting, and bounded pagination. Detail reads combine the published service with its published category, ordered public Media Library gallery, and related published services. Draft, review, archived, and unknown slugs resolve through `notFound()`.

`src/lib/services/public-services.ts` contains the anonymous RLS-governed client and five-minute caches tagged `services`. Service mutations invalidate the tag plus listing and affected old/new detail paths. A normalized `service_media` junction keeps gallery order and captions independent of media metadata. Optional subtitle, benefits, process, deliverables, FAQ, and gallery fields render only when populated. The six literal route modules and their duplicated feature implementations were removed; the sitemap now uses published service slugs and modification dates.

## Sprint 9D dynamic homepage

The root page is a server-rendered orchestration boundary over `SettingsRepository`, `ServicesRepository`, `PortfolioRepository`, `BlogRepository`, and `TestimonialsRepository` projections. It loads settings first to obtain feature flags and bounded section limits, then resolves service, portfolio, blog, and testimonial sections concurrently with independent failure containment. React components receive typed rows and never access Supabase.

Site configuration owns hero copy, badge, CTA links, hero/background Media Library references, statistics, trust indicators, per-section limits, and final CTA copy. Published services are featured-first by display order; portfolio is featured and published; blog is latest published; testimonials require published status, approval, and verified consent. The global footer already consumes the same settings projection for contact, social, copyright, navigation, and business information. Five-minute caches carry their domain tag plus `homepage`, and settings retain both `site-settings` and `settings` compatibility tags.

## Sprint 9E dynamic public testimonials

The public `/testimonials` route delegates all reads to `TestimonialsRepository`. Its public projection applies published status, approved moderation, and verified consent before search, exact rating, featured, optional industry, deterministic sort, and bounded pagination. Public avatar and company-logo fields reference published, public Media Library records and remain absent when unavailable.

`src/lib/testimonials/public-testimonials.ts` wraps listing and industry projections in five-minute caches tagged `testimonials`; homepage feedback uses the same repository and a settings-controlled limit, with featured rows ordered before display order. Testimonial mutations invalidate both `testimonials` and `homepage`. The public route emits Organization, BreadcrumbList, and one Review schema per visible row, while the sitemap respects the testimonials feature toggle.

## Sprint 9F production contact form

The public contact form is a minimal React action-state boundary over `src/lib/actions/contact.ts`. The Server Action performs strict Zod validation, same-origin verification, honeypot detection, HMAC-based request and payload fingerprinting, and delegates the write to `ContactLeadsRepository`; UI code never imports Supabase. A service-role database client exists only in server code and is used for this unauthenticated, validated write path.

Migration `202608100010_production_contact_form.sql` adds the lead phone field, a private submission-attempt ledger, and a security-definer transaction that serializes submissions by IP fingerprint, applies a five-per-fifteen-minute limit, rejects matching payloads for thirty minutes, creates the New/medium-priority lead, appends its initial audit event, and records the anti-spam attempt atomically. Raw IP addresses are never persisted.

After commit, Resend independently attempts the customer acknowledgement and internal notification; the latter uses the customer address as reply-to. Successful deliveries are appended to existing email history. Delivery or history-recording failures cannot roll back or hide a saved lead. Successful writes invalidate `/admin/contact-leads` and the `contact-leads` cache tag.

## Sprint 10A complete Media Library integration

`src/components/media/cms-media.tsx` is the single public rendering boundary for Media Library records. It renders raster images and SVGs through `next/image`, videos through semantic native controls, and PDFs/documents as accessible download links. Cloudinary image URLs are transformed for automatic format, bounded responsive width, and quality; raster assets receive a Cloudinary low-quality blur source. CMS width, height, MIME type, filename, and alt metadata remain authoritative, while an explicit neutral placeholder preserves geometry when no asset exists.

`src/lib/media/public-media.ts` provides five-minute, `media`-tagged role resolution using `usage_locations` or tags. Page roles such as `about.hero`, `about.og`, `contact.hero`, and `contact.og` let pages without dedicated relational media columns consume managed assets without hardcoded URLs or direct UI queries. The About and Contact code-rendered visuals remain graceful fallbacks when those roles are unassigned; no route or asset URL is fabricated.

Portfolio and service listing repositories batch the first ordered gallery asset as each card cover. Blog listing queries batch featured-media records, and testimonial projections batch avatars and company logos. Detail galleries support images, SVGs, videos, PDFs, and documents through the same renderer. Homepage hero/background, portfolio, blog, and testimonial sections reuse these projections; header/footer branding and global favicon come from Settings Media Library relations.

Global, listing, detail, About, and Contact metadata use transformed Media Library images for OpenGraph and Twitter. Organization, WebPage, BlogPosting, portfolio ItemList, service ItemList, and gallery structured data include only eligible image assets. All media-dependent caches carry the `media` tag, and upload, replace, rename, or delete actions invalidate that tag plus the shared layout. The repository currently has no public Team route, so Sprint 10A does not create one.

## Sprint 10B production discovery and observability

Global search uses `src/lib/search/public-search.ts` as a server-only coordinator over the three published repository projections. The `/search` Server Component resolves grouped service, portfolio, and blog results concurrently; its small client controller only debounces URL state and never imports a repository, Supabase client, or browser-fetch layer. The header command dialog provides the global entry point and a progressively enhanced GET form. Search pages are intentionally `noindex,follow` to prevent query-result index pollution.

The canonical metadata sitemap remains the broad crawler entry, while `/sitemap-index.xml` references domain-specific service, portfolio, blog, and Media Library image maps. All XML endpoints are generated from published CMS projections with five-minute cache headers. `/rss.xml` exposes only published blog articles. `robots.txt` advertises both the canonical sitemap and sitemap index. Root metadata exposes language alternates for an hreflang-ready single-locale baseline, Search Console verification, Organization and WebSite/SearchAction structured data.

Analytics is configured exclusively through the typed Settings CMS. Google Analytics or Tag Manager, Microsoft Clarity, Plausible, and Vercel Web Analytics scripts are absent unless their configuration is published. Migration `202608110001_production_analytics.sql` adds Search Console verification, Plausible domain, and the Vercel Analytics toggle without introducing unrelated JSON storage. Existing repository cache tags, five-minute ISR, `next/image`/Cloudinary transformations, Geist self-hosted font integration, route loading/error boundaries, and link prefetching remain the performance foundation.

## Cleanup CP1 static global shell

The public global shell is intentionally independent of Supabase. `src/app/layout.tsx` owns immutable metadata and Organization/WebSite schemas from `src/config/site.ts` and `src/config/company.ts`. `SiteHeader` reads the hardcoded navigation configuration directly; `SiteFooter` reads the hardcoded company, footer-navigation, social, and consultation configuration directly. Neither accepts settings, branding, navigation, footer, media, feature-flag, or maintenance props.

`getPublicSiteSettings()` is retained as a compatibility adapter for completed public feature modules that already consume its typed shape, but it now returns the immutable fallback object without importing Supabase, environment credentials, cache APIs, or `SettingsRepository`. This prevents changes to Portfolio, Blog, Testimonials, or Contact Leads while removing their indirect runtime dependency on site configuration persistence. The authenticated admin settings module and its repository remain available for future administration work, but they do not participate in public rendering or the global shell.

## Cleanup CP2 static marketing pages

The About, Services, service-detail, Solutions, Contact presentation, FAQ, Privacy, Terms, Cookies, and Accessibility routes are static marketing boundaries. Their route modules use immutable company, site, and marketing configuration and do not import Site Settings, settings repositories, feature flags, homepage configuration, public media-role lookups, or service repositories. Existing About, Contact, Services, and service-detail presentation components remain in place; optional media inputs receive `null` and retain their code-rendered fallbacks.

`src/config/marketing.ts` is the immutable service catalogue for Web Development, AI Automation, SaaS Development, UI/UX Design, E-commerce, and Custom Software. Both the homepage services section and `/services` consume this one source. Homepage Portfolio, Blog, and Testimonials remain CMS-backed with independent error containment; their existing components render honest static empty states when no records are available. The contact form remains the existing client interaction boundary over the production Server Action, validation, CRM persistence, and Resend workflow.

## Cleanup CP3 Settings CMS removal

CP3 supersedes the historical Settings CMS sections above. The Settings admin route, editor, Server Action, repository, validation contract, cache adapter, settings-specific database TypeScript projection, navigation entry, and dedicated settings documentation have been removed. Historical forward migrations remain untouched so deployed database history is never rewritten; application runtime code no longer addresses the retired configuration tables. The development seed no longer inserts settings records.

Public metadata, canonical URLs, navigation, footer content, branding, homepage marketing content, robots output, sitemaps, and RSS identity now read immutable configuration from `src/config`. Homepage Portfolio, Blog, and Testimonials remain repository-backed with their existing failure containment. Authentication, roles, middleware, Portfolio CMS, Blog CMS, Testimonials CMS, Media Library, Contact Leads CRM, and contact submission remain unchanged.

The primary admin dashboard and sidebar expose Portfolio, Blog, Testimonials, Media, and Contact Leads. The public shell and static marketing content can render without Supabase.

## Cleanup CP4 dead-code removal

CP4 removes the orphaned Services administration route, components, mutation actions, and validation contract so the protected admin surface exactly matches Dashboard, Portfolio, Blog, Testimonials, Media, and Contact Leads. The static public Services catalogue is unchanged. Its narrow published repository projection remains only for global search and Media Library image discovery.

The source tree no longer carries empty action/hook barrels, unused component category barrels, obsolete design-system components, the superseded navigation component family, the browser Supabase adapter, or the unused public media-role helper. Shared component modules now expose only their consumed primitives while retaining the original implementations and class names of those primitives. Generated-style database types remain exported only when another source module consumes them.

Package dependencies were reduced alongside their last consumers. Authentication, middleware, retained CMS repositories/actions, Cloudinary, `CmsMedia`, Portfolio media, Blog media, Testimonial media, Contact Leads, and the public contact submission path are preserved.

## Sprint 11A homepage presentation

The homepage retains the post-cleanup data boundary: hero copy, services, statistics, process, technology language, and conversion content come from immutable configuration, while Portfolio, Blog, and approved Testimonials continue to use their existing repository-backed projections and independent failure containment. No Settings CMS or direct Supabase access was introduced.

The premium presentation is composed from Server Components for the hero, technology strip, factual capability statistics, service cards, portfolio and blog previews, process timeline, technology grid, and final CTA. `TestimonialCarousel` is the only new Client Component; it receives an already-filtered immutable testimonial projection and owns only keyboard-operable carousel selection. It performs no fetching or persistence. All new motion is CSS- or existing motion-primitive-based and is disabled or neutralized under `prefers-reduced-motion`.

## Sprint 11B portfolio presentation

The dynamic Portfolio boundary established in Sprint 9A remains unchanged: `/portfolio` and `/portfolio/[slug]` consume published-only repository projections through the tagged five-minute cache layer, with database-backed static parameters and ISR fallback for detail routes. Sprint 11B changes only the portfolio presentation and route-level loading/error states. Listing search, category/tag filters, ordering, pagination, Media Library covers, detail context, related projects, and SEO projections continue to come from the existing CMS contracts.

Both primary portfolio templates remain Server Components. Staggered reveals, cover zoom, card elevation, and CTA feedback are CSS-only and neutralized for reduced motion. Detail sections are conditional: overview, challenge, solution, process, technologies, results, gallery, FAQ, client, project year, and related work render only when their corresponding published CMS fields exist. The route does not infer missing client information, outcomes, media, dates, or process content.

## Sprint 11C Blog presentation

The dynamic Blog boundary established in Sprint 9B remains unchanged: `/blog` and `/blog/[slug]` consume published-only `BlogRepository` projections through five-minute tagged caches, with database-backed static parameters and ISR fallback for articles. Sprint 11C changes only Blog presentation, article content interpretation, and route-level loading/error states. Search, category/tag filters, ordering, pagination, featured media, adjacent articles, related articles, and SEO continue to come from the existing CMS contracts.

Listing and article templates remain Server Components. `ReadingProgress` and `CopyArticleLink` share one narrow Blog-owned Client Component and perform no fetching or persistence. The server-side article renderer safely interprets existing plain CMS section bodies as paragraphs, quotes, callouts, code blocks, lists, and tables without executing markup. Featured media, author, reading time, category, tags, article sections, FAQ, previous/next links, and related content remain conditional and are never inferred when absent.

## Sprint 11D About presentation

The `/about` route remains a fully static Server Component using immutable content colocated within the About feature. Sprint 11D changes only the existing About presentation and static structured-data composition; it adds no repository, CMS, settings, database, API, action, or client-state boundary.

The page composes an editorial hero with a code-rendered fallback visual, story, factual capability snapshot, mission/vision, six values, business-first comparison, seven-stage process, six grouped technology disciplines, engineering principles, transparent team model, native FAQ disclosures, and final conversion CTA. Statistics are exact counts derived from the page's immutable collections and are explicitly distinguished from client, project, country, or experience claims. Motion is CSS-only and neutralized under `prefers-reduced-motion`.

## Sprint 11E Contact presentation

The `/contact` route remains a static Server Component presentation around the existing production `ContactForm` Client Component. Sprint 11E changes only Contact-owned copy, section composition, CSS presentation, and structured data. The form continues to bind directly to the unchanged production Server Action, preserving its Zod contract, same-origin and anti-spam protections, Supabase CRM transaction, audit trail, Resend delivery, error states, and focus-managed action state.

The page now composes an editorial hero, six consultation-benefit cards, honest business-information cards, the existing production form, a five-stage post-submission journey, trust principles, native FAQ disclosures, and a final conversion CTA. Optional Media Library hero content retains the existing code-rendered fallback. Motion is CSS-only outside the existing form boundary and is neutralized under `prefers-reduced-motion`; no repository, fetch, database, authentication, middleware, admin, or unrelated route changed.

## Sprint 11F Testimonials presentation

The dynamic `/testimonials` boundary established in Sprint 9E remains unchanged. Published testimonial queries continue through `TestimonialsRepository` and the existing five-minute `testimonials` cache, with approval and verified-consent predicates applied before records reach React. Sprint 11F changes only the public Testimonials Server Component and its route-owned loading/error presentation; it adds no repository method, query, action, schema, admin behavior, or client state.

The page conditionally composes an editorial hero, up to two explicitly featured CMS records, existing server-side discovery controls, a responsive masonry archive, factual CMS-derived trust signals, delivery principles, a transparent review-workflow explanation, native FAQ disclosures, and a final conversion CTA. Avatar, company logo, rating, company, role, and industry render only when present on the eligible record. Review structured data remains derived from the same visible CMS rows. CSS owns all new reveal and elevation motion and neutralizes it under `prefers-reduced-motion`.

## Sprint 12A Solutions presentation

The `/solutions` route is a fully static Server Component rendered through the dedicated `src/features/solutions` boundary. Sprint 12A replaces the former generic marketing-card composition with immutable, business-problem-oriented content; it adds no CMS source, repository, fetch, action, API, schema migration, client state, or runtime configuration.

The page composes a code-rendered solution-system hero, eight solution categories, six qualitative business outcomes, nine industry contexts, a static eleven-tool technology ecosystem, seven implementation stages, a six-topic approach comparison, native FAQ disclosures, and a final conversion CTA. Content uses balanced, non-guaranteed language and does not claim client results or measurable business statistics. Metadata remains route-owned, while BreadcrumbList, WebPage, and FAQPage structured data are colocated with the visible immutable sources. Motion is CSS-only and neutralized under `prefers-reduced-motion`.

## Sprint 12B Service-detail presentation

The six static `/services/[slug]` pages continue to use the immutable `marketingServices` route registry and one shared Server Component template. `src/features/services/service-detail-content.ts` adds a typed presentation profile for each established slug—Web Development, AI Automation, SaaS Development, UI/UX Design, E-commerce, and Custom Software—without introducing a Services CMS, repository mutation, database change, or client boundary.

The shared template composes an editorial hero and code-rendered service visual, overview, business benefits, ideal customers, seven implementation stages, service-specific technology, feature and deliverable collections, the latest published Portfolio preview, service-specific native FAQ disclosures, five related-service links, and a final CTA. The Portfolio preview is the only dynamic section: the route calls the existing five-minute cached public Portfolio helper and converts an unavailable source into an honest empty state. Each page retains route-owned metadata plus BreadcrumbList, Service, WebPage, and FAQPage schemas. Presentation motion is CSS-only and neutralized under `prefers-reduced-motion`.

## Sprint 13A Team CMS

The protected `/admin/team` module follows the established repository → Server Actions → server-rendered admin UI boundary. `TeamRepository` owns filtered, sorted, count-aware pagination, department discovery, CRUD, publication state, featured placement, and explicit display ordering. `src/lib/actions/team.ts` is the only mutation boundary; it applies shared authentication and role permissions, validates through the dedicated Zod contract, supplies audit identities, and revalidates the Team workspace. Administrators may permanently delete; editors create, edit, publish, draft, feature, and reorder; viewers remain read-only. PostgreSQL RLS independently enforces the same boundary.

Migration `202608120001_team_cms.sql` adds normalized team profiles with a nullable Media Library portrait reference, unique slug, role and department, bounded bios, skill arrays, optional experience/contact/profile URLs, featured state, display order, draft/published lifecycle, audit identities, timestamps, indexes, trigger, and RLS. The admin page selects only published image media for portraits. Drag-and-drop ordering is paired with labeled move controls so keyboard users have the same capability. No public Team route or public repository adapter exists in Sprint 13A.

## Sprint 13B public Team presentation

The public `/team` route is a Server Component with five-minute ISR. Static page-owned content supplies the editorial hero, founder spotlight, culture, values, conversion content, metadata, and structured data. `src/lib/team/public-team.ts` is the server-only public projection boundary: it creates an anonymous RLS-governed client, delegates member reads to `TeamRepository`, resolves optional portrait records through `MediaRepository`, and returns only published profiles. Members are deterministically ordered by featured state, explicit display order, and name. Presentation components never import Supabase or repositories.

Missing Supabase configuration, an unavailable read, or zero published profiles produces the same honest member empty state while preserving the complete static founder and culture experience. Optional portrait, department, skills, and profile links render only when available. The global navigation configuration, footer, search-navigation projection, and canonical sitemap route Team traffic to `/team`; the former `/about#team-heading` destinations are retired without removing the existing About content. Team-page motion is CSS-only and neutralized for reduced motion.

## Sprint 13C Founder Profile CMS

The Founder is a dedicated singleton rather than a Team member. Migration `202608150001_founder_profile_cms.sql` enforces one row through a checked unique singleton key, retains UUID identity and audit columns, references the existing Media Library for profile and cover imagery, applies the shared timestamp trigger, and exposes only published data to anonymous RLS reads. Authenticated editors may create or update the record; no delete workflow is exposed.

`FounderRepository` owns singleton and published reads plus create-or-update persistence. `src/lib/actions/founder.ts` is the validated, role-aware mutation boundary and invalidates `/admin/founder`, `/team`, and the `founder` cache tag. The protected `/admin/founder` Server Component loads the singleton and eligible Media Library choices; only its accessible editor hydrates. `src/lib/founder/public-founder.ts` supplies a five-minute anonymous projection with resolved profile and cover media. The public Team page loads Founder and Team independently in parallel, renders only CMS Founder content, emits Person schema only for a published profile, and preserves an elegant founder empty state when configuration or data is unavailable.

Migration `202608160001_expand_founder_profile.sql` extends the singleton without rewriting its history. It preserves existing founder copy while adding a dedicated short introduction, location, configurable featured badge, display order, SEO title/description, and an OpenGraph Media Library relationship. The Admin editor remains the only client boundary and adds safe structured-biography authoring, live preview, unsaved-change protection, explicit draft/publish/unpublish intents, and responsive Media Library selection. The public loader resolves the fixed set of Founder media concurrently, and `/team` reuses its tagged result for metadata and page composition so there is no presentation-layer Supabase access or per-item query loop.

## Sprint 15B Public Blog Experience

The public `/blog` and `/blog/[slug]` routes remain Server Component-first consumers of `BlogRepository`, with five-minute ISR and the shared `blog` and `media` cache tags. Listing search, category/tag filtering, sorting, pagination, featured presentation, recent content, and editorial popular/trending rails all use one published-content boundary. Editorial rails are explicitly derived from CMS featured state and publication recency because no readership analytics are fabricated. Article rendering transforms the constrained Sprint 15A content format into semantic React elements, including tables, code, quotes, callouts, media, buttons, galleries, a generated table of contents, and adjacent and related navigation.

Public visibility is deliberately stricter than the admin scheduling workflow: only rows whose status is exactly `published` are available through public repository methods, anonymous RLS, gallery RLS, sitemap, RSS, listing, or slug routes. Scheduled, draft, review, and archived rows remain private until an authorized publishing action changes their status to `published`. Migration `202608160010_public_blog_published_only.sql` enforces the same rule at PostgreSQL policy level.

Create a folder under `src/features/<feature-name>` and colocate its components, actions, validation schemas, types, and tests. Expose only its intended public API from an `index.ts` file.

## Design system boundaries

The component library is exported through `src/components/index.ts` and narrower category barrels. UI primitives must remain domain-neutral, cards compose primitives, templates compose layout primitives, and features consume these layers. Lower layers never import feature code. See `docs/DESIGN_SYSTEM.md` for the public API and usage rules.

## Global shell boundaries

The root layout composes the shell. Navigation structure and consent copy remain immutable in `src/config`; organization identity, contact channels, brand media, default metadata, social profiles, announcement content, footer business content, analytics identifiers, and maintenance state come from the canonical `public.site_configuration` singleton. The legacy `public.site_settings` key/value table remains migration history and has no runtime consumer.

`SiteSettingsRepository` is the only database boundary for global configuration. The five-minute `getPublicSiteSettings` cache resolves the published singleton and its fixed Media Library relationships once for Server Component consumers. Root metadata, Organization/WebSite schema, header branding, announcement, footer, contact presentation, and contact-email routing consume this projection; React presentation components never instantiate Supabase clients. The admin `/admin/site-settings` editor is restricted to administrators, validates the complete typed contract, updates the fixed UUID, and invalidates the global layout plus `site-settings` and `homepage` tags. The database retains the original fixed-ID check and adds a constant-expression unique index, so multiple configuration rows cannot be inserted.

Shell components may compose design-system primitives, but design-system primitives must not import shell components. See `docs/GLOBAL_SHELL.md` for the integration contract.

## STABILIZATION-1 release architecture

The complete migration history was replayed on a separate empty Supabase project and seeded without dashboard SQL or manual repair. The canonical runtime database boundary remains repository -> Supabase, mutations remain authenticated Server Actions -> validation -> repository -> path/tag invalidation, and public rendering remains Server Component-first with five-minute ISR where configured. `public.site_configuration` is the one runtime settings singleton; `public.site_settings` is retained solely as migration history.

Team actions now invalidate the public `team` cache and `/team` route in addition to the admin workspace. Public contact delivery attempts are always represented in CRM history, including provider failures, while the lead transaction remains independent. Supabase CLI-owned `supabase/.temp` artifacts are outside the source lint boundary.

The implemented protected surface is Dashboard, Portfolio, Blog, Testimonials, Media, Team, Founder, Site Settings, Contact Leads, and CRM Analytics. Categories and Tags are database/editor concepts without standalone admin routes; Users has a profile/role model without a standalone admin route. These boundaries must not be represented as implemented pages until a feature sprint authorizes them.

## STABILIZATION-2 Server Action boundary

Next.js `"use server"` modules export async Server Actions and erased TypeScript types only. Client-facing initial action-state objects live in `src/lib/actions/action-states.ts`; exporting those runtime objects from Server Action modules caused production mutations to fail during module validation even though compilation succeeded. This separation applies to Blog, Contact, Founder, Media, Portfolio, Site Settings, Team, and Testimonials.

Production acceptance uses evidence-specific gates. A successful build or repository-level RLS lifecycle is not treated as proof of an interactive admin workflow, provider delivery, or browser accessibility. Those checks remain blocked until an interactive browser session and valid local/provider credentials are available. The local `SUPABASE_SERVICE_ROLE_KEY` must be a server-only service-role/secret key; an anon-role legacy JWT is not an acceptable substitute.

## Sprint 16B public search boundary

Public discovery is a single typed pipeline: UI -> cached search loader -> `PublicSearchRepository` -> security-invoker `search_public_content` RPC -> existing RLS. The RPC returns a deliberately small public projection and applies the same status rules as public routes: published Blog, Portfolio, Services, Team, and Founder records; published, approved, consent-verified Testimonials; and only public, published media. CRM, drafts, schedules, archives, internal notes, contact details, and private media never enter the projection.

The loader caches bounded results for five minutes under `search` plus each contributing CMS tag. Existing mutation actions invalidate `search`, preventing unpublished or changed records from surviving publication transitions. Both the full `/search` route and the global dialog consume this pipeline; presentation components never query Supabase. Recent searches remain session-local browser state and are never persisted to the database. The sitemap index includes bounded content, image, and eligible two-day News sitemap routes; an empty News set produces an empty valid XML document rather than fabricated entries.

## Founder and Portfolio content polish

Migration `202608240003_founder_portfolio_content_polish.sql` extends the existing singleton Founder and Portfolio entities without replacing either architecture. Founder gains optional CTA label/URL fields; the Admin preview and public Team spotlight consume them only when both are configured. Portfolio keeps its original table and media join while adding structured client, link, story, feature, service, metric, timeline, canonical, and dedicated featured/hero/OpenGraph media fields. Existing challenge/solution values are preserved and backfilled into the structured story fields.

`portfolio_project_media` remains the only project gallery relationship and now assigns each asset a bounded role (`gallery`, `screenshot`, `mobile`, `desktop`, `before`, or `after`). Dedicated cover/share references also point to the existing `media_library`; Cloudinary remains the only binary delivery system. Admin mutations validate all structured fields with Zod, update the project through `PortfolioRepository`, synchronize its existing media links, preserve Editor/Admin/Viewer permissions, and invalidate Portfolio/Search caches. Anonymous reads still depend on the unchanged published-only project and public-media RLS policies.

### Founder editorial presentation

The public `/team` page now leads with the published Founder singleton rather than a competing static hero. The founder name is the route's single H1; identity, portrait, biography, expertise groupings, metrics, direction, contact channels, and CTA are conditional projections of the existing Founder record. The presentation creates no new data contract and keeps `FounderRepository`, the public tagged loader, anonymous RLS, Media Library resolution, Server Action validation, and five-minute ISR unchanged. The admin live preview mirrors this editorial hierarchy without duplicating public data loading or persistence logic.
