/**
 * Reusable flavour selector driven directly by the loaded product JSON list.
 */
export default function ProductSwitcher({ products, selectedId, onSelect }) {
  return (
    <div className="switcher" role="tablist" aria-label="Switch Daily Brew product">
      {products.map((product) => {
        const isSelected = product.id === selectedId;
        const swatchColor = product.visual?.accentColor || "#4a2c1d";
        return (
          <button
            key={product.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className={`switcher__tab ${isSelected ? "switcher__tab--active" : ""}`}
            onClick={() => onSelect(product.id)}
          >
            <span
              className="switcher__swatch"
              style={{ backgroundColor: swatchColor }}
              aria-hidden="true"
            />
            <span className="switcher__meta">
              <span className="switcher__name">{product.shortLabel || product.name}</span>
              <span className="switcher__price">
                {product.currency}
                {product.price} • {product.packSize}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
