// Turns what the database returns (via the public_devices / public_reviews functions) into what the site shows.
// Pure functions only, so they can be unit tested: see publicData.test.ts.

export type Rate = { label: string; minDays: number; maxDays: number | null; dailyRate: number; handlingFee: number };

export type SiteDevice = {
  key: string;
  name: string;
  storage: string;
  color: string;
  /** Every branch that has this exact model, colour and storage. */
  branches: string[];
  inclusions: string[];
  rates: Rate[];
};

export type SiteReview = {
  id: string;
  name: string;
  role: string;
  stars: number;
  quote: string;
  image?: string;
};

export type Plan = { name: string; price: string; per: string; duration: string; highlight: boolean; features: string[] };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object";
const str = (v: unknown, max: number) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");
const num = (v: unknown) => {
  const n = typeof v === "string" && v.trim() === "" ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

/** Lowercase letters and digits only, so "iPhone 17 Promax" and "iPhone 17 Pro Max" are the same model. */
export const modelKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

function parseRates(data: unknown): Rate[] {
  if (!Array.isArray(data)) return [];
  const out: Rate[] = [];
  for (const r of data) {
    if (!isObj(r)) continue;
    const label = str(r.label, 40), minDays = num(r.min_days), dailyRate = num(r.daily_rate), fee = num(r.handling_fee) ?? 0;
    const maxRaw = r.max_days == null ? null : num(r.max_days);
    if (!label || minDays == null || minDays < 1 || dailyRate == null || dailyRate <= 0 || fee < 0) continue;
    if (maxRaw != null && maxRaw < minDays) continue;
    out.push({ label, minDays, maxDays: maxRaw, dailyRate, handlingFee: fee });
  }
  return out.sort((a, b) => a.minDays - b.minDays);
}

/** Active devices from the database. The same model/colour/storage in several branches becomes one entry listing its branches. */
export function parseDevices(data: unknown): SiteDevice[] {
  if (!Array.isArray(data)) return [];
  const byKey = new Map<string, SiteDevice>();
  for (const d of data) {
    if (!isObj(d)) continue;
    const name = str(d.device_name, 80), storage = str(d.storage, 20), color = str(d.color, 40);
    if (!name || !storage || !color) continue;
    const key = `${modelKey(name)}|${modelKey(storage)}|${modelKey(color)}`;
    const branch = str(d.branch, 80);
    const inclusions = Array.isArray(d.inclusions) ? d.inclusions.map((x) => str(x, 80)).filter(Boolean) : [];
    const rates = parseRates(d.rates);
    const cur = byKey.get(key);
    if (!cur) {
      byKey.set(key, { key, name, storage, color, branches: branch ? [branch] : [], inclusions: Array.from(new Set(inclusions)), rates });
      continue;
    }
    if (branch && !cur.branches.includes(branch)) cur.branches.push(branch);
    for (const i of inclusions) if (!cur.inclusions.includes(i)) cur.inclusions.push(i);
    if (cur.rates.length === 0) cur.rates = rates;
  }
  return Array.from(byKey.values());
}

/** Reviews an admin marked "show on website". `photoBase` is the public URL of the review-photos bucket. */
export function parseReviews(data: unknown, photoBase: string, limit = 12): SiteReview[] {
  if (!Array.isArray(data)) return [];
  const out: SiteReview[] = [];
  for (const r of data) {
    if (!isObj(r)) continue;
    const id = str(r.id, 60), rating = num(r.rating);
    if (!id || rating == null || rating < 1 || rating > 5) continue;
    const path = str(r.photo_path, 200);
    const safePath = path && !path.includes("..") && /^[\w./ -]+$/.test(path) ? path : "";
    out.push({
      id,
      name: str(r.display_name, 60) || "ParamShots renter",
      role: str(r.branch, 80) || "ParamShots renter",
      stars: Math.round(rating),
      quote: str(r.review_text, 1200),
      ...(safePath && photoBase ? { image: `${photoBase}/${safePath.split("/").map(encodeURIComponent).join("/")}` } : {}),
    });
    if (out.length >= limit) break;
  }
  return out;
}

const peso = (n: number) => `₱${new Intl.NumberFormat("en-PH", { maximumFractionDigits: 2 }).format(n)}`;
const daysText = (min: number, max: number | null) => (max == null ? `${min}+ days` : min === max ? `${min} day` : `${min}–${max} days`);

/** Marketing bullets that are not stored in the database, by plan name. Rates and handling fees always come from the database. */
const PLAN_EXTRAS: Record<string, string[]> = {
  premium: ["Full device access", "Accessories included", "Messenger support"],
  standard: ["Everything in Premium", "Priority booking", "Extended support hours"],
  "long rent": ["Everything in Standard", "Bigger Discount", "Best value rate"],
};
const GENERIC_EXTRAS = ["Full device access", "Accessories included", "Messenger support"];

/** One pricing card per day-range, built from every active device. If devices price a range differently, the card shows the lowest ("from"). */
export function buildPlans(devices: SiteDevice[]): Plan[] {
  type Acc = { label: string; min: number; max: number | null; lo: number; hi: number; feeLo: number; feeHi: number };
  const acc = new Map<string, Acc>();
  for (const d of devices) {
    for (const r of d.rates) {
      const k = `${r.label.toLowerCase()}|${r.minDays}|${r.maxDays ?? ""}`;
      const a = acc.get(k);
      if (!a) acc.set(k, { label: r.label, min: r.minDays, max: r.maxDays, lo: r.dailyRate, hi: r.dailyRate, feeLo: r.handlingFee, feeHi: r.handlingFee });
      else { a.lo = Math.min(a.lo, r.dailyRate); a.hi = Math.max(a.hi, r.dailyRate); a.feeLo = Math.min(a.feeLo, r.handlingFee); a.feeHi = Math.max(a.feeHi, r.handlingFee); }
    }
  }
  const list = Array.from(acc.values()).sort((a, b) => a.min - b.min);
  const standardAt = list.findIndex((a) => a.label.toLowerCase() === "standard");
  const highlightAt = standardAt >= 0 ? standardAt : list.length === 3 ? 1 : -1;
  return list.map((a, i) => {
    const fee = a.feeHi === 0 ? "Free handling fee" : a.feeLo === a.feeHi ? `Additional ${peso(a.feeLo)} handling fee` : a.feeLo === 0 ? `Handling fee up to ${peso(a.feeHi)}` : `Additional handling fee from ${peso(a.feeLo)}`;
    return {
      name: a.label,
      price: peso(a.lo),
      per: a.lo === a.hi ? "per day" : "per day, from",
      duration: daysText(a.min, a.max),
      highlight: i === highlightAt,
      features: [...(PLAN_EXTRAS[a.label.toLowerCase()] ?? GENERIC_EXTRAS), fee],
    };
  });
}
