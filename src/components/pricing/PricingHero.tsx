import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import ScaledStage from "./ScaledStage";

/**
 * Pricing page hero, built from the 1728 x 1117 desktop design (frame 60).
 * Desktop scales a fixed stage to the viewport width; below lg it stacks in
 * normal flow with the coins standing on the base of the screen.
 */

const DESIGN_H = 1117;

const BG = "#005124";
const PARA = "#ACC9B9";
const SIGNUP_URL = "https://vendor.swiftree.app/signup";
/** The plans section that follows the hero uses this id. */
const PLANS_HREF = "#subscription-plans";

const PRIMARY_STYLE: CSSProperties = {
  background: "linear-gradient(180deg, #107025 0%, #13902F 20%, #0B9228 42%, #048922 62%, #06721E 100%)",
  boxShadow: "inset 0 0 0 3px rgba(79,202,106,0.28), inset 0 0 14px rgba(0,60,20,0.45)",
};

const PILL = "border border-[#1E8F39] bg-[#006015] text-[#4FCA6A]";

// The notes fade out behind the header, as in the design.
const TOP_FADE: CSSProperties = {
  maskImage: "linear-gradient(180deg, transparent 110px, #000 170px)",
  WebkitMaskImage: "linear-gradient(180deg, transparent 110px, #000 170px)",
};

const Note = ({ name, className = "", style }: { name: string; className?: string; style?: CSSProperties }) => (
  <img
    src={`/pricing/${name}.svg`}
    alt=""
    draggable={false}
    className={`pointer-events-none absolute max-w-none select-none opacity-40 ${className}`}
    style={style}
  />
);

const DesktopStage = () => (
  <ScaledStage height={DESIGN_H} className="hidden lg:block">
    <div className="absolute inset-0" style={TOP_FADE}>
      <Note name="note-top-left" style={{ left: 169, top: 0, width: 271 }} />
      <Note name="note-top-right" style={{ left: 1470, top: 118, width: 258 }} />
      <Note name="note-left" style={{ left: 0, top: 384, width: 180 }} />
      <Note name="note-right" style={{ left: 1281, top: 422, width: 447 }} />
    </div>

    <h1
      className="absolute inset-x-0 top-[277px] flex h-[106px] items-center justify-center gap-[13px] whitespace-nowrap font-semibold leading-none text-white"
      style={{ fontSize: 59.2, letterSpacing: "-0.02em" }}
    >
      <span>Your business deserves a</span>{" "}
      <span className={`inline-flex h-full items-center rounded-[18px] px-[17px] ${PILL}`}>better way to sell.</span>
    </h1>

    <p
      className="absolute inset-x-0 top-[403px] text-center text-[24px] font-normal leading-[43px]"
      style={{ color: PARA, letterSpacing: 0.5 }}
    >
      Start for free, or choose a subscription that keeps your product prices exactly where you set them.
      <br />
      No monthly bills. No complicated plans. Just more room to grow.
    </p>

    <div className="absolute inset-x-0 top-[549px] flex items-center justify-center gap-[38px] text-[24px] font-normal tracking-[0.02em]">
      <a
        href={SIGNUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-[71px] w-[315px] items-center justify-center gap-[17px] rounded-[12px] text-white transition-[filter] hover:brightness-110"
        style={PRIMARY_STYLE}
      >
        Get started for free
        <ArrowRight className="h-[25px] w-[25px]" strokeWidth={2} />
      </a>
      <a
        href={PLANS_HREF}
        className="flex h-[69px] w-[347px] items-center justify-center rounded-[12px] border-2 border-[#E6E6E6] bg-white text-[#123D00] transition-colors hover:bg-[#F2FFF5]"
      >
        Explore subscription plans
      </a>
    </div>

    <img
      src="/pricing/coins.svg"
      alt=""
      draggable={false}
      className="pointer-events-none absolute bottom-0 left-0 w-full max-w-none select-none"
    />
  </ScaledStage>
);

const PricingHero = () => (
  <section data-dark-section className="relative overflow-hidden" style={{ background: BG }}>
    <DesktopStage />

    {/* ---------------- Mobile / tablet ---------------- */}
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden lg:hidden">
      <Note name="note-top-left" className="-left-[14px] top-[20px] w-[130px] sm:w-[220px]" />
      <Note name="note-top-right" className="right-0 top-[64px] w-[120px] sm:w-[210px]" />
      <Note name="note-left" className="left-0 top-[46%] w-[84px] sm:w-[140px]" />
      <Note name="note-right" className="right-0 top-[44%] w-[190px] sm:w-[330px]" />

      <div className="relative z-10 shrink-0 px-5 pt-[clamp(84px,12.5svh,150px)] text-center sm:px-8">
        <h1
          className="font-semibold text-white"
          style={{ fontSize: "clamp(29px, 9.2vw, 60px)", lineHeight: 1.16, letterSpacing: "-0.02em" }}
        >
          Your business deserves a{" "}
          <span className={`mt-[0.18em] inline-block whitespace-nowrap rounded-[0.32em] px-[0.32em] py-[0.16em] ${PILL}`}>
            better way to sell.
          </span>
        </h1>
        <p
          className="mx-auto mt-5 max-w-[600px]"
          style={{ color: PARA, fontSize: "clamp(16px, 4.2vw, 22px)", lineHeight: 1.5 }}
        >
          Start for free, or choose a subscription that keeps your product prices exactly where you set them. No monthly
          bills. No complicated plans. Just more room to grow.
        </p>
        <div className="mx-auto mt-6 flex max-w-[360px] flex-col gap-3 text-[17px] font-medium sm:max-w-none sm:flex-row sm:justify-center sm:gap-4 sm:text-[19px]">
          <a
            href={SIGNUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[56px] items-center justify-center gap-3 rounded-[12px] px-6 text-white"
            style={PRIMARY_STYLE}
          >
            Get started for free
            <ArrowRight className="h-5 w-5" strokeWidth={2.2} />
          </a>
          <a
            href={PLANS_HREF}
            className="flex h-[56px] items-center justify-center rounded-[12px] border border-[#E6E6E6] bg-white px-6 text-[#123D00]"
          >
            Explore subscription plans
          </a>
        </div>
      </div>

      {/* Zoomed in on the gold stack, standing on the base. Taller screens get bigger coins. */}
      <div className="relative mt-auto shrink-0 pt-8">
        <img
          src="/pricing/coins.svg"
          alt=""
          draggable={false}
          className="pointer-events-none relative left-1/2 block max-w-none select-none"
          style={{
            width: "clamp(210%, calc((100svh - 510px) * 4.2), max(330%, 1300px))",
            transform: "translateX(-52.6%)",
          }}
        />
      </div>
    </div>
  </section>
);

export default PricingHero;
