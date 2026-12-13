
import { useState } from "react";
import { Link } from "react-router-dom";
import { products } from "../../../src/data/products";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Share2,
  Star,
  Truck,
  CalendarDays,
  Package,
  ShieldCheck,
  Ruler,
  Clock3,
} from "lucide-react";

export default function ProductDetails() {
  const product = products[0];

  const [selectedImage, setSelectedImage] = useState(0);
  const [duration, setDuration] = useState(6);
  const [wishlist, setWishlist] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-8">
        <div className="rounded-xl border border-line bg-white p-8 text-center">
          <h1 className="text-2xl font-medium text-ink">
            Product not found
          </h1>
          <Link to="/shop" className="mt-4 inline-block text-sm text-primary">
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length
    ? product.images
    : [product.image];

  const rentalDurations = [3, 6, 9, 12];

  const monthlyRent = product.price;
  const deposit = product.deposit;

  const totalRental = monthlyRent * duration;
  const initialPayment = monthlyRent + deposit;

  return (
    <div className="min-h-screen bg-canvas">

      <div className="mx-auto max-w-[1300px] px-4 py-6 sm:px-6 lg:px-8">

        {/* Navigation */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink transition hover:text-primary"
          >
            <ArrowLeft size={17} />
            Back to collection
          </Link>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setWishlist(!wishlist)}
              aria-label="Toggle wishlist"
              className="text-ink transition hover:text-primary"
            >
              <Heart
                size={19}
                fill={wishlist ? "currentColor" : "none"}
              />
            </button>

            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: product.name,
                    text: product.description,
                  });
                } else {
                  navigator.clipboard?.writeText(window.location.href);
                }
              }}
              aria-label="Share product"
              className="text-ink transition hover:text-primary"
            >
              <Share2 size={19} />
            </button>
          </div>
        </div>

        {/* Product Main Section */}
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">

          {/* Product Gallery */}
          <div className="space-y-3">

            <div className="relative overflow-hidden rounded-2xl bg-sage">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-[1.025]"
              />

              <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-primary backdrop-blur">
                {product.inStock ? "Available for rent" : "Limited availability"}
              </div>

              <div className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-1.5 text-xs text-ink backdrop-blur">
                {selectedImage + 1} / {images.length}
              </div>
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-3">
              {images.slice(0, 4).map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`overflow-hidden rounded-lg border-2 transition ${selectedImage === index
                      ? "border-primary"
                      : "border-transparent"
                    }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${index + 1}`}
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Short Product Description */}
            <div className="hidden rounded-xl bg-white p-5 lg:block">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                Designed for everyday living
              </p>
              <p className="text-sm leading-7 text-muted">
                {product.description}
              </p>
            </div>
          </div>

          {/* Product Information */}
          <div className="flex flex-col">

            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              {product.categoryLabel} / RENTEASE COLLECTION
            </p>

            <h1 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
              {product.name}
            </h1>

            {/* Reviews */}
            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center gap-0.5 text-accent">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={14}
                    fill="currentColor"
                    strokeWidth={1}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-ink">
                4.8
              </span>
              <span className="text-xs text-muted">
                (Customer reviews)
              </span>
            </div>

            {/* Price */}
            <div className="mt-6 border-y border-line py-5">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold tracking-tight text-primary">
                  ₹{monthlyRent.toLocaleString("en-IN")}
                </span>
                <span className="text-sm text-muted">/ month</span>
              </div>

              <p className="mt-1 text-xs text-muted">
                Security deposit: ₹{deposit.toLocaleString("en-IN")}
              </p>
            </div>

            {/* Rental Duration */}
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">
                  Choose rental duration
                </h2>
                <span className="text-xs text-muted">
                  Flexible plans
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {rentalDurations.map((month) => (
                  <button
                    key={month}
                    onClick={() => setDuration(month)}
                    className={`rounded-lg border py-3 text-sm font-medium transition ${duration === month
                        ? "border-primary bg-primary text-white"
                        : "border-line bg-white text-ink hover:border-primary"
                      }`}
                  >
                    {month} mo
                  </button>
                ))}
              </div>
            </div>

            {/* Rental Summary */}
            <div className="mt-5 rounded-xl bg-white p-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Monthly rental</span>
                <span className="font-medium text-ink">
                  ₹{monthlyRent.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-muted">
                  Rental for {duration} months
                </span>
                <span className="font-medium text-ink">
                  ₹{totalRental.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-muted">Security deposit</span>
                <span className="font-medium text-ink">
                  ₹{deposit.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="my-4 border-t border-line" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Initial payment
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    First month's rent + deposit
                  </p>
                </div>

                <span className="text-xl font-semibold text-primary">
                  ₹{initialPayment.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 flex gap-3">
              <button
                className="flex-1 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Add to Rental Cart
              </button>

              <button
                onClick={() => setWishlist(!wishlist)}
                className="rounded-lg border border-line bg-white px-4 text-ink transition hover:border-primary"
                aria-label="Add to wishlist"
              >
                <Heart
                  size={19}
                  fill={wishlist ? "currentColor" : "none"}
                />
              </button>
            </div>

            {/* Rental Benefits */}
            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5">
              <div className="space-y-2">
                <Truck size={19} className="text-primary" />
                <p className="text-xs font-medium text-ink">
                  Delivery
                </p>
                <p className="text-[11px] text-muted">
                  Scheduled
                </p>
              </div>

              <div className="space-y-2">
                <CalendarDays size={19} className="text-primary" />
                <p className="text-xs font-medium text-ink">
                  Flexible
                </p>
                <p className="text-[11px] text-muted">
                  Rental plans
                </p>
              </div>

              <div className="space-y-2">
                <Package size={19} className="text-primary" />
                <p className="text-xs font-medium text-ink">
                  Pickup
                </p>
                <p className="text-[11px] text-muted">
                  Scheduled
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Specifications */}
        <section className="mt-12 border-t border-line pt-8">
          <div className="mb-5 flex items-center gap-2">
            <Ruler size={19} className="text-primary" />
            <h2 className="text-lg font-semibold text-ink">
              Product specifications
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg bg-white p-4">
              <p className="text-xs text-muted">Category</p>
              <p className="mt-1 text-sm font-medium text-ink">
                {product.categoryLabel}
              </p>
            </div>

            <div className="rounded-lg bg-white p-4">
              <p className="text-xs text-muted">Location</p>
              <p className="mt-1 text-sm font-medium text-ink">
                {product.city}
              </p>
            </div>

            <div className="rounded-lg bg-white p-4">
              <p className="text-xs text-muted">Rental tenure</p>
              <p className="mt-1 text-sm font-medium text-ink">
                {duration} months selected
              </p>
            </div>
          </div>
        </section>

        
      </div>
    </div>
  );
}
