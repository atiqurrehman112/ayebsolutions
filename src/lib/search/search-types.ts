export const searchResultTypes = [
  "blog",
  "portfolio",
  "service",
  "team",
  "founder",
  "testimonial",
] as const;

export type SearchResultType = (typeof searchResultTypes)[number];

export const searchTypeLabels: Readonly<Record<SearchResultType, string>> = {
  blog: "Insights",
  portfolio: "Portfolio",
  service: "Services",
  team: "Team",
  founder: "Founder",
  testimonial: "Testimonials",
};

export interface SearchResultImage {
  readonly alt: string;
  readonly height: number | null;
  readonly url: string;
  readonly width: number | null;
}

export interface PublicSearchResult {
  readonly excerpt: string;
  readonly id: string;
  readonly image: SearchResultImage | null;
  readonly publishedAt: string | null;
  readonly title: string;
  readonly type: SearchResultType;
  readonly url: string;
}

export type SearchCounts = Readonly<Record<SearchResultType, number>>;

export interface PublicSearchPage {
  readonly counts: SearchCounts;
  readonly page: number;
  readonly pageSize: number;
  readonly results: readonly PublicSearchResult[];
  readonly topResults: readonly PublicSearchResult[];
  readonly total: number;
  readonly totalPages: number;
}

export interface PublicSearchOptions {
  readonly page?: number;
  readonly pageSize?: number;
  readonly query: string;
  readonly types?: readonly SearchResultType[];
}

export const emptySearchCounts = (): SearchCounts => ({
  blog: 0,
  portfolio: 0,
  service: 0,
  team: 0,
  founder: 0,
  testimonial: 0,
});

export function normalizeSearchQuery(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 100);
}

export function normalizeSearchPage(value: number | undefined) {
  return Number.isFinite(value) ? Math.max(1, Math.floor(value ?? 1)) : 1;
}

export function normalizeSearchPageSize(value: number | undefined) {
  const supported = [12, 24, 48] as const;
  return supported.includes(value as (typeof supported)[number])
    ? (value as (typeof supported)[number])
    : 12;
}

export function searchPageHref(input: {
  readonly page: number;
  readonly pageSize: number;
  readonly query: string;
  readonly type?: SearchResultType;
}) {
  const params = new URLSearchParams({ q: input.query });
  if (input.page > 1) params.set("page", String(input.page));
  if (input.pageSize !== 12) params.set("pageSize", String(input.pageSize));
  if (input.type) params.set("type", input.type);
  return `/search?${params}`;
}

export function matchedTextParts(text: string, query: string) {
  const term = normalizeSearchQuery(query);
  if (!term) return [{ match: false, text }] as const;
  const lowerText = text.toLocaleLowerCase();
  const lowerTerm = term.toLocaleLowerCase();
  const parts: { match: boolean; text: string }[] = [];
  let cursor = 0;
  let index = lowerText.indexOf(lowerTerm, cursor);
  while (index >= 0) {
    if (index > cursor)
      parts.push({ match: false, text: text.slice(cursor, index) });
    parts.push({ match: true, text: text.slice(index, index + term.length) });
    cursor = index + term.length;
    index = lowerText.indexOf(lowerTerm, cursor);
  }
  if (cursor < text.length)
    parts.push({ match: false, text: text.slice(cursor) });
  return parts.length ? parts : [{ match: false, text }];
}
