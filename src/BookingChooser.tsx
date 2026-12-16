import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BRANCHES } from "./branches";

const Ctx = createContext<() => void>(() => {});

/** Call the returned function from any general "Book" button: it asks which branch, then opens that branch's form. */
export const useBookingChooser = () => useContext(Ctx);

export function BookingChooserProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openChooser = useCallback(() => setOpen(true), []);
  const firstRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    firstRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <Ctx.Provider value={openChooser}>
      {children}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="branch-chooser-title"
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 id="branch-chooser-title" className="text-xl font-extrabold text-[#111827]" style={{ fontFamily: "Manrope, sans-serif" }}>
                Which branch would you like to book?
              </h2>
              <p className="mt-1 text-sm text-[#6b7280]">You’ll be taken to that branch’s booking form.</p>
              <div className="mt-5 flex flex-col gap-2.5">
                {BRANCHES.map((b, i) => (
                  <a
                    key={b.name}
                    ref={i === 0 ? firstRef : undefined}
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-[#7A0000]/30 px-5 py-3 text-center text-sm font-semibold text-[#7A0000] transition-colors hover:bg-[#7A0000] hover:text-white focus-visible:outline-2 focus-visible:outline-[#7A0000]"
                  >
                    {b.name}
                  </a>
                ))}
              </div>
              <button type="button" onClick={() => setOpen(false)} className="mt-4 w-full text-center text-sm text-[#6b7280] hover:text-[#111827]">
                Cancel
              </button>
            </div>
          </div>,
          document.body
        )}
    </Ctx.Provider>
  );
}
