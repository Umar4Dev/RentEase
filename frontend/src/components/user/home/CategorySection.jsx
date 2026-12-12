import { Link } from "react-router-dom";
import Reveal from "../../common/Reveal";

const categories = [
  {
    id: "bed",
    name: "Beds",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&q=80",
    count: "45+",
    featured: true,
  },
  {
    id: "sofa",
    name: "Sofas",
    image: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&q=80",
    count: "38+",
  },
  {
    id: "table",
    name: "Tables",
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80",
    count: "32+",
  },
  {
    id: "fridge",
    name: "Refrigerators",
    image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=600&q=80",
    count: "28+",
    featured: true,
  },
  {
    id: "washing-machine",
    name: "Washing Machines",
    image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=600&q=80",
    count: "24+",
  },
  {
    id: "tv",
    name: "Televisions",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&q=80",
    count: "36+",
  },
  {
    id: "wardrobe",
    name: "Wardrobes",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    count: "22+",
  },
  {
    id: "chair",
    name: "Chairs",
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=600&q=80",
    count: "41+",
  },
  {
    id: "microwave",
    name: "Microwaves",
    image: "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=600&q=80",
    count: "18+",
  },
];

export default function CategorySection() {
  return (
    <section id="categories">
      {/* Header */}
      <div className="mb-8 text-center">
        <Reveal>
          <h2 className="font-display text-4xl font-bold text-ink">
            Browse by category
          </h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-2 text-muted">
            Find everything you need for your home
          </p>
        </Reveal>
      </div>

      {/* Masonry Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
        {categories.map((category, idx) => (
          <Reveal 
            key={category.id} 
            delay={160 + idx * 50}
            className={category.featured ? "md:col-span-2 md:row-span-2" : ""}
          >
            <Link
              to={`/shop?category=${category.id}`}
              className="group block h-full overflow-hidden rounded-2xl bg-white shadow-sm transition-all hover:shadow-md"
            >
              {/* Image */}
              <div className={`relative overflow-hidden bg-sage/10 ${category.featured ? "aspect-[4/3]" : "aspect-square"}`}>
                <img
                  src={category.image}
                  alt={category.name}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                
                {/* Content Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <span className="mb-1 inline-block rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                    {category.count} items
                  </span>
                  <h3 className={`font-semibold text-white ${category.featured ? "text-2xl" : "text-lg"}`}>
                    {category.name}
                  </h3>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>

      {/* View All */}
      <Reveal delay={800}>
        <div className="mt-8 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover"
          >
            View All Products
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
