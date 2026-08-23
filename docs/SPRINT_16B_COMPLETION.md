# Sprint 16B Completion — Global Search and Discovery

## Summary

Sprint 16B completed and hardened the interrupted search implementation without rewriting the working CMS. A single database-side public projection now powers the full results route and global search dialog across Blog, Portfolio, Services, Team, Founder, and Testimonials. Search remains read-only, server-mediated, bounded, cached, and subject to caller RLS.

## Implementation

- Added the typed `PublicSearchRepository`, public result/page contracts, exact cross-domain counts, type filters, and 12/24/48 server pagination.
- Added a security-invoker PostgreSQL RPC using literal case-insensitive matching. It returns public fields only and excludes every non-public status at the query boundary.
- Upgraded `/search` with result images, literal match highlighting, category counts, pagination, mobile layouts, honest zero/error states, one H1, and reduced-motion-aware interactions.
- Upgraded the existing global dialog with debounced Server Action search, grouped top results, View all results, keyboard navigation, and clearable session-only recent searches.
- Added `search` cache invalidation to relevant Blog, Portfolio, Team, Founder, Testimonial, and Media mutations.
- Added stable Team and Testimonial result anchors.
- Added an eligible two-day Blog News sitemap. Empty eligibility produces valid empty XML; no entries are invented.

## Security and publication rules

The RPC is `SECURITY INVOKER`, so anonymous RLS remains authoritative. It additionally requires `published` content for all domains; Testimonials must also be approved and consent verified. Related media must be both published and public. Searchable text omits emails, social URLs, CRM records, contact leads, internal notes, and private media. Query input is normalized, length limited, treated literally, and never interpolated into SQL.

## Caching and performance

One RPC performs filtering, exact counting, global pagination, and bounded modal ranking, avoiding browser database loading and N+1 queries. Results use five-minute tagged caching and all relevant publication mutations invalidate the shared `search` tag. The dialog requests one bounded response after a 250 ms debounce.

## Tests

The search suite verifies normalization, malicious/special characters, empty input, pagination, highlighting, all six domain sources, publication/approval/consent/media predicates, security-invoker execution, bounded limits, CRM exclusion, and cache invalidation contracts. SQL and repository boundaries cover zero, one-domain, mixed, unpublished, scheduled, archived, inactive/private, and no-result behavior without inserting fabricated production records.

## Verification

- Search contract suite: PASS (8/8)
- ESLint with zero warnings: PASS
- Strict TypeScript: PASS
- Next.js production build: PASS (36/36 static pages; `/search` and all XML routes emitted)
- `git diff --check`: PASS
- Linked Supabase migration: applied successfully; subsequent dry-run reports zero pending migrations
- Local production HTTP acceptance: PASS for `/search`, `/search?q=test`, `/sitemap.xml`, `/sitemap-index.xml`, `/sitemaps/images.xml`, `/sitemaps/news.xml`, `/robots.txt`, and `/rss.xml`
- Source scan: zero TODO, FIXME, `console.log`, or explicit `any` in `src` and search tests

Git, deployment, and production route evidence is recorded in the final handoff after push.

## Known limitations

- Recent searches are intentionally per-tab/session and never synchronized.
- Search uses bounded literal substring matching rather than relevance analytics; no behavior or popularity data is fabricated.
- The News sitemap is empty unless a published article in the published `news` category is within Google's two-day eligibility window.
