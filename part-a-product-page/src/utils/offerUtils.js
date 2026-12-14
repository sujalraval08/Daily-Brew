/**
 * Formats a Date (or YYYY-MM-DD string) into a local YYYY-MM-DD calendar string.
 * Comparing YYYY-MM-DD strings avoids UTC timezone off-by-one bugs around midnight.
 */
export function toLocalDateString(dateInput = new Date()) {
  if (typeof dateInput === "string") {
    const trimmed = dateInput.trim();
    const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const check = new Date(year, month - 1, day);
      if (
        check.getFullYear() === year &&
        check.getMonth() === month - 1 &&
        check.getDate() === day
      ) {
        return trimmed;
      }
      return null;
    }
  }

  const parsed = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a single offer is enabled and falls within [startDate, endDate] inclusive.
 */
export function isOfferActive(offer, referenceDate = new Date()) {
  if (!offer || offer.active === false) {
    return false;
  }

  const today = toLocalDateString(referenceDate);
  const start = toLocalDateString(offer.startDate);
  const end = toLocalDateString(offer.endDate);

  if (!today || !start || !end || start > end) {
    return false;
  }

  return today >= start && today <= end;
}

/**
 * Returns all currently active offers for the given reference date.
 */
export function getActiveOffers(offers = [], referenceDate = new Date()) {
  if (!Array.isArray(offers)) {
    return [];
  }
  return offers.filter((offer) => isOfferActive(offer, referenceDate));
}
