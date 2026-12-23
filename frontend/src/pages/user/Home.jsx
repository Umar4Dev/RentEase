import HeroSection from "../../components/user/home/HeroSection";
import CategorySection from "../../components/user/home/CategorySection";
import PopularPicks from "../../components/user/home/PopularPicks";
import HowItWorks from "../../components/user/home/HowItWorks";
import PricingExample from "../../components/user/home/PricingExample";
import { usePublicProducts } from "../../hooks/usePublicProducts";

export default function Home() {
  const productsData = usePublicProducts();

  return (
    <div className="flex flex-col overflow-x-hidden bg-white pt-[72px]">
      {/* Editorial Hero Section */}
      <HeroSection />

      {/* Browse by Category */}
      <div className="bg-white py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <CategorySection
            products={productsData.products}
            productsLoading={productsData.isLoading}
            productsError={productsData.error}
          />
        </div>
      </div>

      {/* Popular Products */}
      <div className="bg-sage/30 py-16 md:py-20">
        <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
          <PopularPicks {...productsData} />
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
          <PricingExample {...productsData} />
        </div>
      </div>
    </div>
  );
}