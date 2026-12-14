import { useState } from "react";
import { getActiveOffers } from "../utils/offerUtils";
import HeroSlider from "./HeroSlider";
import ProductCard from "./ProductCard";

/**
 * E-commerce storefront Home Page:
 * 1. Classic hero image slider
 * 2. Filterable "Our Products" catalog grid (clicking any card opens its product page)
 * 3. Active promotional offer spotlight (hidden outside configured dates)
 * 4. Brand craft story pillars + verified customer highlights
 */
export default function HomePage({
  homeData,
  products,
  offers,
  referenceDate,
  onOpenProduct,
  onAddToBag,
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    ...Array.from(new Set(products.map((item) => item.category).filter(Boolean))),
  ];

  const visibleProducts =
    selectedCategory === "All"
      ? products
      : products.filter((item) => item.category === selectedCategory);

  const activeOffers = getActiveOffers(offers, referenceDate);
  const featuredOffer = activeOffers[0] || null;

  const getInitials = (name) =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

  // Gather one top review per product to showcase across the whole catalog.
  const featuredReviews = products
    .map((p) => ({
      productId: p.id,
      productName: p.shortLabel || p.name,
      review: p.reviews?.items?.[0],
    }))
    .filter((entry) => entry.review)
    .slice(0, 3);

  return (
    <div className="home-layout">
      <HeroSlider
        slides={homeData.slides}
        onSelectProduct={onOpenProduct}
      />

      {/* Shop All Brews Catalog */}
      <section id="shop-brews" className="home-section" aria-labelledby="catalog-heading">
        <div className="catalog-header">
          <div>
            <p className="section-eyebrow">Our Coffee Collection</p>
            <h2 id="catalog-heading" className="catalog-title">
              Shop All Daily Brews
            </h2>
            <p className="catalog-subtitle">
              Click any brew card to open its full product page, benefits, FAQs, and reviews.
            </p>
          </div>

          <div className="category-pills" role="tablist" aria-label="Filter brews by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`category-pill ${
                  selectedCategory === cat ? "category-pill--active" : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === "All" ? "All Brews" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="catalog-grid">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenProduct={onOpenProduct}
              onQuickAdd={onAddToBag}
            />
          ))}
        </div>
      </section>

      {/* Date-controlled Offer Spotlight on Home Page */}
      {featuredOffer && (
        <section className="offer-spotlight" aria-label="Current promotion">
          <div className="offer-spotlight__copy">
            <span className="offer-banner__tag">
              {featuredOffer.type === "bundle" ? "Bundle Offer" : "Active Store Offer"}
            </span>
            <h2 className="offer-spotlight__title">{featuredOffer.title}</h2>
            <p className="offer-spotlight__desc">{featuredOffer.description}</p>
            <p className="offer-spotlight__dates">
              Valid {featuredOffer.startDate} to {featuredOffer.endDate}
            </p>
          </div>
          <div className="offer-spotlight__cta-box">
            {featuredOffer.couponCode && (
              <div className="offer-spotlight__code">{featuredOffer.couponCode}</div>
            )}
            <a href="#shop-brews" className="offer-spotlight__btn">
              Shop Eligible Packs
            </a>
          </div>
        </section>
      )}

      {/* Brand Craft Story / About Us */}
      <section id="our-craft" className="section-card" aria-labelledby="craft-heading">
        <div className="section-header-row">
          <p className="section-eyebrow">About Us</p>
          <h2 id="craft-heading" className="section-title">
            Small-Batch Craft, Zero Shortcuts
          </h2>
        </div>
        <div className="pillars-grid">
          {homeData.brandPillars.map((pillar) => (
            <article key={pillar.number} className="benefit-card">
              <span className="benefit-card__num">{pillar.number}</span>
              <h3 className="benefit-card__title">{pillar.title}</h3>
              <p className="benefit-card__detail">{pillar.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Reviews Preview */}
      <section id="home-reviews" className="section-card" aria-labelledby="home-reviews-heading">
        <div className="section-header-row">
          <p className="section-eyebrow">Trusted Across India</p>
          <h2 id="home-reviews-heading" className="section-title">
            What Coffee Drinkers Say
          </h2>
        </div>
        <div className="reviews-grid">
          {featuredReviews.map(({ productId, productName, review }) => (
            <article key={review.id} className="review-card">
              <div className="review-card__top">
                <span className="reviews-stars">★★★★★</span>
                <button
                  type="button"
                  className="review-product-link"
                  onClick={() => onOpenProduct(productId)}
                >
                  {productName} →
                </button>
              </div>
              <p className="review-card__comment">&ldquo;{review.comment}&rdquo;</p>
              <div className="review-card__author-row">
                <span className="review-avatar" aria-hidden="true">
                  {getInitials(review.author)}
                </span>
                <div className="review-card__meta">
                  <strong>{review.author}</strong>
                  <span>{review.location}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
