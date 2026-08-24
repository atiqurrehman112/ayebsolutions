# Founder and Portfolio Content Polish

## Summary

This release improves only the Founder singleton and Portfolio CMS/public case studies. It preserves authentication, CRM, Contact, Resend, Search, Blog, Site Settings, existing role permissions, cache architecture, and RLS behavior.

## Founder

- Preserved singleton draft/published visibility, Media Library selection, structured biography, expertise, social links, availability, SEO, and Person schema.
- Added optional `cta_label` and `cta_url` fields.
- Expanded the Admin live preview with expertise chips and CTA treatment.
- Added the configured CTA to the public Founder spotlight only when both fields exist.
- Missing media and unpublished profiles retain accessible, honest fallbacks.

## Portfolio fields

Migration `202608240003_founder_portfolio_content_polish.sql` adds client identity/confidentiality, external links, structured story fields, features, technical highlights, integrations, security considerations, services delivered, zero-or-more result metrics, timeline, canonical URL, and featured/hero/OpenGraph media references.

The existing `portfolio_project_media` join now assigns gallery, screenshot, mobile, desktop, before, or after roles. Existing media defaults to gallery. Existing challenge/solution values are preserved and backfilled. No record or media binary is fabricated.

## Admin experience

The existing accessible editor groups Overview, Client, Links, Media, Project Story, Features/Technologies/Services, Results, Timeline, SEO, and Publishing. Published Cloudinary images are selected from the existing Media Library; no second upload system exists. Multi-select collections support gallery and device/before-after roles. Unsaved edits receive browser/navigation and dialog-close warnings.

Result metrics use one truthful metric per line in `Label | Value | Description` form. Empty metrics remain valid.

## Public presentation

Published case studies conditionally render dedicated hero/featured media, confidential-client-safe metadata, live/GitHub/demo CTAs, structured story content, features, technologies, services, metrics, role-labelled galleries, timeline, and related projects. Empty optional fields do not create empty sections.

Dynamic metadata prefers the dedicated OpenGraph image and explicit canonical URL, then falls back to hero, featured, or gallery media. CreativeWork data includes eligible dedicated and gallery assets. Founder Person data remains CMS-backed and published-only.

## Validation and permissions

- Zod bounds text, arrays, UUIDs, URLs, dates, and metric objects.
- Completion date cannot precede start date.
- PostgreSQL constrains lengths, JSON array shape, date order, and media roles.
- Repository and Server Action boundaries remain authoritative.
- Editors manage content, Admins retain permanent delete, and Viewers remain read-only.
- Existing project and media RLS policies were not weakened or replaced.
- Anonymous project visibility remains published-only; public assets remain published/public-only.

## Verification

- Forward migration applied successfully to the linked database.
- Post-apply migration dry-run: zero pending.
- Linked database lint: zero findings.
- No production founder, project, client, result, URL, or metric data was fabricated.
- Conditional code paths cover zero, one, and multiple media/metric states.
- Final lint, strict TypeScript, production build, and whitespace results are recorded in the delivery report.
