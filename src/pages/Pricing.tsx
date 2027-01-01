import Header from "@/components/Header";
import PricingHero from "@/components/pricing/PricingHero";
import PricingPlansSection from "@/components/pricing/PricingPlansSection";
import CheckoutFeesSection from "@/components/pricing/CheckoutFeesSection";
import PricingFaqSection from "@/components/pricing/PricingFaqSection";
import TradeCtaSection from "@/components/cta/TradeCtaSection";
import Footer from "@/components/Footer";
import { useLandingEffects } from "@/hooks/useLandingEffects";

const PricingPage = () => {
  useLandingEffects();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PricingHero />
      <PricingPlansSection />
      <CheckoutFeesSection />
      <PricingFaqSection />
      <TradeCtaSection />
      <Footer />
    </div>
  );
};

export default PricingPage;
