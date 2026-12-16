// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPlans, modelKey, parseDevices, parseReviews } from "./publicData.ts";

const rates = [
  { label: "Long Rent", min_days: 6, max_days: null, daily_rate: 1500, handling_fee: 0 },
  { label: "Premium", min_days: 1, max_days: 2, daily_rate: 2500, handling_fee: 300 },
  { label: "Standard", min_days: 3, max_days: 5, daily_rate: 2000, handling_fee: 0 },
];

test("modelKey ignores spacing and case", () => {
  assert.equal(modelKey("iPhone 17 Promax"), modelKey("iPhone 17 Pro Max"));
});

test("parseDevices merges the same model across branches and drops bad rows", () => {
  const out = parseDevices([
    { device_name: "iPhone 17 Pro Max", storage: "256GB", color: "Silver", branch: "Guagua", inclusions: ["Charger", "Pouch"], rates },
    { device_name: "iPhone 17 Promax", storage: "256GB", color: "Silver", branch: "Angeles", inclusions: ["Pouch", "Mini Fan"], rates: [] },
    { device_name: "", storage: "1TB", color: "Blue" },
    null,
  ]);
  assert.equal(out.length, 1);
  assert.deepEqual(out[0].branches, ["Guagua", "Angeles"]);
  assert.deepEqual(out[0].inclusions, ["Charger", "Pouch", "Mini Fan"]);
  assert.deepEqual(out[0].rates.map((r) => r.label), ["Premium", "Standard", "Long Rent"]);
});

test("buildPlans reads rates and handling fees from the data", () => {
  const plans = buildPlans(parseDevices([{ device_name: "A", storage: "1", color: "x", rates }]));
  assert.deepEqual(plans.map((p) => [p.name, p.price, p.duration, p.highlight]), [
    ["Premium", "₱2,500", "1–2 days", false], ["Standard", "₱2,000", "3–5 days", true], ["Long Rent", "₱1,500", "6+ days", false],
  ]);
  assert.ok(plans[0].features.includes("Additional ₱300 handling fee"));
  assert.ok(plans[1].features.includes("Free handling fee"));
});

test("buildPlans shows 'from' when devices price a range differently", () => {
  const cheap = rates.map((r) => ({ ...r, daily_rate: r.daily_rate - 500 }));
  const plans = buildPlans(parseDevices([
    { device_name: "A", storage: "1", color: "x", rates },
    { device_name: "B", storage: "1", color: "x", rates: cheap },
  ]));
  assert.equal(plans[0].price, "₱2,000");
  assert.equal(plans[0].per, "per day, from");
});

test("parseReviews builds safe photo URLs and defaults the name", () => {
  const base = "https://x.supabase.co/storage/v1/object/public/review-photos";
  const out = parseReviews([
    { id: "1", display_name: "Ana R.", rating: 5, review_text: "Great", photo_path: "a/b c.jpg", branch: "Guagua" },
    { id: "2", display_name: null, rating: 4, review_text: null, photo_path: "../secret.jpg" },
    { id: "3", rating: 9 },
  ], base);
  assert.equal(out.length, 2);
  assert.equal(out[0].image, `${base}/a/b%20c.jpg`);
  assert.equal(out[0].role, "Guagua");
  assert.equal(out[1].name, "ParamShots renter");
  assert.equal(out[1].image, undefined);
});
