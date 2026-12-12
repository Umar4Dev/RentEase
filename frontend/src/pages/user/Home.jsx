import HeroSection from "../../components/user/home/HeroSection";
import ServicePromises from "../../components/user/home/ServicePromises";
import TrustBadges from "../../components/user/home/TrustBadges";
import CategorySection from "../../components/user/home/CategorySection";
import PricingExample from "../../components/user/home/PricingExample";
import PopularPicks from "../../components/user/home/PopularPicks";
import HowItWorks from "../../components/user/home/HowItWorks";
import FinalCTA from "../../components/user/home/FinalCTA";

export default function Home() {
  return (
    <div className="flex flex-col bg-white">
      {/* Hero Section - Dark Green */}
      <HeroSection />

      {/* Trust Badges - Light Green */}
      <TrustBadges />

      {/* Browse by Category - White */}
      <div className="bg-white py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <CategorySection />
        </div>
      </div>

      {/* Popular Products - Light Green */}
      <div className="bg-sage/30 py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <PopularPicks />
        </div>
      </div>

      {/* How It Works - White */}
      <div className="bg-white py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <HowItWorks />
        </div>
      </div>

      {/* Pricing Calculator - Light Green */}
      <div className="bg-sage/30 py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <PricingExample />
        </div>
      </div>

      {/* Service Promises - White */}
      <div id="features" className="bg-white">
        <ServicePromises />
      </div>

      {/* Final CTA - Dark Green */}
      <FinalCTA />
    </div>
  );
}