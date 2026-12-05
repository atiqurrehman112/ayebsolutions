import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const migration = readFileSync(
  new URL(
    "../../supabase/migrations/202608240001_public_search_discovery.sql",
    import.meta.url,
  ),
  "utf8",
).toLowerCase();

test("the public index covers every supported discovery domain", () => {
  for (const source of [
    "blog_articles",
    "portfolio_projects",
    "services",
    "team_members",
    "founder_profile",
    "testimonials",
  ]) {
    assert.match(migration, new RegExp(`from public\\.${source}`));
  }
});

test("draft, scheduled, archived, inactive, unapproved, and unconsented records are excluded", () => {
  assert.ok((migration.match(/status = 'published'/g) ?? []).length >= 6);
  assert.match(migration, /approval_status = 'approved'/);
  assert.match(migration, /consent_verified = true/);
  assert.match(migration, /visibility = 'public'/);
  assert.match(migration, /media\.status = 'published'/);
});

test("search is literal, bounded, paginated, and executes with caller RLS", () => {
  assert.match(migration, /security invoker/);
  assert.match(migration, /position\(lower\(trim\(p_query\)\)/);
  assert.match(migration, /greatest\(p_offset, 0\)/);
  assert.match(migration, /least\(greatest\(p_limit, 1\), 48\)/);
  assert.doesNotMatch(migration, /contact_leads|email_history|internal_notes/);
});

test("publishing actions invalidate the shared search cache tag", () => {
  const actionFiles = [
    "blog",
    "portfolio",
    "team",
    "founder",
    "testimonials",
    "media",
  ];
  for (const file of actionFiles) {
    const source = readFileSync(
      new URL(`../../src/lib/actions/${file}.ts`, import.meta.url),
      "utf8",
    );
    assert.match(
      source,
      /revalidateTag\("search"\)/,
      `${file} must invalidate search`,
    );
  }
});
