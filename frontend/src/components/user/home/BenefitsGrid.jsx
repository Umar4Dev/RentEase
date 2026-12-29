import costImage from "../../../assets/benefit-cost.jpg";
import plansImage from "../../../assets/benefit-plans.jpg";
import repairImage from "../../../assets/benefit-repair.jpg";
import moveImage from "../../../assets/benefit-move.jpg";

const benefits = [
  { title: "Low upfront cost", text: "Pay monthly instead of buying outright.", image: costImage },
  { title: "Flexible plans", text: "Choose a tenure that matches your stay.", image: plansImage },
  { title: "Maintenance support", text: "Raise a request when something needs fixing.", image: repairImage },
  { title: "Easy relocation", text: "Schedule a pickup when it is time to move.", image: moveImage },
];

export default function BenefitsGrid() {
  return (
    <section aria-labelledby="benefits-title" className="rounded-3xl bg-[#F5E8DC] px-5 py-10 sm:px-8 lg:py-14">
      <h2 id="benefits-title" className="font-display text-2xl font-semibold text-ink sm:text-3xl">
        Why rent with <span className="text-primary">RentEase</span> 
      </h2>
      <p className="mt-2 text-sm text-muted">Flexible living for students and professionals</p>

      <ul className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((item) => (
          <li key={item.title} className="group">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-canvas">
              <img
                src={item.image}
                alt=""
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="mt-4 text-base font-semibold text-ink">{item.title}</h3>
            <p className="mt-1 text-sm leading-6 text-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}