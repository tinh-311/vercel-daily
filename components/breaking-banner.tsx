import { getBreakingNews } from "@/lib/api";

// Dynamic: fetched on every request, streamed in via <Suspense>.
export async function BreakingBanner() {
  const news = await getBreakingNews();
  if (!news) return null;
  return (
    <div className="bg-black text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 text-sm sm:px-6">
        <span className="shrink-0 rounded bg-white px-2 py-0.5 text-xs font-bold uppercase text-black">
          Breaking
        </span>
        <p className="truncate sm:whitespace-normal">
          <strong className="font-semibold">{news.title}</strong>{" "}
          <span className="text-neutral-300">{news.description}</span>
        </p>
      </div>
    </div>
  );
}

export function BreakingBannerFallback() {
  return <div className="h-11 animate-pulse bg-neutral-900" />;
}
