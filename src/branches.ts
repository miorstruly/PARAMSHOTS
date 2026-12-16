// Booking form for each branch. To add or change a branch, edit this list.
export const BRANCHES = [
  { name: "Laguna", url: "https://forms.gle/JLSPf6FSGydnYS7T9" },
  { name: "Pampanga", url: "https://forms.gle/P1G5cL8gCnAG73AQ8" },
  { name: "Manila", url: "https://forms.gle/gxjidwHPcQvzL1qv5" },
] as const;

/** Order the branches are shown in on the site. With one phone per branch, Laguna ends up in the middle card. */
export const DISPLAY_ORDER = ["Pampanga", "Laguna", "Manila"] as const;

/** Sort position of a branch name from the database (unknown branches go last). */
export function displayRank(branch: string | null | undefined): number {
  const b = (branch ?? "").trim().toLowerCase();
  const i = DISPLAY_ORDER.findIndex((x) => b.includes(x.toLowerCase()));
  return i === -1 ? DISPLAY_ORDER.length : i;
}

/** The short branch name ("Laguna") for a database value like "Laguna" or "Laguna Branch". Null if unknown. */
export function branchLabel(branch: string | null | undefined): string | null {
  const b = (branch ?? "").trim().toLowerCase();
  if (!b) return null;
  return BRANCHES.find((x) => b.includes(x.name.toLowerCase()))?.name ?? null;
}

/** The booking form for a branch name from the database (case-insensitive, "Manila Branch" also matches). Null if unknown. */
export function formUrlFor(branch: string | null | undefined): string | null {
  const b = (branch ?? "").trim().toLowerCase();
  if (!b) return null;
  return BRANCHES.find((x) => b === x.name.toLowerCase() || b.includes(x.name.toLowerCase()))?.url ?? null;
}
