import Link from "next/link";
import { Suspense } from "react";
import { SubscribeControl, SubscribeControlFallback } from "./subscribe";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <svg width="18" height="16" viewBox="0 0 76 65" aria-hidden="true">
              <path d="M37.59.25l36.95 64H.64l36.95-64z" fill="currentColor" />
            </svg>
            Vercel Daily
          </Link>
          <nav aria-label="Main" className="flex items-center gap-4 text-sm text-neutral-600">
            <Link href="/" className="hover:text-black">
              Home
            </Link>
            <Link href="/search" className="hover:text-black">
              Search
            </Link>
          </nav>
        </div>
        <Suspense fallback={<SubscribeControlFallback />}>
          <SubscribeControl />
        </Suspense>
      </div>
    </header>
  );
}
