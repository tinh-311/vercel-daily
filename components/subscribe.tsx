import { subscribe, unsubscribe } from "@/app/actions";
import { isSubscribed } from "@/lib/subscription";

// Async server components: they read the cookie, so they must be rendered
// inside <Suspense> (the rest of the page stays in the static shell).

export async function SubscribeControl() {
  if (await isSubscribed()) {
    return (
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
          Subscribed
        </span>
        <form action={unsubscribe}>
          <button className="rounded-full px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100">
            Unsubscribe
          </button>
        </form>
      </div>
    );
  }
  return (
    <form action={subscribe}>
      <button className="rounded-full bg-black px-4 py-1.5 text-sm font-medium text-white hover:bg-neutral-800">
        Subscribe
      </button>
    </form>
  );
}

export function SubscribeControlFallback() {
  return <div className="h-8 w-24 animate-pulse rounded-full bg-neutral-200" />;
}

export async function HeroSubscribe() {
  if (await isSubscribed()) return null;
  return (
    <form action={subscribe}>
      <button className="rounded-xl border border-neutral-300 px-6 py-3 font-medium hover:bg-neutral-50">
        Subscribe
      </button>
    </form>
  );
}

export function SubscribeCta({ title }: { title: string }) {
  return (
    <section className="rounded-2xl bg-black p-8 text-center text-white">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-neutral-300">
        Subscribe to Vercel Daily for unlimited access. It is free and needs no
        account.
      </p>
      <form action={subscribe} className="mt-6">
        <button className="rounded-xl bg-white px-6 py-3 font-medium text-black hover:bg-neutral-200">
          Subscribe now
        </button>
      </form>
    </section>
  );
}
