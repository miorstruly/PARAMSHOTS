import { cn } from "./cn";

export const ALL_BRANCHES = "All";

/** Branch names found in the data, in a stable order: the known branches first (as listed in branches.ts), then any others. */
export function branchOptions(values: Array<string | null | undefined>, known: readonly string[], ignore: string[] = []): string[] {
  const seen = new Set<string>();
  for (const v of values) {
    const b = (v ?? "").trim();
    if (b && !ignore.includes(b)) seen.add(b);
  }
  const rank = (b: string) => {
    const i = known.findIndex((k) => b.toLowerCase().includes(k.toLowerCase()));
    return i === -1 ? known.length : i;
  };
  return Array.from(seen).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

type BranchFilterProps = {
  /** Branch names to offer. "All" is added in front. */
  branches: string[];
  value: string;
  onChange: (branch: string) => void;
  /** Accessible name for the group, e.g. "Filter phones by branch". */
  label: string;
  className?: string;
  /** Show the "All" choice (default). Turn off when only one branch can be shown at a time. */
  showAll?: boolean;
};

/** Pill-style branch filter. "All" is the default. Hidden when there is nothing to choose between. */
export function BranchFilter({ branches, value, onChange, label, className, showAll = true }: BranchFilterProps) {
  if (branches.length < 2) return null;
  const options = showAll ? [ALL_BRANCHES, ...branches] : branches;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-[#e5e7eb] bg-white p-1 shadow-sm", className)}
    >
      {options.map((b) => {
        const selected = b === value;
        return (
          <button
            key={b}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(b)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0000]",
              selected ? "bg-[#7A0000] text-white shadow" : "text-[#4b5563] hover:bg-[#f3f4f6] hover:text-[#1c1c1e]"
            )}
          >
            {b}
          </button>
        );
      })}
    </div>
  );
}
