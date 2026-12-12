import { Link, useParams } from "react-router-dom";
import Breadcrumb from "../../components/user/product/Breadcrumb";
import ProductGallery from "../../components/user/product/ProductGallery";
import ProductConfigurator from "../../components/user/product/ProductConfigurator";
import ProductTabs from "../../components/user/product/ProductTabs";
import { products } from "../../../src/data/products";

export default function ProductDetails() {
  const { id } = useParams();
  const product = products.find((p) => String(p.id) === id);

  if (!product) {
    return (
      <div className="rounded-xl border border-line bg-white p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">We couldn't find that product</h1>
        <Link to="/shop" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-12">
      <Breadcrumb product={product} />

      {/* key => when you open another product the page state starts fresh */}
      <div key={product.id} className="flex flex-col gap-4 md:grid md:grid-cols-12 md:items-start md:gap-8">
        <ProductGallery product={product} className="md:col-span-7" />
        <ProductConfigurator product={product} className="md:col-span-5" />
      </div>

      <ProductTabs key={`tabs-${product.id}`} product={product} />
    </div>
  );
}
