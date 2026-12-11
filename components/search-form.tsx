"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Props = {
  initialQuery: string;
  initialCategory: string;
  categories: { slug: string; name: string }[];
};

export function SearchForm({ initialQuery, initialCategory, categories }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function go(q: string, c: string) {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (c) params.set("category", c);
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `/search?${qs}` : "/search"));
  }

  // Debounced auto-search. Every keystroke resets the timer. Fewer than 3
  // characters never searches, but an emptied input clears the stale results.
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      if (initialQuery) go("", category);
      return;
    }
    if (trimmed.length < 3) return;
    if (trimmed === initialQuery) return; // already showing these results
    timer.current = setTimeout(() => go(query, category), 400);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault(); // explicit submit: Enter or the button, no debounce
    if (timer.current) clearTimeout(timer.current);
    go(query, category);
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className="flex flex-col gap-3 sm:flex-row"
    >
      <label className="sr-only" htmlFor="q">
        Search articles
      </label>
      <input
        id="q"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search articles (min. 3 characters)"
        className="min-w-0 flex-1 rounded-xl border border-neutral-300 px-4 py-3 outline-none focus:border-black"
      />
      <label className="sr-only" htmlFor="category">
        Category
      </label>
      <select
        id="category"
        value={category}
        onChange={(e) => {
          setCategory(e.target.value);
          go(query, e.target.value);
        }}
        className="rounded-xl border border-neutral-300 bg-white px-4 py-3 outline-none focus:border-black"
      >
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="rounded-xl bg-black px-6 py-3 font-medium text-white hover:bg-neutral-800"
      >
        {pending ? "Searching…" : "Search"}
      </button>
    </form>
  );
}
