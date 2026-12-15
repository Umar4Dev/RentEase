import { useState } from "react";
import Reveal from "../../common/Reveal";

export default function PricingExample({ products, isLoading, error }) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [tenure, setTenure] = useState(6);
  const previewProducts = products
    .filter(
      (product) =>
        Number.isFinite(product.price) && Number.isFinite(product.deposit),
    )
    .slice(0, 3);
  const product =
    previewProducts.find((item) => item.id === selectedProductId) ??
    previewProducts[0];
  const totalRent = product ? product.price * tenure : 0;
  const firstPayment = product ? product.price + product.deposit : 0;

  return (
    <section>
      <div className="mb-10 text-center">
        <Reveal>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
            <span className="text-sm font-semibold text-primary">
              Transparent Pricing
            </span>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="font-display text-4xl font-bold text-ink md:text-5xl">
            Estimate your rental costs
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-4 text-lg text-muted">
            Estimates use current product prices from the RentEase catalog.
          </p>
        </Reveal>
      </div>

      {error ? (
        <p role="alert" className="text-center text-sm text-red-700">
          {error}
        </p>
      ) : isLoading ? (
        <p role="status" className="text-center text-sm text-muted">
          Loading rental prices…
        </p>
      ) : !product ? (
        <p className="text-center text-sm text-muted">
          No products with rental pricing are available yet.
        </p>
      ) : (
        <div className="mx-auto max-w-4xl">
          <Reveal delay={240}>
            <div className="mb-6">
              <label className="mb-3 block text-sm font-medium text-ink">
                Select Product
              </label>
              <div className="grid gap-3 md:grid-cols-3">
                {previewProducts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={product.id === item.id}
                    onClick={() => setSelectedProductId(item.id)}
                    className={`rounded-xl border-2 p-4 text-left transition-all ${
                      product.id === item.id
                        ? "border-primary bg-primary/5"
                        : "border-line bg-white hover:border-primary/30"
                    }`}
                  >
                    <p className="font-medium text-ink">{item.name}</p>
                    <p className="mt-1 text-sm text-muted">
                      ₹{item.price.toLocaleString()}/month
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <div className="mb-8">
              <label className="mb-3 block text-sm font-medium text-ink">
                Rental Period
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[3, 6, 12].map((months) => (
                  <button
                    key={months}
                    type="button"
                    aria-pressed={tenure === months}
                    onClick={() => setTenure(months)}
                    className={`rounded-xl border-2 py-3 font-medium transition-all ${
                      tenure === months
                        ? "border-primary bg-primary text-white"
                        : "border-line bg-white text-ink hover:border-primary/30"
                    }`}
                  >
                    {months} Months
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <div className="grid gap-6 rounded-2xl border-2 border-line bg-white p-6 md:grid-cols-2 md:p-8">
              <div>
                <h3 className="mb-4 text-lg font-semibold text-ink">
                  Cost Breakdown
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <span className="text-sm text-muted">Monthly rent</span>
                    <span className="font-semibold text-ink">
                      ₹{product.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <span className="text-sm text-muted">
                      Total rent ({tenure} months)
                    </span>
                    <span className="font-semibold text-ink">
                      ₹{totalRent.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <div>
                      <span className="text-sm text-muted">
                        Security deposit
                      </span>
                      <p className="text-xs text-primary">100% refundable</p>
                    </div>
                    <span className="font-semibold text-ink">
                      ₹{product.deposit.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold text-ink">
                  First Month + Deposit Estimate
                </h3>
                <div className="rounded-xl bg-gradient-to-br from-primary to-primary-hover p-6 text-white">
                  <p className="text-sm opacity-90">First month + deposit</p>
                  <p className="mt-2 font-display text-4xl font-bold">
                    ₹{firstPayment.toLocaleString()}
                  </p>
                  <p className="mt-2 text-sm opacity-90">
                    Estimate only; no online payment is collected.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={500}>
            <div className="mt-8 text-center">
              <a
                href="/shop"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
              >
                Browse All Products
                <svg
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </a>
            </div>
          </Reveal>
        </div>
      )}
    </section>
  );
}
