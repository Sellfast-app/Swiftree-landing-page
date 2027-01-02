import { useRef } from "react";
import { clamp01, usePinnedProgress } from "./usePinnedProgress";

/**
 * "Good ideas can come from anywhere." (frames 80 and 81), after the careers hero.
 *
 * The section is pinned. The title stays still while the four cards slide left
 * with the scroll, until the last one is fully in view.
 */

const BG = "#352000";

/** Share of the scroll spent still at each end, before and after the cards move. */
const HOLD = 0.1;

type Value = {
  label: string;
  /** Phones: wraps the label so it stays clear of the art. */
  labelClass?: string;
  icon: string;
  title: string;
  text: string;
  art: string;
  /** Position and size in the 600 x 402 design card. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Phones: size as a share of the card width, with the height as the limit. */
  phoneW: number;
  hangs?: boolean;
};

const VALUES: Value[] = [
  {
    label: "Constant focus is key",
    icon: "icon-focus",
    title: "Build with purpose",
    text: "Solve real problems that matter to businesses and customers.",
    art: "target",
    x: 366,
    y: 46,
    w: 191,
    h: 227,
    phoneW: 76,
  },
  {
    label: "Behave like an owner",
    labelClass: "max-lg:max-w-[6.2em] short:!max-w-none",
    icon: "icon-owner",
    title: "Take ownership",
    text: "Bring ideas to life and see your work make a difference.",
    art: "hands",
    x: 365,
    y: 0,
    w: 193,
    h: 305,
    phoneW: 56,
    hangs: true,
  },
  {
    label: "Think outside the Box",
    icon: "icon-curious",
    title: "Stay curious",
    text: "Learn, experiment, challenge assumptions, and keep improving.",
    art: "curious",
    x: 364,
    y: 41,
    w: 186,
    h: 248,
    phoneW: 70,
  },
  {
    label: "Simplicity over all",
    icon: "icon-simple",
    title: "Make it simple",
    text: "The best solutions don\u2019t have to be complicated.",
    art: "pickaxe",
    x: 263,
    y: 46,
    w: 297,
    h: 240,
    phoneW: 90,
  },
];

const u = (px: number) => `calc(${px} * var(--u))`;

const ValueCard = ({ value: v }: { value: Value }) => (
  <li className="relative flex h-full w-[min(80vw,420px)] shrink-0 flex-col overflow-hidden rounded-[22px] border border-[#FFDFB0] bg-[#FEF1E0] p-[18px] text-[#352000] lg:h-[calc(402*var(--u))] lg:w-[calc(600*var(--u))] lg:rounded-[calc(21*var(--u))] lg:p-0">
    {/* Desktop art */}
    <img
      src={`/careers/${v.art}.svg`}
      alt=""
      draggable={false}
      className="pointer-events-none absolute hidden max-w-none select-none lg:block"
      style={{ left: u(v.x), top: u(v.y), width: u(v.w), height: u(v.h) }}
    />
    {v.hangs && (
      <img
        src={`/careers/${v.art}.svg`}
        alt=""
        draggable={false}
        className="pointer-events-none absolute right-3 top-0 max-h-[66%] max-w-none select-none object-contain object-right-top short:!max-h-[88%] short:!w-[34%] lg:hidden"
        style={{ width: `${v.phoneW}%` }}
      />
    )}
    <p
      className={`flex items-center gap-2.5 text-[16px] font-medium leading-[1.25] sm:text-[18px] lg:absolute lg:left-[calc(21*var(--u))] lg:top-[calc(20*var(--u))] lg:gap-[calc(11*var(--u))] lg:text-[calc(19*var(--u))] lg:leading-[calc(24*var(--u))]`}
    >
      <img
        src={`/careers/${v.icon}.svg`}
        alt=""
        className="h-[22px] w-[22px] shrink-0 lg:h-[calc(22*var(--u))] lg:w-[calc(22*var(--u))]"
      />
      <span className={v.labelClass}>{v.label}</span>
    </p>
    {/* Phone art fills the space between the label and the title. */}
    <div className="relative my-3 min-h-0 flex-1 short:!absolute short:!inset-y-4 short:!right-4 short:!my-0 short:!w-[36%] lg:hidden">
      {!v.hangs && (
        <img
          src={`/careers/${v.art}.svg`}
          alt=""
          draggable={false}
          className="pointer-events-none absolute bottom-0 right-0 max-h-full max-w-none select-none object-contain object-right-bottom short:!h-full short:!w-full"
          style={{ width: `${v.phoneW}%` }}
        />
      )}
    </div>
    <h3 className="relative short:!mt-auto short:!text-[26px] text-[clamp(25px,7.4vw,38px)] font-semibold leading-[1.15] tracking-[-0.01em] lg:absolute lg:left-[calc(21*var(--u))] lg:top-[calc(281*var(--u))] lg:text-[calc(44*var(--u))] lg:leading-[calc(56*var(--u))]">
      {v.title}
    </h3>
    <p className="relative short:!min-h-0 short:!max-w-[60%] short:!text-[14.5px] mt-1 min-h-[2.8em] text-[clamp(14.5px,4vw,19px)] leading-[1.4] text-[#756B5C] lg:absolute lg:left-[calc(21*var(--u))] lg:top-[calc(339*var(--u))] lg:mt-0 lg:min-h-0 lg:whitespace-nowrap lg:text-[calc(18*var(--u))] lg:leading-[calc(24*var(--u))] lg:tracking-[0.012em] lg:text-[#989085]">
      {v.text}
    </p>
  </li>
);

const ValuesSection = () => {
  const outerRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  usePinnedProgress(outerRef, stickyRef, (progress) => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky) return;
    const distance = Math.max(0, track.offsetWidth - sticky.clientWidth);
    const moved = clamp01((progress - HOLD) / (1 - 2 * HOLD));
    track.style.transform = `translate3d(${(-distance * moved).toFixed(2)}px, 0, 0)`;
  });

  return (
    <section
      ref={outerRef}
      data-dark-section
      data-header-tone="orange"
      className="relative h-[calc(100vh+230vh)] lg:h-[calc(100vh+170vh)] lg:[--u:min(calc(100vw/1728),calc(100vh/780))]"
      style={{ background: BG }}
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex h-screen w-full flex-col overflow-hidden pb-[max(20px,3svh)] pt-[clamp(76px,12svh,130px)] max-lg:h-dvh lg:block lg:p-0"
        style={{ background: BG }}
      >
        <div className="px-5 text-center sm:px-8 lg:absolute lg:inset-x-0 lg:top-[calc(50%-281.5*var(--u))] lg:p-0">
          <h2 className="text-balance text-[clamp(27px,min(8.8vw,5svh),54px)] font-semibold leading-[1.14] tracking-[-0.01em] text-white lg:text-[calc(58*var(--u))] lg:leading-[calc(80*var(--u))]">
            Good ideas can come from anywhere.
          </h2>
          <p className="mx-auto mt-[1.4svh] max-w-[600px] text-balance text-[clamp(14.5px,min(4.1vw,2.2svh),21px)] leading-[1.42] text-[#C9BFB0] lg:mt-[calc(21*var(--u))] lg:max-w-[calc(1060*var(--u))] lg:text-[calc(24*var(--u))] lg:leading-[calc(29*var(--u))] lg:tracking-[0.018em] lg:text-[#989085]">
            We&rsquo;re a team of builders, thinkers, and problem-solvers who believe the best work happens when people
            have room to experiment, take ownership, and make things better.
          </p>
        </div>
        <ul
          ref={trackRef}
          className="mt-[3svh] flex min-h-0 w-max flex-1 gap-3 px-5 will-change-transform sm:gap-5 sm:px-8 lg:absolute lg:left-0 lg:top-[calc(50%-23.5*var(--u))] lg:mt-0 lg:gap-[calc(38*var(--u))] lg:pl-[calc(85*var(--u))] lg:pr-[calc(115*var(--u))]"
        >
          {VALUES.map((value) => (
            <ValueCard key={value.title} value={value} />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ValuesSection;
