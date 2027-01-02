import Header from "@/components/Header";
import CareersHero from "@/components/careers/CareersHero";
import ValuesSection from "@/components/careers/ValuesSection";
import PeopleSection from "@/components/careers/PeopleSection";
import OpenRolesSection from "@/components/careers/OpenRolesSection";
import Footer from "@/components/Footer";
import { useLandingEffects } from "@/hooks/useLandingEffects";

const CareersPage = () => {
  useLandingEffects();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <CareersHero />
      <ValuesSection />
      <PeopleSection />
      <OpenRolesSection />
      <Footer />
    </div>
  );
};

export default CareersPage;
