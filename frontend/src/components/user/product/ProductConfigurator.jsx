import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import Reveal from "../../common/Reveal";
import { formatINR } from "../../../data/products";

const tenures = [3, 6, 12];

export default function ProductConfigurator({ product, className = "" }) {
  const [tenure, setTenure] = useState(6);
  const [qty, setQty] = useState(1);

  const rent = product.price * qty;
  const deposit = product.deposit * qty;

  const handleAdd = () => {
    // TODO (cart step): add { product, tenure, qty } to CartContext, then go to /cart
  };

  return (
    <Reveal delay={100} className={className}>
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4 md:gap-6 md:p-8">
        {/* Title */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-xs leading-[18px] text-muted">
              {product.categoryLabel} • {product.city}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium tracking-[0.2px] text-ink ${
                product.inStock ? "bg-sage" : "bg-line"
              }`}
            >
              {product.inStock ? "In stock" : "Out of stock"}
            </span>
          </div>
          <h1 className="font-display text-[28px] font-semibold leading-9 tracking-[-0.25px] text-ink md:text-4xl md:leading-[44px]">
            {product.name}
          </h1>
          <p className="text-xs leading-[18px] text-muted">
            <span className="md:hidden">Vendor: {product.vendor}</span>
            <span className="hidden md:inline">
              Fulfilled by <span className="font-medium text-ink">{product.vendor}</span>
            </span>
          </p>
        </div>

        {/* Price */}
        <div className="flex flex-col gap-1 border-y border-line py-[13px] md:py-[17px]">
          <p className="font-display text-2xl font-semibold leading-8 text-ink">
            {formatINR(product.price)} / month
          </p>
          <p className="text-xs leading-[18px] text-muted">
            Refundable security deposit: {formatINR(product.deposit)}
          </p>
        </div>

        {/* Tenure */}
        <div className="flex flex-col gap-1 md:gap-2">
          <span className="text-[13px] font-medium leading-[18px] text-ink">Rental tenure</span>
          <div role="radiogroup" aria-label="Rental tenure" className="flex gap-1 rounded-lg border border-line bg-canvas p-[5px]">
            {tenures.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={tenure === m}
                onClick={() => setTenure(m)}
                className={`flex-1 rounded-lg border py-[9px] text-xs font-medium tracking-[0.2px] transition-all duration-200 md:text-[13px] md:tracking-normal ${
                  tenure === m
                    ? "border-line bg-white text-primary shadow-sm"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {m} months
              </button>
            ))}
          </div>
        </div>

        {/* Quantity */}
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium leading-[18px] text-ink">Quantity</span>
          <div className="flex items-center rounded-lg border border-line bg-white p-px">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty === 1}
              className="size-9 rounded-md text-base text-ink transition hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40 md:size-10"
            >
              −
            </button>
            <span className="w-9 text-center text-[13px] font-medium text-ink md:w-10 md:text-sm" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(10, q + 1))}
              className="size-9 rounded-md text-base text-ink transition hover:bg-canvas md:size-10"
            >
              +
            </button>
          </div>
        </div>

        {/* Live price summary */}
        <div className="flex flex-col gap-1.5 rounded-lg border border-line bg-canvas p-[13px] md:gap-2 md:rounded-xl md:p-[17px]">
          <div className="flex justify-between text-xs leading-[18px] text-ink md:text-sm md:leading-[22px]">
            <span>Monthly rent</span>
            <span className="font-medium">{formatINR(rent)}</span>
          </div>
          <div className="flex justify-between text-xs leading-[18px] text-ink md:text-sm md:leading-[22px]">
            <span>Refundable deposit</span>
            <span className="font-medium">{formatINR(deposit)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-[7px] text-base font-semibold leading-6 text-ink md:pt-[9px]">
            <span>Due at delivery</span>
            <span>{formatINR(rent + deposit)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!product.inStock}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
        >
          <ShoppingBag size={18} strokeWidth={1.5} className="hidden md:block" />
          {product.inStock ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </Reveal>
  );
}
