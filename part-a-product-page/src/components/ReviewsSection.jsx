/**
 * Renders overall product rating summary and individual customer reviews from JSON.
 */
export default function ReviewsSection({ reviews }) {
  if (!reviews) return null;

  const renderStars = (rating) => "★".repeat(rating) + "☆".repeat(5 - rating);
  const getInitials = (name) =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

  return (
    <section className="section-card" aria-labelledby="reviews-heading">
      <div className="reviews-header">
        <div>
          <p className="section-eyebrow">Community Love</p>
          <h2 id="reviews-heading" className="section-title">
            Customer Reviews
          </h2>
          <p className="reviews-subtitle">
            Verified Daily Brew drinkers across India
          </p>
        </div>
        <div className="reviews-score">
          <span className="reviews-score__value">{reviews.averageRating}</span>
          <div>
            <div className="reviews-stars" aria-label={`${reviews.averageRating} out of 5 stars`}>
              ★★★★★
            </div>
            <span className="reviews-score__count">
              Based on {reviews.totalCount} reviews
            </span>
          </div>
        </div>
      </div>

      <div className="reviews-grid">
        {reviews.items.map((item) => (
          <article key={item.id} className="review-card">
            <div className="review-card__top">
              <span className="reviews-stars" aria-label={`${item.rating} out of 5 stars`}>
                {renderStars(item.rating)}
              </span>
              {item.verified && <span className="review-badge">Verified Buyer</span>}
            </div>
            <p className="review-card__comment">&ldquo;{item.comment}&rdquo;</p>
            <div className="review-card__author-row">
              <span className="review-avatar" aria-hidden="true">
                {getInitials(item.author)}
              </span>
              <div className="review-card__meta">
                <strong>{item.author}</strong>
                <span>
                  {item.location} • {item.date}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
