import Reveal from "../../common/Reveal";

const badges = [
  { 
    value: "10,000+", 
    label: "Happy Customers",
  },
  { 
    value: "4.8/5", 
    label: "Average Rating",
  },
  { 
    value: "500+", 
    label: "Products",
  },
  { 
    value: "3 Cities", 
    label: "Locations",
  },
];

export default function TrustBadges() {
  return (
    <section className="bg-sage/30 py-12">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {badges.map(({ value, label }, i) => (
            <Reveal key={label} delay={i * 80}>
              <div className="text-center">
                <p className="font-display text-4xl font-bold text-primary md:text-5xl">
                  {value}
                </p>
                <p className="mt-2 text-sm font-medium text-muted">
                  {label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
