import { cacheLife } from "next/cache";
import { connection } from "next/server";

/**
 * Data layer. The provided API is a "swag store" (products), so every product
 * is adapted into an Article here. If you get a real articles API later, only
 * this file needs to change.
 */

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  images: string[];
  tags: string[];
  featured: boolean;
  createdAt: string;
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[]; // paragraphs
  category: string;
  categorySlug: string;
  author: string;
  publishedAt: string;
  image: string;
  featured: boolean;
};

export type Category = { slug: string; name: string };
export type BreakingNews = { title: string; description: string };

const BASE = process.env.API_BASE_URL;
const TOKEN = process.env.API_BYPASS_TOKEN;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "x-vercel-protection-bypass": TOKEN ?? "" },
  });
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  const json = await res.json();
  if (!json.success) throw new Error(`API error for ${path}`);
  return json.data as T;
}

function toArticle(p: Product): Article {
  const categoryName = p.category
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
  const price = `$${(p.price / 100).toFixed(2)}`;
  const firstSentence = p.description.split(/(?<=\.)\s/)[0];
  return {
    id: p.id,
    slug: p.slug,
    title: p.name,
    excerpt: firstSentence,
    content: [
      p.description,
      `Filed under ${categoryName}, this piece of Vercel gear is tagged ${p.tags.join(", ")}. It is built to look as good on a desk as it does in a conference hall.`,
      `The team lists it at ${price} ${p.currency}. Check back daily for new arrivals and updates from across the Vercel ecosystem.`,
    ],
    category: categoryName,
    categorySlug: p.category,
    author: "Vercel Daily Staff",
    publishedAt: p.createdAt,
    image: p.images[0],
    featured: p.featured,
  };
}

/* ---------- Cached (static) data ---------- */

export async function getAllArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  const products = await request<Product[]>("/products?limit=100");
  return products.map(toArticle);
}

export async function getFeaturedArticles(count = 6): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  const all = await getAllArticles();
  const featured = all.filter((a) => a.featured);
  const rest = all.filter((a) => !a.featured);
  return [...featured, ...rest].slice(0, count);
}

export async function getRecentArticles(count = 6): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  const all = await getAllArticles();
  return [...all]
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, count);
}

export async function getArticle(slug: string): Promise<Article | null> {
  "use cache";
  cacheLife("hours");
  const all = await getAllArticles();
  return all.find((a) => a.slug === slug) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  return request<Category[]>("/categories");
}

// Arguments become part of the cache key, so each (query, category) pair is
// cached separately. Filtering happens on the server.
export async function searchArticles(
  query: string,
  category: string,
): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  const q = query.trim().toLowerCase();
  const all = await getAllArticles();
  return all
    .filter((a) => !category || a.categorySlug === category)
    .filter(
      (a) =>
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q),
    )
    .slice(0, 5);
}

/* ---------- Dynamic data (fetched on every request) ---------- */

export async function getBreakingNews(): Promise<BreakingNews | null> {
  try {
    const promo = await request<{
      title: string;
      description: string;
      active: boolean;
    }>("/promotions", { cache: "no-store" });
    return promo.active
      ? { title: promo.title, description: promo.description }
      : null;
  } catch {
    return null;
  }
}

export async function getTrendingArticles(
  excludeSlug: string,
  count = 4,
): Promise<Article[]> {
  const products = await request<Product[]>("/products?limit=100", {
    cache: "no-store",
  });
  await connection(); // opt in to request-time work before using randomness
  const pool = products.filter((p) => p.slug !== excludeSlug).map(toArticle);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
