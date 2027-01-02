import { useRef, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { BG, FOOD_UNIT, FoodRow, PANEL, TypedMessage } from "./FoodScreen";
import { clamp01, usePinnedProgress } from "./usePinnedProgress";
import { useTypewriter } from "./useTypewriter";

/**
 * Careers hero (frames 78 and 79).
 *
 * The section is pinned. Scrolling slides the first message out to the left and
 * the second in from the right, while the food stays put along the bottom. A
 * typewriter then turns the second message from light orange to white.
 */

/* ---------------- Scroll timeline ---------------- */

const SLIDE: [number, number] = [0.3, 1.4];
/** Typing starts as the second message settles in, then holds briefly once finished. */
const TYPE: [number, number] = [1.2, 3.5];
const TOTAL = 3.85;

const ease = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);

const HEADING = "Commerce should be easier to get into and easier to grow in.";
const TEXT =
  "We\u2019re bringing the tools, technology, and experiences that power modern commerce into one connected ecosystem. From the first product listing to the next thousand orders, we\u2019re making it easier for businesses to move forward.";

/* ---------------- Section ---------------- */

const BUTTON_STYLE: CSSProperties = {
  background: "linear-gradient(180deg, #A7690F 0%, #AF6C0E 26%, #A3640A 60%, #8F5805 100%)",
  boxShadow: "inset 0 0 0 2px rgba(108,64,4,0.85), inset 0 0 14px rgba(84,48,0,0.55)",
};

const CareersHero = () => {
  const outerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);

  const type = useTypewriter(secondRef);

  usePinnedProgress(outerRef, stickyRef, (progress) => {
    const first = firstRef.current;
    const second = secondRef.current;
    if (!first || !second) return;
    const t = progress * TOTAL;
    const slide = ease(clamp01((t - SLIDE[0]) / (SLIDE[1] - SLIDE[0])));
    first.style.transform = `translate3d(${(-slide * 100).toFixed(3)}%, 0, 0)`;
    first.style.visibility = slide >= 1 ? "hidden" : "visible";
    second.style.transform = `translate3d(${((1 - slide) * 100).toFixed(3)}%, 0, 0)`;
    second.style.visibility = slide <= 0 ? "hidden" : "visible";
    type(clamp01((t - TYPE[0]) / (TYPE[1] - TYPE[0])));
  });

  return (
    <section
      ref={outerRef}
      data-dark-section
      data-header-tone="white-brown"
      className={`relative h-[calc(100vh+262vh)] lg:h-[calc(100vh+327vh)] ${FOOD_UNIT}`}
      style={{ background: BG }}
    >
      <div ref={stickyRef} className="sticky top-0 h-screen w-full overflow-hidden max-lg:h-dvh" style={{ background: BG }}>
        <div ref={firstRef} className={`${PANEL} items-center text-center`}>
          <h1 className="text-balance text-[clamp(34px,min(10.6vw,6.2svh),64px)] font-semibold leading-[1.14] tracking-[-0.01em] text-white lg:whitespace-nowrap lg:text-[calc(58*var(--u))] lg:leading-[calc(74*var(--u))]">
            Help us make commerce work better for everyone.
          </h1>
          <p className="mt-[2.4svh] max-w-[620px] text-[clamp(16px,min(4.6vw,2.7svh),26px)] leading-[1.42] text-[#FFEFD9] lg:mx-auto lg:mt-[calc(25*var(--u))] lg:max-w-[calc(1510*var(--u))] lg:text-[calc(42*var(--u))] lg:leading-[calc(51*var(--u))] lg:tracking-[0.022em] lg:text-[#F7D3A1]">
            We&rsquo;re building a better way for people to start businesses, sell products, reach customers, and grow.
            It&rsquo;s a big problem, and we&rsquo;re looking for people who are excited to help solve it.
          </p>
          <a
            href="#open-positions"
            className="mt-[3.6svh] inline-flex h-[clamp(52px,7.6svh,66px)] items-center justify-center gap-3 rounded-[12px] px-7 text-[clamp(17px,2.5svh,22px)] text-white transition-[filter] hover:brightness-110 lg:mt-[calc(39*var(--u))] lg:h-[calc(80*var(--u))] lg:w-[calc(366*var(--u))] lg:gap-[calc(16*var(--u))] lg:rounded-[calc(12*var(--u))] lg:px-0 lg:tracking-[0.022em] lg:text-[calc(31*var(--u))]"
            style={BUTTON_STYLE}
          >
            See open positions
            <ArrowRight className="h-[0.85em] w-[0.85em]" strokeWidth={2} />
          </a>
        </div>

        <TypedMessage
          ref={secondRef}
          heading={HEADING}
          text={TEXT}
          style={{ transform: "translate3d(100%, 0, 0)", visibility: "hidden" }}
        />

        <FoodRow />
      </div>
    </section>
  );
};

export default CareersHero;
