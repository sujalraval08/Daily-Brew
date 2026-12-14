import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync, readFileSync } from "node:fs";

const offersConfig = JSON.parse(
  readFileSync(new URL("../src/data/offers.json", import.meta.url), "utf-8")
);
const homeData = JSON.parse(
  readFileSync(new URL("../src/data/home.json", import.meta.url), "utf-8")
);

let viteServer;
let App;
let ProductPage;
let OfferBanner;
let ProductSwitcher;
let BagDrawer;
let HomePage;
let PRODUCTS;

before(async () => {
  viteServer = await createServer({
    root: new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });

  ({ default: App } = await viteServer.ssrLoadModule("/src/App.jsx"));
  ({ default: ProductPage } = await viteServer.ssrLoadModule("/src/components/ProductPage.jsx"));
  ({ default: OfferBanner } = await viteServer.ssrLoadModule("/src/components/OfferBanner.jsx"));
  ({ default: ProductSwitcher } = await viteServer.ssrLoadModule("/src/components/ProductSwitcher.jsx"));
  ({ default: BagDrawer } = await viteServer.ssrLoadModule("/src/components/BagDrawer.jsx"));
  ({ default: HomePage } = await viteServer.ssrLoadModule("/src/components/HomePage.jsx"));
  ({ PRODUCTS } = await viteServer.ssrLoadModule("/src/data/products/index.js"));
});

after(async () => {
  if (viteServer) {
    await viteServer.close();
  }
});

test("All 4 product JSONs satisfy required fields, images exist, and render via ProductPage", () => {
  assert.equal(PRODUCTS.length, 4);

  for (const slide of homeData.slides) {
    const slideImgPath = new URL(`../public${slide.image}`, import.meta.url);
    assert.equal(existsSync(slideImgPath), true, `Missing slide image: ${slide.image}`);
  }

  for (const product of PRODUCTS) {
    assert.ok(product.name);
    assert.ok(product.packSize);
    assert.ok(product.image);
    const imgPath = new URL(`../public${product.image}`, import.meta.url);
    assert.equal(existsSync(imgPath), true, `Missing product image: ${product.image}`);
    assert.equal(product.benefits.length, 3);
    assert.ok(product.ingredients.length >= 1);
    assert.ok(product.servingInstructions.length >= 2);
    assert.equal(product.faqs.length, 4);
    assert.ok(product.reviews.items.length >= 3);

    const html = renderToStaticMarkup(
      React.createElement(ProductPage, { product })
    );
    assert.match(html, new RegExp(product.name));
  }

  const classicHtml = renderToStaticMarkup(
    React.createElement(ProductPage, { product: PRODUCTS[0] })
  );
  assert.match(classicHtml, /classic-cold-brew\.jpg/);
  assert.match(classicHtml, /₹540/);
  assert.match(classicHtml, /₹600/);

  const hazelnutHtml = renderToStaticMarkup(
    React.createElement(ProductPage, { product: PRODUCTS[1] })
  );
  assert.match(hazelnutHtml, /hazelnut-cold-brew\.jpg/);
  assert.match(hazelnutHtml, /₹590/);
  assert.match(hazelnutHtml, /₹650/);
});

test("HomePage renders hero slider, all 4 product cards, and date-gated offer spotlight", () => {
  const activeHtml = renderToStaticMarkup(
    React.createElement(HomePage, {
      homeData,
      products: PRODUCTS,
      offers: offersConfig.offers,
      referenceDate: "2026-12-13",
      onOpenProduct: () => {},
      onAddToBag: () => {},
    })
  );
  assert.match(activeHtml, /Slow-Steeped Cold Brew, Ready in 5 Seconds/);
  assert.match(activeHtml, /Shop All Daily Brews/);
  assert.match(activeHtml, /Daily Brew Classic Cold Brew/);
  assert.match(activeHtml, /Daily Brew Hazelnut Cold Brew/);
  assert.match(activeHtml, /Daily Brew Chikmagalur Coffee Beans/);
  assert.match(activeHtml, /Daily Brew Freeze-Dried Instant Coffee/);
  assert.match(activeHtml, /BREW15/);

  const expiredHtml = renderToStaticMarkup(
    React.createElement(HomePage, {
      homeData,
      products: PRODUCTS,
      offers: offersConfig.offers,
      referenceDate: "2027-02-01",
      onOpenProduct: () => {},
      onAddToBag: () => {},
    })
  );
  assert.doesNotMatch(expiredHtml, /Active Store Offer/);
});

test("ProductSwitcher renders tabs for all products from JSON", () => {
  const html = renderToStaticMarkup(
    React.createElement(ProductSwitcher, {
      products: PRODUCTS,
      selectedId: PRODUCTS[0].id,
      onSelect: () => {},
    })
  );
  assert.match(html, /Classic Cold Brew/);
  assert.match(html, /Hazelnut Cold Brew/);
  assert.match(html, /Arabica Beans/);
  assert.match(html, /Instant Coffee/);
});

test("OfferBanner renders active offer and returns empty HTML outside dates", () => {
  const activeDecHtml = renderToStaticMarkup(
    React.createElement(OfferBanner, {
      offers: offersConfig.offers,
      referenceDate: "2026-12-13",
    })
  );
  assert.match(activeDecHtml, /BREW15/);
  assert.match(activeDecHtml, /Flat 15% Off/);

  const activeJanHtml = renderToStaticMarkup(
    React.createElement(OfferBanner, {
      offers: offersConfig.offers,
      referenceDate: "2027-01-05",
    })
  );
  assert.match(activeJanHtml, /Buy 2 Get 1 Free/);

  const upcomingHtml = renderToStaticMarkup(
    React.createElement(OfferBanner, {
      offers: offersConfig.offers,
      referenceDate: "2026-11-20",
    })
  );
  assert.equal(upcomingHtml, "");

  const expiredHtml = renderToStaticMarkup(
    React.createElement(OfferBanner, {
      offers: offersConfig.offers,
      referenceDate: "2027-02-01",
    })
  );
  assert.equal(expiredHtml, "");
});

test("BagDrawer renders items, remove button, and promo discount when open", () => {
  const html = renderToStaticMarkup(
    React.createElement(BagDrawer, {
      isOpen: true,
      onClose: () => {},
      items: [{ product: PRODUCTS[0], quantity: 2 }],
      offers: offersConfig.offers,
      referenceDate: "2026-12-13",
      onUpdateQty: () => {},
      onRemoveItem: () => {},
      onClearBag: () => {},
    })
  );
  assert.match(html, /Your Bag \(2\)/);
  assert.match(html, /Remove/);
  assert.match(html, /Clear Bag/);
  assert.match(html, /₹1080/);
  assert.match(html, /BREW15/);
});

test("App reads ?date=YYYY-MM-DD from URL across all 4 offer scenarios", () => {
  const prevWindow = globalThis.window;

  const renderWithUrl = (search, hash = "") => {
    globalThis.window = {
      location: { search, hash },
      addEventListener: () => {},
      removeEventListener: () => {},
      scrollTo: () => {},
    };
    return renderToStaticMarkup(React.createElement(App));
  };

  try {
    // 1. ?date=2026-12-13 -> BREW15 (15% off) appears
    const decHtml = renderWithUrl("?date=2026-12-13");
    assert.match(decHtml, /class="offer-banner"/);
    assert.match(decHtml, /BREW15/);
    assert.match(decHtml, /15% off/i);
    assert.doesNotMatch(decHtml, /Buy 2 Get 1 Free/);

    // 2. ?date=2027-01-05 -> Buy 2 Get 1 Free appears
    const janActiveHtml = renderWithUrl("?date=2027-01-05");
    assert.match(janActiveHtml, /class="offer-banner"/);
    assert.match(janActiveHtml, /Buy 2 Get 1 Free/);
    assert.doesNotMatch(janActiveHtml, /BREW15/);

    // 3. ?date=2027-01-20 -> No offer banner or offer spotlight appears
    const janExpiredHtml = renderWithUrl("?date=2027-01-20");
    assert.doesNotMatch(janExpiredHtml, /class="offer-banner"/);
    assert.doesNotMatch(janExpiredHtml, /class="offer-spotlight"/);

    // 4. ?date=2026-11-20 -> No offer banner or offer spotlight appears
    const novUpcomingHtml = renderWithUrl("?date=2026-11-20");
    assert.doesNotMatch(novUpcomingHtml, /class="offer-banner"/);
    assert.doesNotMatch(novUpcomingHtml, /class="offer-spotlight"/);

    // Bonus: ?date= placed after #product/... hash also works
    const hashQueryHtml = renderWithUrl("", "#product/classic-cold-brew?date=2027-01-05");
    assert.match(hashQueryHtml, /class="offer-banner"/);
    assert.match(hashQueryHtml, /Buy 2 Get 1 Free/);
  } finally {
    globalThis.window = prevWindow;
  }
});
