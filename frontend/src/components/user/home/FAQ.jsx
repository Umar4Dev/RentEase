import { useState } from "react";
import { ChevronDown, HelpCircle, Mail } from "lucide-react";
import Reveal from "../../common/Reveal";

const faqs = [
  {
    question: "How does the rental process work?",
    answer:
      "Browse products, choose tenure (3/6/12 months), add to cart, and schedule delivery. We deliver, set up, and you start using! When done, extend or return with free pickup.",
    icon: "🏠",
  },
  {
    question: "What is the security deposit?",
    answer:
      "Varies by product - typically 1.5-2x monthly rent. Paid with first month's rent, 100% refundable when you return items in good condition. Usually refunded within 7-10 days.",
    icon: "💰",
  },
  {
    question: "Can I extend my rental period?",
    answer:
      "Yes! Extend anytime with one click from your dashboard. Choose 3, 6, or 12 months more. Same monthly rate, no extra deposit needed. Changes take effect immediately.",
    icon: "📅",
  },
  {
    question: "What if something breaks?",
    answer:
      "Normal wear is covered. For damages, contact us immediately - we repair free in most cases. Only intentional misuse affects your deposit. We're here to help, not penalize.",
    icon: "🔧",
  },
  {
    question: "Is delivery really free?",
    answer:
      "Yes! Free delivery, assembly, and installation across Mumbai, Pune, and Bengaluru. Free pickup too when you return. No hidden charges, ever.",
    icon: "🚚",
  },
  {
    question: "How fast can I get delivery?",
    answer:
      "Most products delivered within 48 hours. Choose your preferred date and time slot during checkout. We'll confirm and send tracking details.",
    icon: "⚡",
  },
];

function FAQItem({ faq, index, isOpen, onToggle }) {
  return (
    <Reveal delay={index * 60}>
      <div className="overflow-hidden rounded-xl border-2 border-line bg-white transition-all duration-300 hover:border-primary/40 hover:shadow-md">
        <button
          onClick={onToggle}
          className="flex w-full items-start justify-between gap-4 p-6 text-left transition-colors hover:bg-sage/20"
          aria-expanded={isOpen}
        >
          <div className="flex items-start gap-4">
            <span className="shrink-0 text-2xl">{faq.icon}</span>
            <div>
              <span className="text-base font-semibold text-ink md:text-lg">
                {faq.question}
              </span>
            </div>
          </div>
          <ChevronDown
            size={24}
            strokeWidth={2}
            className={`shrink-0 text-primary transition-transform duration-300 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        
        <div
          className={`grid transition-all duration-300 ease-in-out ${
            isOpen
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="border-t border-line px-6 pb-6 pt-4">
              <p className="text-sm leading-relaxed text-muted">
                {faq.answer}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="rounded-3xl bg-gradient-to-br from-sage/10 via-white to-primary/5 p-8 md:p-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <Reveal>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
              <HelpCircle size={18} className="text-primary" />
              <span className="text-sm font-medium text-primary">FAQ</span>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
              Frequently asked questions
            </h2>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-3 text-base text-muted">
              Everything you need to know about renting with us
            </p>
          </Reveal>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <FAQItem
              key={faq.question}
              faq={faq}
              index={index}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? -1 : index)}
            />
          ))}
        </div>

        {/* Contact CTA */}
        <Reveal delay={faqs.length * 60 + 100}>
          <div className="mt-10 rounded-2xl border-2 border-primary/20 bg-white p-6 text-center md:p-8">
            <Mail size={40} className="mx-auto mb-4 text-primary" />
            <h3 className="font-display text-xl font-semibold text-ink">
              Still have questions?
            </h3>
            <p className="mt-2 text-sm text-muted">
              Our support team is here to help you 24/7
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <a
                href="mailto:support@rentease.in"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <Mail size={18} />
                Email Us
              </a>
              <button className="inline-flex items-center gap-2 rounded-lg border-2 border-line px-6 py-3 font-medium text-ink transition-colors hover:border-primary hover:text-primary">
                <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                </svg>
                Live Chat
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
