import { useState } from "react";

/**
 * Dotted world map with country markers.
 *
 * The panel is drawn in the design's own coordinate space: 1430 x 935.
 * The parent scales it. Positions below match the design SVGs.
 */

type CardId = "nigeria" | "china";

const W = 1430;
const H = 935;

const MARKERS = [
  { id: "usa", x: 260.43, y: 239, flag: "/hero/flags/usa.png", label: "United States" },
  { id: "nigeria", x: 820.43, y: 489, flag: "/hero/flags/nigeria.png", label: "Nigeria" },
  { id: "uk", x: 771.43, y: 169, flag: "/hero/flags/uk.png", label: "United Kingdom" },
  { id: "mongolia", x: 1171.43, y: 109, flag: "/hero/flags/mongolia.png", label: "Mongolia" },
  { id: "kenya", x: 1011.43, y: 559, flag: "/hero/flags/kenya.png", label: "Kenya" },
  {
    id: "south-africa",
    x: 940.63,
    y: 748.2,
    flag: "/hero/flags/south-africa.png",
    label: "South Africa",
  },
];

// China's marker shifts slightly when it is the active one (from the design).
const CHINA = {
  idle: { x: 1322.43, y: 320 },
  active: { x: 1330.43, y: 319 },
  flag: "/hero/flags/china.png",
};

// Card boxes in map coordinates (pointer included in the PNG).
const PHONE_CARD = { left: 849.1, top: 357, width: 266.9, height: 240 };
const DASH_CARD = { left: 862.43, top: 213, width: 442.3, height: 240 };

// The dots fade out on the left side so they stay clear of the hero copy
// (ramp from transparent at 29% to solid at 70%, measured from the design).
const MAP_MASK = "linear-gradient(to right, transparent 0%, transparent 29%, black 70%)";

const mapMaskStyle: React.CSSProperties = {
  maskImage: MAP_MASK,
  WebkitMaskImage: MAP_MASK,
};

const MapPanel = () => {
  const [hovered, setHovered] = useState<string | null>(null);
  const [mapBright, setMapBright] = useState(false);

  // Nigeria is the resting state. China swaps the card on hover.
  const activeCard: CardId = hovered === "china" ? "china" : "nigeria";

  const markerSize = (active: boolean) =>
    active
      ? { width: 42, height: 42, padding: 3, borderWidth: 2 }
      : { width: 24, height: 24, padding: 1, borderWidth: 1 };

  const renderMarker = (
    id: string,
    x: number,
    y: number,
    flag: string,
    label: string,
    interactive: boolean,
    active: boolean
  ) => {
    const s = markerSize(active);
    const style = {
      left: `${(x / W) * 100}%`,
      top: `${(y / H) * 100}%`,
      width: `${(s.width / W) * 100}%`,
      height: `${(s.width / H) * 100}%`,
      padding: `${(s.padding / W) * 100}%`,
      borderWidth: s.borderWidth,
    } as React.CSSProperties;

    const ring = (
      <span
        className={`flex h-full w-full items-center justify-center rounded-full bg-white transition-all duration-300 ${
          active ? "border-2 border-[#4FCA6A]" : "border border-[#4FCA6A]"
        }`}
      >
        <img src={flag} alt={label} className="h-full w-full rounded-full object-cover" />
      </span>
    );

    if (!interactive) {
      return (
        <div
          key={id}
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 hover:scale-125"
          style={style}
          aria-hidden="true"
        >
          {ring}
        </div>
      );
    }

    return (
      <button
        key={id}
        type="button"
        aria-label={`${label} store`}
        aria-pressed={active}
        onMouseEnter={() => setHovered(id)}
        onMouseLeave={() => setHovered(null)}
        onClick={() => setHovered(id)}
        onFocus={() => setHovered(id)}
        onBlur={() => setHovered(null)}
        className="absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer outline-none transition-[left,top,width,height] duration-300 focus-visible:ring-2 focus-visible:ring-[#4FCA6A] focus-visible:ring-offset-2"
        style={style}
      >
        {ring}
      </button>
    );
  };

  return (
    <div
      className="relative h-full w-full"
      style={{ aspectRatio: `${W} / ${H}` }}
      onMouseEnter={() => setMapBright(true)}
      onMouseLeave={() => {
        setMapBright(false);
        setHovered(null);
      }}
    >
      {/* Dotted map: pale by default, brighter while the map is hovered */}
      <img
        src="/hero/world-default.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
        style={mapMaskStyle}
      />
      <img
        src="/hero/world-bright.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none transition-opacity duration-300"
        style={{ ...mapMaskStyle, opacity: mapBright ? 1 : 0 }}
      />

      {/* Cards */}
      <img
        src="/hero/phone-card.png"
        alt="Swiftree mobile dashboard for a Nigerian store"
        className="pointer-events-none absolute z-10 select-none transition-all duration-300"
        style={{
          left: `${(PHONE_CARD.left / W) * 100}%`,
          top: `${(PHONE_CARD.top / H) * 100}%`,
          width: `${(PHONE_CARD.width / W) * 100}%`,
          opacity: activeCard === "nigeria" ? 1 : 0,
          transform: activeCard === "nigeria" ? "scale(1)" : "scale(0.94)",
        }}
      />
      <img
        src="/hero/dashboard-card.png"
        alt="Swiftree web dashboard for a store in China"
        className="pointer-events-none absolute z-10 select-none transition-all duration-300"
        style={{
          left: `${(DASH_CARD.left / W) * 100}%`,
          top: `${(DASH_CARD.top / H) * 100}%`,
          width: `${(DASH_CARD.width / W) * 100}%`,
          opacity: activeCard === "china" ? 1 : 0,
          transform: activeCard === "china" ? "scale(1)" : "scale(0.94)",
        }}
      />

      {/* Static markers */}
      {MARKERS.map((m) =>
        renderMarker(m.id, m.x, m.y, m.flag, m.label, m.id === "nigeria", m.id === "nigeria" && activeCard === "nigeria")
      )}

      {/* China marker: moves a little when active */}
      {renderMarker(
        "china",
        activeCard === "china" ? CHINA.active.x : CHINA.idle.x,
        activeCard === "china" ? CHINA.active.y : CHINA.idle.y,
        CHINA.flag,
        "China",
        true,
        activeCard === "china"
      )}
    </div>
  );
};

export default MapPanel;
