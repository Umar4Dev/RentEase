import { Truck, Calendar, Wrench, PackageCheck } from "lucide-react";

const promises = [
  { 
    icon: Truck, 
    text: "Delivery and pickup",
    detail: "Free across all cities"
  },
  { 
    icon: Calendar, 
    text: "Flexible 3/6/12 month tenure",
    detail: "Extend anytime"
  },
  { 
    icon: Wrench, 
    text: "Maintenance support",
    detail: "24-hour response"
  },
  { 
    icon: PackageCheck, 
    text: "Easy returns",
    detail: "100% deposit back"
  },
];

export default function ServicePromises() {
  return (
    <section className="-mx-4 md:-mx-6">
      <div className="relative overflow-hidden bg-gradient-to-r from-sage/40 via-sage/20 to-sage/40 py-8">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute left-0 top-0 h-full w-1/3 bg-gradient-to-r from-primary/5 to-transparent" />
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-primary/5 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative mx-auto max-w-[1280px] px-4 md:px-6">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
            {promises.map(({ icon: Icon, text, detail }, i) => (
              <div
                key={text}
                className="group flex flex-col items-center gap-3 text-center transition-all duration-500 hover:scale-105"
                style={{
                  animation: `fadeInUp 0.6s ease-out ${i * 0.1}s both`,
                }}
              >
                {/* Icon Container */}
                <div className="relative">
                  {/* Pulse Ring */}
                  <div className="absolute inset-0 rounded-full bg-primary/20 opacity-0 transition-all duration-500 group-hover:scale-150 group-hover:opacity-100" />
                  
                  {/* Icon */}
                  <div className="relative flex size-16 items-center justify-center rounded-full bg-white shadow-md transition-all duration-300 group-hover:shadow-xl md:size-20">
                    <Icon 
                      strokeWidth={1.5} 
                      className="size-7 text-primary transition-transform duration-300 group-hover:scale-110 md:size-8" 
                    />
                  </div>
                </div>

                {/* Text */}
                <div>
                  <p className="text-sm font-semibold text-ink transition-colors duration-300 group-hover:text-primary md:text-base">
                    {text}
                  </p>
                  <p className="mt-1 text-xs text-muted md:text-sm">
                    {detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Border */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-line to-transparent" />
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
