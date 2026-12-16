import { useEffect, useState } from "react";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";
import { buildPlans, parseDevices, parseReviews, type Plan, type SiteDevice, type SiteReview } from "./publicData";

export type Loadable<T> = { status: "loading" } | { status: "error" } | { status: "ready"; data: T };

const PHOTO_BASE = SUPABASE_URL ? `${SUPABASE_URL}/storage/v1/object/public/review-photos` : "";

async function rpc(fn: string): Promise<unknown> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new Error("Database is not configured");
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" },
      body: "{}",
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`${fn} failed (${res.status})`);
    return await res.json();
  } finally {
    window.clearTimeout(timer);
  }
}

// One request per page load, shared by every component that asks.
let devicesPromise: Promise<SiteDevice[]> | null = null;
let reviewsPromise: Promise<SiteReview[]> | null = null;
const loadDevices = () => (devicesPromise ??= rpc("public_devices").then(parseDevices).catch((e) => { devicesPromise = null; throw e; }));
const loadReviews = () => (reviewsPromise ??= rpc("public_reviews").then((d) => parseReviews(d, PHOTO_BASE)).catch((e) => { reviewsPromise = null; throw e; }));

function useLoad<T>(load: () => Promise<T>): Loadable<T> {
  const [state, setState] = useState<Loadable<T>>({ status: "loading" });
  useEffect(() => {
    let live = true;
    load().then((data) => live && setState({ status: "ready", data }), () => live && setState({ status: "error" }));
    return () => { live = false; };
  }, [load]);
  return state;
}

/** Devices, pricing plans and reviews exactly as they are in the database. */
export function usePublicData() {
  const devices = useLoad(loadDevices);
  const reviews = useLoad(loadReviews);
  const plans: Loadable<Plan[]> = devices.status === "ready" ? { status: "ready", data: buildPlans(devices.data) } : devices;
  return { devices, plans, reviews };
}
