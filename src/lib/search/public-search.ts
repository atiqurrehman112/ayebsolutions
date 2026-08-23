import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import type { Database } from "@/types/database";
import { PublicSearchRepository } from "./public-search-repository";
import {
  emptySearchCounts,
  normalizeSearchPage,
  normalizeSearchPageSize,
  type PublicSearchOptions,
  type PublicSearchPage,
} from "./search-types";

function empty(options: PublicSearchOptions): PublicSearchPage {
  return {
    counts: emptySearchCounts(),
    page: normalizeSearchPage(options.page),
    pageSize: normalizeSearchPageSize(options.pageSize),
    results: [],
    topResults: [],
    total: 0,
    totalPages: 0,
  };
}

const searchCached = unstable_cache(
  async (options: PublicSearchOptions) => {
    if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
      return empty(options);
    const client = createClient<Database>(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
    return new PublicSearchRepository(client).search(options);
  },
  ["public-search-index"],
  {
    revalidate: 300,
    tags: [
      "search",
      "blog",
      "portfolio",
      "services",
      "team",
      "founder",
      "testimonials",
      "media",
    ],
  },
);

export async function searchPublishedContent(options: PublicSearchOptions) {
  return searchCached(options);
}

export type {
  PublicSearchPage,
  PublicSearchResult,
  SearchCounts,
  SearchResultType,
} from "./search-types";
