import { useState } from "react";
import { calendarForBranch } from "./config";
import { DISPLAY_ORDER } from "./branches";
import { BranchFilter } from "./BranchFilter";

/**
 * Landing-page availability section with one calendar per branch (no "All" view).
 * Each branch has its own Google Calendar (see config.ts); a branch without one falls back to the main calendar.
 */
export default function AvailabilityCalendar() {
  const [branch, setBranch] = useState<string>(DISPLAY_ORDER[0]); // the main branch first
  const src = calendarForBranch(branch);
  const scope = `${branch} branch`;

  return (
    <section id="availability" aria-labelledby="availability-heading" className="relative z-10 mx-auto max-w-5xl px-5 py-12 md:py-20">
      <div className="mb-6 text-center md:mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#7A0000]">Check Dates</span>
        <h2 id="availability-heading" className="mt-2 text-4xl font-extrabold" style={{ fontFamily: "Manrope, sans-serif" }}>
          Availability
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#6b7280]">
          Check the calendar for dates that may already be booked. Availability is confirmed by ParamShots before your booking is finalized.
        </p>
        <BranchFilter className="mt-6" label="Filter availability by branch" branches={[...DISPLAY_ORDER]} value={branch} onChange={setBranch} showAll={false} />
      </div>

      {src ? (
        <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-sm">
          <iframe
            key={src}
            src={src}
            title={`ParamShots booking availability calendar, ${scope}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="block h-[520px] w-full border-0 sm:h-[600px]"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#d1d5db] bg-white px-6 py-12 text-center shadow-sm">
          <p className="text-base font-semibold text-[#1c1c1e]">Calendar coming soon</p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#6b7280]">
            Please message us to confirm your preferred dates while the online calendar is being set up.
          </p>
        </div>
      )}
    </section>
  );
}
