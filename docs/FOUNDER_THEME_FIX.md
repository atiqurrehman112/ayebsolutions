# Founder Theme Compatibility Hotfix

## Root cause

Founder Page Polish 2 assigned fixed dark HSL colors to `.founderSection`, its editorial container, biography text, borders, expertise cards, metrics, direction cards, and social controls. Those declarations bypassed the application's existing `next-themes` class and the semantic variables defined in `src/app/globals.css`. Consequently, changing or persisting the global theme could update the header, footer, and other pages but could not change the main Founder composition.

## Affected components

- `src/features/team/components/team-page.module.css`
- `src/features/admin/components/admin-founder.module.css`

No React data flow, Theme Provider, global token, CMS, repository, Server Action, database, RLS, authentication, or Media Library code changed.

## Fix

The Founder page-level background, editorial surface, text, muted text, borders, cards, metrics, direction panels, social controls, focus states, and shadows now use the established `--background`, `--card`, `--foreground`, `--muted`, `--muted-foreground`, `--border`, and `--primary` tokens. The existing `.dark` class changes those values globally, so the Founder presentation follows the selected and persisted theme without JavaScript or a second theme system.

The portrait backdrop, image badge overlay, restrained blue highlights, and blue conversion CTA remain intentionally branded. They no longer force the surrounding page into a dark palette. The Admin live preview uses the same semantic content surfaces while retaining its intentional portrait backdrop.

## Theme behavior

- Light mode: light page background, white editorial surface, dark primary text, muted gray supporting text, light borders and cards, and the established branded portrait/CTA treatments.
- Dark mode: dark global background and card surfaces, light text, dark muted cards, subtle borders, and the same branded portrait/CTA treatments.
- Theme persistence continues to be owned by the existing `next-themes` provider and `ayeb-theme` storage key.

## Verification

- ESLint
- Strict TypeScript
- Production build
- `git diff --check`
- Public search regression tests
- `/team` HTTP status, one-H1, canonical, Person JSON-LD, and Founder image checks
- Generated CSS inspection confirms the Founder surfaces reference global semantic variables

Interactive browser discovery returned no available browser session. Accordingly, no visual browser-based light/dark switching claim is made; this tooling limitation is included in the delivery report.

## Deployment

The production commit and deployment status are recorded in the final delivery report after Vercel verification.
