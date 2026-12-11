import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BASE = process.env.API_BASE_URL;
const TOKEN = process.env.API_BYPASS_TOKEN ?? "";

// Access control for article pages:
// 1. Unknown slugs get a real HTTP 404 here, before the page streams (a page
//    that calls notFound() after streaming starts would still answer 200).
// 2. Responses are tagged with the paywall status for easy inspection. The
//    actual paywall (not rendering the body) lives in the server component.
export async function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug) {
    const res = await fetch(`${BASE}/products/${encodeURIComponent(slug)}`, {
      headers: { "x-vercel-protection-bypass": TOKEN },
      next: { revalidate: 3600 },
    });
    if (res.status === 404) {
      return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
    }
  }

  const subscribed = request.cookies.get("vd_subscribed")?.value === "1";
  const response = NextResponse.next();
  response.headers.set("x-paywall", subscribed ? "open" : "active");
  return response;
}

export const config = {
  matcher: "/articles/:path*",
};
