import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Lenis from "lenis";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import StorySection from "@/components/building/StorySection";
import OfferingsSection from "@/components/offerings/OfferingsSection";
import StepsSection from "@/components/steps/StepsSection";
import OverviewSection from "@/components/overview/OverviewSection";
import DiscoverSection from "@/components/discover/DiscoverSection";
import PowerStatsSection from "@/components/stats/PowerStatsSection";
import TradeCtaSection from "@/components/cta/TradeCtaSection";
import Footer from "@/components/Footer";

const Index = () => {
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

  return (
    <div className="min-h-screen bg-background">
      <style>{`
        @media (max-width: 767px) {
          section { min-height: 100svh; }
          @supports not (height: 100svh) { section { min-height: 100vh; } }
        }
      `}</style>
      <Header />
      <Hero />
      <StorySection />
      <OfferingsSection />
      <StepsSection />
      <OverviewSection />
      <DiscoverSection />
      <PowerStatsSection />
      <TradeCtaSection />
      {/* Old sections hidden for now, keep the footer.
      <PricingPlans />
      <Features />
      <StoreTutorial/>
      <Features1/>
      <WhatsAppDemo />
      <StorefrontGenerator />
      <Testimonials />
      <Stats/>
      */}
      <Footer />
    </div>
  );
};

export default Index;