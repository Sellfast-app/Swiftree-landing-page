import { useEffect, useRef, useState } from "react";

/**
 * "Your business deserves more than a social media page." section, below the steps section.
 *
 *  - Desktop: a pinned stage. Vertical page scroll holds the same window while
 *    the 3 panels change: the current panel fades out and slides up a little,
 *    the next panel fades in and rises into place. Then the page moves on.
 *  - Mobile: the 3 panels stack vertically.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;
const PANEL_COUNT = 3;
/** Vertical scroll distance per panel, in viewport heights. */
const SPAN_VH = 85;
const SPAN_VH_MOBILE = 62;
/** Part of a span held on the panel. The rest fades to the next panel. */
const HOLD = 0.7;
/** Small vertical travel (px) during a panel fade. */
const FADE_SHIFT = 26;

const BG = "#FFF7EB";
const INK = "#352000";
const PARA = "#A2947F";
/** Darker on mobile, where the text is small. */
const PARA_MOBILE = "#75664F";

type Panel = {
  id: string;
  centered?: boolean;
  heading: string[];
  headingLs?: number[];
  para: string[];
  headingTop: number;
  paraTop: number;
  img: { src: string; left: number; top: number; w: number; h: number };
};

const PANELS: Panel[] = [
  {
    id: "brand",
    heading: ["Your business deserves", "more than a social", "media page."],
    headingLs: [1.2, 1.2, 0.3],
    para: [
      "Create a storefront that feels like your brand.",
      "Showcase your products, organise your",
      "catalogue and give customers a better way to",
      "shop.",
    ],
    headingTop: 280.4,
    paraTop: 599.8,
    img: { src: "/overview/phone-a.svg", left: 1108, top: 385, w: 542, h: 732 },
  },
  {
    id: "details",
    centered: true,
    heading: ["Spend less time managing the details."],
    para: [
      "Keep your orders, products and business activity organised. Get a clearer",
      "picture of what\u2019s happening and make better decisions as you grow.",
    ],
    headingTop: 279.4,
    paraTop: 403.3,
    headingLs: [0.62],
    img: { src: "/overview/dashboard.svg", left: 238, top: 555, w: 1302, h: 562 },
  },
  {
    id: "moving",
    heading: ["Keep business moving,", "one transaction at a time."],
    para: [
      "Give your customers a smoother way to",
      "complete their purchases and keep your",
      "business transactions organised.",
    ],
    headingTop: 370.4,
    paraTop: 592.8,
    headingLs: [0.3, 1.2],
    img: { src: "/overview/phone-b.svg", left: 1108, top: 355, w: 542, h: 762 },
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);

const LEFT = 101;

const PanelText = ({ panel }: { panel: Panel }) => (
  <>
    <h2
      className={`absolute whitespace-nowrap font-semibold ${panel.centered ? "inset-x-0 text-center" : ""}`}
      style={{
        top: panel.headingTop,
        ...(panel.centered
          ? { transform: "translateX(-6.5px)" }
          : { left: LEFT }),
        color: INK,
        fontSize: 74,
        lineHeight: "99px",
      }}
    >
      {panel.heading.map((l, i) => (
        <div key={l} style={{ letterSpacing: panel.headingLs?.[i] ?? 1.2 }}>
          {l}
        </div>
      ))}
    </h2>
    <p
      className={`absolute whitespace-nowrap font-normal ${panel.centered ? "inset-x-0 text-center" : ""}`}
      style={{
        top: panel.paraTop,
        ...(panel.centered
          ? { transform: "translateX(-8px)" }
          : { left: LEFT }),
        color: PARA,
        fontSize: 42,
        lineHeight: panel.centered ? "50px" : "52px",
        letterSpacing: panel.centered ? 1.6 : 1.7,
      }}
    >
      {panel.para.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </p>
  </>
);

const DesktopPanel = ({
  panel,
  first,
  innerRef,
}: {
  panel: Panel;
  first: boolean;
  innerRef: (el: HTMLDivElement | null) => void;
}) => (
  <div
    ref={innerRef}
    className="absolute inset-0 h-full w-[1728px] overflow-hidden"
    style={{
      background: BG,
      opacity: first ? 1 : 0,
      visibility: first ? "visible" : "hidden",
      pointerEvents: first ? "auto" : "none",
      willChange: "opacity, transform",
    }}
  >
    <PanelText panel={panel} />
    <img
      src={panel.img.src}
      alt=""
      draggable={false}
      data-aos="fade-up"
      data-aos-duration="900"
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: panel.img.left, top: panel.img.top, width: panel.img.w, height: panel.img.h }}
    />
  </div>
);

const MobileOverviewPanel = ({
  panel,
  first,
  innerRef,
}: {
  panel: Panel;
  first: boolean;
  innerRef: (el: HTMLDivElement | null) => void;
}) => (
  <div
    ref={innerRef}
    className="absolute inset-0 flex flex-col overflow-hidden px-5 pt-20"
    style={{
      background: BG,
      opacity: first ? 1 : 0,
      visibility: first ? "visible" : "hidden",
      pointerEvents: first ? "auto" : "none",
      willChange: "opacity, transform",
    }}
  >
    <h2
      className={`font-semibold ${panel.centered ? "text-center" : ""}`}
      style={{ color: INK, fontSize: "clamp(28px, 8.6vw, 52px)", lineHeight: 1.08 }}
    >
      {panel.heading.join(" ")}
    </h2>
    <p
      className={`mt-4 ${panel.centered ? "text-center" : ""}`}
      style={{ color: PARA_MOBILE, fontSize: "clamp(16px, 4.2vw, 22px)", lineHeight: 1.32 }}
    >
      {panel.para.join(" ")}
    </p>
    {/* mt-auto keeps the art on the base of the panel. Short screens crop its bottom edge instead of leaving a gap. */}
    <div className="mt-auto shrink-0 pt-8">
      {panel.img.src.includes("dashboard") ? (
        <img
          src={panel.img.src}
          alt=""
          className="block max-w-none"
          // Grows with the free height, so tall phones get a bigger dashboard and not a bigger gap.
          style={{ width: "max(100%, min(290%, 1200px, calc((100svh - 330px) * 2.317)))" }}
        />
      ) : (
        <img src={panel.img.src} alt="" className="mx-auto block w-full max-w-[600px]" />
      )}
    </div>
  </div>
);

const MobilePanel = ({ panel }: { panel: Panel }) => (
  <div
    className="relative flex min-h-[100svh] flex-col overflow-hidden px-5 pb-0 pt-24 sm:px-8"
    style={{ background: BG }}
  >
    <h2
      className={`font-semibold ${panel.centered ? "text-center" : ""}`}
      style={{ color: INK, fontSize: "clamp(34px, 9vw, 60px)", lineHeight: 1.08 }}
    >
      {panel.heading.join(" ")}
    </h2>
    <p
      className={`mt-5 ${panel.centered ? "text-center" : ""}`}
      data-aos="fade-up"
      style={{ color: PARA, fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.32 }}
    >
      {panel.para.join(" ")}
    </p>
    {panel.img.src.includes("dashboard") ? (
      <div className="mt-auto w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8">
        <img src={panel.img.src} alt="" data-aos="fade-up" className="block w-full max-w-none" />
      </div>
    ) : (
      <div className="mt-auto flex justify-end">
        <img
          src={panel.img.src}
          alt=""
          data-aos="fade-up"
          className="block w-[76%] max-w-[360px] min-w-[240px]"
        />
      </div>
    )}
  </div>
);

const isMobileOverview = typeof window !== "undefined" && window.innerWidth < 1024;

const OverviewSection = () => {
  const outerRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [scale, setScale] = useState(0);

  // Fit the 1728 x 1117 stage to the viewport width (desktop only).
  useEffect(() => {
    if (isMobileOverview) return;
    const el = stageWrapRef.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / DESIGN_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll progress: cross-fades the stacked panels.
  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    let raf = 0;
    let current = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height - vh;
      const raw = total > 0 ? clamp01(-rect.top / total) : 0;
      current += (raw - current) * (1 - Math.exp(-dt * 9));
      if (Math.abs(raw - current) < 0.0003) current = raw;

      if (rect.bottom > 0 && rect.top < vh) {
        for (let i = 0; i < PANEL_COUNT; i++) {
          const el = panelRefs.current[i];
          if (!el) continue;
          // x: fade progress of panel i into panel i+1 (0..1).
          // The old panel fades out first (x 0..0.5), then the new one fades in (x 0.5..1).
          const x = (current * PANEL_COUNT - i - HOLD) / (1 - HOLD);
          const xPrev = (current * PANEL_COUNT - (i - 1) - HOLD) / (1 - HOLD);
          const tOut = i < PANEL_COUNT - 1 ? ease(clamp01(2 * x)) : 0;
          const tIn = i > 0 ? ease(clamp01((xPrev - 0.5) / 0.5)) : 1;

          const opacity = tIn * (1 - tOut);
          const y = (1 - tIn) * FADE_SHIFT - tOut * FADE_SHIFT;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
          el.style.visibility = opacity > 0.001 ? "visible" : "hidden";
          el.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section data-header-tone="orange" className="relative" style={{ background: BG }}>
      {/* Pinned stage with stacked, cross-fading panels */}
      <div
        ref={outerRef}
        className="relative"
        style={{ height: `calc(100vh + ${PANEL_COUNT * (isMobileOverview ? SPAN_VH_MOBILE : SPAN_VH)}vh)` }}
      >
        <div ref={stageWrapRef} className="sticky top-0 h-screen w-full max-lg:h-dvh overflow-hidden">
          {isMobileOverview ? (
            <div className="relative h-full w-full">
              {PANELS.map((panel, i) => (
                <MobileOverviewPanel
                  key={panel.id}
                  panel={panel}
                  first={i === 0}
                  innerRef={(el) => {
                    panelRefs.current[i] = el;
                  }}
                />
              ))}
            </div>
          ) : (
            <div
              className="absolute bottom-0 left-0"
              style={{
                width: DESIGN_W,
                height: DESIGN_H,
                transform: `scale(${scale})`,
                transformOrigin: "bottom left",
              }}
            >
              <div className="relative h-full w-full">
                {PANELS.map((panel, i) => (
                  <DesktopPanel
                    key={panel.id}
                    panel={panel}
                    first={i === 0}
                    innerRef={(el) => {
                      panelRefs.current[i] = el;
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default OverviewSection;
