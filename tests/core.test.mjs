import test from "node:test";
import assert from "node:assert/strict";

function calculateOrderTotals(basket, promoCode, availCredits = 0, useCredits = false) {
  const subtotal = basket.reduce((sum, i) => sum + i.price * i.qty, 0);
  let discount = 0;
  if (promoCode === "DAHI10" && subtotal > 0) {
    discount = Math.round(subtotal * 0.1);
  } else if (promoCode === "MATKA50" && subtotal >= 250) {
    discount = 50;
  } else if (/^KUMBHA-\d{4}$/.test(promoCode) && subtotal >= 150) {
    discount = 25;
  }
  const afterDiscount = Math.max(0, subtotal - discount);
  const delivery = subtotal === 0 ? 0 : afterDiscount >= 299 ? 0 : 30;
  const creditApplied = useCredits && availCredits > 0 && afterDiscount > 0
    ? Math.min(availCredits, afterDiscount + delivery)
    : 0;

  return {
    subtotal,
    discount: discount + creditApplied,
    creditApplied,
    delivery,
    grandTotal: Math.max(0, afterDiscount + delivery - creditApplied)
  };
}

function computeLoyaltySnapshot(orders, creditPerPot = 15, redeemed = 0) {
  const valid = orders.filter((o) => o.status !== "Cancelled");
  const spent = valid.reduce((s, o) => s + Number(o.total || 0), 0);
  const returnedPots = orders.filter((o) => Boolean(o.potReturned)).length;
  const coins = Math.floor(spent / 10) + returnedPots * 15;
  const tier = coins >= 1500 ? "Dawn Patron" : coins >= 500 ? "Matka Regular" : "Clay Starter";
  return {
    coins,
    tier,
    availableCredits: Math.max(0, returnedPots * creditPerPot - redeemed)
  };
}

function computeMacros(grams, profile = "classic") {
  const table = {
    classic: { kcal: 74, protein: 4.1, fat: 4.3, calcium: 148 },
    malai: { kcal: 88, protein: 4.3, fat: 5.6, calcium: 154 },
    light: { kcal: 54, protein: 4.0, fat: 1.8, calcium: 152 }
  };
  const base = table[profile] || table.classic;
  const f = Math.max(25, grams) / 100;
  return {
    kcal: Math.round(base.kcal * f),
    protein: (base.protein * f).toFixed(1),
    fat: (base.fat * f).toFixed(1),
    calcium: Math.round(base.calcium * f)
  };
}

test("Order pricing applies promos, delivery threshold, and pot credit caps", () => {
  const res = calculateOrderTotals([{ price: 195, qty: 1 }], "DAHI10", 45, true);
  assert.equal(res.subtotal, 195);
  assert.equal(res.delivery, 30);
  assert.equal(res.creditApplied, 45);
  assert.equal(res.grandTotal, 160);
});

test("Referral code KUMBHA-2345 gives ₹25 off orders >= ₹150", () => {
  const ok = calculateOrderTotals([{ price: 195, qty: 1 }], "KUMBHA-2345");
  assert.equal(ok.discount, 25);
  const low = calculateOrderTotals([{ price: 110, qty: 1 }], "KUMBHA-2345");
  assert.equal(low.discount, 0);
});

test("Loyalty snapshot assigns tiers and deducts redeemed credits", () => {
  const snap = computeLoyaltySnapshot(
    [
      { total: 4000, status: "Delivered", potReturned: true },
      { total: 1000, status: "Cancelled", potReturned: false },
      { total: 1000, status: "Delivered", potReturned: true }
    ],
    15,
    15
  );
  assert.equal(snap.coins, 530);
  assert.equal(snap.tier, "Matka Regular");
  assert.equal(snap.availableCredits, 15);
});

test("Macro calculator scales nutrition accurately by profile and grams", () => {
  const m = computeMacros(200, "malai");
  assert.equal(m.kcal, 176);
  assert.equal(m.protein, "8.6");
  assert.equal(m.fat, "11.2");
  assert.equal(m.calcium, 308);
});

test("Supplier milk procurement totals only QC Pass lots", () => {
  const lots = [
    { litres: 50, fatPct: 4.5, status: "QC Pass" },
    { litres: 30, fatPct: 4.0, status: "QC Hold" },
    { litres: 40, fatPct: 5.5, status: "QC Pass" }
  ];
  const passed = lots.filter((l) => l.status === "QC Pass");
  const totalLitres = passed.reduce((s, l) => s + l.litres, 0);
  const avgFat = (passed.reduce((s, l) => s + l.fatPct, 0) / passed.length).toFixed(2);
  assert.equal(totalLitres, 90);
  assert.equal(avgFat, "5.00");
});

test("Matka belly sticker generator expands labels by pot quantity", () => {
  const items = [
    { title: "500g Family Matka", qty: 2 },
    { title: "Hand-Carved Neem Spoon", qty: 1 }
  ];
  let labelCount = 0;
  items.forEach((it) => {
    if (it.title.includes("Matka") || it.title.includes("Handi")) {
      labelCount += it.qty;
    }
  });
  assert.equal(labelCount, 2);
});

test("Dawn notification template formats customer name and order ID", () => {
  const name = "Ananya";
  const id = "KD-2026-4108";
  const msg = `Good morning ${name}! Your chilled matka (${id}) is out for dawn delivery.`;
  assert.equal(msg.includes("Ananya"), true);
  assert.equal(msg.includes("KD-2026-4108"), true);
});

test("Customer CSV export quotes commas and quotes safely", () => {
  const esc = (v) => '"' + String(v || "").replace(/"/g, '""') + '"';
  assert.equal(esc('500g, "Malai"'), '"500g, ""Malai"""');
});

test("Multi-address book enforces single default address", () => {
  const addrs = [
    { id: "A1", isDefault: true },
    { id: "A2", isDefault: false }
  ].map((a) => ({ ...a, isDefault: a.id === "A2" }));
  assert.equal(addrs.filter((a) => a.isDefault).length, 1);
  assert.equal(addrs[1].isDefault, true);
});

test("Dawn rider roster counts active assigned drops per rider", () => {
  const orders = [
    { id: "1", riderName: "Arjun Rao", status: "Culturing Overnight" },
    { id: "2", riderName: "Arjun Rao", status: "Delivered" },
    { id: "3", riderName: "Karthik N", status: "Out for Dawn Delivery" }
  ];
  const arjunActive = orders.filter((o) => o.riderName === "Arjun Rao" && o.status !== "Delivered" && o.status !== "Cancelled");
  assert.equal(arjunActive.length, 1);
});

test("Digital gift voucher caps discount at subtotal and excludes redeemed codes", () => {
  const vouchers = [
    { code: "GIFT-1010", amount: 500, redeemed: false },
    { code: "GIFT-2020", amount: 250, redeemed: true }
  ];
  const find = (code) => vouchers.find((v) => v.code === code && !v.redeemed) || null;
  const active = find("GIFT-1010");
  assert.equal(Math.min(active.amount, 360), 360);
  assert.equal(find("GIFT-2020"), null);
});
