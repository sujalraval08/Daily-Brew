import { useEffect, useState } from "react";
import FaqAccordion from "./FaqAccordion";
import ReviewsSection from "./ReviewsSection";

/**
 * Product showcase media frame driven by the active product's JSON image & metadata.
 */
function ProductShowcaseMedia({ product }) {
  const accent = product.visual?.accentColor || "#4a2c1d";
  const surface = product.visual?.surfaceColor || "#f4ebe2";
  const subLabel = product.visual?.subLabel || product.packSize;

  return (
    <div className="product-media" style={{ backgroundColor: surface }}>
      <div className="product-media__frame">
        <span className="product-media__badge" style={{ backgroundColor: accent }}>
          {product.badge}
        </span>
        {product.image && (
          <img
            src={product.image}
            alt={product.imageAlt || product.name}
            className="product-media__img"
          />
        )}
      </div>

      <div className="product-media__footer">
        <p className="product-media__sublabel">{subLabel}</p>
        {Array.isArray(product.tastingNotes) && product.tastingNotes.length > 0 && (
          <div className="tasting-notes" aria-label="Tasting notes">
            {product.tastingNotes.map((note) => (
              <span key={note} className="tasting-notes__pill">
                {note}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Reusable product page template. All product details come from the `product` JSON prop.
 */
export default function ProductPage({
  product,
  bagCount = 0,
  onAddToBag,
  onOpenBag,
}) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reset local quantity and button state when switching products.
  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
  }, [product.id]);

  const savings = Math.max(0, product.mrp - product.price);
  const discountPercent =
    product.mrp > 0 ? Math.round((savings / product.mrp) * 100) : 0;
  const accentColor = product.visual?.accentColor || "#9a4516";

  const handleAddToCart = () => {
    setAddedFeedback(true);
    if (onAddToBag) {
      onAddToBag(product, quantity);
    }
    window.setTimeout(() => setAddedFeedback(false), 2200);
  };

  return (
    <div className="product-layout">
      {/* Hero section: Editorial product photo + purchase details */}
      <section className="hero-grid" aria-labelledby="product-title">
        <ProductShowcaseMedia product={product} />

        <div className="hero-details">
          <div className="hero-details__top-row">
            <span className="hero-details__pack">{product.packSize}</span>
            <a href="#reviews-heading" className="hero-rating-inline">
              <span className="reviews-stars" aria-hidden="true">
                ★★★★★
              </span>
              <span>
                {product.reviews.averageRating} ({product.reviews.totalCount})
              </span>
            </a>
          </div>

          <h1 id="product-title" className="hero-details__title">
            {product.name}
          </h1>

          <p className="hero-details__tagline">{product.tagline}</p>

          <div className="price-block" aria-label="Pricing">
            <span className="price-block__selling">
              {product.currency}
              {product.price}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="price-block__mrp">
                  MRP {product.currency}
                  {product.mrp}
                </span>
                <span className="price-block__discount">
                  {discountPercent}% OFF • Save {product.currency}
                  {savings}
                </span>
              </>
            )}
          </div>

          <p className="hero-details__description">{product.description}</p>

          {Array.isArray(product.nutritionSnapshot) && (
            <div className="stats-grid" aria-label="Quick nutrition and storage facts">
              {product.nutritionSnapshot.map((stat) => (
                <div key={stat.label} className="stat-box">
                  <span className="stat-box__value">{stat.value}</span>
                  <span className="stat-box__label">{stat.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="purchase-row">
            <div className="qty-control" aria-label="Quantity selector">
              <button
                type="button"
                className="qty-control__btn"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="qty-control__value">{quantity}</span>
              <button
                type="button"
                className="qty-control__btn"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="add-to-cart-btn"
              style={{ backgroundColor: addedFeedback ? "#14532d" : accentColor }}
              onClick={handleAddToCart}
            >
              {addedFeedback
                ? `Added ${quantity} pack${quantity > 1 ? "s" : ""} to bag ✓`
                : `Add to Bag • ${product.currency}${product.price * quantity}`}
            </button>

            {bagCount > 0 && onOpenBag && (
              <button
                type="button"
                className="view-bag-btn"
                onClick={onOpenBag}
              >
                View Bag ({bagCount})
              </button>
            )}
          </div>

          {Array.isArray(product.trustBadges) && (
            <ul className="trust-row">
              {product.trustBadges.map((badge) => (
                <li key={badge} className="trust-row__item">
                  ✓ {badge}
                </li>
              ))}
            </ul>
          )}

          {product.shippingNote && (
            <p className="shipping-note">{product.shippingNote}</p>
          )}
        </div>
      </section>

      {/* 3 Product Benefits */}
      <section className="section-card" aria-labelledby="benefits-heading">
        <div className="section-header-row">
          <p className="section-eyebrow">Crafted for Daily Rituals</p>
          <h2 id="benefits-heading" className="section-title">
            Why You&apos;ll Love It
          </h2>
        </div>
        <div className="benefits-grid">
          {product.benefits.map((benefit, idx) => (
            <article
              key={benefit.title}
              className="benefit-card"
              style={{ borderTopColor: accentColor }}
            >
              <span className="benefit-card__num">0{idx + 1}</span>
              <h3 className="benefit-card__title">{benefit.title}</h3>
              <p className="benefit-card__detail">{benefit.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Ingredients & Serving Instructions */}
      <section id="ritual-section" className="info-two-col">
        <div className="section-card">
          <p className="section-eyebrow">Clean Label</p>
          <h2 className="section-title">What&apos;s Inside</h2>
          <ul className="ingredients-list">
            {product.ingredients.map((ingredient) => (
              <li key={ingredient} className="ingredients-list__item">
                <span className="ingredients-list__dot" aria-hidden="true">
                  ✓
                </span>
                <span>{ingredient}</span>
              </li>
            ))}
          </ul>
          <ul className="highlights-list">
            {product.highlights.map((item) => (
              <li key={item} className="highlights-list__item">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="section-card section-card--espresso">
          <p className="section-eyebrow section-eyebrow--light">Barista Pour Guide</p>
          <h2 className="section-title section-title--light">How to Serve</h2>
          <ol className="ritual-steps">
            {product.servingInstructions.map((step, idx) => (
              <li key={step} className="ritual-steps__item">
                <span className="ritual-steps__num">{idx + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4 FAQs */}
      <FaqAccordion faqs={product.faqs} productId={product.id} />

      {/* Customer Reviews */}
      <ReviewsSection reviews={product.reviews} />
    </div>
  );
}
