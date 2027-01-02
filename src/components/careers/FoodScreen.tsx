import { forwardRef, type CSSProperties } from "react";

/**
 * Parts shared by the orange careers screens (frames 78, 79 and 82).
 * Sizes are in design pixels times --u, which fits the 1728px design to the screen.
 */

export const BG = "#EB9214";

/** Sets --u. Goes on the section. */
export const FOOD_UNIT =
  "[--u:min(0.15625vw,0.95px,0.11svh)] lg:[--u:min(calc(100vw/1728),calc(100vh/900))]";

/** The space between the header and the food on phones; the design frame on desktop. */
export const PANEL =
  "absolute inset-0 flex flex-col justify-center px-5 pb-[calc(222*var(--u))] pt-[72px] will-change-transform sm:px-8 " +
  "lg:block lg:px-[calc(116*var(--u))] lg:pb-0 lg:pt-[calc(308*var(--u)+min((100vh-1117*var(--u))/2,100vh-1117*var(--u)))]";

/* ---------------- Food ---------------- */

const FOOD = [
  { src: "skewer-olive", x: -1, w: 115, h: 196 },
  { src: "plate-toast", x: 174, w: 243, h: 152 },
  { src: "plate-eggs", x: 484, w: 243, h: 163 },
  { src: "skewer-meatball", x: 785, w: 134, h: 196 },
  { src: "skewer-salami", x: 997, w: 123, h: 197 },
  { src: "plate-curry", x: 1238, w: 243, h: 149 },
  { src: "skewer-cheese", x: 1563, w: 134, h: 197 },
];

/** Phones show the middle of the row at a readable size; desktop spreads it edge to edge. */
const PHONE_CENTRE_X = 802;

export const FoodRow = () => (
  <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
    {FOOD.map((f) => (
      <img
        key={f.src}
        src={`/careers/${f.src}.svg`}
        alt=""
        draggable={false}
        className="absolute bottom-0 left-[var(--phone-x)] max-w-none lg:left-[var(--desk-x)]"
        style={
          {
            width: `calc(${f.w} * var(--u))`,
            height: `calc(${f.h} * var(--u))`,
            "--phone-x": `calc(50% + ${f.x - PHONE_CENTRE_X} * var(--u))`,
            "--desk-x": `calc((100% - ${f.w} * var(--u)) * ${(f.x / (1728 - f.w)).toFixed(5)})`,
          } as CSSProperties
        }
      />
    ))}
  </div>
);

/* ---------------- Typed message ---------------- */

/** Screen readers get the plain sentence; the letters are only for show. */
const TypedText = ({ text }: { text: string }) => (
  <>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <span key={i} data-char>
          {ch}
        </span>
      ))}
    </span>
  </>
);

/** White heading and paragraph, lit letter by letter with useTypewriter. */
export const TypedMessage = forwardRef<HTMLDivElement, { heading: string; text: string; style?: CSSProperties }>(
  ({ heading, text, style }, ref) => (
    <div
      ref={ref}
      className={`${PANEL} text-[clamp(18px,min(7.3vw,3.6svh),50px)] font-semibold leading-[1.27] tracking-[-0.01em] text-[#FFC572] min-[390px]:text-[clamp(18px,min(7.3vw,3.9svh),50px)] lg:text-[calc(58*var(--u))] lg:leading-[calc(74*var(--u))]`}
      style={style}
    >
      <h2>
        <TypedText text={heading} />
      </h2>
      <p className="mt-[3svh] lg:mt-[calc(74*var(--u))]">
        <TypedText text={text} />
      </p>
    </div>
  )
);
TypedMessage.displayName = "TypedMessage";
