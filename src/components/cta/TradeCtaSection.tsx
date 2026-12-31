import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * "Your next big move in trade starts here." closing CTA section
 * (design frame 55), below the stats section.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;

const BG = "#005124";
const PARA = "#609477";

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

const ArrowIcon = ({ className = "" }: { className?: string }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 22 22"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M1 11h19" />
    <path d="M11.5 2l9 9-9 9" />
  </svg>
);

const BUTTON_BG =
  "linear-gradient(180deg, #64E283 0%, #57CD73 6%, #55C76E 14%, #4EC469 42%, #43B35C 72%, #37A64F 100%)";
const BUTTON_SHADOW = "inset 0 0 0 1.5px rgba(255,255,255,0.18)";

const TradeCtaSection = () => {
  return (
    <section data-dark-section className="relative overflow-hidden" style={{ background: BG }}>
      {/* ---------------- Desktop stage ---------------- */}
      <div className="hidden lg:block">
        <ScaledBox width={DESIGN_W} height={DESIGN_H}>
          <div className="relative h-[1117px] w-[1728px] text-white">
            <h2
              data-aos="fade-up"
              className="absolute whitespace-nowrap font-semibold"
              style={{ left: 116, top: 325, fontSize: 74, lineHeight: "99px", letterSpacing: 1.21 }}
            >
              Your next big move in trade starts here.
            </h2>
            <p
              data-aos="fade-up"
              data-aos-delay="90"
              className="absolute whitespace-nowrap font-normal"
              style={{ left: 117, top: 443.9, fontSize: 42, lineHeight: "51px", letterSpacing: 1.65, color: PARA }}
            >
              <div>Whether you&rsquo;re building a business or looking for something new, there&rsquo;s a</div>
              <div>place for you on Swiftree.</div>
            </p>

            <a
              href="https://vendor.swiftree.app/signup"
              target="_blank"
              rel="noopener noreferrer"
              data-aos="fade-up"
              data-aos-delay="160"
              className="absolute flex h-[80px] w-[454px] items-center rounded-[12px] text-white"
              style={{ left: 116, top: 587, background: BUTTON_BG, boxShadow: BUTTON_SHADOW }}
            >
              <span className="ml-[27px] text-[32px] font-normal leading-none" style={{ letterSpacing: 0.5 }}>Get started with Swiftree</span>
              <ArrowIcon className="absolute right-[31px] top-[28px]" />
            </a>

            <img
              src="/cta/girl-groceries.svg"
              alt=""
              draggable={false}
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="120"
              className="pointer-events-none absolute max-w-none select-none"
              style={{ left: 323, top: 613, width: 1366, height: 504 }}
            />
          </div>
        </ScaledBox>
      </div>

      {/* ---------------- Mobile / tablet ---------------- */}
      <div className="flex min-h-[100svh] flex-col px-5 pb-0 pt-20 sm:px-8 lg:hidden">
        <h2
          data-aos="fade-up"
          className="font-semibold text-white"
          style={{ fontSize: "clamp(34px, 11vw, 64px)", lineHeight: 1.12, letterSpacing: 0.2 }}
        >
          Your next big move in trade starts here.
        </h2>
        <p
          data-aos="fade-up"
          data-aos-delay="90"
          className="mt-5 max-w-[720px] font-normal"
          style={{ color: "#A9CDB9", fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.3 }}
        >
          Whether you&rsquo;re building a business or looking for something new, there&rsquo;s a place for you on
          Swiftree.
        </p>
        <a
          href="https://vendor.swiftree.app/signup"
          target="_blank"
          rel="noopener noreferrer"
          data-aos="fade-up"
          data-aos-delay="160"
          className="mt-7 inline-flex h-[64px] w-fit items-center gap-4 rounded-[12px] px-6 text-[20px] font-medium text-white max-[359px]:gap-3 max-[359px]:px-5 max-[359px]:text-[16px]"
          style={{ background: BUTTON_BG, boxShadow: BUTTON_SHADOW }}
        >
          Get started with Swiftree
          <ArrowIcon />
        </a>
        <div className="-mx-5 mt-auto pt-10 sm:-mx-8">
          {/* No AOS here: at the base of the section it would stay hidden until you scroll past it. */}
          <img src="/cta/girl-groceries.svg" alt="" className="-ml-[27.5%] block w-[155%] max-w-none sm:ml-0 sm:w-full" />
        </div>
      </div>
    </section>
  );
};

export default TradeCtaSection;
