import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getAllArticles,
  getArticle,
  getTrendingArticles,
  type Article,
} from "@/lib/api";
import { isSubscribed } from "@/lib/subscription";
import { ArticleGrid, ArticleGridSkeleton, formatDate } from "@/components/article-card";
import { SubscribeCta } from "@/components/subscribe";

// Pre-render every article at build time (needed so `await params` is static).
export async function generateStaticParams() {
  const all = await getAllArticles();
  return all.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      authors: [article.author],
      images: [{ url: article.image, alt: article.title }],
    },
  };
}

export default async function ArticlePage({
  params,
}: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {/* Static shell: header + image are public even behind the paywall. */}
      <header>
        <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">
          {article.category}
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
          {article.title}
        </h1>
        <p className="mt-4 text-neutral-500">
          By {article.author} · {formatDate(article.publishedAt)}
        </p>
      </header>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
        <Image
          src={article.image}
          alt={article.title}
          fill
          priority
          sizes="(min-width: 768px) 768px, 100vw"
          className="object-cover"
        />
      </div>

      {/* Dynamic hole: reads the cookie to decide paywall vs full content. */}
      <Suspense fallback={<BodyFallback />}>
        <ArticleBody article={article} />
      </Suspense>

      <section className="mt-16">
        <h2 className="mb-6 text-2xl font-bold">Trending articles</h2>
        <Suspense fallback={<ArticleGridSkeleton count={3} />}>
          <Trending slug={article.slug} />
        </Suspense>
      </section>
    </article>
  );
}

async function ArticleBody({ article }: { article: Article }) {
  if (await isSubscribed()) {
    return (
      <div className="mt-8 space-y-5 text-lg leading-8 text-neutral-800">
        {article.content.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    );
  }
  // Paywalled: only the teaser is rendered. The remaining paragraphs never
  // leave the server for non-subscribers.
  return (
    <div className="mt-8">
      <p className="text-lg leading-8 text-neutral-800">{article.content[0]}</p>
      <div className="relative -mt-2 h-24 bg-gradient-to-b from-transparent to-white" />
      <SubscribeCta title="Keep reading with a free subscription" />
    </div>
  );
}

function BodyFallback() {
  return (
    <div className="mt-8 animate-pulse space-y-3" role="status" aria-label="Loading article">
      <div className="h-5 w-full rounded bg-neutral-200" />
      <div className="h-5 w-5/6 rounded bg-neutral-200" />
      <div className="h-5 w-2/3 rounded bg-neutral-200" />
    </div>
  );
}

async function Trending({ slug }: { slug: string }) {
  const articles = await getTrendingArticles(slug, 3);
  return <ArticleGrid articles={articles} />;
}
