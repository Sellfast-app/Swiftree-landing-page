import { useEffect, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

/**
 * Checkout fees, then "Your store doesn't have to go offline" (frames 65, 66,
 * 68 and 69), below the plans.
 *
 * The section is pinned. Scrolling slides the fees screen out to the left and
 * the steps screen in from the right, then moves the numbered bars from step
 * 01 to 03. Progress is smoothed in a requestAnimationFrame loop.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;
/** Height the desktop content needs, including room for the header. */
const FIT_H = 900;
const DESKTOP_QUERY = "(min-width: 1024px)";

const BG = "#FFF7EB";
const INK = "#352000";
const SIGNUP_URL = "https://vendor.swiftree.app/signup";

/* ---------------- Scroll timeline ---------------- */

const SLIDE: [number, number] = [0.45, 1.45];
const STEP_MOVES: [number, number][] = [
  [1.95, 2.8],
  [3.3, 4.15],
];
const TOTAL = 4.7;
/** Scroll distance per timeline unit, in vh. */
const UNIT_VH = 85;
const UNIT_VH_MOBILE = 68;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
const segment = (t: number, [from, to]: [number, number]) => ease(clamp01((t - from) / (to - from)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------------- Content ---------------- */

const FOOD_ICON = (
  <svg viewBox="0 0 20 19" className="h-[19px] w-[20px] shrink-0" fill="none" aria-hidden="true">
    <path d="M0 7.600h20c0 4-2 7.200-5.200 9L14 19H6l-.8-2.400C2 14.800 0 11.600 0 7.600Z" fill={INK} />
    <path d="M2.600 8C2.600 3.700 5.800.800 10 .800s7.400 2.900 7.400 7.200M6.800 8C7.400 5 10 2.800 13.600 2.400M11.300 8c.700-1.900 2.400-3.300 4.600-3.800" stroke={INK} strokeWidth="1.500" />
  </svg>
);

const RETAIL_ICON = (
  <svg viewBox="0 0 20 19" className="h-[19px] w-[20px] shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      fill={INK}
      d="M2.600 0h14.800c.500 0 .900.300 1 .800L20 7.300c0 1.300-.500 2.500-1.400 3.200V18c0 .600-.400 1-1 1H2.600c-.600 0-1-.400-1-1v-7.500C.600 9.800 0 8.600 0 7.300L1.600.800c.100-.500.500-.800 1-.800ZM1.700 7a2.500 2.500 0 0 0 5 0h-5Zm5.900 0a2.500 2.500 0 0 0 5 0h-5Zm5.900 0a2.500 2.500 0 0 0 5 0h-5Z"
    />
  </svg>
);

const EVENTS_ICON = (
  <svg viewBox="0 0 21 21" className="h-[21px] w-[21px] shrink-0" fill="none" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      fill={INK}
      d="M5.400 4.400c.300-.800 1.200-1 1.800-.400l9 9c.600.600.400 1.500-.400 1.800L1.600 20.200c-.900.300-1.700-.500-1.400-1.400L5.400 4.400Zm-.300 5.200-1.700 4.700 2.600 2.700 4.800-1.700-5.700-5.700Z"
    />
    <path d="M10.400.800v2.400M12.800 6.200c.200-3.200 4.200-1.400 4.600-4.700M17.300 7l2.800-.9M17.300 9.700l2 1.700" stroke={INK} strokeWidth="1.500" strokeLinecap="round" />
  </svg>
);

type Fee = { label: string; fee: string; icon: ReactNode; art: string; w: number; h: number };

const FEES: Fee[] = [
  { label: "Food Vendors", fee: "5%", icon: FOOD_ICON, art: "/pricing/fee-food.svg", w: 161, h: 167 },
  { label: "Retail Vendors", fee: "3%", icon: RETAIL_ICON, art: "/pricing/fee-retail.svg", w: 188, h: 188 },
  { label: "Events", fee: "4%", icon: EVENTS_ICON, art: "/pricing/fee-events.svg", w: 198, h: 186 },
];

const STEPS = [
  { title: "Your subscription ends", text: "Your store remains live." },
  { title: "Your store moves to Free", text: "A fixed markup is added to each product." },
  { title: "You renew your subscription", text: "The markup is removed and your original product prices return" },
];

const FEES_TITLE = "A little more about checkout fees";
const FEES_TEXT =
  "Your subscription covers your store plan. Checkout fees apply separately to orders on both Free and Subscription plans.";
const FEES_NOTE = "You don\u2019t pay this fee. Your customers do at checkout.";
const STEPS_TITLE = "Your store doesn\u2019t have to go offline.";
const STEPS_TEXT = "Life happens. A missed renewal shouldn\u2019t mean your business disappears.";

const BUTTON_STYLE: CSSProperties = {
  background: "linear-gradient(180deg, #6C450F 0%, #825210 18%, #7F4C07 42%, #714302 68%, #613C06 100%)",
  boxShadow: "inset 0 0 0 2px rgba(71,47,13,0.9), inset 0 0 12px rgba(50,28,0,0.5)",
};

const StartButton = ({ className = "" }: { className?: string }) => (
  <a
    href={SIGNUP_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center justify-center rounded-[12px] font-medium text-white transition-[filter] hover:brightness-110 ${className}`}
    style={BUTTON_STYLE}
  >
    Get started
    <ArrowRight className="h-[0.85em] w-[0.85em]" strokeWidth={2} />
  </a>
);

type RefList<T> = MutableRefObject<(T | null)[]>;
type StepRefs = {
  bars: RefList<HTMLDivElement>;
  fills: RefList<HTMLDivElement>;
  ghosts: RefList<HTMLSpanElement>;
  details: RefList<HTMLDivElement>;
};

/* ---------------- Desktop ---------------- */

const BAR_X = 171;
const BAR_STEP = 166.5;
const BAR_W = 140;
const BAR_W_ACTIVE = 220;
/** Left edge of bar 2 while it waits on the right-hand side. */
const BAR_WAIT_X = 1253;
const DETAIL_GAP = 61;

const barX = (i: number, p: number) => {
  const docked = BAR_X + i * BAR_STEP;
  if (i === 0) return docked;
  return mix(BAR_WAIT_X + (i - 1) * BAR_STEP, docked, clamp01(p - (i - 1)));
};
const barActive = (i: number, p: number) => clamp01(1 - Math.abs(p - i));

const DesktopHeading = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <h2
      className="absolute inset-x-0 top-[276px] text-center text-[58px] font-semibold leading-[80px]"
      style={{ color: INK, letterSpacing: "-0.01em" }}
    >
      {title}
    </h2>
    <p className="absolute left-1/2 top-[378px] w-[900px] -translate-x-1/2 text-center text-[24px] leading-[29px] tracking-[0.01em] text-[#989085]">
      {children}
    </p>
  </>
);

const DesktopFees = () => (
  <>
    <DesktopHeading title={FEES_TITLE}>{FEES_TEXT}</DesktopHeading>
    {FEES.map((f, i) => (
      <div
        key={f.label}
        className="absolute top-[535px] h-[246px] w-[387px] overflow-hidden rounded-[24px] border border-[#FFDFB0] bg-[#FEF1E0]"
        style={{ left: 245 + i * 425.5, color: INK }}
      >
        <img
          src={f.art}
          alt=""
          draggable={false}
          className="pointer-events-none absolute bottom-0 right-0 max-w-none select-none"
          style={{ width: f.w, height: f.h }}
        />
        <h3 className="absolute left-[21px] top-[20px] flex items-center gap-[12px] text-[19px] font-medium leading-[24px]">
          {f.icon}
          {f.label}
        </h3>
        <p className="absolute left-[21px] top-[145px] text-[45px] font-semibold leading-[54px]">{f.fee}</p>
        <p className="absolute left-[20px] top-[202px] text-[18px] leading-[24px] text-[#989085]">Per order at checkout</p>
      </div>
    ))}
    <p className="absolute inset-x-0 top-[840px] text-center text-[24px] font-medium leading-[30px]" style={{ color: INK }}>
      {FEES_NOTE}
    </p>
  </>
);

const DesktopSteps = ({ refs }: { refs: StepRefs }) => (
  <>
    <DesktopHeading title={STEPS_TITLE}>{STEPS_TEXT}</DesktopHeading>
    {STEPS.map((s, i) => (
      <div
        key={s.title}
        ref={(el) => {
          refs.bars.current[i] = el;
        }}
        className="absolute left-0 top-[467px] h-[520px] overflow-hidden rounded-[60px] bg-[#FFEFD7] will-change-transform"
        style={{ width: i === 0 ? BAR_W_ACTIVE : BAR_W, transform: `translate3d(${barX(i, 0)}px, 0, 0)` }}
      >
        <span
          ref={(el) => {
            refs.ghosts.current[i] = el;
          }}
          aria-hidden="true"
          className="absolute top-[41px] select-none font-bold text-[#FFE3BA]"
          style={{ left: i === 0 ? -42 : -6, fontSize: 372, lineHeight: "372px", opacity: i === 0 ? 0 : 1 }}
        >
          {i + 1}
        </span>
        <div
          ref={(el) => {
            refs.fills.current[i] = el;
          }}
          className="absolute inset-0"
          style={{ background: INK, opacity: i === 0 ? 1 : 0 }}
        >
          <div className="absolute bottom-[17px] left-1/2 flex h-[174px] w-[186px] -translate-x-1/2 items-center justify-center rounded-[44px] bg-[#493619]">
            <span className="text-[130px] font-bold leading-none tracking-[-0.07em] text-white">0{i + 1}</span>
          </div>
        </div>
      </div>
    ))}
    {STEPS.map((s, i) => (
      <div
        key={s.title}
        ref={(el) => {
          refs.details.current[i] = el;
        }}
        className="absolute left-0 top-[467px] flex h-[520px] w-[790px] flex-col items-start justify-center will-change-transform"
        style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
      >
        <h3 className="whitespace-nowrap text-[56px] font-semibold leading-[72px]" style={{ color: INK, letterSpacing: "-0.01em" }}>
          {s.title}
        </h3>
        <p className="mt-[24px] max-w-[690px] text-[42px] leading-[51px] text-[#A2947F]">{s.text}</p>
        <StartButton className="mt-[38px] h-[80px] w-[257px] gap-[18px] text-[31px]" />
      </div>
    ))}
  </>
);

/* ---------------- Mobile / tablet ---------------- */

const MOBILE_TITLE: CSSProperties = {
  color: INK,
  fontSize: "clamp(26px, min(8.4vw, 4.9svh), 52px)",
  lineHeight: 1.12,
  letterSpacing: "-0.01em",
};
const MOBILE_TEXT: CSSProperties = { fontSize: "clamp(14.5px, min(4.1vw, 2.2svh), 21px)", lineHeight: 1.42 };
const MOBILE_PANEL = "flex h-full w-full flex-col px-5 pb-[max(20px,3svh)] pt-[clamp(72px,11.5svh,120px)] sm:px-8";

const MobileFees = () => (
  <div className={MOBILE_PANEL}>
    <h2 className="text-balance text-center font-semibold" style={MOBILE_TITLE}>
      {FEES_TITLE}
    </h2>
    <p className="mx-auto mt-[1.4svh] max-w-[600px] text-center text-[#756B5C]" style={MOBILE_TEXT}>
      {FEES_TEXT}
    </p>
    <div className="mx-auto mt-[2.4svh] flex min-h-0 w-full max-w-[600px] flex-1 flex-col gap-[1.4svh] short:!max-w-none short:!flex-row short:!gap-3">
      {FEES.map((f) => (
        <div
          key={f.label}
          className="relative min-h-0 flex-1 overflow-hidden rounded-[20px] border border-[#FFDFB0] bg-[#FEF1E0]"
          style={{ color: INK }}
        >
          <img
            src={f.art}
            alt=""
            draggable={false}
            className="pointer-events-none absolute bottom-0 right-0 h-[88%] w-auto short:!h-[58%] max-w-none select-none"
          />
          <div className="absolute inset-y-0 left-4 flex flex-col justify-between py-[clamp(6px,1.5svh,18px)] sm:left-5">
            <h3 className="flex items-center gap-2.5 text-[clamp(14.5px,2.1svh,20px)] font-medium leading-[1.25]">
              {f.icon}
              {f.label}
            </h3>
            <div>
              <p className="text-[clamp(23px,4.5svh,46px)] font-semibold leading-[1.1]">{f.fee}</p>
              <p className="text-[clamp(12.5px,1.8svh,18px)] leading-[1.35] text-[#756B5C]">Per order at checkout</p>
            </div>
          </div>
        </div>
      ))}
    </div>
    <p className="mx-auto mt-[2.2svh] max-w-[600px] text-balance text-center font-medium" style={{ ...MOBILE_TEXT, color: INK }}>
      {FEES_NOTE}
    </p>
  </div>
);

const MobileSteps = ({ refs }: { refs: StepRefs }) => (
  <div className={MOBILE_PANEL}>
    <h2 className="text-balance text-center font-semibold" style={MOBILE_TITLE}>
      {STEPS_TITLE}
    </h2>
    <p className="mx-auto mt-[1.4svh] max-w-[600px] text-center text-[#756B5C]" style={MOBILE_TEXT}>
      {STEPS_TEXT}
    </p>
    <div className="mx-auto mt-[3svh] flex min-h-0 w-full max-w-[600px] flex-1 gap-[10px] sm:gap-4">
      {STEPS.map((s, i) => (
        <div
          key={s.title}
          ref={(el) => {
            refs.bars.current[i] = el;
          }}
          className="relative h-full min-w-0 overflow-hidden rounded-[clamp(26px,8vw,52px)] bg-[#FFEFD7]"
          style={{ flex: `${i === 0 ? 1.75 : 1} 1 0%` }}
        >
          <span
            ref={(el) => {
              refs.ghosts.current[i] = el;
            }}
            aria-hidden="true"
            className="absolute inset-y-0 left-[6%] flex select-none items-center font-bold leading-none text-[#FFE3BA]"
            style={{ fontSize: "clamp(120px, min(48vw, 29svh), 300px)", opacity: i === 0 ? 0 : 1 }}
          >
            {i + 1}
          </span>
          <div
            ref={(el) => {
              refs.fills.current[i] = el;
            }}
            className="absolute inset-0"
            style={{ background: INK, opacity: i === 0 ? 1 : 0 }}
          >
            <div className="absolute inset-x-[8px] bottom-[8px] flex h-[clamp(64px,24vw,150px)] items-center short:!h-[calc(100%-16px)] justify-center overflow-hidden rounded-[clamp(20px,6.4vw,44px)] bg-[#493619]">
              <span className="text-[clamp(46px,17vw,112px)] short:!text-[60px] font-bold leading-none tracking-[-0.07em] text-white">0{i + 1}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
    {/* All three share one grid cell, so the height never jumps between steps. */}
    <div className="mx-auto mt-[2.6svh] grid w-full max-w-[600px] shrink-0">
      {STEPS.map((s, i) => (
        <div
          key={s.title}
          ref={(el) => {
            refs.details.current[i] = el;
          }}
          className="col-start-1 row-start-1 flex flex-col items-start will-change-transform"
          style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
        >
          <h3
            className="font-semibold"
            style={{ color: INK, fontSize: "clamp(21px, min(6.4vw, 3.9svh), 42px)", lineHeight: 1.15, letterSpacing: "-0.01em" }}
          >
            {s.title}
          </h3>
          <p
            className="mb-[2.2svh] mt-[0.8svh] text-[#85775F]"
            style={{ fontSize: "clamp(15.5px, min(4.6vw, 2.6svh), 28px)", lineHeight: 1.35 }}
          >
            {s.text}
          </p>
          <StartButton className="mt-auto h-[clamp(48px,7.2svh,64px)] gap-3 px-7 text-[clamp(17px,2.4svh,22px)]" />
        </div>
      ))}
    </div>
  </div>
);

/* ---------------- Section ---------------- */

const CheckoutFeesSection = () => {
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

  const outerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(HTMLDivElement | null)[]>([]);
  const fills = useRef<(HTMLDivElement | null)[]>([]);
  const ghosts = useRef<(HTMLSpanElement | null)[]>([]);
  const details = useRef<(HTMLDivElement | null)[]>([]);
  const stepRefs: StepRefs = { bars, fills, ghosts, details };

  // Fit the design to the pinned screen, so short laptops never cut the bars off.
  useEffect(() => {
    const el = stickyRef.current;
    if (!isDesktop || !el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(width / DESIGN_W, height / FIT_H);
      const x = (width - DESIGN_W * scale) / 2;
      const y = (height - DESIGN_H * scale) / 2;
      stageRefs.current.forEach((stage) => {
        if (stage) stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isDesktop]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let current = -1;
    let drawn = -1;

    const draw = (t: number) => {
      const slide = segment(t, SLIDE);
      const p = segment(t, STEP_MOVES[0]) + segment(t, STEP_MOVES[1]);

      const [fees, steps] = panelRefs.current;
      if (fees) {
        fees.style.transform = `translate3d(${(-slide * 100).toFixed(3)}%, 0, 0)`;
        fees.style.visibility = slide >= 1 ? "hidden" : "visible";
      }
      if (steps) {
        steps.style.transform = `translate3d(${((1 - slide) * 100).toFixed(3)}%, 0, 0)`;
        steps.style.visibility = slide <= 0 ? "hidden" : "visible";
      }

      STEPS.forEach((_, i) => {
        const active = barActive(i, p);
        const bar = bars.current[i];
        if (bar) {
          if (isDesktop) {
            bar.style.transform = `translate3d(${barX(i, p).toFixed(2)}px, 0, 0)`;
            bar.style.width = `${mix(BAR_W, BAR_W_ACTIVE, active).toFixed(2)}px`;
          } else {
            bar.style.flexGrow = (1 + 0.75 * active).toFixed(4);
          }
        }
        const fill = fills.current[i];
        if (fill) fill.style.opacity = active.toFixed(3);
        const ghost = ghosts.current[i];
        if (ghost) ghost.style.opacity = (1 - active).toFixed(3);

        const detail = details.current[i];
        if (detail) {
          // Each text leaves before the next arrives, so they never overlap.
          const shown = clamp01((active - 0.5) * 2);
          const offset = Math.max(-1, Math.min(1, i - p));
          const x = isDesktop ? barX(i, p) + BAR_W_ACTIVE + DETAIL_GAP + offset * 40 : offset * 70;
          detail.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
          detail.style.opacity = shown.toFixed(3);
          // "inherit" keeps the text hidden while the whole steps screen is.
          detail.style.visibility = shown > 0 ? "inherit" : "hidden";
          detail.style.pointerEvents = shown > 0.6 ? "auto" : "none";
        }
      });
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const outer = outerRef.current;
      const sticky = stickyRef.current;
      if (outer && sticky) {
        const rect = outer.getBoundingClientRect();
        const distance = Math.max(1, rect.height - sticky.offsetHeight);
        const target = clamp01(-rect.top / distance) * TOTAL;
        if (current < 0 || reduce) current = target;
        else current += (target - current) * (1 - Math.exp(-dt * 9));
        if (Math.abs(target - current) < 0.0005) current = target;
        if (current !== drawn) {
          draw(current);
          drawn = current;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isDesktop]);

  const stage = (i: number, children: ReactNode) => (
    <div
      ref={(el) => {
        stageRefs.current[i] = el;
      }}
      className="absolute left-0 top-0"
      style={{ width: DESIGN_W, height: DESIGN_H, transformOrigin: "top left" }}
    >
      {children}
    </div>
  );

  return (
    <section
      ref={outerRef}
      data-header-tone="orange"
      className="relative"
      style={{ background: BG, height: `calc(100vh + ${TOTAL * (isDesktop ? UNIT_VH : UNIT_VH_MOBILE)}vh)` }}
    >
      <div
        ref={stickyRef}
        key={isDesktop ? "desktop" : "mobile"}
        className="sticky top-0 h-screen w-full overflow-hidden max-lg:h-dvh"
        style={{ background: BG }}
      >
        {[
          isDesktop ? stage(0, <DesktopFees />) : <MobileFees />,
          isDesktop ? stage(1, <DesktopSteps refs={stepRefs} />) : <MobileSteps refs={stepRefs} />,
        ].map((panel, i) => (
          <div
            key={i}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
            className="absolute inset-0 will-change-transform"
            style={{ transform: `translate3d(${i * 100}%, 0, 0)`, visibility: i === 0 ? "visible" : "hidden" }}
          >
            {panel}
          </div>
        ))}
      </div>
    </section>
  );
};

export default CheckoutFeesSection;
