import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const DESIGN_W = 1728;

/** A fixed 1728px-wide design stage, scaled to the width of the page. */
const ScaledStage = ({
  height,
  className = "",
  children,
}: {
  height: number;
  className?: string;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(() => (typeof window !== "undefined" ? window.innerWidth / DESIGN_W : 1));

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const width = el.getBoundingClientRect().width;
      if (width) setScale(width / DESIGN_W);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative w-full ${className}`} style={{ height: height * scale }}>
      <div
        className="absolute left-0 top-0"
        style={{ width: DESIGN_W, height, transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        {children}
      </div>
    </div>
  );
};

export default ScaledStage;
