import { Star, Quote } from "lucide-react";
import Reveal from "../../common/Reveal";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Software Engineer",
    location: "Mumbai",
    rating: 5,
    text: "Perfect for my PG room! Quality furniture, hassle-free delivery, and the deposit was refunded on time.",
    avatar: "PS",
  },
  {
    name: "Rahul Verma",
    role: "MBA Student",
    location: "Pune",
    rating: 5,
    text: "Needed furniture for 6 months during my internship. RentEase made it super easy and affordable!",
    avatar: "RV",
  },
  {
    name: "Anjali Reddy",
    role: "Marketing Manager",
    location: "Bengaluru",
    rating: 5,
    text: "Best decision for my new apartment. Great products, transparent pricing, excellent support.",
    avatar: "AR",
  },
];

export default function Testimonials() {
  return (
    <section className="rounded-2xl bg-gradient-to-br from-sage/20 via-white to-primary/5 p-8 md:p-12">
      <div className="mb-10 text-center">
        <Reveal>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
            <Quote size={16} className="text-primary" />
            <span className="text-sm font-medium text-primary">Testimonials</span>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
            What our customers say
          </h2>
        </Reveal>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((testimonial, i) => (
          <Reveal key={testimonial.name} delay={i * 100}>
            <div className="relative overflow-hidden rounded-xl border-2 border-white bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              {/* Quote Mark */}
              <Quote size={40} strokeWidth={1} className="absolute -right-2 -top-2 text-sage opacity-50" />

              <div className="relative z-10">
                {/* Stars */}
                <div className="mb-4 flex gap-0.5">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      strokeWidth={0}
                      fill="currentColor"
                      className="text-primary"
                    />
                  ))}
                </div>

                {/* Testimonial */}
                <p className="mb-6 text-sm leading-relaxed text-ink">
                  "{testimonial.text}"
                </p>

                {/* Customer Info */}
                <div className="flex items-center gap-3 border-t border-line pt-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-hover font-display text-sm font-semibold text-white shadow-md">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-muted">
                      {testimonial.role} · {testimonial.location}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
