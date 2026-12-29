import HeroSection from "../../components/user/home/HeroSection";
import CategorySection from "../../components/user/home/CategorySection";
import PopularPicks from "../../components/user/home/PopularPicks";
import HowItWorks from "../../components/user/home/HowItWorks";
import BenefitsGrid from "../../components/user/home/BenefitsGrid";
import PricingExample from "../../components/user/home/PricingExample";
import FaqSection from "../../components/user/home/FAQ"
import { usePublicProducts } from "../../hooks/usePublicProducts";

export default function Home() {
  const productsData = usePublicProducts();

  return (
    <div className="flex flex-col overflow-x-hidden bg-canvas pt-[72px]">
      {/* Editorial Hero Section */}
      <HeroSection />

      {/* Browse by Category */}
      <div className="py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <CategorySection
            products={productsData.products}
            productsLoading={productsData.isLoading}
            productsError={productsData.error}
          />
        </div>
      </div>

      {/* Popular Products */}
      <div className="py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <PopularPicks {...productsData} />
        </div>
      </div>

      {/* How It Works */}
      <div id="how-it-works" className="py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <HowItWorks />
        </div>
      </div>

      {/* Benefits */}
      <div className="py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <BenefitsGrid />
        </div>
      </div>

      {/* FAQ */}
      <div className="py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <FaqSection />
        </div>
      </div>
    </div>
  );
}