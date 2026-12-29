import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowRight, ArrowUp, Bed, ImageOff,
  Lamp, Refrigerator, Sofa, Tv, WashingMachine,
} from "lucide-react";
import { categoriesApi } from "../../../api/modules/categories";
import { getCategorySlug } from "./categoryIcons";
import roommatesImage from "../../../assets/roommates.jpg";

const LIMIT = 12;
const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3";

const DECOR = [
  [Sofa, "left-[2%] top-24 -rotate-12"],
  [Lamp, "right-[3%] top-20 rotate-12"],
  [Refrigerator, "left-[3%] bottom-10 rotate-6"],
  [Bed, "right-[2%] top-1/2 -rotate-6"],
  [Tv, "right-[12%] bottom-4 rotate-6"],
  [WashingMachine, "left-[28%] bottom-3 -rotate-12"],
];

function Decoration() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-12 w-full sm:h-20"
      >
        <path
          d="M0 0H1440V30C1140 110 900 0 600 35C360 65 160 80 0 45Z"
          fill="var(--color-canvas)"
        />
      </svg>
      {DECOR.map(([Icon, position]) => (
        <Icon
          key={position}
          size={52}
          strokeWidth={1}
          className={`absolute text-primary/25 ${position}`}
        />
      ))}
    </div>
  );
}

function CategoryCard({ category }) {
  const image = category.image || category.imageUrl || "";
  const [failedImage, setFailedImage] = useState("");
  const hasImage = Boolean(image) && image !== failedImage;

  return (
    <Link
      to={`/shop?category=${encodeURIComponent(getCategorySlug(category))}`}
      className="group flex h-[76px] items-center gap-3 rounded-xl border-b-2 border-transparent bg-surface px-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transform-none"
    >
      <span className="flex size-12 shrink-0 items-center justify-center">
        {hasImage ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={() => setFailedImage(image)}
            className="size-full object-contain transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none"
          />
        ) : (
          <ImageOff size={22} strokeWidth={1.4} className="text-accent" aria-hidden="true" />
        )}
      </span>
      <span className="line-clamp-2 min-w-0 flex-1 text-xs font-medium leading-4 text-ink">
        {category.name}
      </span>
      <ArrowRight
        size={14}
        aria-hidden="true"
        className="hidden shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:block"
      />
    </Link>
  );
}

export default function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let active = true;

    categoriesApi
      .list()
      .then((data) => {
        if (active) setCategories(data.categories || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
            "Unable to load product categories.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const allCategories = categories.filter((category) => category.isActive !== false);
  const visible = expanded ? allCategories : allCategories.slice(0, LIMIT);
  const Arrow = expanded ? ArrowUp : ArrowDown;

  return (
    <section
      id="categories"
      aria-labelledby="category-section-title"
      className="relative isolate mx-[calc(50%-50vw)] w-screen bg-sage pb-14 pt-24"
    >
      <Decoration />

      <div className="mx-auto max-w-6xl px-4">
        <h2
          id="category-section-title"
          className="mb-8 text-center font-display text-2xl font-semibold text-ink"
        >
          Explore <span className="text-primary-hover">our Top Categories</span>
        </h2>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
          {/* text and arch photo, no box */}
          <div className="flex h-[340px] flex-col lg:sticky lg:top-24">
            <h3 className="font-display text-xl font-semibold leading-snug text-ink">
              Set up your home, together.
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Furniture and appliances for as long as you stay.
            </p>

            <div className="relative mx-3 mt-5 min-h-0 flex-1">
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-y-2 translate-x-3 rounded-b-2xl rounded-t-full border border-primary"
              />
              <img
                src={roommatesImage}
                alt="Flatmates relaxing at home"
                loading="lazy"
                className="relative size-full rounded-b-2xl rounded-t-full object-cover"
              />
            </div>

            <Link
              to="/shop"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-ink hover:text-primary-hover"
            >
              Browse all
              <ArrowRight size={14} className="text-primary" aria-hidden="true" />
            </Link>
          </div>

          <div className="min-w-0">
            {error ? (
              <p role="alert" className="text-sm text-red-700">{error}</p>
            ) : isLoading ? (
              <div className={GRID}>
                {Array.from({ length: LIMIT }, (_, index) => (
                  <div key={index} className="h-[76px] animate-pulse rounded-xl bg-surface" />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <p className="text-sm text-muted">No categories available right now.</p>
            ) : (
              <ul className={GRID}>
                {visible.map((category) => (
                  <li key={category._id} className="min-w-0">
                    <CategoryCard category={category} />
                  </li>
                ))}
              </ul>
            )}

            {allCategories.length > LIMIT && !error && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
                className="mx-auto mt-5 flex items-center gap-2 text-sm font-semibold text-ink hover:text-primary-hover"
              >
                {expanded ? "View fewer categories" : "View more categories"}
                <Arrow size={15} className="text-primary" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}