import { cookies } from "next/headers";

export const SUBSCRIBE_COOKIE = "vd_subscribed";

// Reads a runtime API, so callers must sit inside a <Suspense> boundary.
export async function isSubscribed(): Promise<boolean> {
  const store = await cookies();
  return store.get(SUBSCRIBE_COOKIE)?.value === "1";
}
