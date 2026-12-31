import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * "Powering everyday hustle, one link at a time." stats section, below the
 * discover section (design frame 54).
 *
 * 4 bars grow from the ground up to their levels and the numbers above them
 * count from zero to the values in the design. The animation follows the page
 * scroll: it starts when the section comes into view and reverses when you
 * scroll back up.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;

const BG = "#F2FFF5";
const INK = "#005124";
const PARA = "#8F9893";
const GREEN = "#42AA59";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

type Bar = {
  /** x and width on the 1728 stage. */
  x: number;
  w: number;
  /** Full height of the bar in px on the 1728 stage (ground at 1117). */
  h: number;
  /** Top offset of the label inside the bar. */
  labelTop: number;
  label: string;
  format: (e: number) => string;
  /** Shorter number for the narrow mobile columns. */
  formatMobile?: (e: number) => string;
};

const BARS: Bar[] = [
  {
    x: 116,
    w: 240,
    h: 102,
    labelTop: 36.2,
    label: "Total Vendors",
    format: (e) => Math.round(12870 * e).toLocaleString("en-US"),
  },
  {
    x: 408,
    w: 300,
    h: 214,
    labelTop: 20.2,
    label: "Orders processed",
    format: (e) => Math.round(300000 * e).toLocaleString("en-US") + "+",
    formatMobile: (e) => Math.round(300 * e) + "K+",
  },
  {
    x: 760,
    w: 400,
    h: 330,
    labelTop: 20.2,
    label: "Transaction volume",
    format: (e) => "₦" + Math.round(200 * e) + "M+",
  },
  {
    x: 1212,
    w: 400,
    h: 416,
    labelTop: 20.2,
    label: "System Uptime",
    format: (e) => (99.9 * e).toFixed(1) + "%",
  },
];

/** Mobile bars fill the free height: tallest bar (416 in the design) plus room for its number. */
const mobileBarScale = (chartHeight: number) => Math.min(1.3, Math.max(0.6, (chartHeight - 60) / 416));

const BAR_BG = "linear-gradient(180deg, #D8FEE0 0%, #F2FFF5 100%)";

/** Scales a fixed-size design box to the width of its wrapper (same as the hero). */
const ScaledBox = ({ width, height, children }: { width: number; height: number; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(() =>
    typeof window !== "undefined" ? Math.min(1, window.innerWidth / width) : 1
  );

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={ref} className="relative w-full" style={{ height: height * scale }}>
      <div
        className="absolute left-0 top-0"
        style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        {children}
      </div>
    </div>
  );
};

const PowerStatsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const deskBarRefs = useRef<(HTMLDivElement | null)[]>([]);
  const deskNumRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobBarRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobNumRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let raf = 0;
    let current = 0;
    let last = performance.now();
    let running = false;
    const DURATION = 2.2;

    const apply = (
      e: number,
      barRefs: (HTMLDivElement | null)[],
      numRefs: (HTMLDivElement | null)[],
      mobile: boolean,
    ) => {
      const k = mobile ? mobileBarScale(barRefs[0]?.parentElement?.offsetHeight ?? 0) : 1;
      for (let i = 0; i < BARS.length; i++) {
        const bar = BARS[i];
        const barEl = barRefs[i];
        const numEl = numRefs[i];
        if (barEl) {
          barEl.style.height = mobile ? `${(bar.h * k * e).toFixed(1)}px` : `${(bar.h * e).toFixed(2)}px`;
        }
        if (numEl) {
          if (mobile) {
            numEl.style.bottom = `${(bar.h * k * e + 10).toFixed(1)}px`;
          } else {
            numEl.style.bottom = `${(bar.h * e + 20.3).toFixed(2)}px`;
          }
          const text = mobile && bar.formatMobile ? bar.formatMobile(e) : bar.format(e);
          if (numEl.textContent !== text) numEl.textContent = text;
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const active = mobileRef.current && mobileRef.current.offsetHeight > 0 ? mobileRef.current : desktopRef.current;
      if (active) {
        const rect = active.getBoundingClientRect();
        const vh = window.innerHeight;
        // Build once the section comes into view; reset when it is fully below again.
        if (rect.top >= vh) {
          current = 0;
          running = false;
        } else if (!running && current < 1 && rect.top <= vh * 0.62) {
          running = true;
        }
        if (running) {
          current = Math.min(1, current + dt / DURATION);
          if (current >= 1) running = false;
        }
        const e = ease(current);
        if (mobileRef.current && mobileRef.current.offsetHeight > 0) {
          apply(e, mobBarRefs.current, mobNumRefs.current, true);
          apply(0, deskBarRefs.current, deskNumRefs.current, false);
        } else {
          apply(e, deskBarRefs.current, deskNumRefs.current, false);
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section ref={sectionRef} className="relative overflow-hidden" style={{ background: BG }}>
      {/* ---------------- Desktop stage ---------------- */}
      <div ref={desktopRef} className="hidden lg:block">
        <ScaledBox width={DESIGN_W} height={DESIGN_H}>
          <div className="relative h-[1117px] w-[1728px]" style={{ color: INK }}>
            <h2
              data-aos="fade-up"
              className="absolute whitespace-nowrap font-semibold"
              style={{ left: 117, top: 309.9, fontSize: 56, lineHeight: "68px", letterSpacing: 0.37 }}
            >
              Powering everyday hustle, one link at a time.
            </h2>
            <p
              data-aos="fade-up"
              data-aos-delay="80"
              className="absolute whitespace-nowrap font-normal"
              style={{ left: 116, top: 405.6, fontSize: 45, lineHeight: "52px", letterSpacing: 0.33, color: PARA }}
            >
              <div>More businesses coming online. More orders being fulfilled. More</div>
              <div>opportunities being created. And we&rsquo;re just getting started.</div>
            </p>

            {BARS.map((bar, i) => (
              <div key={bar.label} className="absolute bottom-0" style={{ left: bar.x, width: bar.w }}>
                <div
                  ref={(el) => {
                    deskNumRefs.current[i] = el;
                  }}
                  className="absolute inset-x-0 text-center font-semibold"
                  style={{ bottom: 20.3, fontSize: 56, lineHeight: 1, fontVariantNumeric: "normal" }}
                >
                  0
                </div>
                <div
                  ref={(el) => {
                    deskBarRefs.current[i] = el;
                  }}
                  className="relative overflow-hidden"
                  style={{ height: 0, borderTop: `4px solid ${GREEN}`, background: BAR_BG }}
                >
                  <div
                    className="absolute inset-x-0 text-center font-normal"
                    style={{ top: bar.labelTop, fontSize: 26, lineHeight: 1, letterSpacing: 0.5, color: GREEN }}
                  >
                    {bar.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScaledBox>
      </div>

      {/* ---------------- Mobile / tablet ---------------- */}
      <div ref={mobileRef} className="flex min-h-[100svh] flex-col px-5 pb-0 pt-20 sm:px-8 lg:hidden">
        <h2
          data-aos="fade-up"
          className="font-semibold"
          style={{ color: INK, fontSize: "clamp(28px, 8.6vw, 52px)", lineHeight: 1.12, letterSpacing: 0.2 }}
        >
          Powering everyday hustle, one link at a time.
        </h2>
        <p
          data-aos="fade-up"
          data-aos-delay="80"
          className="mt-5 max-w-[720px]"
          style={{ color: "#5F6B64", fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.3 }}
        >
          More businesses coming online. More orders being fulfilled. More opportunities being created. And
          we&rsquo;re just getting started.
        </p>

        {/* Bars use the same shapes as the design, scaled down, and stand on the base of the section. */}
        <div className="mt-8 flex min-h-[330px] flex-1 items-end gap-1.5 sm:gap-3 lg:hidden">
          {BARS.map((bar, i) => (
            <div key={bar.label} className="relative flex flex-1 items-end self-stretch">
              <div
                ref={(el) => {
                  mobNumRefs.current[i] = el;
                }}
                className="absolute inset-x-0 whitespace-nowrap text-center font-semibold"
                style={{ bottom: 10, fontSize: "clamp(14px, 4.4vw, 30px)", lineHeight: 1, color: INK, fontVariantNumeric: "normal" }}
              >
                0
              </div>
              <div
                ref={(el) => {
                  mobBarRefs.current[i] = el;
                }}
                className="relative w-full overflow-hidden"
                style={{ height: 0, borderTop: `2px solid ${GREEN}`, background: BAR_BG }}
              >
                <div
                  className="absolute inset-x-0 text-center font-normal"
                  style={{ top: 7, fontSize: "clamp(10.5px, 2.9vw, 14px)", lineHeight: 1.15, color: "#1F7A36" }}
                >
                  {bar.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PowerStatsSection;
