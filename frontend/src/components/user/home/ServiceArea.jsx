import { MapPin, Check, ArrowRight } from "lucide-react";
import Reveal from "../../common/Reveal";

const cities = [
  {
    name: "Mumbai",
    areas: ["Andheri", "Powai", "Bandra", "Thane", "Navi Mumbai", "Kurla"],
    popular: true,
    deliveries: "2,500+",
    image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=800&q=80",
  },
  {
    name: "Pune",
    areas: ["Hinjewadi", "Kharadi", "Viman Nagar", "Wakad", "Baner", "Pimpri"],
    popular: true,
    deliveries: "1,800+",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=80",
  },
  {
    name: "Bengaluru",
    areas: ["Koramangala", "Whitefield", "HSR Layout", "Indiranagar", "Electronic City", "Marathahalli"],
    popular: true,
    deliveries: "3,200+",
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=800&q=80",
  },
];

export default function ServiceArea() {
  return (
    <section>
      <div className="mb-10 text-center">
        <Reveal>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
            <MapPin size={18} className="text-primary" />
            <span className="text-sm font-medium text-primary">Service Coverage</span>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
            We serve across 3 major cities
          </h2>
        </Reveal>
        <Reveal delay={160}>
          <p className="mt-3 text-base text-muted">
            Free delivery and setup in all major areas
          </p>
        </Reveal>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {cities.map((city, i) => (
          <Reveal key={city.name} delay={i * 120}>
            <div className="group relative overflow-hidden rounded-2xl border-2 border-line bg-white transition-all duration-300 hover:border-primary/40 hover:shadow-2xl">
              {/* City Image with Overlay */}
              <div className="relative h-48 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent z-10" />
                <img
                  src={city.image}
                  alt={city.name}
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* City Name & Badge */}
                <div className="absolute bottom-0 left-0 right-0 z-20 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-white">
                        {city.name}
                      </h3>
                      <p className="mt-1 text-sm text-white/90">
                        {city.deliveries} deliveries
                      </p>
                    </div>
                    {city.popular && (
                      <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
                        Popular
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Areas List */}
              <div className="p-6">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                  Key Service Areas
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {city.areas.map((area) => (
                    <div key={area} className="flex items-center gap-2">
                      <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sage">
                        <Check size={12} strokeWidth={3} className="text-primary" />
                      </div>
                      <span className="text-sm text-ink">{area}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary/5 px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-white">
                  View all areas
                  <ArrowRight size={16} strokeWidth={2} />
                </button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Expansion Message */}
      <Reveal delay={400}>
        <div className="mt-10 rounded-2xl border-2 border-dashed border-primary/30 bg-gradient-to-r from-primary/5 to-sage/10 p-8 text-center">
          <MapPin size={40} className="mx-auto mb-4 text-primary" />
          <h3 className="font-display text-xl font-semibold text-ink md:text-2xl">
            Don't see your location?
          </h3>
          <p className="mt-2 text-sm text-muted">
            We're expanding to more cities soon! Enter your pincode to get notified.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <input
              type="text"
              placeholder="Enter your pincode"
              className="h-12 w-full max-w-xs rounded-lg border-2 border-line px-4 text-sm focus:border-primary focus:outline-none sm:w-64"
            />
            <button className="w-full rounded-lg bg-primary px-6 py-3 font-medium text-white transition-all hover:-translate-y-0.5 hover:shadow-lg sm:w-auto">
              Notify Me
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
