import { useState } from "react";
import Reveal from "../../common/Reveal";

const products = [
  { name: "Queen Bed", monthlyRent: 1699, deposit: 3000, buyPrice: 25000 },
  { name: "3-Seater Sofa", monthlyRent: 2199, deposit: 4000, buyPrice: 35000 },
  { name: "Smart TV 43\"", monthlyRent: 1499, deposit: 5000, buyPrice: 30000 },
];

export default function PricingExample() {
  const [selectedProduct, setSelectedProduct] = useState(0);
  const [tenure, setTenure] = useState(6);
  
  const product = products[selectedProduct];
  const totalRent = product.monthlyRent * tenure;
  const firstPayment = product.monthlyRent + product.deposit;
  const savings = product.buyPrice - totalRent;

  return (
    <section>
      {/* Header */}
      <div className="mb-10 text-center">
        <Reveal>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
            <span className="text-sm font-semibold text-primary">Transparent Pricing</span>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="font-display text-4xl font-bold text-ink md:text-5xl">
            Calculate your costs
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-4 text-lg text-muted">
            See exactly what you'll pay - no hidden charges
          </p>
        </Reveal>
      </div>

      {/* Calculator */}
      <div className="mx-auto max-w-4xl">
        {/* Product Selection */}
        <Reveal delay={240}>
          <div className="mb-6">
            <label className="mb-3 block text-sm font-medium text-ink">
              Select Product
            </label>
            <div className="grid gap-3 md:grid-cols-3">
              {products.map((prod, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedProduct(idx)}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${
                    selectedProduct === idx
                      ? "border-primary bg-primary/5"
                      : "border-line bg-white hover:border-primary/30"
                  }`}
                >
                  <p className="font-medium text-ink">{prod.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    ₹{prod.monthlyRent.toLocaleString()}/month
                  </p>
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Tenure Selection */}
        <Reveal delay={320}>
          <div className="mb-8">
            <label className="mb-3 block text-sm font-medium text-ink">
              Rental Period
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[3, 6, 12].map((months) => (
                <button
                  key={months}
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

        {/* Results */}
        <Reveal delay={400}>
          <div className="grid gap-6 rounded-2xl border-2 border-line bg-white p-6 md:grid-cols-2 md:p-8">
            {/* Left Column - Breakdown */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-ink">Cost Breakdown</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <span className="text-sm text-muted">Monthly rent</span>
                  <span className="font-semibold text-ink">
                    ₹{product.monthlyRent.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-line pb-3">
                  <span className="text-sm text-muted">Total rent ({tenure} months)</span>
                  <span className="font-semibold text-ink">
                    ₹{totalRent.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <span className="text-sm text-muted">Security deposit</span>
                    <p className="text-xs text-primary">100% refundable</p>
                  </div>
                  <span className="font-semibold text-ink">
                    ₹{product.deposit.toLocaleString()}
                  </span>
                </div>

                <div className="rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink">Pay on delivery</span>
                    <span className="text-2xl font-bold text-primary">
                      ₹{firstPayment.toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">First month + deposit</p>
                </div>
              </div>
            </div>

            {/* Right Column - Savings */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-ink">Rent vs Buy</h3>
              
              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-muted">Buying price</span>
                    <span className="text-lg font-semibold text-muted line-through">
                      ₹{product.buyPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted">Renting for {tenure} months</span>
                    <span className="text-lg font-semibold text-primary">
                      ₹{totalRent.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-gradient-to-br from-primary to-primary-hover p-6 text-white">
                  <p className="text-sm opacity-90">You save</p>
                  <p className="mt-2 font-display text-4xl font-bold">
                    ₹{savings.toLocaleString()}
                  </p>
                  <p className="mt-2 text-sm opacity-90">
                    {Math.round((savings / product.buyPrice) * 100)}% less than buying
                  </p>
                </div>

                <div className="space-y-2">
                  {["Free delivery & setup", "Free maintenance", "Easy extensions"].map((benefit) => (
                    <div key={benefit} className="flex items-center gap-2">
                      <svg className="size-5 shrink-0 text-primary" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                      </svg>
                      <span className="text-sm text-ink">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* CTA */}
        <Reveal delay={500}>
          <div className="mt-8 text-center">
            <a
              href="/shop"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
            >
              Browse Similar Products
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
