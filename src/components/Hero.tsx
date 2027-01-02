"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, X } from "lucide-react";
import MapPanel from "@/components/hero/MapPanel";

/**
 * Home hero, rebuilt from the 1728 x 1117 desktop design.
 *
 * Desktop uses a fixed 1728 x 1117 stage that scales down to the viewport
 * width. Below lg the hero stacks in normal flow.
 */

const DESIGN_W = 1728;
const DESIGN_H = 1117;

/** Scales a fixed-size design box to the width of its wrapper. */
const ScaledBox = ({
  width,
  height,
  className = "",
  children,
}: {
  width: number;
  height: number;
  className?: string;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(() =>
    typeof window !== "undefined" ? Math.min(1, window.innerWidth / width) : 1
  );

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      setScale(Math.min(1, w / width));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={ref} className={`relative w-full ${className}`} style={{ height: height * scale }}>
      <div
        className="absolute left-1/2 top-0"
        style={{
          width,
          height,
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin: "top center",
        }}
      >
        {children}
      </div>
    </div>
  );
};

const CameraIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M9.15 4.4A1 1 0 0 1 10 3.9h4a1 1 0 0 1 .85.5l.8 1.6H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h3.35l.8-1.6Z" />
    <circle cx="12" cy="12.5" r="3.5" fill="#fff" />
    <circle cx="12" cy="12.5" r="2.15" fill="currentColor" />
    <circle cx="17.45" cy="8.9" r="0.95" fill="#fff" />
  </svg>
);

const Hero = () => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  return (
    <>
      <section className="relative overflow-hidden bg-[#F2FFF5]">
        {/* ---------------- Desktop stage ---------------- */}
        <ScaledBox width={DESIGN_W} height={DESIGN_H} className="hidden lg:block">
          <div className="relative h-full w-full text-[#005124]">

            {/* Headline */}
            <h1 className="absolute left-[116px] top-[385px] w-[820px] text-[73px] font-semibold leading-[100px] tracking-[-0.03em] text-[#005124]">
              <span className="flex h-[100px] items-center gap-[26px]">
                <span className="inline-flex h-[101px] shrink-0 items-center whitespace-nowrap rounded-[18px] border border-[#97E6A8] bg-[#D4FFDD] px-[21px] text-[73px] leading-none tracking-[-0.03em] text-[#4FCA6A]">
                  Commerce
                </span>
                <span className="whitespace-nowrap text-[54px] leading-none tracking-[-0.02em]">
                  without the
                </span>
              </span>
              <span className="block h-[100px] leading-[100px]">complications.</span>
            </h1>

            {/* Paragraph */}
            <p className="absolute left-[116px] top-[619px] w-[770px] text-[24px] font-normal leading-[42px] tracking-[-0.01em] text-[#8F9893]">
              Whether you&rsquo;re launching a dream store or shopping for your next favorite brand,
              Swiftree makes it easy. Build your shop, reach new customers, and handle orders
              effortlessly,{" "}
              <span className="font-medium text-[#005124]">all in one spot.</span>
            </p>

            {/* Buttons */}
            <div className="absolute left-[116px] top-[809px] flex items-center gap-[39px]">
              <a
                href="https://vendor.swiftree.app/signup"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-[64px] items-center gap-[14px] rounded-[10px] bg-[#206730] px-[28px] text-[23px] font-medium text-white transition-colors hover:bg-[#1a5628]"
              >
                Get started
                <ArrowRight className="h-[24px] w-[24px]" strokeWidth={2.2} />
              </a>
              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="flex h-[64px] items-stretch overflow-hidden rounded-[12px] border border-[#E6E6E6] bg-white text-[23px] font-medium text-[#123D00] transition-colors hover:bg-[#F8FFFA]"
              >
                <span className="flex w-[80px] items-center justify-center border-r border-[#E6E6E6]">
                  <CameraIcon className="h-[30px] w-[30px]" />
                </span>
                <span className="flex items-center px-[24px]">Book a Demo</span>
              </button>
            </div>

            {/* Map panel */}
            <div className="absolute left-[300.57px] top-[92px] z-10 h-[935px] w-[1430px]">
              <MapPanel />
            </div>
          </div>
        </ScaledBox>

        {/* ---------------- Mobile / tablet ---------------- */}
        <div className="flex h-[100svh] min-h-[640px] flex-col overflow-hidden lg:hidden">
          <div className="relative z-10 shrink-0 px-5 pt-24 sm:px-8">
            <h1 className="text-[clamp(32px,9.4vw,58px)] font-semibold leading-[1.12] tracking-[-0.03em] text-[#005124]">
              <span className="inline-flex items-center rounded-[0.32em] border border-[#97E6A8] bg-[#D4FFDD] px-[0.32em] leading-[1.42] text-[#4FCA6A]">
                Commerce
              </span>{" "}
              without the complications.
            </h1>
            <p className="mt-5 max-w-[560px] text-[16px] leading-[1.6] text-[#5F6B64] sm:text-[18px]">
              Whether you&rsquo;re launching a dream store or shopping for your next favorite brand,
              Swiftree makes it easy. Build your shop, reach new customers, and handle orders
              effortlessly, <span className="font-medium text-[#005124]">all in one spot.</span>
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:flex sm:gap-4">
              <a
                href="https://vendor.swiftree.app/signup"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#206730] px-4 text-[16px] sm:px-6 sm:text-[18px] font-medium text-white transition-colors hover:bg-[#1a5628]"
              >
                Get started
                <ArrowRight className="h-5 w-5" strokeWidth={2.2} />
              </a>
              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="flex h-[54px] items-stretch overflow-hidden rounded-[12px] border border-[#E6E6E6] bg-white text-[16px] font-medium text-[#123D00] sm:text-[18px]"
              >
                <span className="flex w-[46px] shrink-0 items-center sm:w-[62px] justify-center border-r border-[#E6E6E6]">
                  <CameraIcon className="h-6 w-6" />
                </span>
                <span className="flex flex-1 items-center justify-center whitespace-nowrap px-2 max-[379px]:px-1 max-[379px]:text-[15px] sm:px-5">Book a Demo</span>
              </button>
            </div>
          </div>

          {/* Zoomed in on Africa and the phone card, standing on the base of the screen. */}
          <div className="-ml-[86%] mt-auto w-[200%] shrink-0 sm:-ml-[45%] sm:w-[145%]">
            <ScaledBox width={1430} height={935}>
              <MapPanel />
            </ScaledBox>
          </div>
        </div>
      </section>

      {/* Video modal */}
      {isVideoOpen && (
        <div
          className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setIsVideoOpen(false)}
        >
          <div
            className="relative mx-4 w-full max-w-4xl overflow-hidden rounded-2xl bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsVideoOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 transition-colors hover:bg-black/70"
              aria-label="Close video"
            >
              <X className="h-6 w-6 text-white" />
            </button>
            <div className="relative h-0 pb-[56.25%]">
              <iframe
                className="absolute left-0 top-0 h-full w-full"
                src="https://drive.google.com/file/d/1l9s38IERB4Tz6mwoeR4bUQKyBVOT6-jz/preview"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Hero;
