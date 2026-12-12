import Reveal from "../../common/Reveal";

const steps = [
  {
    number: "01",
    title: "Browse & Add to Cart",
    description: "Explore products by category, view rental price and deposit details, then add to cart",
  },
  {
    number: "02",
    title: "Select Tenure & Checkout",
    description: "Choose 3, 6, or 12-month plan, pick delivery date and location, complete payment",
  },
  {
    number: "03",
    title: "Free Delivery & Setup",
    description: "We deliver, assemble, and install everything at your doorstep at no extra cost",
  },
  {
    number: "04",
    title: "Manage Your Rentals",
    description: "Track active rentals, request maintenance support, extend tenure, or return anytime",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-4">
      {/* Header */}
      <div className="mb-12 text-center">
        <Reveal>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
            <span className="text-sm font-semibold text-primary">Process</span>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="font-display text-4xl font-bold text-ink md:text-5xl">
            How it works
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-4 text-lg text-muted">
            Simple process from browsing to delivery
          </p>
        </Reveal>
      </div>

      {/* Steps Grid */}
      <div className="relative mx-auto max-w-6xl">
        {/* Connection Line */}
        <div className="absolute left-0 right-0 top-10 hidden h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent md:block" />

        <div className="grid gap-6 md:grid-cols-4 md:gap-5">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={240 + index * 100}>
              <div className="relative flex flex-col">
                {/* Step Number */}
                <div className="relative z-10 mb-6 flex items-center md:justify-center">
                  <div className="flex size-20 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-primary to-primary-hover shadow-lg">
                    <span className="font-display text-2xl font-bold text-white">
                      {step.number}
                    </span>
                  </div>
                  
                  {/* Mobile Arrow */}
                  {index < steps.length - 1 && (
                    <div className="mx-4 flex-1 border-t-2 border-dashed border-line md:hidden" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 rounded-xl border border-line bg-white p-6 text-center transition-all hover:border-primary/40 hover:shadow-md">
                  <h3 className="mb-3 font-display text-lg font-bold text-ink">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Bottom Features */}
      <Reveal delay={800}>
        <div className="mx-auto mt-12 max-w-4xl">
          <div className="grid gap-4 rounded-2xl border border-line bg-gradient-to-br from-sage/20 to-white p-6 md:grid-cols-3 md:p-8">
            <div className="text-center">
              <div className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-primary/10">
                <svg className="size-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="font-semibold text-ink">48-Hour Delivery</p>
              <p className="mt-1 text-sm text-muted">Setup included</p>
            </div>
            <div className="text-center">
              <div className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-primary/10">
                <svg className="size-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="font-semibold text-ink">100% Refundable</p>
              <p className="mt-1 text-sm text-muted">Get full deposit back</p>
            </div>
            <div className="text-center">
              <div className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-primary/10">
                <svg className="size-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="font-semibold text-ink">Free Maintenance</p>
              <p className="mt-1 text-sm text-muted">24-hour support</p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* CTA */}
      <Reveal delay={900}>
        <div className="mt-10 text-center">
          <a
            href="/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
          >
            Start Renting Today
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
