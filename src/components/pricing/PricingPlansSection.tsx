import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Badge, Check } from "lucide-react";
import ScaledStage from "./ScaledStage";

/**
 * "Choose how you want to sell" plans, below the pricing hero (frames 61-63).
 * The billing tabs only change the Premium price. The 1728px stage is used
 * from xl; below it the same parts stack at readable sizes.
 */

const DESIGN_H = 1303;
const SIGNUP_URL = "https://vendor.swiftree.app/signup";

/** Two parts: on one line from sm up, on two lines on phones so they clear the artwork. */
type PlanNote = [string, string];

type BillingId = "quarterly" | "biannually" | "annually";

const BILLING: { id: BillingId; label: string; every: string; price: string; note: PlanNote }[] = [
  {
    id: "quarterly",
    label: "Quarterly",
    every: "~ every 3 months",
    price: "₦15,000",
    note: ["Billed quarterly", "₦5,000 per month"],
  },
  {
    id: "biannually",
    label: "Biannually",
    every: "~ every 6 months",
    price: "₦30,000",
    note: ["Billed biannually", "₦5,000 per month"],
  },
  {
    id: "annually",
    label: "Annually",
    every: "~ every 12 months",
    price: "₦60,000",
    note: ["Billed annually", "₦5,000 per month"],
  },
];

const LeafIcon = () => (
  <svg viewBox="0 0 18 19" className="h-[19px] w-[18px] shrink-0" aria-hidden="true">
    <path d="M17.600.3C8 .2.300 3.400.300 10.400c0 4.400 2.900 7.500 7 7.500C14.500 17.900 18.200 10.500 17.600.3Z" fill="#352000" />
    <path d="M10 6.200 0 16" stroke="#FEF1E0" strokeWidth="1.300" strokeLinecap="round" />
    <path d="M.900 18.200 3.300 15.800" stroke="#352000" strokeWidth="1.500" strokeLinecap="round" />
  </svg>
);

const PalmIcon = () => (
  <svg viewBox="0 0 22 20" className="h-[20px] w-[22px] shrink-0" fill="none" aria-hidden="true">
    <circle cx="3.300" cy="11.500" r="2.800" fill="#005124" />
    <path d="M0 20C4 14.400 17.500 14.400 21.500 20Z" fill="#005124" />
    <g stroke="#005124" strokeWidth="1.600" strokeLinecap="round">
      <path d="M10.500 16.500C9.800 11 11 7 15 4.600" />
      <path d="M15 4.600C13.500.700 9.500.300 8 2.200" />
      <path d="M15 4.600C16.500 1 19.500 1 20.700 3" />
      <path d="M15 4.600C11 4 8.500 5.500 7.500 8.500" />
      <path d="M15 4.600c4 .5 6 3 5.700 6.700" />
      <path d="M15 4.600c2 2 2.200 4.500.8 6.700" />
    </g>
  </svg>
);

type Plan = {
  name: string;
  icon: ReactNode;
  features: string[];
  desc: string;
  ink: string;
  noteClass: string;
  descClass: string;
  top: string;
  bottom: string;
  border: string;
  badge: string;
  check: string;
  button: CSSProperties;
  art: ReactNode;
};

const ART = "pointer-events-none absolute bottom-0 max-w-none select-none";

const FREE: Plan = {
  name: "Free Plan",
  icon: <LeafIcon />,
  features: [
    "No subscription payment upfront",
    "Your store stays online",
    "Fixed markup added to each product",
    "Checkout fee still applies",
  ],
  desc: "Start selling without paying for a subscription.",
  ink: "#352000",
  noteClass: "text-[#756B5C] xl:text-[#989085]",
  descClass: "text-[#C4B396] xl:text-[#9A886C]",
  top: "#FEF1E0",
  bottom: "#301D00",
  border: "1px solid #FFDFB0",
  badge: "#FFB347",
  check: "#613900",
  button: {
    background: "linear-gradient(180deg, #A06510 0%, #B37113 28%, #B16B08 60%, #B06A07 100%)",
    boxShadow: "inset 0 0 0 2px #D78B1F, inset 0 0 14px rgba(70,38,0,0.45)",
  },
  art: (
    <img
      src="/pricing/sunflower.svg"
      alt=""
      loading="lazy"
      draggable={false}
      className={`${ART} right-[10px] h-[min(226px,calc(74vw_-_100px))] sm:right-[21px] sm:h-[260px]`}
    />
  ),
};

const PREMIUM: Plan = {
  name: "Premium Plan",
  icon: <PalmIcon />,
  features: [
    "No fixed product markup",
    "Your store stays online",
    "No monthly subscription plan",
    "Checkout fee still applies",
  ],
  desc: "Keep the prices you set for your products.",
  ink: "#005124",
  noteClass: "text-[#4F7560] xl:text-[#9CB5A7]",
  descClass: "text-[#B0C3B9]",
  top: "#D1FFDB",
  bottom: "#005124",
  border: "4px solid #00170A",
  badge: "#4FCA6A",
  check: "#002C14",
  button: {
    background: "linear-gradient(180deg, #128A2C 0%, #159C33 28%, #099628 60%, #089627 100%)",
    boxShadow: "inset 0 0 0 2px #67D47F, inset 0 0 14px rgba(0,50,16,0.45)",
  },
  art: (
    <img
      src="/pricing/palms.svg"
      alt=""
      loading="lazy"
      draggable={false}
      className={`${ART} right-0 h-[min(210px,calc(65vw_-_92px))] sm:h-[257px]`}
    />
  ),
};

const PlanCard = ({
  plan,
  price,
  note,
  noteSeparator,
  className = "",
  style,
}: {
  plan: Plan;
  price: string;
  note: PlanNote;
  noteSeparator?: string;
  className?: string;
  style?: CSSProperties;
}) => (
  <div
    className={`flex flex-col overflow-hidden rounded-[24px] ${className}`}
    style={{
      // Split so neither half shows through at the rounded corners.
      background: `linear-gradient(${plan.top} 40%, ${plan.bottom} 60%)`,
      border: plan.border,
      ...style,
    }}
  >
    <div className="relative h-[240px] shrink-0 overflow-hidden sm:h-[299px]" style={{ background: plan.top, color: plan.ink }}>
      {plan.art}
      <h3 className="absolute left-5 top-[20px] flex items-center gap-[12px] text-[19px] font-medium leading-[24px]">
        {plan.icon}
        {plan.name}
      </h3>
      <div className="absolute bottom-[18px] left-5 max-w-[calc(100%-40px)]" aria-live="polite">
        <p className="text-[clamp(32px,9.6vw,45px)] font-semibold leading-[1.2] tracking-[-0.01em] sm:text-[45px]">{price}</p>
        <p className={`text-[15px] leading-[1.45] sm:text-[18px] ${plan.noteClass}`}>
          <span className="block sm:inline">{note[0]}</span>{" "}
          {noteSeparator && <span className="hidden sm:inline">{noteSeparator} </span>}
          <span className="block sm:inline">{note[1]}</span>
        </p>
      </div>
    </div>

    <div data-dark-card className="flex flex-1 flex-col px-5 pb-5 pt-[19px]" style={{ background: plan.bottom }}>
      <p className={`text-[16px] leading-[26px] sm:text-[18px] ${plan.descClass}`}>{plan.desc}</p>
      <ul className="mb-3 mt-[13px] text-[15px] leading-[1.25] text-white sm:text-[18px] xl:mb-0">
        {plan.features.map((feature) => (
          <li key={feature} className="flex h-[42px] items-center gap-[11px]">
            <span className="relative -ml-[1px] flex h-[32px] w-[32px] shrink-0 items-center justify-center">
              <Badge className="absolute inset-0 h-full w-full" fill={plan.badge} stroke={plan.badge} aria-hidden="true" />
              <Check className="relative h-[16px] w-[16px]" stroke={plan.check} strokeWidth={3.4} aria-hidden="true" />
            </span>
            {feature}
          </li>
        ))}
      </ul>
      <a
        href={SIGNUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto flex h-[62px] shrink-0 items-center justify-center gap-[14px] rounded-[12px] text-[18px] font-medium text-white transition-[filter] hover:brightness-110"
        style={plan.button}
      >
        Get started for free
        <ArrowRight className="h-[20px] w-[20px]" strokeWidth={2.2} />
      </a>
    </div>
  </div>
);

const PricingPlansSection = () => {
  const [billingId, setBillingId] = useState<BillingId>("quarterly");
  const billing = BILLING.find((b) => b.id === billingId) ?? BILLING[0];

  const tabs = BILLING.map((b) => {
    const active = b.id === billingId;
    return (
      <button
        key={b.id}
        type="button"
        aria-pressed={active}
        onClick={() => setBillingId(b.id)}
        className={`flex h-[66px] min-w-0 flex-1 flex-col items-center justify-center whitespace-nowrap rounded-[10px] transition-colors duration-200 xl:h-[77px] xl:w-[146px] xl:flex-none ${
          active ? "bg-[#005124] text-white" : "bg-white text-[#005124]"
        }`}
      >
        <span className="text-[clamp(14px,4.1vw,20px)] font-medium leading-[1.3] xl:text-[22px]">{b.label}</span>
        <span
          className={`text-[clamp(9.5px,2.8vw,13px)] leading-[1.5] xl:text-[12px] ${
            active ? "text-white/70" : "text-[#6F7973] xl:text-[#A0A0A0]"
          }`}
        >
          {b.every}
        </span>
      </button>
    );
  });

  const premium = { plan: PREMIUM, price: billing.price, note: billing.note, noteSeparator: "•" };
  const free = { plan: FREE, price: "₦0", note: ["No upfront", "subscription payment."] as PlanNote };

  return (
    <section id="subscription-plans" className="relative overflow-hidden bg-[#F2FFF5]">
      {/* ---------------- Desktop stage ---------------- */}
      <ScaledStage height={DESIGN_H} className="hidden xl:block">
        <h2
          className="absolute inset-x-0 top-[276px] text-center text-[59px] font-semibold leading-[80px] text-[#005124]"
          style={{ letterSpacing: "-0.01em" }}
        >
          Choose how you want to sell
        </h2>
        <p className="absolute inset-x-0 top-[372px] text-center text-[24px] leading-[40px] tracking-[0.01em] text-[#8F9893]">
          You don&rsquo;t need to pay before you start. Pick the option that works for your business.
        </p>
        <div className="absolute left-1/2 top-[467px] flex -translate-x-1/2 gap-[40px] rounded-[20px] bg-[#E6FFEC] p-[20px]">
          {tabs}
        </div>
        <PlanCard {...free} className="absolute" style={{ left: 245, top: 620, width: 600, height: 624 }} />
        <PlanCard {...premium} className="absolute" style={{ left: 880, top: 617, width: 606, height: 630 }} />
      </ScaledStage>

      {/* ---------------- Mobile / tablet ---------------- */}
      <div className="px-5 pb-16 pt-24 sm:px-8 xl:hidden">
        <h2
          className="text-balance text-center font-semibold text-[#005124]"
          style={{ fontSize: "clamp(28px, 8.6vw, 52px)", lineHeight: 1.12, letterSpacing: "-0.01em" }}
        >
          Choose how you want to sell
        </h2>
        <p
          className="mx-auto mt-4 max-w-[560px] text-center text-[#5F6B64]"
          style={{ fontSize: "clamp(16px, 4.2vw, 21px)", lineHeight: 1.45 }}
        >
          You don&rsquo;t need to pay before you start. Pick the option that works for your business.
        </p>
        <div className="mx-auto mt-7 flex max-w-[520px] gap-1.5 rounded-[16px] bg-[#E6FFEC] p-1.5 min-[390px]:gap-2 min-[390px]:p-2">
          {tabs}
        </div>
        {/* Premium comes first when stacked, so its price is in view while the tabs are tapped. */}
        <div className="mx-auto mt-6 grid max-w-[600px] gap-5 lg:max-w-none lg:grid-cols-2">
          <PlanCard {...premium} className="lg:order-2" />
          <PlanCard {...free} />
        </div>
      </div>
    </section>
  );
};

export default PricingPlansSection;
