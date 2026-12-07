"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatInrFromPaise } from "@/lib/money";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { cn } from "@/lib/utils";

type Suggestion = {
  id: string;
  slug: string;
  name: string;
  salts: string | null;
  manufacturer: string | null;
  dosage: string | null;
  pricePaise: number;
  priceSuffix: string | null;
  category: { name: string } | null;
};

type Props = {
  placeholder?: string;
  onFilter: (query: string) => void;
  initialQuery?: string;
  value?: string;
  /** Set false to keep the legacy Enter-only behaviour without suggestions. */
  suggestions?: boolean;
};

const DEBOUNCE_MS = 200;
const MIN_QUERY_LENGTH = 2;

export function ProductSearch({
  placeholder = "Search medicines by name, composition...",
  onFilter,
  initialQuery = "",
  value,
  suggestions = true,
}: Props) {
  const router = useRouter();
  const [localQuery, setLocalQuery] = useState(value !== undefined ? value : (initialQuery ?? ""));
  const [fetched, setFetched] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<{ key: string; index: number } | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRequestId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  // Controlled mode: adopt external value changes (e.g. "Clear search")
  // during render, per React's "adjusting state when props change" pattern.
  const [prevValue, setPrevValue] = useState(value);
  if (value !== undefined && value !== prevValue) {
    setPrevValue(value);
    setLocalQuery(value);
  }

  const trimmedQuery = localQuery.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, DEBOUNCE_MS);
  const shouldFetchSuggestions = suggestions && debouncedQuery.length >= MIN_QUERY_LENGTH;

  // Fetch suggestions. `listRequestId` guards against stale responses and
  // abortRef cancels in-flight requests on new keystrokes/unmount.
  useEffect(() => {
    if (!shouldFetchSuggestions) {
      return;
    }

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    const requestId = ++listRequestId.current;

    fetch(`/api/search/products?q=${encodeURIComponent(debouncedQuery)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Request failed");
        const data = (await response.json()) as { products?: Suggestion[] };
        if (listRequestId.current !== requestId) return;
        setFetched(Array.isArray(data.products) ? data.products : []);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (listRequestId.current !== requestId) return;
        setFetched([]);
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, shouldFetchSuggestions]);

  // Close on outside pointer press; ignore presses inside the field.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setHighlight(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Abort any in-flight request when the component unmounts.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Reset highlight whenever the visible list changes: a different query or a
  // fresh fetch invalidates any previously highlighted row.
  const listKey = `${debouncedQuery}|${fetched.length}`;
  const [prevListKey, setPrevListKey] = useState(listKey);
  if (listKey !== prevListKey) {
    setPrevListKey(listKey);
    setHighlight(null);
  }

  const showList = open && shouldFetchSuggestions;
  const visibleSuggestions = useMemo(() => fetched.slice(0, 8), [fetched]);
  const highlightIndex =
    highlight !== null && showList && visibleSuggestions[highlight.index]
      ? highlight.index
      : -1;

  const submitSearch = useCallback(
    (query: string) => {
      setOpen(false);
      setHighlight(null);
      inputRef.current?.blur();
      onFilter(query);
    },
    [onFilter],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showList) {
      if (event.key === "Escape") {
        setOpen(false);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setHighlight({
          key: listKey,
          index:
            highlightIndex < 0
              ? 0
              : (highlightIndex + 1) % visibleSuggestions.length,
        });
        break;
      case "ArrowUp":
        event.preventDefault();
        setHighlight({
          key: listKey,
          index:
            highlightIndex < 0
              ? visibleSuggestions.length - 1
              : (highlightIndex - 1 + visibleSuggestions.length) % visibleSuggestions.length,
        });
        break;
      case "Home":
        event.preventDefault();
        setHighlight({ key: listKey, index: 0 });
        break;
      case "End":
        event.preventDefault();
        setHighlight({ key: listKey, index: visibleSuggestions.length - 1 });
        break;
      case "Enter": {
        event.preventDefault();
        const selected = highlightIndex >= 0 ? visibleSuggestions[highlightIndex] : undefined;
        if (selected) {
          setOpen(false);
          router.push(`/products/${selected.slug}`);
        } else {
          submitSearch(localQuery);
        }
        break;
      }
      case "Escape":
        event.preventDefault();
        setOpen(false);
        setHighlight(null);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  const handleClear = () => {
    setLocalQuery("");
    setOpen(false);
    setHighlight(null);
    onFilter("");
    inputRef.current?.focus();
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls="product-search-suggestions"
          aria-autocomplete="list"
          aria-activedescendant={
            showList && highlightIndex >= 0
              ? `product-search-option-${highlightIndex}`
              : undefined
          }
          value={localQuery}
          onChange={(e) => {
            setLocalQuery(e.target.value);
            if (e.target.value.trim()) {
              setOpen(true);
            }
          }}
          onFocus={() => {
            if (shouldFetchSuggestions) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          className="pl-9 transition-all focus:ring-2 ring-primary/20"
          autoComplete="off"
        />
        {localQuery && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 p-1 hover:text-foreground text-muted-foreground transition-colors"
            aria-label="Clear search"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {showList && (
        <div
          id="product-search-suggestions"
          role="listbox"
          aria-label="Product suggestions"
          className="absolute top-full left-0 right-0 z-40 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-border bg-popover shadow-lg"
        >
          {visibleSuggestions.length > 0 ? (
            <div className="divide-y divide-border/50">
              {visibleSuggestions.map((product, index) => (
                <div
                  key={product.id}
                  id={`product-search-option-${index}`}
                  role="option"
                  aria-selected={index === highlightIndex}
                  tabIndex={-1}
                  onClick={() => router.push(`/products/${product.slug}`)}
                  onMouseEnter={() => setHighlight({ key: listKey, index })}
                  className={cn(
                    "flex cursor-pointer items-start gap-4 px-4 py-3 transition-colors",
                    index === highlightIndex ? "bg-muted" : "hover:bg-muted/80",
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {[product.manufacturer, product.dosage].filter(Boolean).join(" · ") ||
                        product.salts ||
                        product.category?.name ||
                        "Pharmaceutical product"}
                    </p>
                  </div>
                  <p className="font-semibold text-primary whitespace-nowrap">
                    {formatInrFromPaise(product.pricePaise)}
                    {product.priceSuffix ? ` ${product.priceSuffix}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-muted-foreground">
                No products found matching &ldquo;{trimmedQuery}&rdquo;
              </p>
              <Link
                href={`/products?q=${encodeURIComponent(trimmedQuery)}`}
                onClick={() => setOpen(false)}
                className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
              >
                View full catalog
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
