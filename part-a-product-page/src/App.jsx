import { useEffect, useState } from "react";
import BagDrawer from "./components/BagDrawer";
import HomePage from "./components/HomePage";
import OfferBanner from "./components/OfferBanner";
import ProductPage from "./components/ProductPage";
import ProductSwitcher from "./components/ProductSwitcher";
import homeData from "./data/home.json";
import offersConfig from "./data/offers.json";
import { PRODUCTS } from "./data/products";

/**
 * Allows optional ?date=YYYY-MM-DD in the URL for manual QA of expired/upcoming offers.
 * Defaults to today's real date when no valid ?date parameter is provided.
 */
function getReferenceDateFromUrl() {
  const searchParams = new URLSearchParams(window.location.search);
  let dateParam = searchParams.get("date");

  if (!dateParam && window.location.hash.includes("?")) {
    const hashQuery = window.location.hash.split("?")[1];
    dateParam = new URLSearchParams(hashQuery).get("date");
  }

  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam.trim())) {
    return dateParam.trim();
  }
  return new Date();
}

/**
 * Reads #product/<id> from the URL hash so each product opens as its own view
 * and browser Back/Forward buttons work naturally.
 */
function getProductIdFromHash() {
  const match = window.location.hash.match(/^#product\/([^/?]+)/);
  if (!match) return null;
  const candidate = match[1];
  return PRODUCTS.some((p) => p.id === candidate) ? candidate : null;
}

export default function App() {
  const [selectedProductId, setSelectedProductId] = useState(() =>
    getProductIdFromHash()
  );
  const [referenceDate, setReferenceDate] = useState(() =>
    getReferenceDateFromUrl()
  );
  const [bagItems, setBagItems] = useState([]);
  const [isBagOpen, setIsBagOpen] = useState(false);

  useEffect(() => {
    const syncFromUrl = () => {
      setSelectedProductId(getProductIdFromHash());
      setReferenceDate(getReferenceDateFromUrl());
    };
    window.addEventListener("hashchange", syncFromUrl);
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.removeEventListener("hashchange", syncFromUrl);
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, []);

  const openHome = () => {
    setSelectedProductId(null);
    if (window.location.hash.startsWith("#product/")) {
      window.location.hash = "";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProductPage = (productId) => {
    setSelectedProductId(productId);
    window.location.hash = `#product/${productId}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToSection = (sectionId) => {
    if (activeProduct && sectionId === "contact-footer") {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (activeProduct && sectionId === "home-reviews") {
      document.getElementById("reviews-heading")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (activeProduct) {
      setSelectedProductId(null);
      if (window.location.hash.startsWith("#product/")) {
        window.location.hash = "";
      }
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  const activeProduct = selectedProductId
    ? PRODUCTS.find((item) => item.id === selectedProductId) || null
    : null;

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (product, qty) => {
    setBagItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
  };

  const handleUpdateBagQty = (productId, delta) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromBag = (productId) => {
    setBagItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearBag = () => {
    setBagItems([]);
  };

  return (
    <div className="app-shell">
      <OfferBanner
        offers={offersConfig.offers}
        referenceDate={referenceDate}
      />

      <header className="site-header">
        <div className="container site-header__inner">
          <button
            type="button"
            className="brand-mark brand-mark--btn"
            onClick={openHome}
          >
            <span className="brand-mark__badge" aria-hidden="true">
              DB
            </span>
            <span>
              <span className="brand-mark__name">Daily Brew</span>
              <span className="brand-mark__sub">Chikmagalur Craft Coffee</span>
            </span>
          </button>

          <nav className="site-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`site-nav__btn ${!activeProduct ? "site-nav__btn--active" : ""}`}
              onClick={openHome}
            >
              Home
            </button>
            <button
              type="button"
              className="site-nav__btn"
              onClick={() => navigateToSection("shop-brews")}
            >
              Shop Brews
            </button>
            <button
              type="button"
              className="site-nav__btn"
              onClick={() => navigateToSection("our-craft")}
            >
              About Us
            </button>
            <button
              type="button"
              className="site-nav__btn"
              onClick={() => navigateToSection("home-reviews")}
            >
              Reviews
            </button>
            <button
              type="button"
              className="site-nav__btn"
              onClick={() => navigateToSection("contact-footer")}
            >
              Contact
            </button>
          </nav>

          <button
            type="button"
            className={`bag-pill ${bagCount > 0 ? "bag-pill--has-items" : ""}`}
            aria-label={`Open bag with ${bagCount} items`}
            onClick={() => setIsBagOpen(true)}
          >
            <span>Bag</span>
            <span className="bag-pill__count">{bagCount}</span>
          </button>
        </div>
      </header>

      <main id="top" className="container main-content">
        {activeProduct ? (
          <div>
            <div className="product-topbar">
              <div className="product-topbar__row">
                <button
                  type="button"
                  className="back-home-btn"
                  onClick={openHome}
                >
                  ← Back to All Brews
                </button>
                <span className="product-topbar__crumb">
                  {activeProduct.category} / {activeProduct.shortLabel || activeProduct.name}
                </span>
              </div>
              <ProductSwitcher
                products={PRODUCTS}
                selectedId={activeProduct.id}
                onSelect={openProductPage}
              />
            </div>

            <ProductPage
              product={activeProduct}
              bagCount={bagCount}
              onAddToBag={handleAddToBag}
              onOpenBag={() => setIsBagOpen(true)}
            />
          </div>
        ) : (
          <HomePage
            homeData={homeData}
            products={PRODUCTS}
            offers={offersConfig.offers}
            referenceDate={referenceDate}
            onOpenProduct={openProductPage}
            onAddToBag={handleAddToBag}
          />
        )}
      </main>

      <BagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        items={bagItems}
        offers={offersConfig.offers}
        referenceDate={referenceDate}
        onUpdateQty={handleUpdateBagQty}
        onRemoveItem={handleRemoveFromBag}
        onClearBag={handleClearBag}
      />

      <footer id="contact-footer" className="site-footer">
        <div className="container site-footer__inner">
          <div>
            <strong className="site-footer__brand">Daily Brew Coffee Co.</strong>
            <span className="site-footer__note">
              100% Indian Arabica • Cold-steeped 16 hours • Zero Added Sugar
            </span>
          </div>
          <span>
            Contact: support@dailybrew.in • WhatsApp +91-98765-43210 • Mon–Sat, 9 AM–7 PM IST
          </span>
        </div>
      </footer>
    </div>
  );
}
