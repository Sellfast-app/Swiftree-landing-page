import { useRef, type RefObject } from "react";
import { clamp01 } from "./usePinnedProgress";

/** How many letters are mid-change at once, so the edge is soft. */
const SOFT_CHARS = 5;

/** From #FFC572 to white. */
const charColor = (k: number) => `rgb(255, ${Math.round(197 + 58 * k)}, ${Math.round(114 + 141 * k)})`;

/** Returns a function that turns the letters inside `ref` white, up to `progress` (0-1). */
export const useTypewriter = (ref: RefObject<HTMLElement>) => {
  const typeRef = useRef<{ chars: HTMLElement[]; shades: number[] }>();

  return (progress: number) => {
    if (!typeRef.current) {
      const chars = Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-char]") ?? []);
      typeRef.current = { chars, shades: chars.map(() => 0) };
    }
    const { chars, shades } = typeRef.current;
    const head = progress * (chars.length + SOFT_CHARS);
    chars.forEach((char, i) => {
      const shade = Math.round(clamp01((head - i) / SOFT_CHARS) * 20) / 20;
      if (shade === shades[i]) return;
      shades[i] = shade;
      char.style.color = charColor(shade);
    });
  };
};
