import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getActiveOffers,
  isOfferActive,
  toLocalDateString,
} from "../src/utils/offerUtils.js";

const offersConfig = JSON.parse(
  readFileSync(new URL("../src/data/offers.json", import.meta.url), "utf-8")
);

test("BREW15 offer is active on 2026-12-13 and boundary dates", () => {
  const activeMid = getActiveOffers(offersConfig.offers, "2026-12-13");
  assert.equal(activeMid.length, 1);
  assert.equal(activeMid[0].id, "brew15-winter");
  assert.equal(activeMid[0].couponCode, "BREW15");

  // Inclusive boundary dates
  assert.equal(getActiveOffers(offersConfig.offers, "2026-12-01").length, 1);
  assert.equal(getActiveOffers(offersConfig.offers, "2026-12-31").length, 1);
});

test("Buy 2 Get 1 Free offer is upcoming now and active in Jan 2027", () => {
  // Upcoming relative to 2026-12-13: should NOT appear on 2026-12-13
  const decActive = getActiveOffers(offersConfig.offers, "2026-12-13");
  assert.equal(
    decActive.some((o) => o.id === "buy2-get1-newyear"),
    false
  );

  // Active inside Jan 1 - Jan 15, 2027
  const janActive = getActiveOffers(offersConfig.offers, "2027-01-05");
  assert.equal(janActive.length, 1);
  assert.equal(janActive[0].id, "buy2-get1-newyear");
  assert.equal(janActive[0].couponCode, null);
});

test("Banner hides automatically for expired and upcoming gap dates", () => {
  // Before Dec 1, 2026 (upcoming)
  assert.deepEqual(getActiveOffers(offersConfig.offers, "2026-11-20"), []);
  // After Jan 15, 2027 (expired)
  assert.deepEqual(getActiveOffers(offersConfig.offers, "2027-01-20"), []);
  // Invalid calendar date safely ignored
  assert.equal(toLocalDateString("2027-02-30"), null);
});

test("Inactive flag disables offer even during valid dates", () => {
  const disabledOffer = {
    ...offersConfig.offers[0],
    active: false,
  };
  assert.equal(isOfferActive(disabledOffer, "2026-12-13"), false);
});

test("toLocalDateString formats Date objects without UTC drift", () => {
  const localDec13 = new Date(2026, 11, 13, 0, 15, 0);
  assert.equal(toLocalDateString(localDec13), "2026-12-13");
});
