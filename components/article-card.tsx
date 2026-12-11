import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/api";

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group flex flex-col">
      <Link href={`/articles/${article.slug}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
          <Image
            src={article.image}
            alt={article.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        <p className="mt-4 text-xs font-medium uppercase tracking-widest text-neutral-500">
          {article.category} · {formatDate(article.publishedAt)}
        </p>
        <h3 className="mt-2 text-lg font-semibold leading-snug group-hover:underline">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-neutral-500">{article.excerpt}</p>
      </Link>
    </article>
  );
}

export function ArticleGrid({ articles }: { articles: Article[] }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} />
      ))}
    </div>
  );
}

export function ArticleGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-label="Loading articles"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/3] rounded-2xl bg-neutral-200" />
          <div className="mt-4 h-3 w-1/3 rounded bg-neutral-200" />
          <div className="mt-3 h-5 w-3/4 rounded bg-neutral-200" />
          <div className="mt-3 h-4 w-full rounded bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}
