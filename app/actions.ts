"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { SUBSCRIBE_COOKIE } from "@/lib/subscription";

export async function subscribe() {
  const store = await cookies();
  // No maxAge/expires => session cookie: survives refresh and navigation,
  // cleared when the browser session ends.
  store.set(SUBSCRIBE_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  revalidatePath("/", "layout");
}

export async function unsubscribe() {
  const store = await cookies();
  store.delete(SUBSCRIBE_COOKIE);
  revalidatePath("/", "layout");
}
