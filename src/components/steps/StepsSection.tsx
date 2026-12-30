import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";

/**
 * "From first listing to completed order" section, below the offerings section.
 *
 *  - The intro panel (frame 41) is a normal block in the page flow.
 *  - The 4 step panels (01..04) open in a full-screen layer when
 *    "Here's How You Get Started" is clicked.
 *  - Steps are 4 vertical pills. The active pill is wider and dark; it has the
 *    step number in a rounded square at the bottom. Inactive pills are lighter
 *    and show a big ghost number. The active step's details (title, text,
 *    "Learn more" button) sit to the right of the active pill.
 *  - Clicking a pill smoothly moves and resizes the pills, cross-fades the
 *    theme colors (green, amber, purple, blue), and fades in that step's
 *    details. Step 01 is open by default. Esc or the close button leaves.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;

/* ---------------- Data ---------------- */

type Step = {
  id: string;
  num: string;
  title: string[];
  para: string[];
  bg: string;
  ink: string;
  paraColor: string;
  inactive: string;
  inactiveTop: string;
  ghost: string;
  /** Horizontal nudge of the ghost digit from the pill center, in px. */
  ghostShift: number;
  btnFrom: string;
  btnTo: string;
  /** Width of the details block between the active pill and the next pill. */
  detailsW: number;
};

const STEPS: Step[] = [
  {
    id: "setup",
    num: "01",
    title: ["Set up your", "business"],
    para: ["Create your digital storefront and", "configure your business."],
    bg: "#F2FFF5",
    ink: "#005124",
    paraColor: "#8F9893",
    inactive: "#D6FFDF",
    inactiveTop: "#D1FFDB",
    ghost: "#C6EFD8",
    ghostShift: -19,
    btnFrom: "#085919",
    btnTo: "#075818",
    detailsW: 749,
  },
  {
    id: "showcase",
    num: "02",
    title: ["Showcase what", "you sell"],
    para: ["Add products, organise your catalogue", "and share your store."],
    bg: "#FFF7EB",
    ink: "#352000",
    paraColor: "#A2947F",
    inactive: "#FFEFD7",
    inactiveTop: "#FFEDD2",
    ghost: "#FFE3BA",
    ghostShift: 37,
    btnFrom: "#452C08",
    btnTo: "#432A07",
    detailsW: 776,
  },
  {
    id: "connect",
    num: "03",
    title: ["Connect with", "customers"],
    para: ["Let customers discover your business", "and interact with your storefront."],
    bg: "#FCF1FF",
    ink: "#3C004D",
    paraColor: "#A482AD",
    inactive: "#F8E0FF",
    inactiveTop: "#F7DCFF",
    ghost: "#F3C9FF",
    ghostShift: 2,
    btnFrom: "#470759",
    btnTo: "#450457",
    detailsW: 776,
  },
  {
    id: "orders",
    num: "04",
    title: ["Receive and", "manage orders"],
    para: ["Keep track of incoming orders and", "business activity."],
    bg: "#EBF1FF",
    ink: "#00216A",
    paraColor: "#7F91BA",
    inactive: "#D9E5FF",
    inactiveTop: "#D5E2FF",
    ghost: "#C0D4FF",
    ghostShift: 0,
    btnFrom: "#072361",
    btnTo: "#04205D",
    detailsW: 776,
  },
];

const INTRO = {
  bg: "#F2FFF5",
  ink: "#005124",
  paraColor: "#8F9893",
  btnFrom: "#146C3A",
  btnTo: "#075C26",
  heading: ["From first listing to completed order.", "Everything connects."],
  para: [
    "Set up your business, showcase what you sell, connect with customers,",
    "receive orders and keep business moving; without juggling disconnected",
    "tools.",
  ],
  taglineLead: "One connected experience.",
  taglineRest: " Every step of the way.",
  btn: { x: 618.5, y: 884, w: 491, h: 81 },
};

/* ---------------- Geometry (1728 x 1117 desktop stage) ---------------- */

const PILL_TOP = 296;
const PILL_H = 626;
const INACT_W = 140;
const ACT_W = 220;
const GAP = 26;
/** Inactive pill width + gap: distance between pill starts before the active pill. */
const STEP_X = INACT_W + GAP;
const DETAILS_GAP = 60;
/** Left edge of step k's details block when k is active. */
const DETAILS_X0 = 380;
const DETAILS_TOP = 360.7;

type PillBox = { x: number; w: number };

const layoutFor = (active: number): PillBox[] =>
  STEPS.map((_, k) => {
    if (k <= active) return { x: 100 + STEP_X * k, w: k === active ? ACT_W : INACT_W };
    const x = 100 + STEP_X * active + ACT_W + DETAILS_GAP + STEPS[active].detailsW + GAP + STEP_X * (k - active - 1);
    return { x, w: INACT_W };
  });

/* ---------------- Color helpers ---------------- */

type RGB = [number, number, number];

const HEX = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const rgb = (c: RGB) => `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`;

const buttonStyle = (from: string, to: string, style?: CSSProperties): CSSProperties => ({
  background: `linear-gradient(180deg, ${from} 0%, ${to} 100%)`,
  ...style,
});

const buttonClass =
  "group inline-flex items-center justify-center border border-white/40 font-medium text-white transition-[filter] duration-200 hover:brightness-110";

/* ---------------- Shared pieces ---------------- */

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

/* ---------------- Intro (page flow) ---------------- */

const IntroDesktop = ({ onOpen }: { onOpen: () => void }) => (
  <ScaledStage>
    <div className="relative h-full w-full" style={{ background: INTRO.bg }}>
      <h2
        data-aos="fade-up"
        className="absolute left-[116px] top-[306.4px] whitespace-nowrap font-semibold"
        style={{ color: INTRO.ink, fontSize: 74, lineHeight: "99px", letterSpacing: 1.2 }}
      >
        {INTRO.heading.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </h2>
      <p
        data-aos="fade-up"
        data-aos-delay="80"
        className="absolute left-[116px] top-[530.3px] whitespace-nowrap font-normal"
        style={{ color: INTRO.paraColor, fontSize: 42, lineHeight: "52px", letterSpacing: 1.6 }}
      >
        {INTRO.para.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </p>
      <p
        data-aos="fade-up"
        data-aos-delay="140"
        className="absolute left-[116px] top-[733.3px] whitespace-nowrap font-normal"
        style={{ fontSize: 42, lineHeight: "52px", letterSpacing: 1.6 }}
      >
        <span style={{ color: INTRO.ink }}>{INTRO.taglineLead}</span>
        <span style={{ color: INTRO.paraColor }}>{INTRO.taglineRest}</span>
      </p>
      <button
        type="button"
        onClick={onOpen}
        data-aos="fade-up"
        data-aos-delay="200"
        className={`${buttonClass} absolute gap-[18px] rounded-[12px]`}
        style={buttonStyle(INTRO.btnFrom, INTRO.btnTo, {
          left: INTRO.btn.x,
          top: INTRO.btn.y,
          width: INTRO.btn.w,
          height: INTRO.btn.h,
          fontSize: 30,
        })}
      >
        Here&rsquo;s How You Get Started
        <ArrowRight className="h-[22px] w-[22px] transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2} />
      </button>
    </div>
  </ScaledStage>
);

const IntroMobile = ({ onOpen }: { onOpen: () => void }) => (
  <div className="flex flex-col px-5 pb-16 pt-24 sm:px-8 lg:hidden" style={{ background: INTRO.bg }}>
    <h2
      data-aos="fade-up"
      className="font-semibold"
      style={{ color: INTRO.ink, fontSize: "clamp(34px, 9vw, 60px)", lineHeight: 1.08 }}
    >
      {INTRO.heading.join(" ")}
    </h2>
    <p
      data-aos="fade-up"
      data-aos-delay="80"
      className="mt-5"
      style={{ color: INTRO.paraColor, fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.32 }}
    >
      {INTRO.para.join(" ")}
    </p>
    <p
      data-aos="fade-up"
      data-aos-delay="140"
      className="mt-4"
      style={{ fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.32 }}
    >
      <span style={{ color: INTRO.ink }}>{INTRO.taglineLead}</span>
      <span style={{ color: INTRO.paraColor }}>{INTRO.taglineRest}</span>
    </p>
    <button
      type="button"
      onClick={onOpen}
      data-aos="fade-up"
      data-aos-delay="200"
      className={`${buttonClass} mt-8 h-[60px] gap-4 self-center rounded-[12px] px-7 text-[19px] sm:h-[68px] sm:text-[22px]`}
      style={buttonStyle(INTRO.btnFrom, INTRO.btnTo)}
    >
      Here&rsquo;s How You Get Started
      <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1 sm:h-6 sm:w-6" strokeWidth={2} />
    </button>
  </div>
);

/* ---------------- Layer: the 4-step flow ---------------- */

const StepLayer = ({
  initial,
  close,
}: {
  initial: number;
  close: () => void;
}) => {
  const [active, setActive] = useState(initial);
  const activeRef = useRef(active);
  activeRef.current = active;

  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bandRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const overlayRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ghostRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const detailRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [scale, setScale] = useState(0);

  // Fit the 1728 x 1117 stage inside the layer, centered.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setScale(r.width > 0 && r.height > 0 ? Math.min(r.width / DESIGN_W, r.height / DESIGN_H) : 0);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Smooth follow toward the active step: pill positions and widths, active
  // overlay fade, ghost fade, details fade/slide, layer and close-button color.
  useEffect(() => {
    const startLayout = layoutFor(initial);
    const cur = {
      bg: HEX(STEPS[initial].bg),
      ink: HEX(STEPS[initial].ink),
      inact: HEX(STEPS[initial].inactive),
      inactTop: HEX(STEPS[initial].inactiveTop),
      ghost: HEX(STEPS[initial].ghost),
      x: startLayout.map((p) => p.x),
      w: startLayout.map((p) => p.w),
      act: STEPS.map((_, k) => (k === initial ? 1 : 0)),
      det: STEPS.map((_, k) => (k === initial ? 1 : 0)),
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let targetIdx = initial;
    let layout = layoutFor(initial);
    let bgT = HEX(STEPS[initial].bg);
    let inkT = HEX(STEPS[initial].ink);
    let inactT = HEX(STEPS[initial].inactive);
    let inactTopT = HEX(STEPS[initial].inactiveTop);
    let ghostT = HEX(STEPS[initial].ghost);
    let actT = [...cur.act];
    let detT = [...cur.det];

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const a = activeRef.current;
      if (a !== targetIdx) {
        targetIdx = a;
        layout = layoutFor(a);
        bgT = HEX(STEPS[a].bg);
        inkT = HEX(STEPS[a].ink);
        inactT = HEX(STEPS[a].inactive);
        inactTopT = HEX(STEPS[a].inactiveTop);
        ghostT = HEX(STEPS[a].ghost);
        actT = STEPS.map((_, k) => (k === a ? 1 : 0));
        detT = STEPS.map((_, k) => (k === a ? 1 : 0));
      }

      const k = reduce ? 1 : 1 - Math.exp(-dt * 9);

      for (let i = 0; i < 3; i++) {
        cur.bg[i] += (bgT[i] - cur.bg[i]) * k;
        cur.ink[i] += (inkT[i] - cur.ink[i]) * k;
        cur.inact[i] += (inactT[i] - cur.inact[i]) * k;
        cur.inactTop[i] += (inactTopT[i] - cur.inactTop[i]) * k;
        cur.ghost[i] += (ghostT[i] - cur.ghost[i]) * k;
      }
      if (rootRef.current) rootRef.current.style.backgroundColor = rgb(cur.bg);
      if (closeRef.current) closeRef.current.style.backgroundColor = rgb(cur.ink);
      const inkCss = rgb(cur.ink);
      const inactCss = rgb(cur.inact);
      const inactTopCss = rgb(cur.inactTop);
      const ghostCss = rgb(cur.ghost);

      for (let i = 0; i < STEPS.length; i++) {
        cur.x[i] += (layout[i].x - cur.x[i]) * k;
        cur.w[i] += (layout[i].w - cur.w[i]) * k;
        cur.act[i] += (actT[i] - cur.act[i]) * k;
        cur.det[i] += (detT[i] - cur.det[i]) * k;

        const pill = pillRefs.current[i];
        if (pill) {
          pill.style.left = `${cur.x[i].toFixed(2)}px`;
          pill.style.width = `${cur.w[i].toFixed(2)}px`;
        }
        const base = baseRefs.current[i];
        if (base) base.style.backgroundColor = inactCss;
        const band = bandRefs.current[i];
        if (band) band.style.backgroundColor = inactTopCss;
        const overlay = overlayRefs.current[i];
        if (overlay) {
          overlay.style.backgroundColor = inkCss;
          overlay.style.opacity = cur.act[i].toFixed(3);
        }
        const ghost = ghostRefs.current[i];
        if (ghost) {
          ghost.style.color = ghostCss;
          ghost.style.opacity = (1 - cur.act[i]).toFixed(3);
        }
        const det = detailRefs.current[i];
        if (det) {
          const d = cur.det[i];
          det.style.opacity = d.toFixed(3);
          det.style.transform = `translate3d(${((1 - d) * 22).toFixed(2)}px, 0, 0)`;
          det.style.pointerEvents = d > 0.6 ? "auto" : "none";
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [initial]);

  const goPricing = useCallback(() => {
    close();
    window.setTimeout(() => {
      document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }, [close]);

  const startLayout = layoutFor(initial);

  return (
    <div
      ref={rootRef}
      className="steps-layer-in fixed inset-0 z-[100]"
      style={{ backgroundColor: STEPS[initial].bg }}
      role="dialog"
      aria-modal="true"
      aria-label="How you get started"
    >
      <button
        ref={closeRef}
        type="button"
        onClick={close}
        aria-label="Close step flow"
        className="absolute right-5 top-5 z-20 flex h-12 w-12 items-center justify-center rounded-full text-white transition-[filter] duration-200 hover:brightness-110 sm:right-8 sm:top-7"
        style={{ backgroundColor: STEPS[initial].ink }}
      >
        <X className="h-6 w-6" strokeWidth={2} />
      </button>

      {/* Desktop: centered 1728 x 1117 stage with the pills and details */}
      <div ref={wrapRef} className="absolute inset-0 hidden overflow-hidden lg:block">
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: DESIGN_W,
            height: DESIGN_H,
            transform: `translate(-50%, -50%) scale(${scale})`,
          }}
        >
          {STEPS.map((s, k) => (
            <button
              key={s.id}
              ref={(el) => {
                pillRefs.current[k] = el;
              }}
              type="button"
              onClick={() => setActive(k)}
              aria-label={`Step ${s.num}: ${s.title.join(" ")}`}
              aria-pressed={active === k}
              className="absolute block cursor-pointer appearance-none rounded-[40px] p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              style={{
                top: PILL_TOP,
                left: startLayout[k].x,
                width: startLayout[k].w,
                height: PILL_H,
              }}
            >
              <span
                ref={(el) => {
                  baseRefs.current[k] = el;
                }}
                className="relative block h-full w-full overflow-hidden rounded-[40px]"
                style={{ backgroundColor: STEPS[initial].inactive }}
              >
                <span
                  ref={(el) => {
                    bandRefs.current[k] = el;
                  }}
                  className="absolute inset-x-0 top-0 block h-[108px]"
                  style={{ backgroundColor: STEPS[initial].inactiveTop }}
                />
                <span
                  ref={(el) => {
                    ghostRefs.current[k] = el;
                  }}
                  className="absolute block select-none whitespace-nowrap font-semibold"
                  style={{
                    top: 163,
                    left: `calc(50% + ${s.ghostShift}px)`,
                    transform: "translateX(-50%)",
                    fontSize: 370,
                    lineHeight: 1,
                    color: STEPS[initial].ghost,
                    opacity: k === initial ? 0 : 1,
                  }}
                >
                  {s.num}
                </span>
                <span
                  ref={(el) => {
                    overlayRefs.current[k] = el;
                  }}
                  className="absolute inset-0 block"
                  style={{ backgroundColor: STEPS[initial].ink, opacity: k === initial ? 1 : 0 }}
                >
                  <span className="absolute inset-x-[16px] bottom-[14px] flex h-[160px] items-center justify-center rounded-[36px] bg-white/10">
                    <span
                      className="block translate-y-[9px] font-bold text-white"
                      style={{ fontSize: 130, lineHeight: 1 }}
                    >
                      {s.num}
                    </span>
                  </span>
                </span>
              </span>
            </button>
          ))}

          {STEPS.map((s, k) => (
            <div
              key={s.id}
              ref={(el) => {
                detailRefs.current[k] = el;
              }}
              aria-hidden={active !== k}
              className="absolute"
              style={{
                left: DETAILS_X0 + STEP_X * k,
                top: DETAILS_TOP,
                width: 776,
                opacity: k === initial ? 1 : 0,
                transform: k === initial ? "none" : "translate3d(22px, 0, 0)",
              }}
            >
              <h3
                className="whitespace-nowrap font-semibold"
                style={{ color: s.ink, fontSize: 94, lineHeight: "125px", letterSpacing: 0.6 }}
              >
                {s.title.map((l) => (
                  <div key={l}>{l}</div>
                ))}
              </h3>
              <p
                className="whitespace-nowrap font-normal"
                style={{ marginTop: 22.6, color: s.paraColor, fontSize: 42, lineHeight: "52px", letterSpacing: 1.6 }}
              >
                {s.para.map((l) => (
                  <div key={l}>{l}</div>
                ))}
              </p>
              <a
                href="#pricing"
                tabIndex={active === k ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  goPricing();
                }}
                className={`${buttonClass} mt-[38.7px] gap-[18px] rounded-[12px]`}
                style={buttonStyle(s.btnFrom, s.btnTo, {
                  width: 256,
                  height: 81,
                  fontSize: 30,
                })}
              >
                Learn more
                <ArrowRight className="h-[22px] w-[22px] transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2} />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: pills row + the active step's details */}
      <div className="flex h-full flex-col overflow-y-auto px-5 pb-8 pt-24 sm:px-8 lg:hidden">
        <div className="flex items-stretch gap-2">
          {STEPS.map((s, k) => {
            const isActive = active === k;
            const theme = STEPS[active];
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(k)}
                aria-label={`Step ${s.num}: ${s.title.join(" ")}`}
                aria-pressed={isActive}
                className="relative h-[210px] cursor-pointer overflow-hidden rounded-[26px] p-0 transition-[width,background-color] duration-500 ease-out"
                style={{ width: isActive ? 86 : 56, backgroundColor: isActive ? theme.ink : theme.inactive }}
              >
                {!isActive && (
                  <span
                    className="absolute inset-x-0 top-0 block h-[38px] transition-colors duration-500"
                    style={{ backgroundColor: theme.inactiveTop }}
                  />
                )}
                <span
                  className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 select-none font-semibold transition-opacity duration-300"
                  style={{
                    fontSize: 130,
                    lineHeight: 1,
                    color: theme.ghost,
                    opacity: isActive ? 0 : 1,
                    marginLeft: s.ghostShift * 0.35,
                  }}
                >
                  {s.num}
                </span>
                <span
                  className="absolute inset-x-[10px] bottom-[10px] flex h-[64px] items-center justify-center rounded-[16px] bg-white/10 transition-opacity duration-300"
                  style={{ opacity: isActive ? 1 : 0 }}
                >
                  <span className="block translate-y-[3px] font-bold text-white" style={{ fontSize: 46, lineHeight: 1 }}>
                    {s.num}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid">
          {STEPS.map((s, k) => {
            const isActive = active === k;
            return (
              <div
                key={s.id}
                aria-hidden={!isActive}
                className="col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out"
                style={{
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? "none" : "translate3d(0, 12px, 0)",
                  pointerEvents: isActive ? "auto" : "none",
                }}
              >
                <h3
                  className="font-semibold"
                  style={{ color: s.ink, fontSize: "clamp(34px, 9.5vw, 58px)", lineHeight: 1.08 }}
                >
                  {s.title.join(" ")}
                </h3>
                <p
                  className="mt-4"
                  style={{ color: s.paraColor, fontSize: "clamp(17px, 4.4vw, 24px)", lineHeight: 1.32 }}
                >
                  {s.para.join(" ")}
                </p>
                <a
                  href="#pricing"
                  tabIndex={isActive ? 0 : -1}
                  onClick={(e) => {
                    e.preventDefault();
                    goPricing();
                  }}
                  className={`${buttonClass} mt-6 h-[58px] gap-4 rounded-[12px] px-7 text-[19px] sm:h-[64px] sm:text-[21px]`}
                  style={buttonStyle(s.btnFrom, s.btnTo)}
                >
                  Learn more
                  <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2} />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- Section ---------------- */

const StepsSection = () => {
  const [open, setOpen] = useState(false);
  const [initial, setInitial] = useState(0);

  const close = useCallback(() => {
    document.body.style.overflow = "";
    setOpen(false);
  }, []);
  const openFlow = useCallback(() => {
    setInitial(0);
    setOpen(true);
  }, []);

  // Lock page scroll while the layer is open, and close on Esc.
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

  return (
    <section className="relative" style={{ background: INTRO.bg }}>
      <div className="hidden lg:block">
        <IntroDesktop onOpen={openFlow} />
      </div>
      <IntroMobile onOpen={openFlow} />

      {open && <StepLayer initial={initial} close={close} />}
    </section>
  );
};

export default StepsSection;
