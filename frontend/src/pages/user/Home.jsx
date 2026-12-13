import HeroSection from "../../components/user/home/HeroSection";
import CategorySection from "../../components/user/home/CategorySection";
import PopularPicks from "../../components/user/home/PopularPicks";
import HowItWorks from "../../components/user/home/HowItWorks";
import PricingExample from "../../components/user/home/PricingExample";

export default function Home() {
  return (
    <div className="flex flex-col overflow-x-hidden bg-white">
      {/* Editorial Hero Section */}
      <HeroSection />

      {/* Browse by Category */}
      <div className="bg-white py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <CategorySection />
        </div>
      </div>

      {/* Popular Products */}
      <div className="bg-sage/30 py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <PopularPicks />
        </div>
      </div>

      {/* How It Works */}
      <div id="how-it-works" className="bg-white py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <HowItWorks />
        </div>
      </div>

      {/* Pricing Calculator */}
      <div className="bg-sage/30 py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <PricingExample />
        </div>
      </div>
    </div>
  );
}