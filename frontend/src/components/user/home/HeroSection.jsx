import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Plus } from "lucide-react";

const NAMES = ["Sofa", "Table", "TV", "Fridge", "Washer"];

const ART = {
  Sofa: (
    <>
      <rect x="95" y="232" width="230" height="80" rx="24" fill="#D4845C" />
      <rect x="75" y="272" width="46" height="70" rx="18" fill="#B86F4A" />
      <rect x="299" y="272" width="46" height="70" rx="18" fill="#B86F4A" />
      <rect x="112" y="288" width="196" height="48" rx="14" fill="#E39B6D" />
      <path d="M210 292v40" stroke="#B86F4A" strokeWidth="2" />
      <path d="M100 340v14M320 340v14" stroke="#3B2A20" strokeWidth="6" />
      <rect x="128" y="256" width="52" height="38" rx="12" fill="#F4A261" transform="rotate(-8 154 275)" />
    </>
  ),
  Table: (
    <>
      <rect x="150" y="350" width="130" height="12" rx="6" fill="#A9714B" />
      <path d="M166 362l-8 34M264 362l8 34" stroke="#7A4E32" strokeWidth="6" />
      <rect x="196" y="332" width="20" height="18" rx="4" fill="#F4A261" />
    </>
  ),
  TV: (
    <>
      <rect x="330" y="112" width="128" height="80" rx="8" fill="#2C1810" />
      <rect x="337" y="119" width="114" height="66" rx="3" fill="#E7BC93" />
      <path d="M337 185l40-40 28 24 20-16 26 32z" fill="#D4845C" />
    </>
  ),
  Fridge: (
    <>
      <rect x="476" y="142" width="90" height="208" rx="14" fill="#fff" stroke="#E7BC93" strokeWidth="3" />
      <path d="M476 218h90M490 172v28M490 236v46" stroke="#D4845C" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  Washer: (
    <>
      <rect x="368" y="256" width="88" height="94" rx="12" fill="#fff" stroke="#E7BC93" strokeWidth="3" />
      <circle cx="412" cy="311" r="28" fill="#2C1810" />
      <circle cx="412" cy="311" r="19" fill="#E7BC93" />
      <circle cx="384" cy="270" r="5" fill="#D4845C" />
    </>
  ),
};

export default function HeroSection() {
  const [placed, setPlaced] = useState([]);

  // drop items into the room one by one
  useEffect(() => {
    const timers = NAMES.map((name, index) =>
      setTimeout(
        () => setPlaced((list) => (list.includes(name) ? list : [...list, name])),
        500 + index * 350,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const toggle = (name) =>
    setPlaced((list) =>
      list.includes(name) ? list.filter((item) => item !== name) : [...list, name],
    );

  return (
    <section aria-labelledby="hero-title" className="bg-canvas">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 sm:px-8 lg:grid-cols-[2fr_3fr] lg:py-14">
        <div>
          <h1
            id="hero-title"
            className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl"
          >
            Empty room?
            <span className="block text-primary">Rent it ready.</span>
          </h1>
          <p className="mt-4 max-w-sm text-base leading-7 text-muted">
            Furniture and appliances on monthly rent, for students and working
            professionals on the move.
          </p>
          <Link
            to="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            Browse products
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div>
          <svg viewBox="0 0 600 420" className="w-full rounded-3xl bg-accent shadow-xl" aria-hidden="true">
            <rect y="340" width="600" height="80" fill="#D4A87A" />
            <rect x="120" y="60" width="130" height="120" rx="65" fill="#BFE6E0" stroke="#fff" strokeWidth="8" />
            <path d="M185 62v116M122 125h126" stroke="#fff" strokeWidth="5" />
            {NAMES.map((name) => (
              <g
                key={name}
                className={`transition duration-700 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none ${placed.includes(name) ? "translate-y-0 opacity-100" : "-translate-y-16 opacity-0"
                  }`}
              >
                {ART[name]}
              </g>
            ))}
          </svg>

          <div role="group" aria-label="Add items to the room" className="mt-4 flex flex-wrap justify-center gap-2">
            {NAMES.map((name) => {
              const on = placed.includes(name);
              const Icon = on ? Check : Plus;

              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggle(name)}
                  aria-pressed={on}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-primary text-white" : "bg-white text-ink shadow"
                    }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}