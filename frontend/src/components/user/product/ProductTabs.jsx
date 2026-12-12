import { useState } from "react";
import Reveal from "../../common/Reveal";

const tabs = ["Description", "Specifications", "Rental policy"];

export default function ProductTabs({ product }) {
  const [active, setActive] = useState("Description");

  return (
    <Reveal>
      <section className="flex flex-col gap-2 rounded-xl border border-line bg-white p-4 md:gap-0 md:p-8">
        <div role="tablist" aria-label="Product details" className="flex gap-4 border-b border-line md:gap-8">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={active === t}
              onClick={() => setActive(t)}
              className={`-mb-px border-b-2 pb-[10px] text-[13px] font-medium transition-colors md:pb-[14px] md:text-sm ${
                active === t ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* key => panel fades in on every tab change */}
        <Reveal key={active} role="tabpanel" className="md:max-w-[574px] md:pt-6">
          {active === "Description" && (
            <p className="text-sm leading-[22px] text-ink">
              <span className="md:hidden">{product.shortDescription}</span>
              <span className="hidden md:inline">{product.description}</span>
            </p>
          )}

          {active === "Specifications" && (
            <dl className="flex flex-col gap-2 text-sm leading-[22px]">
              {product.specs.map(([k, v]) => (
                <div key={k} className="flex gap-4 border-b border-line pb-2 last:border-0">
                  <dt className="w-32 shrink-0 text-muted">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          {active === "Rental policy" && (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-[22px] text-ink marker:text-primary">
              {product.policy.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </Reveal>
      </section>
    </Reveal>
  );
}
