// Booking form for each branch. To add or change a branch, edit this list.
export const BRANCHES = [
  { name: "Laguna", url: "https://forms.gle/JLSPf6FSGydnYS7T9" },
  { name: "Pampanga", url: "https://forms.gle/P1G5cL8gCnAG73AQ8" },
  { name: "Manila", url: "https://forms.gle/gxjidwHPcQvzL1qv5" },
] as const;

/** The booking form for a branch name from the database (case-insensitive, "Manila Branch" also matches). Null if unknown. */
export function formUrlFor(branch: string | null | undefined): string | null {
  const b = (branch ?? "").trim().toLowerCase();
  if (!b) return null;
  return BRANCHES.find((x) => b === x.name.toLowerCase() || b.includes(x.name.toLowerCase()))?.url ?? null;
}
