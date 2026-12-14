import { getActiveOffers } from "../utils/offerUtils";

/**
 * Slide-over shopping bag drawer allowing users to inspect added items,
 * adjust quantities, remove items, or clear the bag.
 */
export default function BagDrawer({
  isOpen,
  onClose,
  items,
  offers,
  referenceDate,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}) {
  if (!isOpen) {
    return null;
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const currency = items[0]?.product?.currency || "₹";
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // Check active offer from offers.json to show estimated savings inside the bag.
  const activeOffers = getActiveOffers(offers, referenceDate);
  const activeOffer = activeOffers[0] || null;

  let promoDiscount = 0;
  let promoLabel = "";
  if (activeOffer && subtotal > 0) {
    if (activeOffer.couponCode === "BREW15" && subtotal > 499) {
      promoDiscount = Math.round(subtotal * 0.15);
      promoLabel = `Promo (${activeOffer.couponCode} 15% off > ₹499)`;
    } else if (activeOffer.type === "bundle" && totalItems >= 3) {
      const unitPrices = items.flatMap((item) =>
        Array(item.quantity).fill(item.product.price)
      );
      unitPrices.sort((a, b) => a - b);
      const freePacks = Math.floor(totalItems / 3);
      promoDiscount = unitPrices
        .slice(0, freePacks)
        .reduce((sum, p) => sum + p, 0);
      promoLabel = `${activeOffer.title} (${freePacks} free)`;
    }
  }

  const estimatedTotal = Math.max(0, subtotal - promoDiscount);

  return (
    <div
      className="bag-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <aside
        className="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-drawer-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bag-drawer__header">
          <div>
            <h2 id="bag-drawer-title" className="bag-drawer__title">
              Your Bag ({totalItems})
            </h2>
            <p className="bag-drawer__subtitle">
              {totalItems === 0
                ? "Add a cold brew pack to get started"
                : "Review items, change quantity, or remove anytime"}
            </p>
          </div>
          <button
            type="button"
            className="bag-drawer__close"
            aria-label="Close bag"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="bag-drawer__body">
          {items.length === 0 ? (
            <div className="bag-empty">
              <p className="bag-empty__text">Your bag is currently empty.</p>
              <button
                type="button"
                className="bag-empty__btn"
                onClick={onClose}
              >
                Browse Cold Brews
              </button>
            </div>
          ) : (
            <ul className="bag-list">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="bag-item">
                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="bag-item__img"
                    />
                  )}
                  <div className="bag-item__info">
                    <div className="bag-item__top">
                      <div>
                        <strong className="bag-item__name">
                          {product.shortLabel || product.name}
                        </strong>
                        <span className="bag-item__pack">{product.packSize}</span>
                      </div>
                      <button
                        type="button"
                        className="bag-item__remove"
                        aria-label={`Remove ${product.name} from bag`}
                        onClick={() => onRemoveItem(product.id)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="bag-item__bottom">
                      <div className="bag-qty" aria-label={`Quantity for ${product.name}`}>
                        <button
                          type="button"
                          className="bag-qty__btn"
                          aria-label={`Decrease ${product.name} quantity`}
                          onClick={() => onUpdateQty(product.id, -1)}
                        >
                          −
                        </button>
                        <span className="bag-qty__val">{quantity}</span>
                        <button
                          type="button"
                          className="bag-qty__btn"
                          aria-label={`Increase ${product.name} quantity`}
                          onClick={() => onUpdateQty(product.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong className="bag-item__line-total">
                        {product.currency}
                        {product.price * quantity}
                      </strong>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="bag-drawer__footer">
            <div className="bag-summary-row">
              <span>Subtotal</span>
              <span>
                {currency}
                {subtotal}
              </span>
            </div>
            {promoDiscount > 0 && (
              <div className="bag-summary-row bag-summary-row--discount">
                <span>{promoLabel}</span>
                <span>
                  −{currency}
                  {promoDiscount}
                </span>
              </div>
            )}
            <div className="bag-summary-row bag-summary-row--total">
              <span>Estimated Total</span>
              <span>
                {currency}
                {estimatedTotal}
              </span>
            </div>

            <div className="bag-drawer__actions">
              <button
                type="button"
                className="bag-clear-btn"
                onClick={onClearBag}
              >
                Clear Bag
              </button>
              <button
                type="button"
                className="bag-checkout-btn"
                onClick={onClose}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
