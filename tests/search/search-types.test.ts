import assert from "node:assert/strict";
import test from "node:test";

import {
  matchedTextParts,
  normalizeSearchPage,
  normalizeSearchPageSize,
  normalizeSearchQuery,
  searchPageHref,
} from "../../src/lib/search/search-types.ts";

test("normalizes empty, oversized, and special-character queries safely", () => {
  assert.equal(normalizeSearchQuery(""), "");
  assert.equal(
    normalizeSearchQuery("  AI_%' automation  "),
    "AI_%' automation",
  );
  assert.equal(normalizeSearchQuery("x".repeat(150)).length, 100);
});

test("normalizes pagination to supported public limits", () => {
  assert.equal(normalizeSearchPage(0), 1);
  assert.equal(normalizeSearchPage(3), 3);
  assert.equal(normalizeSearchPageSize(24), 24);
  assert.equal(normalizeSearchPageSize(99), 12);
});

test("builds encoded, deterministic result URLs", () => {
  assert.equal(
    searchPageHref({ page: 2, pageSize: 24, query: "AI & SaaS", type: "blog" }),
    "/search?q=AI+%26+SaaS&page=2&pageSize=24&type=blog",
  );
});

test("highlights matches without interpreting regular-expression characters", () => {
  assert.deepEqual(matchedTextParts("Build with AI_% safely", "AI_%"), [
    { match: false, text: "Build with " },
    { match: true, text: "AI_%" },
    { match: false, text: " safely" },
  ]);
});
