import { useEffect, useRef, type RefObject } from "react";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Follows the scroll through a tall section with a sticky child, and calls
 * `draw` with a smoothed 0-1 progress whenever it changes.
 */
export const usePinnedProgress = (
  outerRef: RefObject<HTMLElement>,
  stickyRef: RefObject<HTMLElement>,
  draw: (progress: number) => void
) => {
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let current = -1;
    let drawn = -1;
    let width = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const outer = outerRef.current;
      const sticky = stickyRef.current;
      if (outer && sticky) {
        const rect = outer.getBoundingClientRect();
        const target = clamp01(-rect.top / Math.max(1, rect.height - sticky.offsetHeight));
        if (current < 0 || reduce) current = target;
        else current += (target - current) * (1 - Math.exp(-dt * 9));
        if (Math.abs(target - current) < 0.0002) current = target;
        // A new width moves things even when the scroll has not changed.
        if (current !== drawn || rect.width !== width) {
          drawRef.current(current);
          drawn = current;
          width = rect.width;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [outerRef, stickyRef]);
};
