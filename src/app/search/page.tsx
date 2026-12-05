import type { Metadata } from "next";
import { SearchPage } from "@/features/search/components/search-page";
import { searchPublishedContent } from "@/lib/search/public-search";
import {
  normalizeSearchPage,
  normalizeSearchPageSize,
  normalizeSearchQuery,
  searchResultTypes,
  type SearchResultType,
} from "@/lib/search/search-types";
export const metadata: Metadata = {
  title: "Search",
  description:
    "Search Ayeb Solutions services, portfolio projects, and insights.",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};
export default async function SearchRoute({
  searchParams,
}: {
  readonly searchParams: Promise<{
    readonly page?: string | string[];
    readonly pageSize?: string | string[];
    readonly q?: string | string[];
    readonly type?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const one = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const query = normalizeSearchQuery(one(params.q) ?? "");
  const page = normalizeSearchPage(Number(one(params.page) ?? "1"));
  const pageSize = normalizeSearchPageSize(
    Number(one(params.pageSize) ?? "12"),
  );
  const typeValue = one(params.type);
  const type = searchResultTypes.includes(typeValue as SearchResultType)
    ? (typeValue as SearchResultType)
    : undefined;
  const results = await searchPublishedContent({
    page,
    pageSize,
    query,
    types: type ? [type] : undefined,
  });
  return <SearchPage query={query} results={results} selectedType={type} />;
}
