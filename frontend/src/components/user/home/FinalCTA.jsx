import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import Reveal from "../../common/Reveal";

export default function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary-hover py-16 md:py-24">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute left-1/4 top-1/4 size-96 rounded-full bg-white blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 size-96 rounded-full bg-accent blur-3xl" />
      </div>

      {/* Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)`,
          backgroundSize: '20px 20px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 text-center md:px-6">
        <Reveal>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-5 py-2 backdrop-blur-md">
            <Sparkles size={18} className="text-white" />
            <span className="text-sm font-semibold text-white">Start Your Journey</span>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="font-display text-4xl font-bold leading-tight text-white md:text-6xl">
            Ready to furnish your space?
          </h2>
        </Reveal>

        <Reveal delay={160}>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/90 md:text-xl">
            Start renting quality furniture and appliances today. Flexible terms,
            transparent pricing, and hassle-free delivery in 48 hours.
          </p>
        </Reveal>

        <Reveal delay={240}>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/shop"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-white px-8 py-4 font-semibold text-primary shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(255,255,255,0.3)]"
            >
              Browse Products
              <ArrowRight size={20} strokeWidth={2.5} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-3 rounded-xl border-2 border-white/40 bg-white/10 px-8 py-4 font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-white hover:bg-white/20"
            >
              Sign Up Free
            </Link>
          </div>
        </Reveal>

        {/* Stats */}
        <Reveal delay={320}>
          <div className="mt-16 grid grid-cols-3 gap-6 rounded-2xl border-2 border-white/20 bg-white/10 p-6 backdrop-blur-md md:gap-12 md:p-10">
            {[
              { label: "Happy Customers", value: "10,000+", icon: "👥" },
              { label: "Products Available", value: "500+", icon: "🛋️" },
              { label: "Cities Served", value: "3", icon: "🏙️" },
            ].map((stat, i) => (
              <div key={stat.label} className="text-center">
                <span className="mb-2 block text-3xl md:text-4xl">{stat.icon}</span>
                <p className="mb-1 font-display text-2xl font-bold text-white md:text-4xl">
                  {stat.value}
                </p>
                <p className="text-xs font-medium text-white/80 md:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Trust Message */}
        <Reveal delay={400}>
          <p className="mt-8 text-sm text-white/70">
            Trusted by thousands • 4.8/5 rating • Free maintenance included
          </p>
        </Reveal>
      </div>
    </section>
  );
}
