import type { DatabaseClient } from "@/lib/database/client";
import {
  emptySearchCounts,
  normalizeSearchPage,
  normalizeSearchPageSize,
  normalizeSearchQuery,
  searchResultTypes,
  type PublicSearchOptions,
  type PublicSearchPage,
  type PublicSearchResult,
  type SearchCounts,
  type SearchResultImage,
  type SearchResultType,
} from "./search-types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isSearchType(value: unknown): value is SearchResultType {
  return (
    typeof value === "string" &&
    searchResultTypes.includes(value as SearchResultType)
  );
}

function image(value: unknown): SearchResultImage | null {
  if (!isRecord(value) || typeof value.url !== "string") return null;
  return {
    alt: typeof value.alt === "string" ? value.alt : "",
    height: typeof value.height === "number" ? value.height : null,
    url: value.url,
    width: typeof value.width === "number" ? value.width : null,
  };
}

function result(value: unknown): PublicSearchResult | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isSearchType(value.type) ||
    typeof value.title !== "string" ||
    typeof value.url !== "string" ||
    typeof value.excerpt !== "string"
  )
    return null;
  return {
    excerpt: value.excerpt,
    id: value.id,
    image: image(value.image),
    publishedAt:
      typeof value.publishedAt === "string" ? value.publishedAt : null,
    title: value.title,
    type: value.type,
    url: value.url,
  };
}

function counts(value: unknown): SearchCounts {
  const output = emptySearchCounts();
  if (!isRecord(value)) return output;
  return Object.fromEntries(
    searchResultTypes.map((type) => [
      type,
      typeof value[type] === "number" ? Math.max(0, value[type]) : 0,
    ]),
  ) as unknown as SearchCounts;
}

export class PublicSearchRepository {
  constructor(private readonly client: DatabaseClient) {}

  async search(options: PublicSearchOptions): Promise<PublicSearchPage> {
    const query = normalizeSearchQuery(options.query);
    const page = normalizeSearchPage(options.page);
    const pageSize = normalizeSearchPageSize(options.pageSize);
    if (query.length < 2)
      return {
        counts: emptySearchCounts(),
        page,
        pageSize,
        results: [],
        topResults: [],
        total: 0,
        totalPages: 0,
      };
    const types = options.types
      ? [...new Set(options.types)].filter((type) =>
          searchResultTypes.includes(type),
        )
      : undefined;
    const { data, error } = await this.client.rpc("search_public_content", {
      p_limit: pageSize,
      p_offset: (page - 1) * pageSize,
      p_query: query,
      p_types: types?.length ? types : null,
    });
    if (error) throw error;
    const payload: unknown = data;
    if (!isRecord(payload)) throw new Error("Invalid public search response.");
    const total =
      typeof payload.total === "number" ? Math.max(0, payload.total) : 0;
    return {
      counts: counts(payload.counts),
      page,
      pageSize,
      results: Array.isArray(payload.results)
        ? payload.results.flatMap((item) => {
            const parsed = result(item);
            return parsed ? [parsed] : [];
          })
        : [],
      topResults: Array.isArray(payload.topResults)
        ? payload.topResults.flatMap((item) => {
            const parsed = result(item);
            return parsed ? [parsed] : [];
          })
        : [],
      total,
      totalPages: total ? Math.ceil(total / pageSize) : 0,
    };
  }
}
