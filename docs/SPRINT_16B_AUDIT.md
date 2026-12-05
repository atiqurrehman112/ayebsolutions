# Sprint 16B — Existing Search and Discovery Audit

Date: 2026-08-24  
Audit scope: existing public search, repository publication boundaries, caching, XML discovery routes, shell search, tests, and related documentation.  
Implementation status at this document: **audit complete; no Sprint 16B implementation changes made yet**.

## Existing implementation

### Public search route

- `/search` already exists as a Server Component route.
- It accepts a bounded `q` URL parameter, publishes static canonical/robots metadata, and delegates data access to `searchPublishedContent`.
- Loading and route-error boundaries already exist.
- The presentation already provides exactly one H1, empty-query guidance, a no-results state, grouped results, semantic lists, accessible links, focus styling, matched title/description highlighting, and responsive cards.
- `SearchController` already debounces URL replacement by 350 ms and keeps database access out of the browser.

### Existing search data boundary

- `src/lib/search/public-search.ts` already searches Blog, Portfolio, and Services concurrently.
- Those calls use `getPublishedBlogPage`, `getPublishedPortfolioPage`, and `getPublishedServicesPage` rather than direct component-level Supabase access.
- Each loader is cached for five minutes and delegates to a repository method that explicitly filters `status = published`.
- Blog and Portfolio attach only published/public Media Library assets. Services attach only published/public media through the existing relationship table.
- Search terms are bounded by the route and normalized by repositories before PostgreSQL ILIKE filtering.

### Global shell search

- `GlobalSearch` already uses the existing accessible Command dialog.
- Ctrl/Cmd+K toggles it, Escape/focus trapping are supplied by the established dialog primitive, and quick navigation comes from the canonical navigation configuration.
- A search form already routes users to `/search`.

### Publication and security boundaries already available

- Blog public reads require `status = published`; scheduled, review, draft, and archived rows are excluded by repository queries and RLS.
- Portfolio and Services public reads require `status = published`.
- Team public loading requests only published records.
- Founder public loading uses the published singleton read.
- Testimonials public reads require published status, approved moderation, and verified consent.
- Media enrichment requires both published status and public visibility.
- Contact Leads, CRM history, profiles, admin content, and internal notes are not referenced by the search boundary.

### Discovery routes already available

- `/sitemap.xml` includes static pages, static service details, and published Blog/Portfolio slugs.
- `/sitemap-index.xml` references the main, Services, Portfolio, Blog, and image sitemaps.
- `/sitemaps/images.xml` derives images only from existing public projections.
- `/robots.txt` exposes public crawling and declares the sitemap and sitemap index.
- `/rss.xml` contains only published Blog results.
- All these routes use the canonical static site URL and five-minute revalidation where applicable.

## Incomplete or partial functionality

1. The typed search result is too small: it has only title, description, and href, with no stable ID, domain type, searchable projection, optional public image, or publication timestamp.
2. Search covers only Blog, Portfolio, and Services. Published Team, published Founder, and eligible Testimonials are absent.
3. Results are hard-limited to six per source and do not expose exact aggregate counts or pagination.
4. The route catches all loader failures as an empty result, which can make a real operational error look like a legitimate no-results state.
5. The shell dialog provides quick navigation but does not search CMS content while typing, group top CMS results, or link to a complete result set.
6. Search history/recent searches do not exist.
7. There is no dedicated `search` cache tag and content mutations do not explicitly invalidate a global search projection.
8. There are no automated search tests or test script.
9. A news sitemap route is not implemented and is absent from the sitemap index.
10. Search metadata does not vary with query (appropriate because the route is noindex), and no page-level JSON-LD is present. No JSON-LD is required for an internal noindex search-result page.

## Broken or misleading behavior

- A repository/database failure is currently converted into `groups = []`, so users see a no-results message instead of the route error state.
- The modal footer says “live CMS results” although it only offers quick navigation plus full-page form submission.
- Result counts describe only the first six matches from each source, not the total matching public corpus.
- Existing mojibake punctuation is present in search copy and should be corrected while touching the search-owned presentation.

## Required Sprint 16B completion work

- Introduce one typed, public-only search index/query contract.
- Preserve repository/RLS publication filters while adding Team, Founder, and Testimonials.
- Provide exact bounded pagination and domain counts without loading the full corpus into the browser.
- Add a dedicated five-minute `search` cache tag and invalidate it from relevant publish/update/unpublish/archive/delete/media actions.
- Upgrade the existing dialog instead of replacing it: debounced Server Action lookup, grouped top results, keyboard behavior, “view all,” and privacy-safe recent searches.
- Add deterministic pure-contract tests covering empty, mixed, publication-state exclusion, special characters, pagination, and cache invalidation declarations.
- Add a valid empty-capable news sitemap that never invents news entries and include it in the sitemap index.
- Preserve the existing sitemap, robots, RSS, public repository, authentication, admin, and CMS architectures.

## Files and systems that should not be rewritten

- Authentication, middleware, permissions, and RLS helper functions.
- Contact Leads/CRM data, email delivery, and analytics.
- Existing Blog, Portfolio, Services, Team, Founder, Testimonials, and Media CRUD implementations.
- Existing public page designs outside Search and the shell search dialog.
- Existing canonical navigation definitions and command-dialog primitives.
- Existing publication policies and Media Library visibility rules.
- Database schema unless an efficient exact public search query proves a forward migration necessary. No migration should be created merely to satisfy sprint ceremony.

## Audit conclusion

The interrupted implementation established a sound public-only foundation but is not a complete global search system. Completion should extend the existing repository → cached public loader → Server Component/Server Action architecture, not introduce a third-party engine or a parallel content model. The security boundary is already strong and must remain stricter than presentation-layer filtering.
