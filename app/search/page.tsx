import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getCategories,
  getRecentArticles,
  searchArticles,
} from "@/lib/api";
import { SearchForm } from "@/components/search-form";
import { ArticleGrid, ArticleGridSkeleton } from "@/components/article-card";

export const metadata: Metadata = {
  title: "Search",
  description: "Search Vercel Daily articles by keyword and category.",
  openGraph: { title: "Search | Vercel Daily", url: "/search" },
};

function first(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight">Search</h1>
      {/* searchParams is request-time data, so it is read inside Suspense. */}
      <Suspense fallback={<ArticleGridSkeleton count={3} />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchContent({
  searchParams,
}: {
  searchParams: PageProps<"/search">["searchParams"];
}) {
  const sp = await searchParams;
  const q = first(sp.q).trim();
  const category = first(sp.category);
  const categories = await getCategories();

  return (
    <>
      <div className="mt-6">
        <SearchForm
          initialQuery={q}
          initialCategory={category}
          categories={categories}
        />
      </div>
      <div className="mt-10">
        {/* key => new boundary per query => skeleton shows while searching */}
        <Suspense key={`${q}|${category}`} fallback={<ArticleGridSkeleton count={3} />}>
          <Results q={q} category={category} />
        </Suspense>
      </div>
    </>
  );
}

async function Results({ q, category }: { q: string; category: string }) {
  // Searching starts at 3 characters; shorter input is treated as no search.
  const searching = q.length >= 3 || category !== "";
  if (!searching) {
    const recent = await getRecentArticles(6);
    return (
      <>
        <h2 className="mb-6 text-xl font-semibold">Recent articles</h2>
        <ArticleGrid articles={recent} />
      </>
    );
  }
  const results = await searchArticles(q.length >= 3 ? q : "", category);
  if (results.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-neutral-500">
        No articles found{q ? ` for “${q}”` : ""}. Try a different keyword or
        category.
      </p>
    );
  }
  return (
    <>
      <h2 className="mb-6 text-xl font-semibold">
        {results.length} result{results.length > 1 ? "s" : ""}
      </h2>
      <ArticleGrid articles={results} />
    </>
  );
}
