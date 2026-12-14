import { useState } from "react";

/**
 * E-commerce product card for the home catalog grid.
 * Clicking the card opens the separate product detail page; quick-add updates the Bag.
 */
export default function ProductCard({ product, onOpenProduct, onQuickAdd }) {
  const [justAdded, setJustAdded] = useState(false);

  const savings = Math.max(0, product.mrp - product.price);
  const discountPercent =
    product.mrp > 0 ? Math.round((savings / product.mrp) * 100) : 0;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    setJustAdded(true);
    if (onQuickAdd) {
      onQuickAdd(product, 1);
    }
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-card__media-btn"
        aria-label={`View ${product.name}`}
        onClick={() => onOpenProduct(product.id)}
      >
        <img
          src={product.image}
          alt={product.imageAlt || product.name}
          className="product-card__img"
        />
        <span
          className="product-card__badge"
          style={{ backgroundColor: product.visual?.accentColor || "#4a2c1d" }}
        >
          {product.badge}
        </span>
      </button>

      <div className="product-card__body">
        <div className="product-card__meta-row">
          <span className="product-card__category">{product.category}</span>
          <span className="product-card__rating">
            ★ {product.reviews.averageRating} ({product.reviews.totalCount})
          </span>
        </div>

        <h3 className="product-card__title">
          <button
            type="button"
            className="product-card__title-btn"
            onClick={() => onOpenProduct(product.id)}
          >
            {product.name}
          </button>
        </h3>

        <p className="product-card__pack">{product.packSize}</p>

        <div className="product-card__price-row">
          <strong className="product-card__price">
            {product.currency}
            {product.price}
          </strong>
          {product.mrp > product.price && (
            <>
              <span className="product-card__mrp">
                {product.currency}
                {product.mrp}
              </span>
              <span className="product-card__off">{discountPercent}% OFF</span>
            </>
          )}
        </div>

        <div className="product-card__actions">
          <button
            type="button"
            className="product-card__view-btn"
            onClick={() => onOpenProduct(product.id)}
          >
            View Details
          </button>
          <button
            type="button"
            className="product-card__add-btn"
            style={{
              backgroundColor: justAdded
                ? "#14532d"
                : product.visual?.accentColor || "#4a2c1d",
            }}
            onClick={handleQuickAdd}
          >
            {justAdded ? "Added ✓" : "Add to Bag"}
          </button>
        </div>
      </div>
    </article>
  );
}
