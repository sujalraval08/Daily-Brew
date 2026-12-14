import { useEffect, useState } from "react";

/**
 * Classic horizontal hero image slider driven by home.json slides.
 * Auto-advances every 3.5s and glides smoothly between slides.
 */
export default function HeroSlider({ slides = [], onSelectProduct }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || slides.length <= 1) {
      return undefined;
    }
    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => window.clearInterval(timerId);
  }, [isPaused, slides.length]);

  if (slides.length === 0) {
    return null;
  }

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      className="hero-slider"
      aria-label="Featured Daily Brew collection"
    >
      <div
        className="hero-slider__track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="hero-slide"
            aria-hidden={idx !== activeIndex}
          >
            <div
              className="hero-slide__content"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <span className="hero-slide__eyebrow">{slide.eyebrow}</span>
              <h1 className="hero-slide__title">{slide.title}</h1>
              <p className="hero-slide__subtitle">{slide.subtitle}</p>
              <div className="hero-slide__actions">
                <button
                  type="button"
                  className="hero-slide__cta"
                  onClick={() => onSelectProduct(slide.targetProductId)}
                >
                  {slide.ctaLabel}
                </button>
                <a href="#shop-brews" className="hero-slide__secondary">
                  Shop All Brews
                </a>
              </div>
            </div>

            <div className="hero-slide__media">
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="hero-slide__img"
              />
            </div>
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div
          className="hero-slider__controls"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <button
            type="button"
            className="hero-slider__arrow"
            aria-label="Previous slide"
            onClick={goPrev}
          >
            ‹
          </button>

          <div className="hero-slider__dots" role="tablist" aria-label="Slide selector">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                className={`hero-slider__dot ${
                  idx === activeIndex ? "hero-slider__dot--active" : ""
                }`}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>

          <button
            type="button"
            className="hero-slider__arrow"
            aria-label="Next slide"
            onClick={goNext}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
