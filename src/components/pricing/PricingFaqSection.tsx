import { useId, useState } from "react";
import ScaledStage from "./ScaledStage";

/**
 * "Frequently Asked Questions" (frames 71-76), after the checkout fees.
 * One answer is open at a time; tapping the open question closes it.
 */

const DESIGN_H = 1117;

const FAQS = [
  {
    q: "Can I start selling without paying?",
    a: "Yes. The Free plan lets you get started without an upfront subscription payment. A ₦500 markup is added to each product.",
  },
  {
    q: "Is there a monthly subscription plan?",
    a: "No. Swiftree subscriptions are available in 3-month, 6-month, and 12-month options. You pay upfront for your selected period.",
  },
  {
    q: "What happens when my subscription expires?",
    a: "Your store stays online and automatically moves to the Free plan. The fixed markup is applied to each product until you subscribe again.",
  },
  {
    q: "Do I pay the checkout fee?",
    a: "No. The checkout fee is paid by your customer at checkout. It is 5% for food vendors, 3% for retail vendors and 4% for events and experiences.",
  },
  {
    q: "Will subscribing change my product prices?",
    a: "No. Your product prices remain exactly as you set them. The subscription removes the fixed product markup associated with the Free plan.",
  },
  {
    q: "Can I switch from Free to Subscription?",
    a: "Yes. You can choose a subscription when you are ready to remove the product markup.",
  },
];

const FaqList = ({ open, onToggle }: { open: number | null; onToggle: (index: number) => void }) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-3 sm:gap-4 xl:gap-[24px]">
      {FAQS.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={item.q}
            className={`rounded-[18px] transition-colors duration-300 xl:rounded-[20px] ${
              isOpen ? "bg-[#D1FFDB] text-[#00370C]" : "bg-[#196239] text-[#D1FFDB]"
            }`}
          >
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => onToggle(i)}
                className={`flex min-h-[62px] w-full items-center justify-between gap-4 rounded-[18px] px-[18px] py-3 text-left text-[clamp(16px,4.4vw,21px)] leading-[1.3] outline-none focus-visible:ring-2 focus-visible:ring-white xl:h-[70px] xl:rounded-[20px] xl:px-[20px] xl:py-0 xl:text-[22px] ${
                  isOpen ? "font-semibold" : "font-medium"
                }`}
              >
                {item.q}
                <span className="relative block h-[18px] w-[18px] shrink-0 xl:mr-[3px]" aria-hidden="true">
                  <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current" />
                  <span
                    className={`absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-300 motion-reduce:transition-none ${
                      isOpen ? "scale-y-0" : "scale-y-100"
                    }`}
                  />
                </span>
              </button>
            </h3>
            {/* Animating the grid row lets each answer open to its own height. */}
            <div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out motion-reduce:transition-none ${
                isOpen ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-[18px] pb-[18px] text-[clamp(15px,4vw,18px)] leading-[1.45] xl:px-[20px] xl:pb-[20px] xl:text-[18px] xl:leading-[25px]">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const PricingFaqSection = () => {
  const [open, setOpen] = useState<number | null>(0);
  const toggle = (index: number) => setOpen((current) => (current === index ? null : index));

  return (
    <section data-dark-section className="relative overflow-hidden bg-[#005124]">
      {/* ---------------- Desktop stage ---------------- */}
      <ScaledStage height={DESIGN_H} className="hidden xl:block">
        <h2 className="absolute left-[116px] top-[279px] text-[74px] font-semibold leading-[99px] text-white">
          Frequently
          <br />
          Asked Questions
        </h2>
        <div className="absolute left-[815px] top-[294px] w-[797px]">
          <FaqList open={open} onToggle={toggle} />
        </div>
      </ScaledStage>

      {/* ---------------- Mobile / tablet ---------------- */}
      <div className="px-5 pb-12 pt-24 sm:px-8 lg:grid lg:grid-cols-[2fr_3fr] lg:gap-10 xl:hidden">
        <h2
          className="font-semibold text-white"
          style={{ fontSize: "clamp(34px, 10.4vw, 52px)", lineHeight: 1.14, letterSpacing: "-0.01em" }}
        >
          Frequently <br className="sm:hidden lg:block" />
          Asked Questions
        </h2>
        <div className="mt-7 lg:mt-2">
          <FaqList open={open} onToggle={toggle} />
        </div>
      </div>
    </section>
  );
};

export default PricingFaqSection;
