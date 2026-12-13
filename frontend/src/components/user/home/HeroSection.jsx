import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function HeroSection() {
  const [scrollY, setScrollY] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const heroRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const scrollProgress = Math.max(0, Math.min(1, 1 - (rect.bottom / window.innerHeight)));
        setScrollY(scrollProgress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section 
      ref={heroRef}
      className="relative min-h-[90vh] overflow-hidden bg-[#FDFCFA]"
    >
      {/* Lightweight paper grain texture - optimized */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Main Grid Container */}
      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-0 px-4 py-16 lg:grid-cols-12 lg:px-12 lg:py-20">
        
        {/* Left Column - Typography & CTA */}
        <div 
          className="relative z-20 flex flex-col justify-center lg:col-span-5 lg:pr-12"
          style={{
            opacity: 1 - scrollY * 0.3,
            transform: `translateY(${scrollY * -30}px)`,
            willChange: 'transform, opacity',
          }}
        >
          
          {/* Issue Label */}
          <div className="mb-8 animate-[fadeInUp_0.6s_ease-out] opacity-0 [animation-delay:0.1s] [animation-fill-mode:forwards]">
            <div className="inline-flex items-center gap-3 border-b-2 border-[#414B32] pb-2">
              <div className="size-1.5 rounded-full bg-[#414B32]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#77776D]">
                Mumbai · Pune · Bengaluru
              </span>
            </div>
          </div>

          {/* Headline */}
          <h1 className="relative mb-8 font-display text-[clamp(2.5rem,10vw,6rem)] font-bold leading-[0.9] tracking-tight text-[#252820]">
            <span className="block animate-[fadeInUp_0.6s_ease-out] opacity-0 [animation-delay:0.2s] [animation-fill-mode:forwards]">
              Rent
            </span>
            <span className="block animate-[fadeInUp_0.6s_ease-out] italic text-[#414B32] opacity-0 [animation-delay:0.3s] [animation-fill-mode:forwards]">
              Premium
            </span>
            <span className="block animate-[fadeInUp_0.6s_ease-out] opacity-0 [animation-delay:0.4s] [animation-fill-mode:forwards]">
              Furniture
            </span>
            
            <div className="mt-4 h-1 w-24 animate-[expandWidth_0.6s_ease-out] bg-[#414B32] opacity-0 [animation-delay:0.5s] [animation-fill-mode:forwards]" />
          </h1>

          {/* Subheadline */}
          <p className="mb-10 max-w-md animate-[fadeInUp_0.6s_ease-out] text-base leading-relaxed text-[#77776D] opacity-0 [animation-delay:0.6s] [animation-fill-mode:forwards] lg:text-lg">
            Curated furniture & appliances for modern living. 
            <span className="font-medium text-[#252820]"> Monthly rentals</span> from 3-12 months.
          </p>

          {/* CTA Buttons */}
          <div className="mb-12 flex animate-[fadeInUp_0.6s_ease-out] flex-col gap-4 opacity-0 [animation-delay:0.7s] [animation-fill-mode:forwards] sm:flex-row sm:items-center">
            <Link
              to="/shop"
              className="group relative overflow-hidden border-2 border-[#414B32] bg-[#414B32] px-8 py-4 font-semibold text-white transition-all"
            >
              <span className="relative z-10 flex items-center gap-3">
                <span>Browse Collection</span>
                <ArrowRight size={18} className="transition-transform group-active:translate-x-1" />
              </span>
              <div className="absolute inset-0 -translate-x-full bg-[#252820] transition-transform duration-300 group-active:translate-x-0" />
            </Link>
            
            <a
              href="#how-it-works"
              className="group inline-flex items-center gap-2 font-medium text-[#414B32] transition-all"
            >
              <span>How it works</span>
              <ArrowRight size={16} className="transition-transform group-active:translate-x-1" />
            </a>
          </div>

          {/* Stats */}
          <div className="grid animate-[fadeInUp_0.6s_ease-out] grid-cols-3 gap-6 border-t border-[#E6E2D8] pt-8 opacity-0 [animation-delay:0.8s] [animation-fill-mode:forwards]">
            <div>
              <div className="font-display text-3xl font-bold text-[#414B32] lg:text-4xl">500+</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[#77776D]">Products</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#414B32] lg:text-4xl">10k+</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[#77776D]">Customers</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#414B32] lg:text-4xl">4.8★</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[#77776D]">Rating</div>
            </div>
          </div>
        </div>

        {/* Right Column - Optimized Image Grid */}
        <div className="relative mt-12 lg:col-span-7 lg:mt-0">
          
          {/* Large Hero Image - Optimized */}
          <div 
            className="relative z-10 animate-[fadeIn_0.8s_ease-out] overflow-hidden bg-[#E0DED0] opacity-0 shadow-2xl [animation-delay:0.4s] [animation-fill-mode:forwards]
                       aspect-[4/5] lg:absolute lg:right-0 lg:top-0 lg:h-[70%] lg:w-[70%]"
            style={{
              transform: `translateY(${scrollY * 20}px)`,
              willChange: 'transform',
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&q=75"
              alt="Modern premium sofa"
              className="size-full object-cover"
              loading="eager"
              decoding="async"
              fetchpriority="high"
              width="800"
              height="1000"
            />
            
            <div className="absolute bottom-6 left-6 animate-[fadeInUp_0.4s_ease-out] border border-white/20 bg-white/95 px-5 py-3 opacity-0 backdrop-blur-sm [animation-delay:0.9s] [animation-fill-mode:forwards]">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#414B32]">Sofas</span>
              <div className="mt-1 text-[10px] text-[#77776D]">From ₹1,999/mo</div>
            </div>

            <div className="absolute right-0 top-0 h-24 w-24 border-r-2 border-t-2 border-white/30" />
          </div>

          {/* Medium Image - Lazy loaded */}
          <div 
            className="relative z-20 mt-6 animate-[fadeIn_0.8s_ease-out] overflow-hidden bg-[#E0DED0] opacity-0 shadow-xl [animation-delay:0.6s] [animation-fill-mode:forwards]
                       aspect-square w-full sm:w-[60%] lg:absolute lg:bottom-[8%] lg:left-0 lg:mt-0 lg:w-[45%]"
            style={{
              transform: `translateY(${scrollY * -15}px)`,
              willChange: 'transform',
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&auto=format&q=75"
              alt="Bedroom furniture"
              className="size-full object-cover"
              loading="lazy"
              decoding="async"
              width="600"
              height="600"
            />
            
            <div className="absolute right-4 top-4 animate-[fadeIn_0.4s_ease-out] bg-[#414B32] px-4 py-2.5 opacity-0 shadow-lg [animation-delay:1s] [animation-fill-mode:forwards]">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-white">Beds</span>
            </div>
          </div>

          {/* Small Accent Image - Lazy loaded */}
          <div 
            className="absolute right-4 top-8 z-30 hidden animate-[fadeIn_0.8s_ease-out] overflow-hidden bg-[#E0DED0] opacity-0 shadow-2xl [animation-delay:0.8s] [animation-fill-mode:forwards] sm:block
                       aspect-[3/4] w-[35%] lg:w-[28%]"
            style={{
              transform: `translateY(${scrollY * 30}px)`,
              willChange: 'transform',
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&auto=format&q=75"
              alt="Kitchen appliances"
              className="size-full object-cover"
              loading="lazy"
              decoding="async"
              width="400"
              height="533"
            />
            
            <div className="absolute bottom-6 right-4 animate-[fadeIn_0.4s_ease-out] bg-white px-3 py-6 opacity-0 shadow-md [animation-delay:1.1s] [animation-fill-mode:forwards]">
              <span className="block origin-center rotate-90 whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.2em] text-[#414B32]">
                Appliances
              </span>
            </div>
          </div>

          {/* Decorative R - Optimized */}
          <div 
            className="pointer-events-none absolute -bottom-12 -right-12 z-0 hidden opacity-[0.03] lg:block"
            style={{
              transform: `translateY(${scrollY * -40}px) rotate(${scrollY * 5}deg)`,
              willChange: 'transform',
            }}
          >
            <span className="font-display text-[16rem] font-bold leading-none text-[#414B32]" aria-hidden="true">R</span>
          </div>
        </div>
      </div>

      {/* Bottom Border */}
      <div className="absolute bottom-0 left-0 right-0">
        <div className="h-px bg-gradient-to-r from-transparent via-[#E6E2D8] to-transparent" />
        <div className="mx-auto max-w-[1400px] px-4 py-4 lg:px-12">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#77776D]">
            <span>Issue 01</span>
            <span>2026 Collection</span>
          </div>
        </div>
      </div>
    </section>
  );
}

      {/* Main Grid Container */}
      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-0 px-4 py-16 lg:grid-cols-12 lg:px-12 lg:py-20">
        
        {/* Left Column - Typography & CTA */}
        <div 
          className="relative z-20 flex flex-col justify-center lg:col-span-5 lg:pr-12"
          style={{
            opacity: 1 - scrollY * 0.3,
            transform: `translateY(${scrollY * -30}px)`,
          }}
        >
          
          {/* Issue Label - Magazine Style */}
          <div className="mb-8 animate-[fadeInUp_0.6s_ease-out] opacity-0 [animation-delay:0.2s] [animation-fill-mode:forwards]">
            <div className="inline-flex items-center gap-3 border-b-2 border-[#414B32] pb-2">
              <div className="size-1.5 rounded-full bg-[#414B32]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#77776D]">
                Mumbai · Pune · Bengaluru
              </span>
            </div>
          </div>

          {/* Oversized Editorial Headline */}
          <h1 className="relative mb-8 font-display text-[clamp(2.5rem,10vw,6rem)] font-bold leading-[0.9] tracking-tight text-[#252820]">
            <span className="block animate-[fadeInUp_0.8s_ease-out] opacity-0 [animation-delay:0.4s] [animation-fill-mode:forwards]">
              Rent
            </span>
            <span className="block animate-[fadeInUp_0.8s_ease-out] italic text-[#414B32] opacity-0 [animation-delay:0.6s] [animation-fill-mode:forwards]">
              Premium
            </span>
            <span className="block animate-[fadeInUp_0.8s_ease-out] opacity-0 [animation-delay:0.8s] [animation-fill-mode:forwards]">
              Furniture
            </span>
            
            {/* Decorative underline */}
            <div className="mt-4 h-1 w-24 animate-[expandWidth_0.8s_ease-out] bg-[#414B32] opacity-0 [animation-delay:1s] [animation-fill-mode:forwards]" />
          </h1>

          {/* Subheadline */}
          <p className="mb-10 max-w-md animate-[fadeInUp_0.8s_ease-out] text-base leading-relaxed text-[#77776D] opacity-0 [animation-delay:1.2s] [animation-fill-mode:forwards] lg:text-lg">
            Curated furniture & appliances for modern living. 
            <span className="font-medium text-[#252820]"> Monthly rentals</span> from 3-12 months.
          </p>

          {/* Editorial-style CTA */}
          <div className="mb-12 flex animate-[fadeInUp_0.8s_ease-out] flex-col gap-4 opacity-0 [animation-delay:1.4s] [animation-fill-mode:forwards] sm:flex-row sm:items-center">
            <Link
              to="/shop"
              className="group relative overflow-hidden border-2 border-[#414B32] bg-[#414B32] px-8 py-4 font-semibold text-white transition-all"
            >
              <span className="relative z-10 flex items-center gap-3">
                <span>Browse Collection</span>
                <ArrowRight size={18} className="transition-transform group-active:translate-x-1" />
              </span>
              <div className="absolute inset-0 -translate-x-full bg-[#252820] transition-transform group-active:translate-x-0" />
            </Link>
            
            <a
              href="#how-it-works"
              className="group inline-flex items-center gap-2 font-medium text-[#414B32] transition-all"
            >
              <span>How it works</span>
              <ArrowRight size={16} className="transition-transform group-active:translate-x-1" />
            </a>
          </div>

          {/* Stats - Editorial Numbers */}
          <div className="grid animate-[fadeInUp_0.8s_ease-out] grid-cols-3 gap-6 border-t border-[#E6E2D8] pt-8 opacity-0 [animation-delay:1.6s] [animation-fill-mode:forwards]">
            <div>
              <div className="font-display text-3xl font-bold text-[#414B32] lg:text-4xl">500+</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[#77776D]">Products</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#414B32] lg:text-4xl">10k+</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[#77776D]">Customers</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-[#414B32] lg:text-4xl">4.8★</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[#77776D]">Rating</div>
            </div>
          </div>
        </div>

        {/* Right Column - Asymmetric Image Grid */}
        <div className="relative mt-12 lg:col-span-7 lg:mt-0">
          
          {/* Large Hero Image - Main Focus */}
          <div 
            className="relative z-10 animate-[fadeIn_1s_ease-out] overflow-hidden bg-[#E0DED0] opacity-0 shadow-2xl [animation-delay:0.8s] [animation-fill-mode:forwards]
                       aspect-[4/5] lg:absolute lg:right-0 lg:top-0 lg:h-[70%] lg:w-[70%]"
            style={{
              transform: `translateY(${scrollY * 20}px)`,
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&q=80"
              alt="Modern premium sofa"
              className="size-full object-cover transition-transform duration-[8s] ease-out"
              loading="eager"
            />
            
            {/* Category Label Overlay - Premium */}
            <div className="absolute bottom-6 left-6 animate-[fadeInUp_0.6s_ease-out] border border-white/20 bg-white/95 px-5 py-3 opacity-0 backdrop-blur-sm [animation-delay:1.6s] [animation-fill-mode:forwards]">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#414B32]">Sofas</span>
              <div className="mt-1 text-[10px] text-[#77776D]">From ₹1,999/mo</div>
            </div>

            {/* Decorative corner accent */}
            <div className="absolute right-0 top-0 h-24 w-24 border-r-2 border-t-2 border-white/30" />
          </div>

          {/* Medium Image - Bottom Left */}
          <div 
            className="relative z-20 mt-6 animate-[fadeIn_1s_ease-out] overflow-hidden bg-[#E0DED0] opacity-0 shadow-xl [animation-delay:1s] [animation-fill-mode:forwards]
                       aspect-square w-full sm:w-[60%] lg:absolute lg:bottom-[8%] lg:left-0 lg:mt-0 lg:w-[45%]"
            style={{
              transform: `translateY(${scrollY * -15}px)`,
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80"
              alt="Bedroom furniture"
              className="size-full object-cover"
              loading="eager"
            />
            
            {/* Category Label - Dark */}
            <div className="absolute right-4 top-4 animate-[fadeIn_0.6s_ease-out] bg-[#414B32] px-4 py-2.5 opacity-0 shadow-lg [animation-delay:1.8s] [animation-fill-mode:forwards]">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-white">Beds</span>
            </div>
          </div>

          {/* Small Accent Image - Top Right (Desktop/Tablet) */}
          <div 
            className="absolute right-4 top-8 z-30 hidden animate-[fadeIn_1s_ease-out] overflow-hidden bg-[#E0DED0] opacity-0 shadow-2xl [animation-delay:1.2s] [animation-fill-mode:forwards] sm:block
                       aspect-[3/4] w-[35%] lg:w-[28%]"
            style={{
              transform: `translateY(${scrollY * 30}px)`,
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=600&q=80"
              alt="Kitchen appliances"
              className="size-full object-cover"
              loading="eager"
            />
            
            {/* Vertical Label - Premium Detail */}
            <div className="absolute bottom-6 right-4 animate-[fadeIn_0.6s_ease-out] bg-white px-3 py-6 opacity-0 shadow-md [animation-delay:2s] [animation-fill-mode:forwards]">
              <span className="block origin-center rotate-90 whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.2em] text-[#414B32]">
                Appliances
              </span>
            </div>
          </div>

          {/* Decorative Typography Overlay - Large R */}
          <div 
            className="pointer-events-none absolute -bottom-12 -right-12 z-0 hidden opacity-[0.03] lg:block"
            style={{
              transform: `translateY(${scrollY * -40}px) rotate(${scrollY * 5}deg)`,
            }}
          >
            <span className="font-display text-[16rem] font-bold leading-none text-[#414B32]">R</span>
          </div>
        </div>
      </div>

      {/* Bottom Border - Editorial Detail */}
      <div className="absolute bottom-0 left-0 right-0">
        <div className="h-px bg-gradient-to-r from-transparent via-[#E6E2D8] to-transparent" />
        <div className="mx-auto max-w-[1400px] px-4 py-4 lg:px-12">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#77776D]">
            <span>Issue 01</span>
            <span>2026 Collection</span>
          </div>
        </div>
      </div>
    </section>
  );
}
