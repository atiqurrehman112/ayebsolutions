"use server";

import { z } from "zod";
import { searchPublishedContent } from "@/lib/search/public-search";

const querySchema = z.string().trim().min(2).max(100);

export async function searchTopResults(query: string) {
  const parsed = querySchema.safeParse(query);
  if (!parsed.success) return null;
  const page = await searchPublishedContent({
    page: 1,
    pageSize: 12,
    query: parsed.data,
  });
  return {
    counts: page.counts,
    results: page.topResults,
    total: page.total,
  };
}
