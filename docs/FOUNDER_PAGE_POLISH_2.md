# Founder Page Polish 2

## Current architecture audit

The Founder remains one published singleton. `/admin/founder` submits the existing Zod-validated Founder Server Action, which writes through `FounderRepository`. The public `getPublishedFounderProfile` loader uses the anonymous Supabase client and existing published-only RLS policy, resolves profile, cover, and OpenGraph assets through `MediaRepository`, and caches the projection for five minutes under the `founder` and `media` tags. `/team` remains a Server Component and receives the public Founder projection without direct database access from presentation code.

No database column, migration, repository, Server Action, authentication rule, permission, Site Settings contract, or Media Library workflow changed in this release.

## Public presentation

- Replaced the competing generic Team hero with a founder-led editorial introduction.
- Made the CMS founder name the single page H1, paired with the title, location, introduction, and large Media Library portrait.
- Added an honest portrait-unavailable treatment without generating or fabricating an image.
- Separated the biography into a readable About composition with a stronger opening paragraph and optional personal quote.
- Grouped only stored skills and technologies into Engineering, Product, AI and automation, or Technology presentation groups.
- Presented only stored experience, project, and client values as editorial metrics.
- Added conditional Vision, Mission, Certifications, social/contact, and CTA sections.
- External links retain protected target behavior and descriptive accessible labels.
- The CTA uses the configured Founder label and URL, with the established Contact form as the fallback destination.

## Admin preview

The existing editor and save workflow remain unchanged. Its live preview now mirrors the public dark editorial treatment, including identity, location, large portrait ratio, expertise, About content, and CTA. Unsaved-change protection, draft/publish controls, Media Library selection, validation, and read-only permissions remain intact.

## Responsive and visual behavior

The Founder composition uses a two-column identity layout at desktop widths, a controlled stacked layout below 1024px, and single-column sections on mobile. Expertise and direction grids collapse cleanly, metrics stack below 640px, and the CTA changes to a vertical layout below 768px. The section uses an intentionally dark branded surface in both site themes, with explicit high-contrast text, borders, focus states, and restrained blue accents.

Motion is limited to small portrait and social-link interactions and is disabled under `prefers-reduced-motion`. The page adds no animation library or public client component.

## Accessibility and SEO

- Exactly one meaningful H1 on `/team` in both published and empty-Founder states.
- Semantic biography, definition-list metrics, headings, lists, blockquotes, and landmarks.
- Founder portrait uses Media Library alt text with a contextual fallback.
- Social links include founder-specific accessible labels and visible focus styles.
- Canonical metadata, Founder SEO overrides, OpenGraph media, BreadcrumbList, WebPage, Organization, and Person structured data remain unchanged.

## Verification

- Strict TypeScript
- ESLint with zero warnings
- Production build
- `git diff --check`
- Public search tests
- `/team` HTTP, H1, canonical, and Person JSON-LD checks
- Production smoke test after deployment

Interactive browser tooling was queried for responsive and theme QA. Its availability and any resulting limitation are reported in the final delivery summary.
