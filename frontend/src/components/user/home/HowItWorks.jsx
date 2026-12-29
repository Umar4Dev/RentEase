import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, RefreshCw, Sofa, Truck } from "lucide-react";
import Reveal from "../../common/Reveal";

const steps = [
  {
    Icon: Sofa,
    title: "Choose a product",
    description: "Find furniture or appliances that fit your home.",
  },
  {
    Icon: CalendarDays,
    title: "Pick a tenure",
    description: "Select the monthly plan that suits your stay.",
  },
  {
    Icon: Truck,
    title: "Schedule delivery",
    description: "Choose your delivery date and location.",
  },
  {
    Icon: RefreshCw,
    title: "Return or extend",
    description: "Book a pickup or continue your rental.",
  },
];

export default function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-title"
      className="rounded-3xl bg-[#F5E8DC] px-5 py-10 sm:px-8 lg:py-14"
    >
      <Reveal>
        <div className="mb-10 text-center">
          <h2
            id="how-it-works-title"
            className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            How it works
          </h2>
          <p className="mt-2 text-sm text-muted">
            From choosing to returning, in four simple steps
          </p>
        </div>
      </Reveal>

      <ol className="mx-auto grid max-w-6xl lg:grid-cols-4">
        {steps.map(({ Icon, title, description }, index) => (
          <li key={title} className="group relative pb-8 last:pb-0 lg:pb-0">
            {/* connector: vertical on mobile, horizontal on desktop */}
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute bottom-2 left-7 top-16 w-px bg-primary/30 lg:bottom-auto lg:left-[calc(50%+2.5rem)] lg:top-7 lg:h-px lg:w-[calc(100%-5rem)]"
              />
            )}

            <Reveal delay={index * 100}>
              <div className="flex gap-4 lg:flex-col lg:items-center lg:px-4 lg:text-center">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-canvas text-primary shadow-md ring-1 ring-primary/15 transition duration-300 group-hover:bg-primary group-hover:text-white">
                  <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-ink">{title}</h3>
                  <p className="mx-auto mt-1 max-w-[220px] text-sm leading-6 text-muted">
                    {description}
                  </p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <div className="mt-10 text-center">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          Start renting
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}