import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  FileSearch,
  MessageSquareQuote,
  Sparkles,
  UserRound,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ComponentType } from "react";
import { Container } from "@/components/layout/primitives";
import { Button } from "@/components/ui/button";
import {
  matchedTextParts,
  searchPageHref,
  searchResultTypes,
  type PublicSearchPage,
  type SearchResultType,
} from "@/lib/search/search-types";
import { SearchController } from "./search-controller";

const typePresentation: Record<
  SearchResultType,
  {
    readonly icon: ComponentType<{ className?: string }>;
    readonly label: string;
  }
> = {
  blog: { icon: BookOpen, label: "Insights" },
  portfolio: { icon: BriefcaseBusiness, label: "Portfolio" },
  service: { icon: Sparkles, label: "Services" },
  team: { icon: UsersRound, label: "Team" },
  founder: { icon: UserRound, label: "Founder" },
  testimonial: { icon: MessageSquareQuote, label: "Testimonials" },
};

function Highlight({
  query,
  text,
}: {
  readonly query: string;
  readonly text: string;
}) {
  return matchedTextParts(text, query).map((part, index) =>
    part.match ? (
      <mark
        key={`${part.text}-${index}`}
        className="rounded bg-primary/10 px-0.5 text-foreground"
      >
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}

function Filters({
  query,
  results,
  selectedType,
}: {
  readonly query: string;
  readonly results: PublicSearchPage;
  readonly selectedType?: SearchResultType;
}) {
  const total = Object.values(results.counts).reduce(
    (sum, value) => sum + value,
    0,
  );
  return (
    <nav
      aria-label="Filter search results"
      className="mt-8 overflow-x-auto pb-2"
    >
      <ul className="flex min-w-max gap-2">
        <li>
          <Link
            href={searchPageHref({
              page: 1,
              pageSize: results.pageSize,
              query,
            })}
            aria-current={!selectedType ? "page" : undefined}
            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
          >
            All <span aria-hidden="true">{total}</span>
          </Link>
        </li>
        {searchResultTypes.map((type) => {
          const count = results.counts[type];
          const { icon: Icon, label } = typePresentation[type];
          return (
            <li key={type}>
              <Link
                href={searchPageHref({
                  page: 1,
                  pageSize: results.pageSize,
                  query,
                  type,
                })}
                aria-current={selectedType === type ? "page" : undefined}
                className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
              >
                <Icon className="size-4" aria-hidden="true" />
                {label} <span aria-hidden="true">{count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ResultCard({
  query,
  result,
}: {
  readonly query: string;
  readonly result: PublicSearchPage["results"][number];
}) {
  const { icon: Icon, label } = typePresentation[result.type];
  return (
    <li>
      <Link
        prefetch
        href={result.url}
        className="focus-ring group grid h-full min-h-44 overflow-hidden rounded-2xl border bg-card shadow-xs transition duration-300 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none sm:grid-cols-[8rem_1fr]"
      >
        {result.image ? (
          <span className="relative min-h-36 overflow-hidden bg-muted sm:min-h-full">
            <Image
              src={result.image.url}
              alt={result.image.alt}
              fill
              sizes="(min-width: 768px) 128px, 100vw"
              className="object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </span>
        ) : (
          <span className="grid min-h-28 place-items-center bg-muted/50 text-muted-foreground sm:min-h-full">
            <Icon className="size-7" aria-hidden="true" />
          </span>
        )}
        <span className="flex min-w-0 flex-col p-5">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <Icon className="size-3.5" aria-hidden="true" /> {label}
          </span>
          <span className="mt-3 text-lg font-semibold tracking-tight">
            <Highlight query={query} text={result.title} />
          </span>
          <span className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            <Highlight query={query} text={result.excerpt} />
          </span>
          <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold">
            Explore
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </span>
        </span>
      </Link>
    </li>
  );
}

function Pagination({
  query,
  results,
  selectedType,
}: {
  readonly query: string;
  readonly results: PublicSearchPage;
  readonly selectedType?: SearchResultType;
}) {
  if (results.totalPages <= 1) return null;
  const href = (page: number) =>
    searchPageHref({
      page,
      pageSize: results.pageSize,
      query,
      type: selectedType,
    });
  return (
    <nav
      aria-label="Search result pages"
      className="mt-12 flex items-center justify-between gap-4 border-t pt-6"
    >
      <Button
        asChild={results.page > 1}
        disabled={results.page <= 1}
        variant="outline"
      >
        {results.page > 1 ? (
          <Link href={href(results.page - 1)}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Previous
          </Link>
        ) : (
          <span>Previous</span>
        )}
      </Button>
      <p className="text-sm text-muted-foreground">
        Page {results.page} of {results.totalPages}
      </p>
      <Button
        asChild={results.page < results.totalPages}
        disabled={results.page >= results.totalPages}
        variant="outline"
      >
        {results.page < results.totalPages ? (
          <Link href={href(results.page + 1)}>
            Next <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span>Next</span>
        )}
      </Button>
    </nav>
  );
}

export function SearchPage({
  query,
  results,
  selectedType,
}: {
  readonly query: string;
  readonly results: PublicSearchPage;
  readonly selectedType?: SearchResultType;
}) {
  return (
    <section
      aria-labelledby="search-heading"
      className="section-spacing min-h-[70vh]"
    >
      <Container size="wide">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Global search
          </p>
          <h1
            id="search-heading"
            className="mt-4 text-balance text-4xl font-bold tracking-tight sm:text-6xl"
          >
            Find the right path forward.
          </h1>
          <p className="mt-5 text-pretty text-lg leading-8 text-muted-foreground">
            Search published services, project work, insights, people, and
            verified client feedback from one place.
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          <SearchController initialQuery={query} />
        </div>
        <div aria-live="polite" className="mx-auto mt-10 max-w-6xl">
          {query.length < 2 ? (
            <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
              <FileSearch className="mx-auto size-8" aria-hidden="true" />
              <p className="mt-4 font-medium text-foreground">
                Start with at least two characters
              </p>
              <p className="mt-2 text-sm">
                Results update after a short pause while you type.
              </p>
            </div>
          ) : results.total === 0 ? (
            <div className="rounded-2xl border border-dashed p-10 text-center">
              <p className="font-semibold">
                No published content matched “{query}”.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a broader term, remove the content filter, or browse the
                main navigation.
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link href="/search">Clear search</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold">
                    {results.total} {results.total === 1 ? "result" : "results"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Only content that passes its public publication rules is
                    included.
                  </p>
                </div>
                <div
                  className="flex gap-2 text-sm"
                  aria-label="Results per page"
                >
                  {[12, 24, 48].map((size) => (
                    <Link
                      key={size}
                      href={searchPageHref({
                        page: 1,
                        pageSize: size,
                        query,
                        type: selectedType,
                      })}
                      aria-current={
                        results.pageSize === size ? "page" : undefined
                      }
                      className="focus-ring inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 aria-[current=page]:bg-muted"
                    >
                      {size}
                    </Link>
                  ))}
                </div>
              </div>
              <Filters
                query={query}
                results={results}
                selectedType={selectedType}
              />
              <ul className="mt-8 grid gap-4 lg:grid-cols-2">
                {results.results.map((result) => (
                  <ResultCard
                    key={`${result.type}-${result.id}`}
                    query={query}
                    result={result}
                  />
                ))}
              </ul>
              <Pagination
                query={query}
                results={results}
                selectedType={selectedType}
              />
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
