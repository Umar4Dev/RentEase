
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="bg-canvas">
      <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-5 sm:px-8 lg:px-12 lg:pb-10">

        <div className="relative isolate min-h-[460px] overflow-hidden rounded-2xl bg-[#e9e5dc] sm:min-h-[500px] lg:min-h-[540px]">

          {/* Background Image */}
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1800&auto=format&q=90"
            alt="Furnished modern home interior"
            className="absolute inset-0 -z-20 size-full object-cover"
            fetchPriority="high"
            loading="eager"
            width="1800"
            height="1000"
          />

          {/* Image Overlay */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#211f1a]/75 via-[#211f1a]/35 to-transparent" />

          {/* Hero Content */}
          <div className="flex min-h-[460px] items-center px-6 py-12 sm:min-h-[500px] sm:px-10 lg:min-h-[540px] lg:px-16">
            <div className="max-w-xl text-white">

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 sm:text-sm">
                Rent furniture & home appliances
              </p>

              <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                Your home.
                <span className="block text-[#dce4ce]">
                  Your essentials.
                </span>
                <span className="block">On rent.</span>
              </h1>

              <p className="mt-5 max-w-md text-sm leading-7 text-white/85 sm:text-base">
                Make your space feel like home with furniture and
                appliances you can rent monthly instead of buying.
              </p>

              <Link
                to="/shop"
                className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-lg bg-white px-7 py-3.5 text-sm font-semibold text-[#493a2d] transition-all duration-300 hover:bg-[#e9eee2] hover:shadow-lg"
              >
                Explore Products
                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

            </div>
          </div>

          {/* Small Rental Label */}
          <div className="absolute bottom-5 right-5 hidden rounded-lg border border-white/30 bg-white/15 px-4 py-3 text-right text-white backdrop-blur-md sm:block">
            <p className="text-xs text-white/75">
              A simpler way to furnish
            </p>
            <p className="mt-1 text-sm font-semibold">
              Pay monthly. Rent what you need.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
