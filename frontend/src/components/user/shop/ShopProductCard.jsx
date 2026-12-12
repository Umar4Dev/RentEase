import { Link } from "react-router-dom";
import { Sofa } from "lucide-react";
import { categoryIcons } from "../categoryIcons";
import { formatINR } from "../../../data/products";

export default function ShopProductCard({ product }) {
  const Icon = categoryIcons[product.category] ?? Sofa;

  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white p-px transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-sage/40">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-primary/50 transition-transform duration-500 group-hover:scale-110">
            <Icon size={44} strokeWidth={1.25} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4 md:gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs leading-[18px] text-muted">
              {product.categoryLabel} • {product.city}
            </span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tracking-[0.2px] text-ink ${product.inStock ? "bg-sage" : "bg-line"
                }`}
            >
              {product.inStock ? "In stock" : "Out of stock"}
            </span>
          </div>
          <h2 className="text-base font-semibold leading-6 text-ink">{product.name}</h2>
        </div>

        <div className="mt-auto flex flex-col gap-0.5 pt-1 md:border-t md:border-line md:pt-[9px]">
          <p className="text-base font-semibold leading-6 text-ink">{formatINR(product.price)} / month</p>
          <p className="text-xs leading-[18px] text-muted">Refundable deposit: {formatINR(product.deposit)}</p>
        </div>
      </div>
    </Link>
  );
}
