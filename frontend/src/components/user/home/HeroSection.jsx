import { Link } from "react-router-dom";
import Reveal from "../../common/Reveal";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary-hover">
      {/* Large Banner Image */}
      <div className="absolute right-0 top-0 h-full w-full lg:w-2/3">
        <img
          src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600&q=80"
          alt="Modern furniture"
          className="size-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-transparent" />
      </div>

      {/* Subtle Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 20px)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 py-20 md:px-6 md:py-24">
        <div className="max-w-2xl">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
              Mumbai • Pune • Bengaluru
            </span>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.1] text-white md:text-6xl lg:text-7xl">
              Rent Quality Furniture & Appliances
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-6 text-lg leading-relaxed text-white/90">
              Flexible 3-12 month rentals with 500+ verified products. Free delivery, setup & maintenance included.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary transition-all hover:bg-white/90"
              >
                Browse Products
              </Link>
              <Link
                to="/register"
                className="rounded-lg border-2 border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
              >
                Sign Up Free
              </Link>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <div className="mt-8 flex items-center gap-6 text-sm text-white/80">
              <div className="flex items-center gap-2">
                <svg className="size-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
                10,000+ Customers
              </div>
              <div className="flex items-center gap-2">
                <svg className="size-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
                4.8★ Rating
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
