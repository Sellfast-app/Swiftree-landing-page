import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * "Discover more with Swiftree" section, below the overview section.
 *
 *  - Desktop: a pinned stage. Vertical page scroll holds the same window while
 *    3 stacked panels cross-fade (the current one fades out, the next fades in),
 *    then the page moves on.
 *    The last panel ("Sell while you sleep") has a typewriter on the paragraph:
 *    letters turn from light green to full green as you scroll. When the line
 *    reaches the logo pill, the pill pops in and its 3 logos cycle: Chowdeck
 *    opens up first, then Sendbox, then Fetz. After that the rest of the
 *    paragraph types out.
 *  - Mobile: the panels stack vertically.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;
const PANEL_COUNT = 3;
/** Vertical scroll distance per panel, in viewport heights. */
const SPAN_VH = 85;
const SPAN_VH_MOBILE = 65;
/** Part of a span held on the panel. The rest fades to the next panel. */
const HOLD = 0.7;
/** Small vertical travel (px) during a panel fade. */
const FADE_SHIFT = 26;

const BLUE_BG = "#EBF1FF";
const GREEN_BG = "#F2FFF5";
const NAVY = "#00216A";
const BLUE_PARA = "#7F91BA";
/** Darker on mobile, where the text is small. */
const BLUE_PARA_MOBILE = "#4F6396";
const INK_GREEN = "#005124";
const PARA_GREEN = "#83AF95";

type PanelKind = "discover" | "marketplace" | "sleep";

const PANEL_KINDS: PanelKind[] = ["discover", "marketplace", "sleep"];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);

/* ---------------- Typewriter timeline for the "sleep" panel ----------------
 *
 * p = typing progress of the sleep panel (0..1).
 *  0.00 - 0.43  type "From automated WhatsApp sales to / storefront
 *               conversations and / integrated delivery"
 *  0.44         the logo pill appears
 *  0.44 - 0.80  Chowdeck opens, then Sendbox, then Fetz
 *  0.82 - 0.98  type ". We keep your business connected and / your orders
 *               moving."
 */

const TEXT_BEFORE = ["From automated WhatsApp sales to", "storefront conversations and"];
const TEXT_PILL_LINE = "integrated delivery";
const TEXT_AFTER = ["We keep your business connected and", "your orders moving."];

const TEXT_BEFORE_T0 = 0.02;
const TEXT_BEFORE_T1 = 0.43;
const PILL_T = 0.45;
const TEXT_AFTER_T0 = 0.82;
const TEXT_AFTER_T1 = 0.98;

/** Logo cycle zone inside the typing progress. */
const LOGO_T0 = 0.44;
const LOGO_T1 = 0.8;

type BuiltChar = { ch: string; t: number };
type BuiltItem =
  | { kind: "text"; chars: BuiltChar[]; f: number }
  | { kind: "pill"; t: number; f: number };

const line = (items: BuiltItem[]): BuiltItem[] => items;

const beforeCount =
  TEXT_BEFORE.join("").length + TEXT_PILL_LINE.length;
const afterCount = TEXT_AFTER.join("").length + 1; // + the full stop after the pill
const softBefore = Math.max(0.012, ((TEXT_BEFORE_T1 - TEXT_BEFORE_T0) / beforeCount) * 1.8);
const softAfter = Math.max(0.012, ((TEXT_AFTER_T1 - TEXT_AFTER_T0) / afterCount) * 1.8);

const SLEEP_LINES: BuiltItem[][] = (() => {
  const before = [...TEXT_BEFORE, TEXT_PILL_LINE].join("");
  let cursor = 0;
  const take = (text: string): BuiltItem[] => {
    const chars = Array.from(text).map((ch, k) => {
      const t = TEXT_BEFORE_T0 + (TEXT_BEFORE_T1 - TEXT_BEFORE_T0) * ((cursor + k) / beforeCount);
      return { ch, t };
    });
    cursor += text.length;
    return chars.map((c) => ({ kind: "text" as const, chars: [c], f: softBefore }));
  };
  const afterText = "." + TEXT_AFTER.join("");
  const after = Array.from(afterText).map((ch, k) => {
    const t = TEXT_AFTER_T0 + (TEXT_AFTER_T1 - TEXT_AFTER_T0) * (k / afterCount);
    return { kind: "text" as const, chars: [{ ch, t }], f: softAfter };
  });

  // Full stop after the pill, then "We keep your business connected and" / "your orders moving."
  const fullStop = after.slice(0, 1);
  const afterLine1 = after.slice(1, 1 + TEXT_AFTER[0].length);
  const afterLine2 = after.slice(1 + TEXT_AFTER[0].length, 1 + TEXT_AFTER[0].length + TEXT_AFTER[1].length);

  return [
    line(take(TEXT_BEFORE[0])),
    line(take(TEXT_BEFORE[1])),
    line([...take(TEXT_PILL_LINE), { kind: "pill", t: PILL_T, f: 0.035 }, ...fullStop]),
    line(afterLine1),
    line(afterLine2),
  ];
})();

const vars = (t: number, f: number) => ({ "--t": t, "--f": f }) as CSSProperties;

/* ---------------- Small inline graphics ---------------- */

const Moon = ({ className = "", style }: { className?: string; style?: CSSProperties }) => (
  <svg
    width="100"
    height="95"
    viewBox="0 0 100 95"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path
      fill="#005124"
      d="M38.45,20.97 A30,30 0 1,0 75.03,57.55 A29,29 0 0,1 38.45,20.97 Z"
    />
    <path
      fill="#3FBF6E"
      d="M65.8,10.3 L67.78,15.07 L72.91,15.48 L69.0,18.84 L70.19,23.86 L65.8,21.13 L61.41,23.86 L62.6,18.84 L58.69,15.48 L63.82,15.07 Z"
    />
    <path
      fill="#3FBF6E"
      d="M76,30.25 L77.49,33.86 L81.4,34.18 L78.45,36.74 L79.34,40.5 L76,38.5 L72.66,40.5 L73.55,36.74 L70.6,34.18 L74.51,33.86 Z"
    />
  </svg>
);

const WaIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="disc-wa-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FAFCFA" />
        <stop offset="0.7" stopColor="#E9F1EB" />
        <stop offset="1" stopColor="#D3E0D6" />
      </linearGradient>
    </defs>
    <circle cx="28" cy="28" r="26" fill="url(#disc-wa-bg)" />
    <path
      fill="#0B7B24"
      transform="translate(28 28) scale(1.42) translate(-12 -12)"
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.35 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"
    />
  </svg>
);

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

/* ---------------- Logo pill ----------------
 *
 * Each logo is a 44px circle when closed and a 98px pill when open.
 * The width follows --e0/--e1/--e2 (0..1) and the circle cross-fades into the
 * wide pill while the width changes.
 */

const LOGOS = [
  { full: "/discover/logo-chowdeck-full.svg", icon: "/discover/logo-chowdeck.svg" },
  { full: "/discover/logo-sendbox-full.svg", icon: "/discover/logo-sendbox.svg" },
  { full: "/discover/logo-fetz-full.svg", icon: "/discover/logo-fetz.svg" },
];

const LogoPill = () => (
  <span className="flex h-[62px] w-max items-center gap-[6px] rounded-full bg-[#4FCA6A] px-[9px]">
    {LOGOS.map((l, i) => (
      <span
        key={i}
        className="relative block h-[44px] shrink-0"
        style={{ width: `calc(44px + 54px * var(--e${i}, 0))` }}
      >
        <img
          src={l.icon}
          alt=""
          draggable={false}
          className="disc-morph-icon absolute left-0 top-0 block h-[44px] w-[44px] max-w-none select-none"
          style={{ "--e": `var(--e${i}, 0)` } as CSSProperties}
        />
        <img
          src={l.full}
          alt=""
          draggable={false}
          className="disc-morph-full absolute left-0 top-0 block h-[44px] w-[98px] max-w-none select-none"
          style={{ "--e": `var(--e${i}, 0)` } as CSSProperties}
        />
      </span>
    ))}
  </span>
);

/* ---------------- Desktop panels ---------------- */

type PanelProps = { panelRef: (el: HTMLDivElement | null) => void; first: boolean };

/** Stacked panels: only the active panel is visible; the rest fade in/out on scroll. */
const stacked = (first: boolean): CSSProperties => ({
  background: BLUE_BG,
  opacity: first ? 1 : 0,
  visibility: first ? "visible" : "hidden",
  pointerEvents: first ? "auto" : "none",
  willChange: "opacity, transform",
});

const DiscoverPanel = ({ panelRef, first }: PanelProps) => (
  <div ref={panelRef} className="absolute inset-0 h-full w-[1728px] overflow-hidden" style={stacked(first)}>
    <img
      src="/discover/items.svg"
      alt=""
      draggable={false}
      data-aos="fade-up"
      data-aos-duration="900"
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: 115, top: 194, width: 1499, height: 794 }}
    />
    <h2
      className="absolute whitespace-nowrap font-semibold"
      style={{ left: 349.6, top: 510.9, fontSize: 74, lineHeight: "92px", letterSpacing: 1.85, color: NAVY }}
    >
      Discover more with Swiftree
    </h2>
  </div>
);

const MarketplacePanel = ({ panelRef, first }: PanelProps) => (
  <div ref={panelRef} className="absolute inset-0 h-full w-[1728px] overflow-hidden" style={stacked(first)}>
    <img
      src="/discover/marketplace.svg"
      alt=""
      draggable={false}
      data-aos="fade-up"
      data-aos-duration="900"
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: 917, top: 354, width: 811, height: 763 }}
    />
    <img
      src="/discover/bottom-items.svg"
      alt=""
      draggable={false}
      data-aos="fade-up"
      data-aos-delay="120"
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: 0, top: 982, width: 870, height: 135 }}
    />
    <h2
      className="absolute font-semibold"
      style={{ left: 101, top: 278, fontSize: 74, lineHeight: "99.5px", letterSpacing: 1.2, color: NAVY }}
    >
      <div>Great businesses</div>
      <div>deserve to be</div>
      <div>discovered.</div>
    </h2>
    <p
      className="absolute whitespace-nowrap font-normal"
      style={{ left: 101, top: 600.5, fontSize: 42, lineHeight: "51.2px", letterSpacing: 1.65, color: BLUE_PARA }}
    >
      <div>Your next favourite store, meal or</div>
      <div>experience could be just around the</div>
      <div>corner.</div>
    </p>
    <a
      href="/marketplace"
      className="absolute flex h-[76px] w-[441px] items-center rounded-[12px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
      style={{ left: 100, top: 798, background: "linear-gradient(180deg,#0B2F76 0%,#123C98 20%,#0D3AA2 78%,#052060 100%)" }}
    >
      <span className="ml-[26px] text-[32px] font-medium leading-none">Explore the marketplace</span>
      <ArrowIcon className="absolute right-[31px] top-[28px]" />
    </a>
  </div>
);

const renderSleepItem = (it: BuiltItem, key: number): ReactNode => {
  if (it.kind === "text") {
    return (
      <span key={key}>
        {it.chars.map((c, i) => (
          <span key={i} className="disc-letter" style={vars(c.t, it.f)}>
            {c.ch}
          </span>
        ))}
      </span>
    );
  }
  // Logo pill: zero-height inline box so it does not change the line height.
  // Its reserved width follows the open logos, so the full stop after it moves along.
  return (
    <span
      key={key}
      className="relative inline-block"
      style={{
        width: "calc((162px + 54px * var(--pill-open, calc(var(--e0, 0) + var(--e1, 0) + var(--e2, 0)))) * var(--pill-scale, 1))",
        height: 0,
        marginLeft: "calc(var(--pill-gap, 19px) * var(--pill-scale, 1))",
        marginRight: "calc(4px * var(--pill-scale, 1))",
      }}
    >
      <span
        className="disc-pop absolute left-0 block"
        style={{ ...vars(it.t, it.f), top: "calc(-44.8px * var(--pill-scale, 1))", transform: `scale(var(--pill-scale, 1))`, transformOrigin: "left top" }}
      >
        <LogoPill />
      </span>
    </span>
  );
};

const SleepPanel = ({
  typedRef,
  panelRef,
  first,
}: PanelProps & { typedRef: (el: HTMLDivElement | null) => void }) => (
  <div
    ref={panelRef}
    className="absolute inset-0 h-full w-[1728px] overflow-hidden"
    style={{ ...stacked(first), background: GREEN_BG }}
  >
    <img
      src="/discover/phone.svg"
      alt=""
      draggable={false}
      data-aos="fade-up"
      data-aos-duration="900"
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: 1047, top: 354, width: 542, height: 763 }}
    />
    <img
      src="/discover/wa-group.svg"
      alt=""
      draggable={false}
      data-aos="fade-up"
      data-aos-delay="150"
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: 496, top: 786, width: 410, height: 312 }}
    />
    <img
      src="/discover/truck.svg"
      alt=""
      draggable={false}
      data-aos="fade-up"
      data-aos-delay="300"
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: 85, top: 906, width: 348, height: 200 }}
    />
    <h2
      className="absolute whitespace-nowrap font-semibold"
      style={{ left: 101, top: 278, fontSize: 74, lineHeight: "99px", letterSpacing: 0.62, color: INK_GREEN }}
    >
      Sell while you sleep
    </h2>
    <Moon className="pointer-events-none absolute" style={{ left: 780, top: 280 }} />
    <div
      ref={typedRef}
      className="absolute whitespace-nowrap font-normal"
      style={{ left: 100, top: 403.3, fontSize: 42, lineHeight: "51.7px", letterSpacing: 1.62 }}
    >
      {SLEEP_LINES.map((l, li) => (
        <div key={li} style={{ height: 51.7 }}>
          {l.map((it, ii) => renderSleepItem(it, ii))}
        </div>
      ))}
    </div>
    <a
      href="https://vendor.swiftree.app/signup"
      target="_blank"
      rel="noopener noreferrer"
      className="absolute flex h-[80px] w-[404px] items-center rounded-[14px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
      style={{ left: 100, top: 698, background: "linear-gradient(180deg,#10882B 0%,#06802A 22%,#04741D 62%,#055E1B 100%)" }}
    >
      <span className="relative top-[1px] ml-[26px] text-[32px] font-normal leading-none">Explore WhatsApp AI</span>
      <WaIcon className="absolute right-[23px] top-1/2 h-[40px] w-[40px] -translate-y-1/2" />
    </a>
  </div>
);

/* ---------------- Mobile panels ---------------- */

const MobileShell = ({ bg, children }: { bg: string; children: ReactNode }) => (
  <div
    className="relative flex min-h-[100svh] flex-col overflow-hidden px-5 pb-0 pt-24 sm:px-8"
    style={{ background: bg }}
  >
    {children}
  </div>
);

const MobileDiscover = () => (
  <MobileShell bg={BLUE_BG}>
    <h2
      className="text-center font-semibold"
      style={{ color: NAVY, fontSize: "clamp(34px, 9vw, 60px)", lineHeight: 1.08 }}
    >
      Discover more with Swiftree
    </h2>
    <div className="mt-auto w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8">
      <img src="/discover/items.svg" alt="" data-aos="fade-up" className="block w-full max-w-none" />
    </div>
  </MobileShell>
);

const MobileMarketplace = () => (
  <MobileShell bg={BLUE_BG}>
    <h2 className="font-semibold" style={{ color: NAVY, fontSize: "clamp(34px, 9vw, 60px)", lineHeight: 1.08 }}>
      Great businesses deserve to be discovered.
    </h2>
    <p className="mt-5" style={{ color: BLUE_PARA, fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.3 }}>
      Your next favourite store, meal or experience could be just around the corner.
    </p>
    <a
      href="/marketplace"
      className="mt-6 inline-flex h-[60px] w-fit items-center gap-3 rounded-[12px] px-6 text-[20px] font-medium text-white"
      style={{ background: "linear-gradient(180deg,#0B2F76 0%,#123C98 20%,#0D3AA2 78%,#052060 100%)" }}
    >
      Explore the marketplace
      <ArrowIcon />
    </a>
    <div className="mt-auto w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8">
      <img src="/discover/marketplace.svg" alt="" data-aos="fade-up" className="block w-full max-w-none" />
    </div>
  </MobileShell>
);

const MobileSleep = () => (
  <MobileShell bg={GREEN_BG}>
    <h2
      className="flex items-center gap-3 font-semibold"
      style={{ color: INK_GREEN, fontSize: "clamp(34px, 9vw, 60px)", lineHeight: 1.08 }}
    >
      Sell while you sleep
      <Moon className="h-[1.05em] w-auto shrink-0" />
    </h2>
    <p
      className="mt-5"
      style={{ color: PARA_GREEN, fontSize: "clamp(17px, 4.4vw, 26px)", lineHeight: 1.35 }}
    >
      From automated WhatsApp sales to storefront conversations and integrated delivery{" "}
      <span
        className="inline-flex h-[38px] w-[134px] items-center overflow-hidden align-middle"
        style={{ "--e0": 1, "--e1": 0, "--e2": 0 } as CSSProperties}
      >
        <span className="origin-left scale-[0.62]">
          <LogoPill />
        </span>
      </span>{" "}
      . We keep your business connected and your orders moving.
    </p>
    <a
      href="https://vendor.swiftree.app/signup"
      target="_blank"
      rel="noopener noreferrer"
      className="mt-6 inline-flex h-[64px] w-fit items-center gap-4 rounded-[14px] px-6 text-[20px] font-normal text-white"
      style={{ background: "linear-gradient(180deg,#10882B 0%,#06802A 22%,#04741D 62%,#055E1B 100%)" }}
    >
      Explore WhatsApp AI
      <WaIcon className="h-[34px] w-[34px]" />
    </a>
    <div className="mt-auto flex items-end justify-between gap-3">
      <img src="/discover/truck.svg" alt="" data-aos="fade-up" className="w-[42%] max-w-none" />
      <img src="/discover/wa-group.svg" alt="" data-aos="fade-up" data-aos-delay="120" className="w-[46%] max-w-none" />
    </div>
  </MobileShell>
);

/* ---------------- Mobile pinned panels ---------------- */

const mobileStacked = (bg: string, first: boolean): CSSProperties => ({
  background: bg,
  opacity: first ? 1 : 0,
  visibility: first ? "visible" : "hidden",
  pointerEvents: first ? "auto" : "none",
  willChange: "opacity, transform",
});

/** The desktop art split into single items, spread around the heading. w is in vw; x and top in % of the panel. */
const MOBILE_ITEMS: { name: string; w: number; top: number; left?: number; right?: number }[] = [
  { name: "notebook", w: 29, top: 13, left: 6 },
  { name: "plate", w: 37, top: 11.5, right: 5 },
  { name: "hotdog", w: 35, top: 32, left: 5 },
  { name: "banana", w: 27, top: 31, right: 10 },
  { name: "sneaker", w: 35, top: 58, left: 5 },
  { name: "scarf", w: 37, top: 58, right: 4 },
  { name: "tickets", w: 54, top: 77, left: 4 },
  { name: "vial", w: 19, top: 76, right: 15 },
];

const MobileDiscoverPanel = ({ panelRef, first }: PanelProps) => (
  <div ref={panelRef} className="absolute inset-0 overflow-hidden" style={mobileStacked(BLUE_BG, first)}>
    {MOBILE_ITEMS.map((it) => (
      <img
        key={it.name}
        src={`/discover/items/${it.name}.svg`}
        alt=""
        draggable={false}
        className="pointer-events-none absolute h-auto max-w-none select-none"
        style={{
          top: `${it.top}%`,
          left: it.left === undefined ? undefined : `${it.left}%`,
          right: it.right === undefined ? undefined : `${it.right}%`,
          width: `min(${it.w}vw, ${it.w * 0.5}vh)`,
        }}
      />
    ))}
    <h2
      className="absolute inset-x-5 top-[51%] -translate-y-1/2 text-center font-semibold"
      style={{ fontSize: "clamp(30px, 8.6vw, 60px)", lineHeight: "1.1", color: NAVY }}
    >
      Discover more
      <br />
      with Swiftree
    </h2>
  </div>
);

const MobileMarketplacePanel = ({ panelRef, first }: PanelProps) => (
  <div ref={panelRef} className="absolute inset-0 flex flex-col overflow-hidden px-5 pt-20" style={mobileStacked(BLUE_BG, first)}>
    <h2 className="font-semibold" style={{ fontSize: "clamp(28px, 8.6vw, 52px)", lineHeight: "1.1", color: NAVY }}>
      <div>Great businesses</div>
      <div>deserve to be</div>
      <div>discovered.</div>
    </h2>
    <p className="mt-4 font-normal" style={{ fontSize: "clamp(16px, 4.2vw, 22px)", lineHeight: "1.35", color: BLUE_PARA_MOBILE }}>
      Your next favourite store, meal or experience could be just around the corner.
    </p>
    <a
      href="/marketplace"
      className="mt-6 inline-flex h-[56px] w-fit shrink-0 items-center rounded-[12px] px-6 text-[18px] font-medium text-white"
      style={{ background: "linear-gradient(180deg,#0B2F76 0%,#123C98 20%,#0D3AA2 78%,#052060 100%)" }}
    >
      Explore the marketplace
    </a>
    {/* Flush with the bottom right corner, as on desktop. */}
    <div className="-mr-5 mt-auto shrink-0 pt-6">
      <img src="/discover/marketplace.svg" alt="" loading="lazy" width={811} height={763} className="block h-auto max-w-none" style={{ width: "max(100%, min(150%, calc((100svh - 420px) * 1.063)))" }} />
    </div>
  </div>
);

const MobileSleepPanel = ({
  panelRef,
  first,
  typedRef,
}: PanelProps & { typedRef: (el: HTMLDivElement | null) => void }) => (
  <div ref={panelRef} className="absolute inset-0 flex flex-col overflow-hidden px-5 pt-20" style={mobileStacked(GREEN_BG, first)}>
    <h2 className="font-semibold" style={{ fontSize: "clamp(28px, 8vw, 46px)", lineHeight: "1.1", letterSpacing: 0.2, color: INK_GREEN }}>
      Sell while you{" "}
      <span className="whitespace-nowrap">
        sleep <Moon className="inline-block h-[1em] w-auto align-[-0.12em]" />
      </span>
    </h2>
    <div
      ref={typedRef}
      className="mt-4 font-normal"
      style={{ maxWidth: "calc(100vw - 40px)", fontSize: "clamp(16px, 4vw, 22px)", lineHeight: 1.75, letterSpacing: 0.2, "--pill-scale": 0.45, "--pill-open": 1, "--pill-gap": "0px" } as CSSProperties }
    >
      {/* Flows as one paragraph, so lines wrap to any phone width. */}
      {SLEEP_LINES.map((l, li) => {
        const pillAt = l.findIndex((it) => it.kind === "pill");
        const flowing = pillAt < 0 ? l : l.slice(0, pillAt);
        return (
          <Fragment key={li}>
            {flowing.map((it, ii) => renderSleepItem(it, ii))}
            {/* A normal space before the pill; the full stop stays on its line. */}
            {pillAt >= 0 && " "}
            {pillAt >= 0 && (
              <span className="whitespace-nowrap">{l.slice(pillAt).map((it, ii) => renderSleepItem(it, ii))}</span>
            )}{" "}
          </Fragment>
        );
      })}
    </div>
    <a
      href="https://vendor.swiftree.app/signup"
      target="_blank"
      rel="noopener noreferrer"
      className="mt-5 inline-flex h-[52px] w-fit shrink-0 items-center rounded-[14px] px-5 text-[18px] font-normal text-white"
      style={{ background: "linear-gradient(180deg,#10882B 0%,#06802A 22%,#04741D 62%,#055E1B 100%)" }}
    >
      Explore WhatsApp AI
    </a>
    <div className="mt-auto shrink-0 pt-6">
      <img src="/discover/phone.svg" alt="" className="mx-auto block w-full max-w-[600px]" />
    </div>
  </div>
);

/* ---------------- Section ---------------- */

/** Logo widths (0..1 each) for the typing progress p. */
const logoOpen = (p: number): [number, number, number] => {
  const u = clamp01((p - LOGO_T0) / (LOGO_T1 - LOGO_T0));
  const ramp = (a: number, b: number) => clamp01((u - a) / (b - a));
  if (u < 0.05) return [0, 0, 0];
  if (u < 0.3) return [ramp(0.05, 0.13), 0, 0];
  if (u < 0.38) {
    const k = ramp(0.3, 0.38);
    return [1 - k, k, 0];
  }
  if (u < 0.62) return [0, 1, 0];
  if (u < 0.7) {
    const k = ramp(0.62, 0.7);
    return [0, 1 - k, k];
  }
  return [0, 0, 1];
};

const isMobileDiscover = typeof window !== "undefined" && window.innerWidth < 1024;

const DiscoverSection = () => {
  const outerRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const typedRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  // Fit the 1728 x 1117 stage to the viewport width (desktop only).
  useEffect(() => {
    if (isMobileDiscover) return;
    const el = stageWrapRef.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / DESIGN_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll progress cross-fades the stacked panels and drives the typewriter.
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
          const s = clamp01(current * PANEL_COUNT - i);
          // Typewriter + logo cycle on the last panel (index 2).
          if (i === 2 && typedRef.current) {
            const p = clamp01(s / HOLD);
            const el = typedRef.current;
            el.style.setProperty("--sp", p.toFixed(4));
            const [e0, e1, e2] = logoOpen(p);
            el.style.setProperty("--e0", e0.toFixed(4));
            el.style.setProperty("--e1", e1.toFixed(4));
            el.style.setProperty("--e2", e2.toFixed(4));
          }
          // x: fade progress of panel i into panel i+1 (0..1).
          // The old panel fades out first (x 0..0.5), then the new one fades in (x 0.5..1).
          const x = (current * PANEL_COUNT - i - HOLD) / (1 - HOLD);
          const xPrev = (current * PANEL_COUNT - (i - 1) - HOLD) / (1 - HOLD);
          const tOut = i < PANEL_COUNT - 1 ? ease(clamp01(2 * x)) : 0;
          const tIn = i > 0 ? ease(clamp01((xPrev - 0.5) / 0.5)) : 1;

          const el = panelRefs.current[i];
          if (!el) continue;
          const opacity = tIn * (1 - tOut);
          const y = (1 - tIn) * FADE_SHIFT - tOut * FADE_SHIFT;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
          el.style.visibility = opacity > 0.001 ? "visible" : "hidden";
          el.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
          if (opacity > 0.5 && outer.parentElement) {
            const tone = PANEL_KINDS[i] === "sleep" ? "green" : "blue";
            if (outer.parentElement.dataset.headerTone !== tone) outer.parentElement.dataset.headerTone = tone;
          }
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section data-header-tone="blue" className="relative" style={{ background: GREEN_BG }}>
      {/* Pinned stage with stacked, cross-fading panels */}
      <div
        ref={outerRef}
        className="relative"
        style={{ height: `calc(100vh + ${PANEL_COUNT * (isMobileDiscover ? SPAN_VH_MOBILE : SPAN_VH)}vh)` }}
      >
        <div ref={stageWrapRef} className="sticky top-0 h-screen w-full max-lg:h-dvh overflow-hidden">
          {isMobileDiscover ? (
            <div className="relative h-full w-full">
              <MobileDiscoverPanel
                panelRef={(el) => {
                  panelRefs.current[0] = el;
                }}
                first={true}
              />
              <MobileMarketplacePanel
                panelRef={(el) => {
                  panelRefs.current[1] = el;
                }}
                first={false}
              />
              <MobileSleepPanel
                panelRef={(el) => {
                  panelRefs.current[2] = el;
                }}
                first={false}
                typedRef={(el) => {
                  typedRef.current = el;
                }}
              />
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
                {PANEL_KINDS.map((kind, i) => {
                  const ref = (el: HTMLDivElement | null) => {
                    panelRefs.current[i] = el;
                  };
                  if (kind === "discover") return <DiscoverPanel key={i} panelRef={ref} first={i === 0} />;
                  if (kind === "marketplace") return <MarketplacePanel key={i} panelRef={ref} first={i === 0} />;
                  return (
                    <SleepPanel
                      key={i}
                      panelRef={ref}
                      first={i === 0}
                      typedRef={(el) => {
                        typedRef.current = el;
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DiscoverSection;
