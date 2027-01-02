import { useCallback, useEffect, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";

/**
 * "However you do business" section, below the story section.
 *
 *  - The intro panel (frame 36) is a normal block. It sits in the page flow;
 *    the page scrolls past it as usual, to the next section.
 *  - The 4 offering panels (01..04) are NOT in the page flow. They open in a
 *    full-screen layer only when "Here's What We're Offering" is clicked.
 *  - Inside that layer, vertical scroll moves the 4 panels horizontally. On
 *    each panel, the ring around its number fills while scrolling (one full
 *    cycle). When the ring completes, the track slides to the next panel: the
 *    old number closes its label and the next number opens its label, with a
 *    small bounce. Esc or the close button leaves the layer.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;
const PANEL_COUNT = 4;
/** Vertical scroll span of one panel, in viewport heights. */
const SPAN_VH = 85;
const SPAN_VH_MOBILE = 70;
const DESKTOP_QUERY = "(min-width: 1024px)";
/** Part of a span used by the ring fill. The rest slides to the next panel. */
const HOLD = 0.8;
const RING_R = 30;
const RING_C = 2 * Math.PI * RING_R;

/* ---------------- Data ---------------- */

type Art = { src: string; x: number; y: number; w: number; h: number };

type PanelData = {
  id: string;
  bg: string;
  btnFrom: string;
  btnTo: string;
  btnBorder: string;
  btn: { x: number; y: number; w: number; h: number };
};

type Category = PanelData & {
  num: string;
  label: string;
  para: string[];
  titleLines: string[];
  phone: { src: string; top: number };
  art: Art[];
};

const HEX = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: string, b: string, t: number) => {
  const ca = HEX(a);
  const cb = HEX(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

const INTRO: PanelData & { heading: string[]; para: string[] } = {
  id: "intro",
  bg: "#407BFF",
  btnFrom: "#256ABA",
  btnTo: "#115AB0",
  btnBorder: "#3373DE",
  heading: ["However you do business, there\u2019s a place", "for you here."],
  para: [
    "From the neighborhood store to the next big brand, Swiftree gives different",
    "kinds of businesses the tools and opportunities to grow.",
  ],
  btn: { x: 625, y: 731, w: 478, h: 81 },
};

const CATEGORIES: Category[] = [
  {
    id: "retail",
    num: "01",
    label: "Retail & Wholesale",
    bg: "#4FCA6A",
    btnFrom: "#147D2B",
    btnTo: "#096B1E",
    btnBorder: "#2A9140",
    para: ["Sell products, manage your catalogue", "and serve more customers."],
    titleLines: ["Retail &", "Wholesale"],
    btn: { x: 116, y: 721, w: 256, h: 81 },
    phone: { src: "/offerings/phone-retail.svg", top: 200 },
    art: [
      { src: "/offerings/retail-headphones.svg", x: 18, y: 954, w: 176, h: 163 },
      { src: "/offerings/retail-coat.svg", x: 240, y: 860, w: 239, h: 257 },
      { src: "/offerings/retail-socks.svg", x: 532, y: 1003, w: 171, h: 114 },
      { src: "/offerings/retail-bag.svg", x: 780, y: 924, w: 277, h: 193 },
      { src: "/offerings/retail-ribbon.svg", x: 1130, y: 991, w: 401, h: 126 },
      { src: "/offerings/retail-utensils.svg", x: 1456, y: 900, w: 272, h: 217 },
    ],
  },
  {
    id: "food",
    num: "02",
    label: "Food & Restaurants",
    bg: "#EB9214",
    btnFrom: "#A06513",
    btnTo: "#7D4D06",
    btnBorder: "#AE6E0E",
    para: ["Bring menus, orders and hungry", "customers together."],
    titleLines: ["Food &", "Restaurants"],
    btn: { x: 116, y: 721, w: 256, h: 81 },
    phone: { src: "/offerings/phone-food.svg", top: 240 },
    art: [
      { src: "/offerings/food-cake-candle.svg", x: 0, y: 921, w: 115, h: 196 },
      { src: "/offerings/food-plate-bread.svg", x: 174, y: 964, w: 243, h: 152 },
      { src: "/offerings/food-plate-eggs.svg", x: 484, y: 954, w: 243, h: 163 },
      { src: "/offerings/food-skewer.svg", x: 785, y: 921, w: 134, h: 196 },
      { src: "/offerings/food-cake-gift.svg", x: 997, y: 920, w: 123, h: 197 },
      { src: "/offerings/food-chicken.svg", x: 1238, y: 968, w: 243, h: 149 },
      { src: "/offerings/food-stack-cake.svg", x: 1563, y: 920, w: 134, h: 197 },
    ],
  },
  {
    id: "tickets",
    num: "03",
    label: "Tickets & Experiences",
    bg: "#407BFF",
    btnFrom: "#1345B8",
    btnTo: "#0637A6",
    btnBorder: "#2256CB",
    para: ["Sell tickets, manage bookings", "and bring people together."],
    titleLines: ["Tickets &", "Experiences"],
    btn: { x: 116, y: 721, w: 256, h: 81 },
    phone: { src: "/offerings/phone-tickets.svg", top: 240 },
    art: [
      { src: "/offerings/tickets-drink-citrus.svg", x: 0, y: 902, w: 209, h: 215 },
      { src: "/offerings/tickets-ticket.svg", x: 270, y: 988, w: 329, h: 129 },
      { src: "/offerings/tickets-popcorn.svg", x: 709, y: 910, w: 140, h: 207 },
      { src: "/offerings/tickets-pumpkin.svg", x: 951, y: 938, w: 217, h: 179 },
      { src: "/offerings/tickets-witch-legs.svg", x: 1208, y: 921, w: 360, h: 196 },
      { src: "/offerings/tickets-drink-tropical.svg", x: 1566, y: 854, w: 162, h: 263 },
    ],
  },
  {
    id: "digital",
    num: "04",
    label: "Digital Tools & Services",
    bg: "#C200F8",
    btnFrom: "#7E139B",
    btnTo: "#62067B",
    btnBorder: "#8D02B4",
    para: ["Create and offer useful digital", "products and services."],
    titleLines: ["Digital Tools &", "Services"],
    btn: { x: 116, y: 721, w: 256, h: 81 },
    phone: { src: "/offerings/phone-digital.svg", top: 240 },
    art: [
      { src: "/offerings/digital-pens.svg", x: 1, y: 911, w: 132, h: 206 },
      { src: "/offerings/digital-box.svg", x: 193, y: 999, w: 259, h: 118 },
      { src: "/offerings/digital-notebook.svg", x: 525, y: 919, w: 259, h: 198 },
      { src: "/offerings/digital-resume.svg", x: 884, y: 942, w: 214, h: 175 },
      { src: "/offerings/digital-lamp.svg", x: 1326, y: 937, w: 112, h: 177 },
      { src: "/offerings/digital-cv.svg", x: 1563, y: 910, w: 165, h: 207 },
    ],
  },
];

const BG_COLORS = CATEGORIES.map((c) => c.bg);

/* ---------------- Easing ---------------- */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

type JumpFn = (index: number) => void;

/* ---------------- Shared pieces ---------------- */

const Button = ({
  data,
  children,
  onClick,
  href,
  className = "",
  style,
}: {
  data: PanelData;
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const cls = `group inline-flex items-center justify-center gap-3 rounded-[14px] border text-white transition-[filter] duration-200 hover:brightness-110 ${className}`;
  const st: CSSProperties = {
    background: `linear-gradient(180deg, ${data.btnFrom} 0%, ${data.btnTo} 100%)`,
    borderColor: data.btnBorder,
    ...style,
  };
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={st}>
        {children}
        <ArrowRight className="h-[22px] w-[22px] transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2} />
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls} style={st}>
      {children}
      <ArrowRight className="h-[22px] w-[22px] transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2} />
    </button>
  );
};

/** Scales a fixed 1728 x 1117 desktop block to the wrapper width. */
const ScaledStage = ({ children, className = "" }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / DESIGN_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative w-full overflow-hidden ${className}`} style={{ height: DESIGN_H * scale }}>
      <div
        className="absolute left-0 top-0"
        style={{ width: DESIGN_W, height: DESIGN_H, transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        {children}
      </div>
    </div>
  );
};

/* ---------------- Desktop: intro block ---------------- */

const IntroPanel = ({ onOpen }: { onOpen: () => void }) => {
  const d = INTRO;
  return (
    <ScaledStage>
      <div className="relative h-full w-full" style={{ background: d.bg }}>
        <div
          data-aos="fade-up"
          className="absolute left-[116px] whitespace-nowrap font-semibold text-white"
          style={{ top: 306.5, fontSize: 77, lineHeight: "99px", letterSpacing: 0 }}
        >
          {d.heading.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
        <div
          data-aos="fade-up"
          data-aos-delay="80"
          className="absolute left-[116px] whitespace-nowrap font-medium"
          style={{ top: 527.3, fontSize: 42, lineHeight: "52px", color: "rgba(255,255,255,0.6)" }}
        >
          {d.para.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
        <Button
          data={d}
          onClick={onOpen}
          data-aos="fade-up"
          data-aos-delay="140"
          className="absolute"
          style={{ left: d.btn.x, top: d.btn.y, width: d.btn.w, height: d.btn.h, fontSize: 28, fontWeight: 500 }}
        >
          Here&rsquo;s What We&rsquo;re Offering
        </Button>
        <img
          src="/offerings/intro-route.svg"
          alt=""
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-delay="120"
          className="pointer-events-none absolute left-0 top-[683px] h-[434px] w-[1728px] max-w-none select-none"
        />
      </div>
    </ScaledStage>
  );
};

/* ---------------- Desktop: horizontal track ---------------- */

const CategoryPanel = ({ cat }: { cat: Category }) => (
  <div className="relative h-[1117px] w-[1728px] shrink-0 overflow-hidden" style={{ background: cat.bg }}>
    <div
      className="absolute left-[116px] whitespace-nowrap font-semibold text-white"
      style={{ top: 304.4, fontSize: 96, lineHeight: "125px", letterSpacing: 0 }}
    >
      {cat.titleLines.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
    <div
      className="absolute left-[116px] whitespace-nowrap font-medium"
      style={{ top: 578.3, fontSize: 42, lineHeight: "52px", color: "rgba(255,255,255,0.6)" }}
    >
      {cat.para.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
    <Button
      data={cat}
      href="https://vendor.swiftree.app/signup"
      className="absolute"
      style={{ left: cat.btn.x, top: cat.btn.y, width: cat.btn.w, height: cat.btn.h, fontSize: 28, fontWeight: 500 }}
    >
      Learn more
    </Button>

    {cat.art.map((a) => (
      <img
        key={a.src}
        src={a.src}
        alt=""
        className="pointer-events-none absolute max-w-none select-none"
        style={{ left: a.x, top: a.y, width: a.w, height: a.h }}
      />
    ))}

    {/* The phone sits in front of the illustrations */}
    <img
      src={cat.phone.src}
      alt=""
      className="pointer-events-none absolute left-[1061px] h-[822px] w-[542px] max-w-none select-none"
      style={{ top: cat.phone.top }}
    />
  </div>
);

/* ---------------- Mobile ---------------- */

const MobileIntro = ({ onOpen }: { onOpen: () => void }) => (
  <div
    className="flex min-h-[100svh] flex-col overflow-hidden px-5 pb-0 pt-24 sm:px-8 lg:hidden"
    style={{ background: INTRO.bg }}
  >
    <h2
      className="font-semibold tracking-[-0.01em] text-white"
      style={{ fontSize: "clamp(34px, 9vw, 60px)", lineHeight: 1.12 }}
    >
      {INTRO.heading.join(" ")}
    </h2>
    <p
      className="mt-4 max-w-[560px] font-medium text-white/90"
      style={{ fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.3 }}
    >
      {INTRO.para.join(" ")}
    </p>
    <Button
      data={INTRO}
      onClick={onOpen}
      className="mt-6 h-[60px] w-full max-w-[340px] px-5 text-[19px] font-medium max-[374px]:text-[16px] sm:h-[68px] sm:max-w-[420px] sm:text-[22px]"
    >
      Here&rsquo;s What We&rsquo;re Offering
    </Button>
    <div className="mt-auto w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8">
      <img
        src="/offerings/intro-route.svg"
        alt=""
        className="pointer-events-none block w-full max-w-none select-none"
      />
    </div>
  </div>
);

/** One offer on a phone: text on top, the phone and the illustrations standing on the base. */
const MobileCategoryPanel = ({ cat }: { cat: Category }) => (
  <div className="relative flex h-full w-full shrink-0 flex-col overflow-hidden pt-[142px]" style={{ background: cat.bg }}>
    <div className="shrink-0 px-5 sm:px-8">
      <h2
        className="font-semibold tracking-[-0.01em] text-white"
        style={{ fontSize: "clamp(34px, 10.4vw, 72px)", lineHeight: 1.08 }}
      >
        {cat.titleLines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </h2>
      <p
        className="mt-3 max-w-[560px] font-medium text-white/95"
        style={{ fontSize: "clamp(16px, 4.3vw, 26px)", lineHeight: 1.3 }}
      >
        {cat.para.join(" ")}
      </p>
      <Button
        data={cat}
        href="https://vendor.swiftree.app/signup"
        className="mt-5 h-[54px] px-7 text-[18px] font-medium sm:h-[64px] sm:text-[21px]"
      >
        Learn more
      </Button>
    </div>

    {/* mt-auto keeps the art on the base; short screens crop the phone instead of leaving a gap. */}
    <div className="relative mt-auto shrink-0 pt-6">
      <img
        src={cat.phone.src}
        alt=""
        className="pointer-events-none mx-auto block max-w-none select-none"
        style={{ width: "max(68%, min(88%, calc((100svh - 400px) * 0.66)))" }}
      />
    </div>
    <div className="pointer-events-none absolute bottom-0 flex w-[136%] items-end justify-between" style={{ marginLeft: "-18%" }}>
      {cat.art.map((a) => (
        <img
          key={a.src}
          src={a.src}
          alt=""
          className="block h-auto max-w-none select-none"
          style={{ width: `${(a.w / DESIGN_W) * 100}%` }}
        />
      ))}
    </div>
  </div>
);

type StripRefs = {
  ring: MutableRefObject<(SVGCircleElement | null)[]>;
  track: MutableRefObject<(SVGCircleElement | null)[]>;
  num: MutableRefObject<(HTMLSpanElement | null)[]>;
  labelWrap: MutableRefObject<(HTMLSpanElement | null)[]>;
  labelInner: MutableRefObject<(HTMLSpanElement | null)[]>;
};

/** Phone-sized number strip. The scroll loop drives it exactly like the desktop one. */
const MobileStrip = ({ refs, onJump }: { refs: StripRefs; onJump: JumpFn }) => (
  <div className="absolute left-5 top-[84px] z-10 flex items-center gap-[1.6vw] sm:left-8">
    {CATEGORIES.map((c, i) => (
      <button key={c.id} type="button" onClick={() => onJump(i)} className="flex items-center" aria-label={`Show ${c.label}`}>
        <span
          className="relative flex shrink-0 items-center justify-center"
          style={{ width: "clamp(32px, 10.2vw, 54px)", height: "clamp(32px, 10.2vw, 54px)" }}
        >
          <svg viewBox="0 0 66 66" className="absolute inset-0 h-full w-full" style={{ transform: "rotate(-90deg)" }}>
            <circle
              ref={(el) => {
                refs.track.current[i] = el;
              }}
              cx="33"
              cy="33"
              r={RING_R}
              fill="none"
              stroke="#fff"
              strokeWidth={2}
              strokeOpacity={0.6}
            />
            <circle
              ref={(el) => {
                refs.ring.current[i] = el;
              }}
              cx="33"
              cy="33"
              r={RING_R}
              fill="none"
              stroke="#fff"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C}
              style={{ opacity: 0 }}
            />
          </svg>
          <span
            ref={(el) => {
              refs.num.current[i] = el;
            }}
            className="relative text-white"
            style={{ fontSize: "clamp(14px, 4.4vw, 23px)", lineHeight: 1, fontWeight: 700 }}
          >
            {c.num}
          </span>
        </span>
        <span
          ref={(el) => {
            refs.labelWrap.current[i] = el;
          }}
          className="overflow-hidden whitespace-nowrap text-left"
          style={{ width: 0, opacity: 0 }}
        >
          <span
            ref={(el) => {
              refs.labelInner.current[i] = el;
            }}
            className="inline-block font-medium text-white will-change-transform"
            style={{ fontSize: "clamp(11.5px, 3.6vw, 22px)", lineHeight: 1.2 }}
          >
            {c.label}
          </span>
        </span>
      </button>
    ))}
  </div>
);

/* ---------------- Section ---------------- */

const OfferingsSection = () => {
  const [open, setOpen] = useState(false);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // Only one stage is mounted at a time, so both can share the refs and the scroll loop.
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window === "undefined" || window.matchMedia(DESKTOP_QUERY).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Animated strip refs
  const ringRefs = useRef<(SVGCircleElement | null)[]>([]);
  const trackRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const numRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelWrapRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const labelInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [scale, setScale] = useState(0);

  const close = useCallback(() => setOpen(false), []);
  const openOffers = useCallback(() => setOpen(true), []);

  // Lock the page scroll while the offer layer is open, and close on Esc.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // Fit the 1728 x 1117 stage to the layer width (stage exists only when open).
  useEffect(() => {
    if (!open) return;
    const el = stageWrapRef.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / DESIGN_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, isDesktop]);

  // Layer scroll progress: horizontal track, background color, ring fill,
  // label open/close.
  useEffect(() => {
    if (!open) return;
    const scroller = scrollerRef.current;
    const sticky = stickyRef.current;
    const track = trackRef.current;
    if (!scroller || !sticky || !track) return;

    let raf = 0;
    let current = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const max = scroller.scrollHeight - scroller.clientHeight;
      const raw = max > 0 ? clamp01(scroller.scrollTop / max) : 0;
      // Smooth follow: quick, soft catch-up with no visible lag.
      current += (raw - current) * (1 - Math.exp(-dt * 11));
      if (Math.abs(raw - current) < 0.0002) current = raw;

      const f = current * PANEL_COUNT;
      const idx = Math.min(PANEL_COUNT - 1, Math.floor(f));
      const s = clamp01(f - idx);
      const isLast = idx === PANEL_COUNT - 1;

      // Ring fill during the hold phase, then the slide to the next panel.
      const ringP = clamp01(s / HOLD);
      const slideLin = isLast ? 0 : clamp01((s - HOLD) / (1 - HOLD));
      const slide = easeInOutCubic(slideLin);

      track.style.transform = isDesktop
        ? `translate3d(${(-(idx + slide) * DESIGN_W).toFixed(2)}px, 0, 0)`
        : `translate3d(${(-(idx + slide) * 100).toFixed(3)}%, 0, 0)`;

      const bg = isLast ? BG_COLORS[idx] : mix(BG_COLORS[idx], BG_COLORS[idx + 1], slide);
      sticky.style.backgroundColor = bg;

      // The old number finishes closing before the next one starts to open.
      const closeT = easeInOutCubic(clamp01(slideLin / 0.42));
      const openT = easeOutBack(clamp01((slideLin - 0.46) / 0.54));

      const labelW = labelInnerRefs.current.map((el) => (el ? el.offsetWidth : 0));

      for (let i = 0; i < PANEL_COUNT; i++) {
        let act = 0; // 0 = dim, 1 = active (thick white ring, bold number)
        let open = 0; // label open amount (can pass 1 for a small bounce)
        let ring = 0; // ring fill 0..1
        if (i === idx) {
          act = 1 - closeT;
          open = 1 - closeT;
          ring = ringP;
        } else if (!isLast && i === idx + 1) {
          act = clamp01(openT);
          open = openT;
          ring = 0;
        }

        const ringEl = ringRefs.current[i];
        if (ringEl) {
          ringEl.style.strokeWidth = `${lerp(2, 6, act).toFixed(2)}px`;
          ringEl.style.strokeDashoffset = (RING_C * (1 - ring)).toFixed(2);
          ringEl.style.opacity = (act * (ring > 0.001 ? 1 : 0)).toFixed(3);
        }
        const trackEl = trackRingRefs.current[i];
        if (trackEl) {
          trackEl.style.strokeOpacity = (0.6 - 0.25 * act).toFixed(3);
        }
        const numEl = numRefs.current[i];
        if (numEl) {
          numEl.style.opacity = (0.6 + 0.4 * act).toFixed(3);
          numEl.style.fontWeight = String(Math.round(lerp(600, 700, clamp01(act))));
        }
        const wrap = labelWrapRefs.current[i];
        const inner = labelInnerRefs.current[i];
        if (wrap && inner) {
          const clamped = clamp01(open);
          wrap.style.width = `${(labelW[i] * clamped).toFixed(2)}px`;
          wrap.style.marginLeft = `${(7 * clamped).toFixed(2)}px`;
          wrap.style.opacity = (clamped * clamped).toFixed(3);
          // extra px past 1 (bounce) gives the text a tiny overshoot
          inner.style.transform = `translate3d(${((1 - open) * 16).toFixed(2)}px, 0, 0)`;
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [open, isDesktop]);

  const jump: JumpFn = (index) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const max = scroller.scrollHeight - scroller.clientHeight;
    const p = index / PANEL_COUNT;
    scroller.scrollTo({ top: p * max + (index === 0 ? 1 : 2), behavior: "smooth" });
  };

  return (
    <section data-header-tone="white-blue" data-dark-section className="relative" style={{ background: INTRO.bg }}>
      {/* Intro: normal block in the page flow. The page scrolls past it. */}
      <div className="hidden lg:block">
        <IntroPanel onOpen={openOffers} />
      </div>
      <MobileIntro onOpen={openOffers} />

      {/* The 4 offer panels: full-screen layer, shown only after the button click */}
      {open && (
        <div data-lenis-prevent className="offer-layer-in fixed inset-0 z-[100]" style={{ background: BG_COLORS[0] }} role="dialog" aria-modal="true" aria-label="What we're offering">
          <button
            type="button"
            onClick={close}
            aria-label="Close offerings"
            className="absolute right-5 top-5 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-black/10 text-white backdrop-blur-md transition-colors duration-200 hover:bg-black/25 sm:right-8 sm:top-7"
          >
            <X className="h-6 w-6" strokeWidth={2} />
          </button>

          <div
            ref={scrollerRef}
            className="h-full w-full overflow-y-auto overscroll-contain"
            style={{ scrollbarWidth: "thin" }}
          >
            {/* Desktop: sticky stage with a horizontal track */}
            {isDesktop && (
            <div className="relative" style={{ height: `calc(100vh + ${PANEL_COUNT * SPAN_VH}vh)` }}>
              <div
                ref={stickyRef}
                className="sticky top-0 h-screen w-full overflow-hidden"
                style={{ backgroundColor: BG_COLORS[0] }}
              >
                <div ref={stageWrapRef} className="absolute inset-0">
                  <div
                    className="absolute bottom-0 left-0"
                    style={{
                      width: DESIGN_W,
                      height: DESIGN_H,
                      transform: `scale(${scale})`,
                      transformOrigin: "bottom left",
                    }}
                  >
                    {/* Track: the 4 offer panels move horizontally */}
                    <div
                      ref={trackRef}
                      className="flex h-full w-full will-change-transform"
                      style={{ transform: "translate3d(0, 0, 0)" }}
                    >
                      {CATEGORIES.map((cat) => (
                        <CategoryPanel key={cat.id} cat={cat} />
                      ))}
                    </div>

                    {/* Number strip (fixed on top of the track) */}
                    <div className="absolute left-[112.5px] top-[958.5px] flex h-[66px] items-center gap-[18px]">
                      {CATEGORIES.map((c, i) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => jump(i)}
                          className="flex items-center"
                          style={{ gap: 18 }}
                          aria-label={`Show ${c.label}`}
                        >
                          <span className="relative flex h-[66px] w-[66px] shrink-0 items-center justify-center">
                            <svg
                              viewBox="0 0 66 66"
                              className="absolute inset-0 h-full w-full"
                              style={{ transform: "rotate(-90deg)" }}
                            >
                              <circle
                                ref={(el) => {
                                  trackRingRefs.current[i] = el;
                                }}
                                cx="33"
                                cy="33"
                                r={RING_R}
                                fill="none"
                                stroke="#fff"
                                strokeWidth={2}
                                strokeOpacity={0.6}
                              />
                              <circle
                                ref={(el) => {
                                  ringRefs.current[i] = el;
                                }}
                                cx="33"
                                cy="33"
                                r={RING_R}
                                fill="none"
                                stroke="#fff"
                                strokeWidth={6}
                                strokeLinecap="round"
                                strokeDasharray={RING_C}
                                strokeDashoffset={RING_C}
                                style={{ opacity: 0 }}
                              />
                            </svg>
                            <span
                              ref={(el) => {
                                numRefs.current[i] = el;
                              }}
                              className="relative text-white"
                              style={{ fontSize: 29, lineHeight: 1, fontWeight: 700 }}
                            >
                              {c.num}
                            </span>
                          </span>
                          <span
                            ref={(el) => {
                              labelWrapRefs.current[i] = el;
                            }}
                            className="overflow-hidden whitespace-nowrap"
                            style={{ width: 0, opacity: 0 }}
                          >
                            <span
                              ref={(el) => {
                                labelInnerRefs.current[i] = el;
                              }}
                              className="inline-block font-medium text-white will-change-transform"
                              style={{ fontSize: 27, lineHeight: "1.1" }}
                            >
                              {c.label}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Mobile: the same scroll-driven track and number strip, laid out for a phone */}
            {!isDesktop && (
              <div className="relative" style={{ height: `calc(100vh + ${PANEL_COUNT * SPAN_VH_MOBILE}vh)` }}>
                <div
                  ref={stickyRef}
                  className="sticky top-0 h-screen w-full overflow-hidden max-lg:h-dvh"
                  style={{ backgroundColor: BG_COLORS[0] }}
                >
                  <div ref={trackRef} className="flex h-full w-full will-change-transform">
                    {CATEGORIES.map((cat) => (
                      <MobileCategoryPanel key={cat.id} cat={cat} />
                    ))}
                  </div>
                  <MobileStrip
                    refs={{
                      ring: ringRefs,
                      track: trackRingRefs,
                      num: numRefs,
                      labelWrap: labelWrapRefs,
                      labelInner: labelInnerRefs,
                    }}
                    onJump={jump}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default OfferingsSection;
