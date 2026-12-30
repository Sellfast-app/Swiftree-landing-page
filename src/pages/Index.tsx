import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import StorySection from "@/components/building/StorySection";
import OfferingsSection from "@/components/offerings/OfferingsSection";
import StepsSection from "@/components/steps/StepsSection";
import OverviewSection from "@/components/overview/OverviewSection";
import DiscoverSection from "@/components/discover/DiscoverSection";
import PowerStatsSection from "@/components/stats/PowerStatsSection";
import TradeCtaSection from "@/components/cta/TradeCtaSection";
import Features from "@/components/Features";
import WhatsAppDemo from "@/components/WhatsAppDemo";
import PhaseInterface from "@/components/PhaseInterface";
import StorefrontGenerator from "@/components/StorefrontGenerator";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import Features1 from "@/components/Features1";
import PricingPlans from "@/components/Pricing";
import Stats from "@/components/Stats";
import StoreTutorial from "@/components/StoreTutorial";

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <StorySection />
      <OfferingsSection />
      <StepsSection />
      <OverviewSection />
      <DiscoverSection />
      <PowerStatsSection />
      <TradeCtaSection />
      {/* <PricingPlans /> */}
      {/* Old sections hidden for now, keep the footer.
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
