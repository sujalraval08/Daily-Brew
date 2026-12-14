import { useState } from "react";
import { getActiveOffers } from "../utils/offerUtils";

/**
 * Displays the active promotional banner when the reference date
 * falls inside an offer's configured [startDate, endDate] range.
 * Automatically returns null outside active dates.
 */
export default function OfferBanner({ offers, referenceDate }) {
  const [copiedCode, setCopiedCode] = useState("");
  const activeOffers = getActiveOffers(offers, referenceDate);

  if (activeOffers.length === 0) {
    return null;
  }

  const currentOffer = activeOffers[0];

  const handleCopyCode = async (code) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(""), 2000);
    } catch {
      setCopiedCode(code);
    }
  };

  return (
    <aside className="offer-banner" aria-label="Promotional offer">
      <div className="container offer-banner__inner">
        <div className="offer-banner__copy">
          <span className="offer-banner__tag">
            {currentOffer.type === "bundle" ? "Bundle Deal" : "Limited Offer"}
          </span>
          <strong className="offer-banner__title">{currentOffer.title}</strong>
          <span className="offer-banner__desc">{currentOffer.description}</span>
        </div>

        {currentOffer.couponCode && (
          <div className="offer-banner__code-group">
            <span className="offer-banner__code" aria-label="Coupon code">
              {currentOffer.couponCode}
            </span>
            <button
              type="button"
              className="offer-banner__copy-btn"
              onClick={() => handleCopyCode(currentOffer.couponCode)}
            >
              {copiedCode === currentOffer.couponCode ? "Copied!" : "Copy"}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
