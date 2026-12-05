# Master Completion Checklist

## Sprint 13C — Founder Profile CMS

- [x] Forward-only singleton Founder migration with Media Library relationships, audit fields, trigger, indexes, and RLS
- [x] Typed Founder repository, database contracts, Zod validation, Server Action, and tagged public loader
- [x] Protected `/admin/founder` editor with role-aware read/write behavior and published Media Library selection
- [x] Full identity, biography, contact, social, experience, expertise, direction, availability, and publication fields
- [x] Public `/team` founder centerpiece uses published CMS data and conditional Person schema
- [x] Independent graceful fallback when no published Founder record exists
- [x] Server-first rendering, responsive admin/public layouts, dark mode, visible focus, and reduced motion
- [x] Forward-only Founder expansion for short introduction, location, badge, display order, SEO fields, and OpenGraph media
- [x] Founder CTA/live-preview polish and structured Portfolio case-study CMS with typed Media Library roles
- [x] Founder-led `/team` editorial hierarchy, grouped CMS expertise, accessible social/contact presentation, responsive metrics, and matching Admin preview
- [x] Explicit save-draft, publish, and unpublish workflows with success/error/loading/empty states
- [x] Safe rich biography formatting, responsive live preview, and unsaved-change protection
- [x] CMS-driven Team metadata and Person schema with graceful optional-field omission

## Sprint 13B — Premium Team Page & CMS Integration

- [x] Public `/team` route with five-minute ISR and graceful CMS failure handling
- [x] Static editorial hero, founder spotlight, company culture, values, and hiring CTA
- [x] Published-only Team CMS member projection through existing repositories and RLS
- [x] Featured-first, display-order, name sorting with optional Media Library portraits
- [x] Honest empty state with founder content preserved
- [x] Header, mobile, mega-menu, footer, search, and sitemap Team destinations use `/team`
- [x] Canonical, Open Graph, Twitter, Organization, WebPage, Person, and BreadcrumbList SEO
- [x] One H1, semantic hierarchy, keyboard focus, dark mode, and reduced-motion support

## Sprint 13A — Team CMS

- [x] Forward-only `team_members` migration with indexes, audit fields, trigger, and RLS
- [x] Typed Team repository, generated-style database contracts, and Zod validation
- [x] Role-aware Team Server Actions for CRUD, publication, featured placement, and ordering
- [x] Protected Team list with search, filters, sorting, and 25/50/100 pagination
- [x] Accessible create/edit/delete dialogs and Media Library portrait selection
- [x] Drag-and-drop ordering with keyboard-accessible move controls
- [x] Loading, error, empty, read-only, responsive, and reduced-motion states
- [x] Admin sidebar and dashboard registration; no public Team route

## Foundation

- [ ] Project created
- [ ] Git configured
- [ ] Vercel connected
- [ ] Environment configured

## UI

- [x] Design system
- [x] Navigation
- [x] Footer
- [x] Homepage hero (Sprint 4A)
- [x] Homepage trust and social proof (Sprint 4B)
- [x] Homepage services overview (Sprint 4C)
- [x] Homepage portfolio and case studies preview (Sprint 4D)
- [x] Homepage interactive AI automation showcase (Sprint 4E)
- [x] Homepage development process and why choose Ayeb (Sprint 4F)
- [x] Homepage industries showcase (Sprint 4G)
- [x] Homepage frequently asked questions (Sprint 4H)
- [x] Homepage final conversion CTA (Sprint 4I)
- [x] Premium homepage agency experience and focused testimonial carousel (Sprint 11A)
- [x] Premium CMS-backed portfolio listing and case-study experience (Sprint 11B)
- [x] Premium CMS-backed Blog listing and editorial reading experience (Sprint 11C)
- [x] Premium static About agency experience (Sprint 11D)
- [x] Services landing page (Sprint 5A)
- [x] Web development service page (Sprint 5B)
- [x] AI automation service page (Sprint 5C)
- [x] Custom SaaS service page (Sprint 5D)
- [x] UI/UX design service page (Sprint 5E)
- [x] API integration service page (Sprint 5F)
- [x] Maintenance and support service page (Sprint 5G)
- [x] Portfolio landing page (Sprint 6A)
- [x] Portfolio project pages (Sprint 6B)
- [x] About page (Sprint 6C)
- [x] Contact page and static lead-capture UI (Sprint 6D)
- [x] Blog and insights landing page (Sprint 6E)
- [x] Individual blog article pages (Sprint 6F)
- [x] Admin shell and static authentication preview (Sprint 7A)
- [x] Static admin portfolio management preview (Sprint 7B)
- [x] Static admin blog management preview (Sprint 7C)
- [x] Static admin services management preview (Sprint 7D)
- [x] Static admin testimonials management preview (Sprint 7E)
- [x] Static admin media library preview (Sprint 7F)
- [x] Static admin contact leads management preview (Sprint 7G)
- [x] Static admin settings management preview (Sprint 7H)
- [x] Supabase admin authentication foundation (Sprint 8A)
- [x] Supabase CMS database foundation (Sprint 8B)
- [x] Portfolio CRUD integration with role-aware lifecycle actions (Sprint 8C)
- [x] Blog CRUD integration with editorial workflow and server-side discovery (Sprint 8D)
- [x] Services CRUD integration with sorting and publication workflow (Sprint 8E)
- [x] Testimonials CRUD integration with consent-aware moderation (Sprint 8F)
- [x] Cloudinary and Supabase media-library integration (Sprint 8G)
- [x] Supabase contact-leads CRM and Resend workflow (Sprint 8H)
- [x] Supabase site-settings CMS and public configuration integration (Sprint 8I)
- [x] Dynamic public portfolio with Supabase, ISR, filters, and project SEO (Sprint 9A)
- [x] Dynamic public blog with Supabase, ISR, discovery, and article SEO (Sprint 9B)
- [x] Dynamic public services with Supabase, ISR, filtering, and service SEO (Sprint 9C)
- [x] Dynamic production homepage with repository-backed CMS sections (Sprint 9D)
- [x] Dynamic public testimonials with consent-gated CMS content (Sprint 9E)
- [x] Production contact form with Supabase CRM capture and Resend delivery (Sprint 9F)
- [x] Premium Contact presentation with preserved production lead workflow (Sprint 11E)
- [x] Premium Testimonials presentation with preserved consent-gated CMS workflow (Sprint 11F)
- [x] Premium static business-solutions experience (Sprint 12A)
- [x] Premium reusable long-form service-detail experience (Sprint 12B)
- [x] Complete Cloudinary Media Library integration across public rendering and SEO (Sprint 10A)
- [x] Homepage
- [ ] Services
- [ ] Solutions
- [x] Portfolio
- [ ] Case Studies
- [x] Blog
- [ ] Careers
- [x] Contact

## CMS

- [x] Authentication foundation (Supabase Auth)
- [x] Database foundation, RLS, repositories, and validation (Supabase PostgreSQL)
- [ ] Dashboard
- [x] Blog management (Supabase CRUD integration)
- [x] Portfolio management (Supabase CRUD integration)
- [x] Static Services catalogue (obsolete admin Services module removed in CP4)
- [x] Testimonials management (Supabase CRUD integration)
- [x] Media library (Cloudinary and Supabase CRUD integration)
- [x] Contact leads (Supabase CRM and Resend email history)
- [x] Production Contact Leads CRM lifecycle, read state, important flags, request context, and bulk actions (Sprint 14A)
- [x] CRM Email Center with Resend replies, reusable templates, unified history, follow-up scheduling, reminders, analytics, and admin-only communication controls (Sprint 14B)
- [x] CRM analytics dashboard with SQL aggregation, Chart.js reporting, funnels, KPIs, reminders, activity, smart signals, conditional leaderboard, and exports (Sprint 14C)
- [x] Premium Blog CMS authoring, scheduling, Media Library galleries, safe rich content, autosave, preview, duplication, canonical SEO, categories, and public publishing integration (Sprint 15A)
- [x] Production public Blog listing and article experience with published-only visibility, editorial discovery rails, rich content, ISR, RSS, sitemap, and SEO (Sprint 15B)
- [x] Global Site Settings singleton CMS with Media Library branding and public integration (Sprint 13D)
- [x] Team management
- [x] Founder singleton management

## Quality

- [x] Responsive
- [x] Accessibility
- [x] SEO
- [ ] Dark mode
- [ ] Animations
- [x] Performance
- [x] Error handling

## Verification

- [ ] npm install
- [x] npm run lint
- [x] npm run build
- [x] npm run typecheck
- [x] No console errors
- [ ] No broken links
- [x] No duplicate components
- [x] Documentation updated

## Release

- [ ] GitHub merged
- [ ] Preview deployment verified
- [ ] Production deployment verified
- [ ] Domain connected
- [ ] Final review completed

The project is complete only when every checkbox above is checked.

## STABILIZATION-1 release gates

- [x] All 28 migrations replay on a brand-new Supabase project
- [x] Development seed applies without manual SQL
- [x] Linked migration history matches the repository
- [x] Linked database dry-run and lint pass
- [x] Admin/editor/viewer and inactive-profile RLS behavior verified on a clean project
- [x] Empty CRM analytics returns a complete zero-value contract
- [x] Contact RPC, initial history, and duplicate protection verified
- [x] Implemented public routes and XML assets return 200
- [x] Guest admin routes redirect to Login
- [x] Rendered internal-link crawl has zero broken destinations
- [x] Team public cache invalidation corrected
- [x] Failed email delivery attempts are retained in CRM history
- [x] Lint, strict TypeScript, production build, and diff validation pass
- [ ] Provision an approved production Auth user with an active admin profile
- [ ] Execute authenticated production CMS/CRM CRUD acceptance
- [ ] Execute authorized Cloudinary and Resend production acceptance
- [ ] Complete interactive browser console, hydration, keyboard, responsive, dark-mode, and reduced-motion acceptance
- [ ] Decide and separately scope Categories, Tags, and Users admin pages
- [x] Confirm the pushed revision is Ready in Vercel production

## STABILIZATION-2 production acceptance gates

- [x] Production Auth contains one confirmed user with one active admin profile
- [x] All implemented authenticated admin routes return HTTP 200 for that administrator
- [x] Production deployment for the acceptance fix is Ready and aliased to the public domain
- [x] Portfolio, Blog, Team, Founder, and Testimonials production RLS lifecycles were exercised with disposable records and cleaned up
- [x] Cloudinary plus Media Library persistence lifecycle was exercised with a disposable asset and cleaned up
- [x] Site Settings mutation path was verified end-to-end against the production database through a locally hosted production build, and test data was restored
- [x] Contact validation, CRM insert, initial history, two distinct email attempts, admin visibility, and cleanup were verified against production data through a locally hosted production build
- [x] Server Action runtime exports were corrected for every implemented CMS mutation module
- [x] Linked migration parity, dry-run, and database lint remain clean
- [ ] Replace the invalid local anon-role `SUPABASE_SERVICE_ROLE_KEY` value with an approved server-only production service-role/secret key
- [ ] Confirm production Resend acceptance and real inbox delivery; the available local key returns unauthorized
- [ ] Complete browser-driven production CRUD, hydration, keyboard, responsive, dark-mode, reduced-motion, and focus-management acceptance
- [ ] Complete independent catalog-level schema-drift comparison when PostgreSQL tooling is available
- [ ] Implement Categories, Tags, and Users admin routes only in an explicitly authorized future feature sprint

## Sprint 16B Global Search and Discovery

- [x] One typed public projection covers Blog, Portfolio, Services, Team, Founder, and Testimonials
- [x] PostgreSQL publication, approval, consent, media-visibility, and caller-RLS boundaries are enforced
- [x] `/search` supports URL state, exact counts, type filters, 12/24/48 pagination, highlighting, loading, error, and empty states
- [x] Global search supports debounced Server Action results, grouped keyboard navigation, and privacy-safe recent searches
- [x] Search cache uses the shared `search` tag and all relevant mutation boundaries invalidate it
- [x] Image, news, content, and sitemap-index XML routes contain public content only
- [x] Search contract and publication-boundary tests pass
