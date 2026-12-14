import { useEffect, useState } from "react";

/**
 * Accessible accordion for product FAQs. Resets open item when product changes.
 */
export default function FaqAccordion({ faqs = [], productId }) {
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    setOpenIndex(0);
  }, [productId]);

  const toggleIndex = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section className="section-card" aria-labelledby="faq-heading">
      <div className="section-header-row">
        <p className="section-eyebrow">Good to Know</p>
        <h2 id="faq-heading" className="section-title">
          Frequently Asked Questions
        </h2>
      </div>
      <div className="faq-list">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.question}
              className={`faq-item ${isOpen ? "faq-item--open" : ""}`}
            >
              <button
                type="button"
                className="faq-item__trigger"
                aria-expanded={isOpen}
                onClick={() => toggleIndex(idx)}
              >
                <span>{faq.question}</span>
                <span className="faq-item__icon" aria-hidden="true">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && <p className="faq-item__answer">{faq.answer}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
