import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getFeaturedArticles } from "@/lib/api";
import { ArticleGrid } from "@/components/article-card";
import {
  BreakingBanner,
  BreakingBannerFallback,
} from "@/components/breaking-banner";
import { HeroSubscribe } from "@/components/subscribe";

export const metadata: Metadata = {
  title: "Home",
  description: "Featured stories and breaking news from Vercel Daily.",
  openGraph: { title: "Vercel Daily", url: "/" },
};

export default async function Home() {
  // Cached: part of the static shell.
  const featured = await getFeaturedArticles(6);
  const lead = featured[0];

  return (
    <>
      <Suspense fallback={<BreakingBannerFallback />}>
        <BreakingBanner />
      </Suspense>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-neutral-500">
            The Vercel Daily
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">
            News and insights for modern web developers.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-neutral-500">
            Changelogs, engineering deep dives, customer stories, and community
            updates, all in one place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/search"
              className="rounded-xl bg-black px-6 py-3 font-medium text-white hover:bg-neutral-800"
            >
              Browse articles →
            </Link>
            <Suspense fallback={null}>
              <HeroSubscribe />
            </Suspense>
          </div>
        </div>
        {lead && (
          <Link
            href={`/articles/${lead.slug}`}
            className="relative block aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100"
          >
            <Image
              src={lead.image}
              alt={lead.title}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </Link>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Featured</h2>
            <p className="mt-1 text-neutral-500">
              Handpicked stories from the team.
            </p>
          </div>
          <Link href="/search" className="text-neutral-500 hover:text-black">
            View all
          </Link>
        </div>
        <ArticleGrid articles={featured} />
      </section>
    </>
  );
}
