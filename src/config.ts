// Deployment settings. Everything here is PUBLIC: Vite copies VITE_* values into the browser bundle.
// Never put API keys, bot tokens or Google credentials in a VITE_* variable.

/**
 * Public Google Calendar embed link (Google Calendar > Settings > "Integrate calendar" > "Public URL / Embed code",
 * copy the address inside src="..."). Only https://calendar.google.com/calendar/embed... is accepted.
 * Leave empty to hide the Availability section.
 */
function parseCalendarUrl(rawValue: string | undefined): URL | null {
  const raw = (rawValue ?? "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.hostname !== "calendar.google.com" || !url.pathname.startsWith("/calendar/embed")) return null;
    // Month view, no extra chrome. Timezone matches the business (Philippines).
    url.searchParams.set("mode", "MONTH");
    url.searchParams.set("showTitle", "0");
    url.searchParams.set("showPrint", "0");
    url.searchParams.set("showTabs", "0");
    url.searchParams.set("showCalendars", "0");
    url.searchParams.set("showTz", "0");
    url.searchParams.set("hl", "en");
    if (!url.searchParams.has("ctz")) url.searchParams.set("ctz", "Asia/Manila");
    return url;
  } catch {
    return null;
  }
}

const MAIN_CALENDAR = parseCalendarUrl(import.meta.env.VITE_GOOGLE_CALENDAR_EMBED_URL);
export const CALENDAR_EMBED_URL = MAIN_CALENDAR?.toString() ?? "";

/**
 * One availability calendar per branch. Set VITE_GOOGLE_CALENDAR_EMBED_URL_PAMPANGA / _LAGUNA / _MANILA to give a branch its own calendar.
 * A branch without its own link uses the main VITE_GOOGLE_CALENDAR_EMBED_URL, so for now all three can show the same calendar.
 */
const BRANCH_CALENDARS: Record<string, URL | null> = {
  Pampanga: parseCalendarUrl(import.meta.env.VITE_GOOGLE_CALENDAR_EMBED_URL_PAMPANGA) ?? MAIN_CALENDAR,
  Laguna: parseCalendarUrl(import.meta.env.VITE_GOOGLE_CALENDAR_EMBED_URL_LAGUNA) ?? MAIN_CALENDAR,
  Manila: parseCalendarUrl(import.meta.env.VITE_GOOGLE_CALENDAR_EMBED_URL_MANILA) ?? MAIN_CALENDAR,
};

/** The embed link for one branch ("" if none is set up). */
export function calendarForBranch(branch: string): string {
  return BRANCH_CALENDARS[branch]?.toString() ?? "";
}

/** One calendar showing every branch's calendar together (Google lets one embed hold several calendars). */
export function calendarForAllBranches(): string {
  const urls = Object.values(BRANCH_CALENDARS).filter((u): u is URL => !!u);
  if (urls.length === 0) return CALENDAR_EMBED_URL;
  const combined = new URL((MAIN_CALENDAR ?? urls[0]).toString());
  const sources = new Set<string>();
  for (const u of urls) for (const s of u.searchParams.getAll("src")) sources.add(s);
  combined.searchParams.delete("src");
  for (const s of sources) combined.searchParams.append("src", s);
  return combined.toString();
}

/** Supabase project address (https only). Public by design: the anon key can only call the read-only functions public_devices and public_reviews. */
export const SUPABASE_URL = (() => {
  const raw = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.origin : "";
  } catch {
    return "";
  }
})();
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();
