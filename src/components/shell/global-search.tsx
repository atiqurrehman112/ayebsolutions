"use client";

import { ArrowRight, Clock3, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  CommandDialog,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command-menu";
import { IconButton } from "@/components/ui/icon-button";
import { searchNavigation } from "@/config/navigation";
import { searchTopResults } from "@/lib/actions/search";
import {
  normalizeSearchQuery,
  searchResultTypes,
  searchTypeLabels,
  type PublicSearchResult,
} from "@/lib/search/search-types";
import type { ShellLink } from "@/types/global-settings";

const recentSearchKey = "ayeb-search-history";

function GlobalSearch({
  brandName = "Ayeb Solutions",
  links = searchNavigation,
}: {
  readonly brandName?: string;
  readonly links?: readonly ShellLink[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<readonly PublicSearchResult[]>([]);
  const [recent, setRecent] = useState<readonly string[]>([]);
  const [pending, startTransition] = useTransition();
  const request = useRef(0);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        window.sessionStorage.getItem(recentSearchKey) ?? "[]",
      );
      if (Array.isArray(saved))
        setRecent(
          saved
            .filter((item): item is string => typeof item === "string")
            .slice(0, 5),
        );
    } catch {
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    const normalized = normalizeSearchQuery(query);
    const id = ++request.current;
    if (normalized.length < 2) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      startTransition(async () => {
        const response = await searchTopResults(normalized).catch(() => null);
        if (request.current === id) setResults(response?.results ?? []);
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  function remember(value: string) {
    const normalized = normalizeSearchQuery(value);
    if (normalized.length < 2) return;
    const next = [
      normalized,
      ...recent.filter((item) => item !== normalized),
    ].slice(0, 5);
    setRecent(next);
    try {
      window.sessionStorage.setItem(recentSearchKey, JSON.stringify(next));
    } catch {
      // Search remains usable when browser storage is unavailable.
    }
  }

  function clearRecent() {
    setRecent([]);
    try {
      window.sessionStorage.removeItem(recentSearchKey);
    } catch {
      // Search remains usable when browser storage is unavailable.
    }
  }

  function navigate(href: string) {
    setOpen(false);
    router.push(href);
  }

  function viewAll(value = query) {
    const normalized = normalizeSearchQuery(value);
    if (normalized.length < 2) return;
    remember(normalized);
    navigate(`/search?q=${encodeURIComponent(normalized)}`);
  }

  return (
    <>
      <IconButton
        label="Search site"
        variant="ghost"
        onClick={() => setOpen(true)}
      >
        <Search className="size-5" aria-hidden="true" />
      </IconButton>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={`Search ${brandName}`}
        description="Search published services, projects, articles, people, and verified client feedback."
      >
        <form
          action="/search"
          method="get"
          className="border-b"
          onSubmit={(event) => {
            event.preventDefault();
            viewAll();
          }}
        >
          <div className="flex items-center gap-2 px-3">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="header-search" className="sr-only">
              Search published content
            </label>
            <input
              id="header-search"
              name="q"
              type="search"
              minLength={2}
              maxLength={100}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search services, work, people, and insights"
              className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="focus-ring rounded-md px-3 py-2 text-xs font-semibold hover:bg-accent"
            >
              Search
            </button>
          </div>
        </form>
        <CommandList>
          {query.trim().length >= 2 ? (
            <>
              {searchResultTypes.map((type) => {
                const items = results.filter((item) => item.type === type);
                return items.length ? (
                  <CommandGroup key={type} heading={searchTypeLabels[type]}>
                    {items.map((item) => (
                      <CommandItem
                        key={`${item.type}-${item.id}`}
                        value={`${item.title} ${item.excerpt}`}
                        onSelect={() => {
                          remember(query);
                          navigate(item.url);
                        }}
                      >
                        <Search className="size-4" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">
                            {item.title}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.excerpt}
                          </span>
                        </span>
                        <CommandShortcut>Open</CommandShortcut>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ) : null;
              })}
              {pending ? (
                <p
                  className="px-4 py-6 text-center text-sm text-muted-foreground"
                  role="status"
                >
                  Searching published content…
                </p>
              ) : results.length ? (
                <CommandGroup heading="Complete results">
                  <CommandItem
                    value={`view all ${query}`}
                    onSelect={() => viewAll()}
                  >
                    <ArrowRight className="size-4" aria-hidden="true" />
                    <span>
                      View all results for “{normalizeSearchQuery(query)}”
                    </span>
                    <CommandShortcut>Enter</CommandShortcut>
                  </CommandItem>
                </CommandGroup>
              ) : (
                <p
                  className="px-4 py-6 text-center text-sm text-muted-foreground"
                  role="status"
                >
                  No published content matched this search.
                </p>
              )}
            </>
          ) : (
            <>
              {recent.length ? (
                <CommandGroup heading="Recent searches">
                  {recent.map((item) => (
                    <CommandItem
                      key={item}
                      value={`recent ${item}`}
                      onSelect={() => viewAll(item)}
                    >
                      <Clock3 className="size-4" aria-hidden="true" />
                      <span className="flex-1 truncate">{item}</span>
                    </CommandItem>
                  ))}
                  <CommandItem
                    value="clear recent searches"
                    onSelect={clearRecent}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    <span>Clear recent searches</span>
                  </CommandItem>
                </CommandGroup>
              ) : null}
              <CommandGroup heading="Quick navigation">
                {links.map((item) => (
                  <CommandItem
                    key={item.href}
                    value={`${item.label} ${item.description ?? ""}`}
                    onSelect={() => navigate(item.href)}
                  >
                    {item.icon ? (
                      <item.icon className="size-4" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="size-4" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                    <CommandShortcut>Go</CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
        <div className="border-t p-2 text-center text-xs text-muted-foreground">
          Published content only · Esc closes search
        </div>
      </CommandDialog>
    </>
  );
}

export { GlobalSearch };
