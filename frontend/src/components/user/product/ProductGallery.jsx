import { useState } from "react";
import { Sofa } from "lucide-react";
import Reveal from "../../../components/common/Reveal";
import { categoryIcons } from "../categoryIcons";

// Photos: product.images = ["/images/sofa-1.jpg", ...] (same order as product.gallery)
function Pane({ product, index, small = false }) {
  const Icon = categoryIcons[product.category] ?? Sofa;
  const src = product.images?.[index];
  const label = `${product.name} ${product.gallery[index]}`;

  if (src) return <img src={src} alt={label} className="aspect-[4/3] size-full object-cover" />;

  return (
    <div
      role="img"
      aria-label={label}
      className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-sage/40 text-primary/50"
    >
      <Icon size={small ? 28 : 64} strokeWidth={1.1} />
      {!small && <span className="text-xs text-primary/60">{product.gallery[index]}</span>}
    </div>
  );
}

export default function ProductGallery({ product, className = "" }) {
  const [active, setActive] = useState(0);

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <div className="overflow-hidden rounded-xl border border-line bg-white p-px">
        {/* key => the picture fades in again each time you pick a new thumbnail */}
        <Reveal key={active} from="scale-[0.98]">
          <Pane product={product} index={active} />
        </Reveal>
      </div>

      {/* Thumbnails: desktop only, like Figma */}
      <div className="hidden gap-4 md:flex">
        {product.gallery.map((name, i) => (
          <button
            key={name}
            type="button"
            onClick={() => setActive(i)}
            aria-label={name}
            aria-pressed={active === i}
            className={`flex-1 overflow-hidden rounded-xl bg-white transition duration-200 hover:-translate-y-0.5 ${
              active === i ? "border-2 border-primary p-0.5" : "border border-line p-px hover:border-primary/50"
            }`}
          >
            <Pane product={product} index={i} small />
          </button>
        ))}
      </div>
    </div>
  );
}
