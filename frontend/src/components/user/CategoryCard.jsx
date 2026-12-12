import { Link } from "react-router-dom";
import { BedDouble, Sofa, LampDesk, Refrigerator, WashingMachine, Tv } from "lucide-react";
import { formatINR } from "../../data/products";

const icons = {
  bed: BedDouble,
  sofa: Sofa,
  table: LampDesk,
  fridge: Refrigerator,
  washer: WashingMachine,
  tv: Tv,
};

export default function CategoryCard({ category }) {
  const Icon = icons[category.icon] ?? Sofa;
  return (
    <Link
      to={`/shop?category=${category.slug}`}
      className="group flex h-full flex-col gap-1 rounded-xl border border-line bg-white p-[13px] transition duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-sm md:gap-2 md:p-[17px]"
    >
      <Icon
        strokeWidth={1.5}
        className="size-5 text-primary transition-transform duration-300 group-hover:scale-110 md:size-6"
      />
      <span className="text-base font-semibold text-ink">
        <span className="md:hidden">{category.shortName ?? category.name}</span>
        <span className="hidden md:inline">{category.name}</span>
      </span>
      <span className="hidden text-xs text-muted md:block">From {formatINR(category.from)}/mo</span>
    </Link>
  );
}