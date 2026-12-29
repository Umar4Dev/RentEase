import { useState } from "react";
import { Plus } from "lucide-react";

const faqs = [
  {
    question: "How does renting work?",
    answer:
      "Choose a product, pick a tenure, add it to your cart and schedule delivery. When your plan ends, you can return the item or extend the rental.",
  },
  {
    question: "Which tenure options are available?",
    answer:
      "Options vary by product. You can see the available plans on each product page before adding it to your cart.",
  },
  {
    question: "What is the security deposit?",
    answer:
      "Each product has its own security deposit, shown on the product page along with the monthly rent.",
  },
  {
    question: "How do I schedule delivery?",
    answer: "You choose your delivery date and location during checkout.",
  },
  {
    question: "What if a product needs maintenance?",
    answer: "You can raise a maintenance request for any of your active rentals.",
  },
  {
    question: "Can I extend or return my rental?",
    answer:
      "Yes. You can request an extension to continue renting, or schedule a pickup to return the item.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section aria-labelledby="faq-title" className="rounded-3xl bg-[#F5E8DC] px-5 py-10 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-3xl">
        <h2
          id="faq-title"
          className="text-center font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl"
        >
          Frequently asked questions
        </h2>

        <div className="mt-8 divide-y divide-line border-y border-line">
          {faqs.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={question}>
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${index}`}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-base font-medium text-ink transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {question}
                    <Plus
                      size={20}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className={`shrink-0 text-primary transition-transform duration-300 ${isOpen ? "rotate-45" : ""
                        }`}
                    />
                  </button>
                </h3>

                <div
                  id={`faq-answer-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  className={`grid transition-all duration-300 motion-reduce:transition-none ${isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
                    }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 pr-10 text-sm leading-6 text-muted">{answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}