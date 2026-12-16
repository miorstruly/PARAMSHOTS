import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "motion/react";

export type Review = {
  /** Stable key. Falls back to the name. */
  id?: string;
  name: string;
  role: string;
  stars: number;
  quote: string;
  /** Optional photo shown in the post's picture area. Without one, the maroon design is used. */
  image?: string;
};

/* ---------- Instagram-style post ---------- */

const iconProps = {
  className: "h-6 w-6",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
} as const;

function HeartIcon() {
  return (
    <svg {...iconProps} className="h-6 w-6 text-[#ed4956]" fill="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
      />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg {...iconProps}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z"
      />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg {...iconProps}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
      />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg {...iconProps}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z"
      />
    </svg>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`h-3.5 w-3.5 ${i < count ? "fill-amber-400" : "fill-gray-200"}`}
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
        </svg>
      ))}
    </div>
  );
}

// `fill` = sits in a fixed-height card (the media area stretches to use the spare room)
export function InstagramPost({
  review,
  fill = false,
  onSeeAll,
}: {
  review: Review;
  fill?: boolean;
  /** Fixed-size cards show a 4-line preview and call this to open the full review. */
  onSeeAll?: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white text-[#262626]">
      {/* Header: story-ring avatar, username, location line, menu dots */}
      <div className="flex items-center gap-3 px-3 py-2.5">
        <div className="rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] p-[2px]">
          <div className="rounded-full bg-white p-[2px]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7A0000] text-xs font-bold text-white">
              {review.name.trim().charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13px] font-semibold">{review.name}</div>
          <div className="truncate text-[11px] text-[#737373]">{review.role}</div>
        </div>
        <svg className="h-5 w-5 shrink-0 text-[#262626]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="5" cy="12" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="19" cy="12" r="1.6" />
        </svg>
      </div>

      {/* Media */}
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#7A0000] via-[#A52A2A] to-[#C0392B] ${
          fill ? "min-h-[72px] flex-1" : "h-44"
        }`}
      >
        {review.image ? (
          <img
            src={review.image}
            alt={`Photo shared by ${review.name}, a ParamShots renter, with their review`}
            className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
          />
        ) : (
          <>
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-white/10" />
            <div className="relative flex h-full flex-col items-center justify-center gap-1 px-4 text-center text-white">
              <span aria-hidden="true" className="font-serif text-5xl font-bold leading-none opacity-80">
                “
              </span>
              <span className="text-sm font-bold tracking-wide">{review.role}</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/70">ParamShots Renter</span>
            </div>
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3.5 px-3 pt-2.5">
        <HeartIcon />
        <CommentIcon />
        <SendIcon />
        <span className="ml-auto">
          <BookmarkIcon />
        </span>
      </div>

      {/* Rating (where Instagram shows the like count) */}
      <div className="flex items-center gap-2 px-3 pt-2">
        <Stars count={review.stars} />
        <span className="text-[13px] font-semibold">{review.stars.toFixed(1)} rating</span>
      </div>

      {/* Caption: a fixed 4-line preview in the flip cards so all three are the same height */}
      <p
        className={`px-3 pt-1 text-[13px] leading-[18px] ${
          fill ? "line-clamp-4 h-[calc(72px+0.25rem)] shrink-0 overflow-hidden" : ""
        }`}
      >
        <span className="font-semibold">{review.name}</span> {review.quote}
      </p>
      {fill && onSeeAll && (
        <button
          type="button"
          onClick={onSeeAll}
          className="pointer-events-auto shrink-0 px-3 pt-1 text-left text-[13px] text-[#737373] hover:text-[#262626] focus-visible:outline-2 focus-visible:outline-[#7A0000]"
        >
          See all comments
        </button>
      )}
      <div className="shrink-0 px-3 pb-3 pt-1.5 text-[10px] uppercase tracking-wide text-[#737373]">Renter review</div>
    </div>
  );
}


/* ---------- Full review dialog ---------- */

function ReviewDialog({ review, onClose }: { review: Review; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Review by ${review.name}`}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-sm overflow-y-auto rounded-xl border border-[#dbdbdb] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label="Close review"
          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-lg leading-none text-white hover:bg-black/70"
        >
          ×
        </button>
        <InstagramPost review={review} />
      </div>
    </div>,
    document.body
  );
}

/* ---------- Momentum Ring: a 3D ring of posts that blurs as it spins and clicks into place ---------- */

export type ReviewsMomentumRingProps = {
  reviews: Review[];
  /** Text shown under the ring. */
  outro?: ReactNode;
  /** "step" moves one card every `interval`; "off" disables autoplay. */
  autoplay?: "step" | "off";
  /** Seconds between autoplay steps. */
  interval?: number;
  /** Gap between cards in px. */
  gap?: number;
  /** How much cards fade as they turn away (0-1). */
  dim?: number;
  /** Motion blur strength while spinning (0 turns it off). */
  motionBlur?: number;
  /** How quickly a flicked ring slows down (0-1). */
  friction?: number;
};

const MIN_SLOTS = 8;
const mod = (n: number, m: number) => ((n % m) + m) % m;

function ReviewsMomentumRing({
  reviews,
  outro,
  autoplay = "step",
  interval = 4,
  gap = 24,
  dim = 0.55,
  motionBlur = 0.6,
  friction = 0.5,
}: ReviewsMomentumRingProps) {
  const reduceMotion = useReducedMotion();
  const n = reviews.length;
  // With only a few reviews the ring would look empty, so it repeats them until there are enough slots.
  const slots = n >= MIN_SLOTS ? n : n * Math.ceil(MIN_SLOTS / n);
  const step = 360 / slots;

  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(0); // review index (0..n-1) at the front
  const [openReview, setOpenReview] = useState<Review | null>(null);

  const cardW = Math.round(Math.min(320, Math.max(220, (width || 320) * 0.8)));
  const cardH = Math.round(cardW * 1.5);
  const radius = (cardW + gap) / (2 * Math.tan(Math.PI / slots));

  // Everything that changes every frame lives in a ref, so spinning never re-renders React.
  const s = useRef({
    pos: 0,
    vel: 0,
    target: null as number | null,
    dragging: false,
    last: 0,
    idle: 0,
    hover: false,
    focus: false,
    visible: true,
    active: 0,
  });
  const drag = useRef({ id: -1, x: 0, startPos: 0, lastX: 0, lastT: 0, moved: false, justDragged: false });
  const opts = useRef({ radius, step, slots, n, dim, motionBlur, friction, autoplay, interval, reduceMotion: !!reduceMotion, cardW, gap });
  opts.current = { radius, step, slots, n, dim, motionBlur, friction, autoplay, interval, reduceMotion: !!reduceMotion, cardW, gap };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    const io = new IntersectionObserver(([e]) => (s.current.visible = e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const apply = useCallback(() => {
    const o = opts.current;
    const st = s.current;
    const blur = o.reduceMotion ? 0 : Math.min(7, Math.abs(st.vel) * o.motionBlur * 2.2);
    for (let i = 0; i < o.slots; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      let d = mod(i - st.pos, o.slots);
      if (d > o.slots / 2) d -= o.slots;
      const angle = d * o.step;
      const away = Math.min(1, Math.abs(angle) / 90);
      el.style.transform = `rotateY(${angle}deg) translateZ(${o.radius}px)`;
      el.style.opacity = String(1 - o.dim * away);
      el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none";
    }
    const front = mod(Math.round(st.pos), o.slots) % o.n;
    if (front !== st.active) {
      st.active = front;
      setActive(front);
    }
  }, []);

  const goTo = useCallback(
    (target: number) => {
      const st = s.current;
      st.idle = 0;
      if (opts.current.reduceMotion) {
        st.pos = target;
        st.vel = 0;
        st.target = null;
        apply();
      } else {
        st.target = target;
      }
    },
    [apply]
  );
  const next = useCallback(() => goTo(Math.round(s.current.pos) + 1), [goTo]);
  const prev = useCallback(() => goTo(Math.round(s.current.pos) - 1), [goTo]);

  // Jump to a specific review by the shortest way round.
  const goToReview = (idx: number) => {
    const o = opts.current;
    const cur = Math.round(s.current.pos);
    let delta = mod(idx - cur, o.slots);
    // find the slot of that review closest to the front
    let best = delta;
    for (let k = idx; k < o.slots; k += o.n) {
      let dd = mod(k - cur, o.slots);
      if (dd > o.slots / 2) dd -= o.slots;
      if (Math.abs(dd) < Math.abs(best > o.slots / 2 ? best - o.slots : best)) best = dd;
    }
    goTo(cur + (best > o.slots / 2 ? best - o.slots : best));
  };

  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const st = s.current;
      const o = opts.current;
      const dt = Math.min(0.05, st.last ? (t - st.last) / 1000 : 0.016);
      st.last = t;
      if (!st.visible) return;

      if (!st.dragging) {
        if (st.target !== null) {
          // slightly under-damped spring: it settles with a small "click"
          const k = 80;
          const c = 2 * Math.sqrt(k) * 0.8;
          st.vel += (k * (st.target - st.pos) - c * st.vel) * dt;
          st.pos += st.vel * dt;
          if (Math.abs(st.target - st.pos) < 0.0008 && Math.abs(st.vel) < 0.02) {
            st.pos = st.target;
            st.vel = 0;
            st.target = null;
          }
        } else if (st.vel !== 0) {
          st.pos += st.vel * dt;
          st.vel *= Math.exp(-dt * (1.2 + o.friction * 5));
          if (Math.abs(st.vel) < 1.2) st.target = Math.round(st.pos + st.vel * 0.15);
        } else if (o.autoplay === "step" && !o.reduceMotion && !st.hover && !st.focus) {
          st.idle += dt;
          if (st.idle >= o.interval) {
            st.idle = 0;
            st.target = Math.round(st.pos) + 1;
          }
        }
      }
      apply();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [apply]);

  /* ----- pointer: drag or flick ----- */
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const d = drag.current;
    d.id = e.pointerId;
    d.x = d.lastX = e.clientX;
    d.lastT = performance.now();
    d.startPos = s.current.pos;
    d.moved = false;
    d.justDragged = false;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const st = s.current;
    if (d.id !== e.pointerId) return;
    if (!d.moved && Math.abs(e.clientX - d.x) > 6) {
      d.moved = true;
      st.dragging = true;
      st.target = null;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const pxPerCard = (opts.current.cardW + opts.current.gap) * 0.9;
    const now = performance.now();
    const newPos = d.startPos - (e.clientX - d.x) / pxPerCard;
    const dt = Math.max(0.001, (now - d.lastT) / 1000);
    const inst = (newPos - st.pos) / dt;
    st.vel = st.vel * 0.6 + inst * 0.4; // smoothed so a flick feels natural
    st.pos = newPos;
    d.lastT = now;
    d.lastX = e.clientX;
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const st = s.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (!d.moved) return;
    d.justDragged = true;
    st.dragging = false;
    st.idle = 0;
    // a pause before release means no flick
    if (performance.now() - d.lastT > 90) st.vel = 0;
    st.vel = Math.max(-14, Math.min(14, st.vel));
    if (Math.abs(st.vel) < 1.2) st.target = Math.round(st.pos + st.vel * 0.15);
    if (opts.current.reduceMotion) goTo(Math.round(st.pos));
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const cards = useMemo(
    () => Array.from({ length: slots }, (_, i) => ({ review: reviews[i % n], key: `${reviews[i % n].id ?? reviews[i % n].name}-${i}` })),
    [reviews, slots, n]
  );

  if (n === 0) return null;

  return (
    <div className="mx-auto w-full max-w-6xl px-2 pb-10 pt-6 sm:px-4">
      <div
        ref={rootRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Renter reviews. Drag, swipe or use the arrow keys to spin the ring."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => e.pointerType === "mouse" && (s.current.hover = true)}
        onPointerLeave={() => (s.current.hover = false)}
        onFocus={() => (s.current.focus = true)}
        onBlur={() => (s.current.focus = false)}
        onClickCapture={(e) => {
          // a drag that ends over a button must not count as a click
          if (drag.current.justDragged) {
            e.stopPropagation();
            e.preventDefault();
            drag.current.justDragged = false;
          }
        }}
        className="relative w-full cursor-grab select-none overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#7A0000]/40 active:cursor-grabbing"
        style={{
          height: cardH + 56,
          touchAction: "pan-y",
          perspective: `${cardW * 3}px`,
          // fades the cards out where they leave the component
          WebkitMaskImage: "linear-gradient(to right, transparent, #000 14%, #000 86%, transparent)",
          maskImage: "linear-gradient(to right, transparent, #000 14%, #000 86%, transparent)",
        }}
      >
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: cardW,
            height: cardH,
            marginLeft: -cardW / 2,
            marginTop: -cardH / 2,
            transformStyle: "preserve-3d",
            transform: `translateZ(${-radius}px)`,
          }}
        >
          {cards.map(({ review, key }, i) => {
            const isFront = i % n === active && mod(Math.round(s.current.pos), slots) === i;
            return (
              <div
                key={key}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                aria-hidden={!isFront}
                // non-front cards cannot be tabbed to or clicked
                {...(!isFront ? { inert: true } : {})}
                className="absolute inset-0 overflow-hidden rounded-xl border border-[#dbdbdb] bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)] [backface-visibility:hidden]"
                style={{ WebkitBackfaceVisibility: "hidden", willChange: "transform, opacity, filter" }}
              >
                <InstagramPost review={review} fill onSeeAll={() => setOpenReview(review)} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls: arrows + dots, so it works without dragging */}
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous review"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e7eb] bg-white text-[#1c1c1e] shadow-sm transition hover:border-[#7A0000] hover:text-[#7A0000] focus-visible:outline-2 focus-visible:outline-[#7A0000]"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center gap-2" role="group" aria-label="Choose a review">
          {reviews.map((r, i) => (
            <button
              key={r.id ?? r.name}
              type="button"
              onClick={() => goToReview(i)}
              aria-label={`Show review by ${r.name}`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all ${i === active ? "w-6 bg-[#7A0000]" : "w-2 bg-[#d1d5db] hover:bg-[#9ca3af]"}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={next}
          aria-label="Next review"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e7eb] bg-white text-[#1c1c1e] shadow-sm transition hover:border-[#7A0000] hover:text-[#7A0000] focus-visible:outline-2 focus-visible:outline-[#7A0000]"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {outro && (
        <p className="mt-8 px-5 text-center text-2xl font-extrabold tracking-tight text-[#1c1c1e]" style={{ fontFamily: "Manrope, sans-serif" }}>
          {outro}
        </p>
      )}

      {openReview && <ReviewDialog review={openReview} onClose={() => setOpenReview(null)} />}
    </div>
  );
}

export { ReviewsMomentumRing };
export default ReviewsMomentumRing;
