import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const benefits = [
  {
    title: "Free Delivery & Setup",
    description: "Professional delivery, assembly, and installation at no extra cost across all locations.",
    stat: "2-day delivery",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80",
  },
  {
    title: "100% Deposit Return",
    description: "Your full security deposit back when you return items in good condition - guaranteed.",
    stat: "No questions asked",
    image: "https://images.unsplash.com/photo-1554224311-beee415c201f?w=1920&q=80",
  },
  {
    title: "Free Maintenance",
    description: "Complete repairs and servicing included throughout your rental period at zero cost.",
    stat: "24-hour response",
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1920&q=80",
  },
  {
    title: "Easy Extensions",
    description: "Extend your rental with one click - no paperwork, instant approval, same great rate.",
    stat: "Instant approval",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&q=80",
  },
  {
    title: "Flexible Tenure",
    description: "Choose 3, 6, or 12-month plans that adapt to your lifestyle and moving schedule.",
    stat: "Your timeline",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80",
  },
  {
    title: "Quality Assured",
    description: "Every product cleaned, sanitized, and quality-checked before delivery to your home.",
    stat: "Verified quality",
    image: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=1920&q=80",
  },
];

export default function BenefitsGrid() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % benefits.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + benefits.length) % benefits.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % benefits.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  return (
    <section className="-mx-4 overflow-hidden md:-mx-6">
      {/* Header */}
      <div className="mb-8 px-4 text-center md:px-6">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
          <span className="text-sm font-semibold text-primary">Why Choose Us</span>
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
          Why rent with RentEase
        </h2>
        <p className="mt-3 text-base text-muted">
          More than rentals - your partner in flexible living
        </p>
      </div>

      {/* Full-Width Carousel */}
      <div className="relative">
        <div className="relative overflow-hidden">
          {/* Slides */}
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {benefits.map((benefit) => (
              <div key={benefit.title} className="w-full flex-shrink-0">
                <div className="relative h-[400px] overflow-hidden">
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img
                      src={benefit.image}
                      alt={benefit.title}
                      className="size-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/40" />
                  </div>

                  {/* Content */}
                  <div className="relative z-10 mx-auto flex h-full max-w-[1280px] items-center px-6 md:px-12">
                    <div className="max-w-2xl">
                      {/* Badge */}
                      <div className="mb-4 inline-flex items-center gap-3 rounded-full bg-white/10 px-5 py-2 backdrop-blur-md">
                        <span className="size-2 rounded-full bg-accent" />
                        <span className="text-sm font-semibold text-white">
                          {benefit.stat}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="mb-4 font-display text-4xl font-bold leading-tight text-white md:text-5xl">
                        {benefit.title}
                      </h3>

                      {/* Description */}
                      <p className="text-lg leading-relaxed text-white/90 md:text-xl">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 z-20 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-xl backdrop-blur-sm transition-all hover:bg-white md:left-8 md:size-14"
            aria-label="Previous slide"
          >
            <ChevronLeft size={24} className="text-primary" strokeWidth={2.5} />
          </button>

          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 z-20 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-xl backdrop-blur-sm transition-all hover:bg-white md:right-8 md:size-14"
            aria-label="Next slide"
          >
            <ChevronRight size={24} className="text-primary" strokeWidth={2.5} />
          </button>

          {/* Dots Indicator */}
          <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {benefits.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "w-8 bg-white"
                    : "w-2 bg-white/50 hover:bg-white/75"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
