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
import { useLandingEffects } from "@/hooks/useLandingEffects";

const Index = () => {
  useLandingEffects();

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