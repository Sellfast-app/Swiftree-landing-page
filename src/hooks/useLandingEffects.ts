import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Lenis from "lenis";

/** Scroll-in animations and mobile smooth scrolling shared by the landing pages. */
export const useLandingEffects = () => {
  // Animate SVG / illustration elements into view on scroll (AOS).
  useEffect(() => {
    AOS.init({ duration: 800, easing: "ease-out-cubic", once: true, offset: 70 });
    const refresh = () => AOS.refreshHard();
    const timer = window.setTimeout(refresh, 500);
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
    };
  }, []);

  // Smooth, app-like scrolling on mobile only; desktop keeps native scrolling.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
};
