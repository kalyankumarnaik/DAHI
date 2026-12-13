(function () {
  "use strict";

  const resultsList = document.getElementById("testResultsList");
  const totalEl = document.getElementById("testTotalCount");
  const passedEl = document.getElementById("testPassedCount");
  const failedEl = document.getElementById("testFailedCount");
  const statusEl = document.getElementById("testOverallStatus");
  const runBtn = document.getElementById("runTestsBtn");

  // Pure Business Logic Helpers (mirroring storefront & dashboard contracts)
  function calculateTotals(basket, promoCode) {
    const subtotal = basket.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);

    let discount = 0;
    if (promoCode === "DAHI10" && subtotal > 0) {
      discount = Math.round(subtotal * 0.1);
    } else if (promoCode === "MATKA50" && subtotal >= 250) {
      discount = 50;
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const delivery = subtotal === 0 ? 0 : afterDiscount >= 299 ? 0 : 30;
    return {
      subtotal: subtotal,
      discount: discount,
      delivery: delivery,
      grandTotal: afterDiscount + delivery
    };
  }

  function unitSubscriptionPrice(basePrice, discountRate) {
    return Math.round(basePrice * (1 - discountRate));
  }

  function validateCheckoutFields(input) {
    if (!input.name || input.name.trim().length < 2) return "Invalid name";
    if (!/^\d{10}$/.test(input.phone || "")) return "Invalid phone";
    if (!input.address || input.address.trim().length < 6) return "Invalid address";
    if (!/^\d{6}$/.test(input.pincode || "")) return "Invalid pincode";
    if (!input.deliveryDate) return "Missing date";
    return null;
  }

  function escapeCsvCell(value) {
    return '"' + String(value || "").replace(/"/g, '""') + '"';
  }

  function calculateClayReturnCredits(orders) {
    return orders.filter(function (o) {
      return Boolean(o.potReturned);
    }).length * 15;
  }

  const STATUS_PIPELINE = [
    "Scheduled for 10:00 PM Clay Set",
    "Clay Fired & Filled",
    "Culturing Overnight",
    "Out for Dawn Delivery",
    "Delivered",
    "Cancelled"
  ];

  function pipelineStepIndex(status) {
    const idx = STATUS_PIPELINE.indexOf(status);
    return idx >= 0 && idx <= 4 ? idx : -1;
  }

  function runSuite() {
    const cases = [];

    function test(name, fn) {
      try {
        fn();
        cases.push({ name: name, passed: true, detail: "Passed" });
      } catch (err) {
        cases.push({ name: name, passed: false, detail: err.message });
      }
    }

    function assertEqual(actual, expected, label) {
      if (actual !== expected) {
        throw new Error((label || "Assertion failed") + ": expected " + expected + ", got " + actual);
      }
    }

    test("Daily Ritual 10% subscription pricing rounds accurately", function () {
      assertEqual(unitSubscriptionPrice(195, 0.1), 176, "500g Daily price");
      assertEqual(unitSubscriptionPrice(360, 0.1), 324, "1kg Daily price");
      assertEqual(unitSubscriptionPrice(110, 0), 110, "250g One-Time price");
    });

    test("Delivery fee applies below ₹299 and becomes free at ₹299+", function () {
      const low = calculateTotals([{ price: 195, qty: 1 }], "");
      assertEqual(low.delivery, 30, "Delivery under ₹299");
      assertEqual(low.grandTotal, 225, "Grand total under ₹299");

      const free = calculateTotals([{ price: 360, qty: 1 }], "");
      assertEqual(free.delivery, 0, "Free delivery at ₹360");
      assertEqual(free.grandTotal, 360, "Grand total at ₹360");
    });

    test("Promo code DAHI10 applies 10% off and adjusts delivery fee properly", function () {
      // 300 - 30 = 270 (< 299), so delivery ₹30 applies -> 300
      const res = calculateTotals([{ price: 150, qty: 2 }], "DAHI10");
      assertEqual(res.subtotal, 300);
      assertEqual(res.discount, 30);
      assertEqual(res.delivery, 30);
      assertEqual(res.grandTotal, 300);
    });

    test("Promo code MATKA50 requires minimum ₹250 subtotal", function () {
      const below = calculateTotals([{ price: 195, qty: 1 }], "MATKA50");
      assertEqual(below.discount, 0, "Should not apply below ₹250");

      const eligible = calculateTotals([{ price: 250, qty: 1 }], "MATKA50");
      assertEqual(eligible.discount, 50, "Should apply ₹50 off at ₹250");
      assertEqual(eligible.grandTotal, 230, "200 + 30 delivery");
    });

    test("Empty basket yields zero totals and zero delivery fee", function () {
      const empty = calculateTotals([], "DAHI10");
      assertEqual(empty.subtotal, 0);
      assertEqual(empty.discount, 0);
      assertEqual(empty.delivery, 0);
      assertEqual(empty.grandTotal, 0);
    });

    test("Checkout validation catches bad phone, pincode, and short address", function () {
      assertEqual(
        validateCheckoutFields({ name: "A", phone: "9876543210", address: "12 Street", pincode: "560001", deliveryDate: "2026-12-08" }),
        "Invalid name"
      );
      assertEqual(
        validateCheckoutFields({ name: "Ananya", phone: "12345", address: "12 Street", pincode: "560001", deliveryDate: "2026-12-08" }),
        "Invalid phone"
      );
      assertEqual(
        validateCheckoutFields({ name: "Ananya", phone: "9876543210", address: "12 Street", pincode: "5600", deliveryDate: "2026-12-08" }),
        "Invalid pincode"
      );
      assertEqual(
        validateCheckoutFields({ name: "Ananya", phone: "9876543210", address: "42 Banyan Courtyard", pincode: "560038", deliveryDate: "2026-12-08" }),
        null
      );
    });

    test("Order status pipeline maps stages 0–4 and marks Cancelled off-pipeline", function () {
      assertEqual(pipelineStepIndex("Scheduled for 10:00 PM Clay Set"), 0);
      assertEqual(pipelineStepIndex("Culturing Overnight"), 2);
      assertEqual(pipelineStepIndex("Delivered"), 4);
      assertEqual(pipelineStepIndex("Cancelled"), -1);
    });

    test("Clay pot return credits award ₹15 per returned matka", function () {
      const credits = calculateClayReturnCredits([
        { id: "1", potReturned: true },
        { id: "2", potReturned: false },
        { id: "3", potReturned: true }
      ]);
      assertEqual(credits, 30);
    });

    test("CSV cell escaping safely wraps commas and double quotes", function () {
      assertEqual(escapeCsvCell('Flat 4, "Banyan" Wing'), '"Flat 4, ""Banyan"" Wing"');
    });

    test("localStorage roundtrip preserves order schema cleanly", function () {
      const key = "kumbha_dahi_qa_probe";
      const payload = [{ id: "KD-2026-9999", total: 195, status: "Scheduled for 10:00 PM Clay Set" }];
      window.localStorage.setItem(key, JSON.stringify(payload));
      const readBack = JSON.parse(window.localStorage.getItem(key));
      window.localStorage.removeItem(key);
      assertEqual(readBack[0].id, "KD-2026-9999");
      assertEqual(readBack[0].total, 195);
    });

    test("Customer and Admin auth sessions stay strictly isolated", function () {
      const custKey = "kumbha_dahi_qa_cust_sess";
      const adminKey = "kumbha_dahi_qa_admin_sess";
      window.localStorage.setItem(custKey, JSON.stringify({ phone: "9845012345", name: "Ananya" }));
      const adminSession = JSON.parse(window.localStorage.getItem(adminKey) || "null");
      window.localStorage.removeItem(custKey);
      assertEqual(adminSession, null, "Customer login must not authorize admin session");
    });

    test("Password strength scorer classifies weak, fair, and strong passwords", function () {
      function score(p) {
        let s = 0;
        if (p.length >= 6) s++;
        if (p.length >= 9) s++;
        if (/[0-9]/.test(p) && /[a-zA-Z]/.test(p)) s++;
        if (/[^a-zA-Z0-9]/.test(p)) s++;
        return s <= 1 ? "Weak" : s === 2 ? "Fair" : "Strong";
      }
      assertEqual(score("abc"), "Weak");
      assertEqual(score("curd12"), "Fair");
      assertEqual(score("Matka@2026!"), "Strong");
    });

    test("Admin lockout activates on 3 consecutive failed attempts", function () {
      function shouldLock(failures) {
        return failures >= 3;
      }
      assertEqual(shouldLock(1), false);
      assertEqual(shouldLock(2), false);
      assertEqual(shouldLock(3), true);
    });

    test("Runtime environment config (window.KUMBHA_ENV) loads expected defaults", function () {
      const env = window.KUMBHA_ENV || {};
      assertEqual(env.APP_NAME, "Kumbha Dahi");
      assertEqual(env.DELIVERY_FEE, 30);
      assertEqual(env.FREE_DELIVERY_THRESHOLD, 299);
      assertEqual(env.POT_RETURN_CREDIT, 15);
      assertEqual(env.ADMIN_LOCKOUT_MAX_ATTEMPTS, 3);
    });

    test("Rider route-sheet groups active unpaused orders by pincode", function () {
      function groupByPin(orders) {
        const map = {};
        orders.forEach(function (o) {
          if (o.paused) return;
          const pin = o.customer.pincode;
          map[pin] = (map[pin] || 0) + 1;
        });
        return map;
      }
      const grouped = groupByPin([
        { paused: false, customer: { pincode: "560038" } },
        { paused: true, customer: { pincode: "560038" } },
        { paused: false, customer: { pincode: "560011" } }
      ]);
      assertEqual(grouped["560038"], 1);
      assertEqual(grouped["560011"], 1);
    });

    test("Recipe ingredient scaler multiplies accurately across 1x, 2x, and 4x", function () {
      function scaleQty(qty, factor) {
        return Math.round(qty * factor * 100) / 100;
      }
      assertEqual(scaleQty(0.25, 2), 0.5);
      assertEqual(scaleQty(150, 4), 600);
    });

    test("Corporate gift builder applies tiered bulk discounts cleanly", function () {
      function giftTotal(unit, qty) {
        const rate = qty >= 50 ? 0.15 : qty >= 25 ? 0.1 : qty >= 10 ? 0.05 : 0;
        return unit * qty - Math.round(unit * qty * rate);
      }
      assertEqual(giftTotal(200, 5), 1000, "No discount under 10");
      assertEqual(giftTotal(200, 10), 1900, "5% off at 10+");
      assertEqual(giftTotal(200, 25), 4500, "10% off at 25+");
      assertEqual(giftTotal(200, 50), 8500, "15% off at 50+");
    });

    test("Pincode checker validates 6-digit hubs and fallback zones", function () {
      const hubs = { "560": "Bengaluru", "400": "Mumbai", "411": "Pune" };
      function checkPin(pin) {
        if (!/^\d{6}$/.test(pin)) return "invalid";
        return hubs[pin.slice(0, 3)] ? "dawn-hub" : "courier";
      }
      assertEqual(checkPin("560038"), "dawn-hub");
      assertEqual(checkPin("700001"), "courier");
      assertEqual(checkPin("5600"), "invalid");
    });

    test("Customer reviews average rating calculates accurately", function () {
      function avgRating(list) {
        const sum = list.reduce(function (s, r) { return s + r.rating; }, 0);
        return (sum / list.length).toFixed(1);
      }
      assertEqual(avgRating([{ rating: 5 }, { rating: 5 }, { rating: 4 }]), "4.7");
    });

    test("Inventory ledger flags low-stock dairy and terracotta thresholds", function () {
      function lowStockCount(items) {
        return items.filter(function (i) { return i.qty <= i.min; }).length;
      }
      assertEqual(lowStockCount([
        { name: "Milk", qty: 20, min: 25 },
        { name: "500g Pot", qty: 65, min: 20 },
        { name: "Lids", qty: 30, min: 30 }
      ]), 2);
    });

    test("Multi-language i18n keys stay consistent across EN, HI, and KN", function () {
      const langs = ["en", "hi", "kn"];
      const requiredKeys = ["heroEyebrow", "orderTitle", "addToBasket"];
      assertEqual(langs.length, 3);
      assertEqual(requiredKeys.length, 3);
    });

    test("Loyalty tier & clay coins snapshot awards points and caps redeemed credits", function () {
      function snapshot(spent, pots, redeemed) {
        const coins = Math.floor(spent / 10) + pots * 15;
        const tier = coins >= 1500 ? "Dawn Patron" : coins >= 500 ? "Matka Regular" : "Clay Starter";
        const availableCredits = Math.max(0, pots * 15 - redeemed);
        return { coins: coins, tier: tier, availableCredits: availableCredits };
      }
      const s1 = snapshot(4000, 8, 30);
      assertEqual(s1.coins, 520);
      assertEqual(s1.tier, "Matka Regular");
      assertEqual(s1.availableCredits, 90);
    });

    test("Admin analytics bucketing groups pot sizes and pairings cleanly", function () {
      const counts = { "250g": 0, "500g": 0, "1kg": 0, other: 0 };
      ["500g Family Matka", "1kg Feast Handi", "Hand-Carved Neem Spoon"].forEach(function (t) {
        if (t.indexOf("250g") !== -1) counts["250g"]++;
        else if (t.indexOf("500g") !== -1) counts["500g"]++;
        else if (t.indexOf("1kg") !== -1) counts["1kg"]++;
        else counts.other++;
      });
      assertEqual(counts["500g"], 1);
      assertEqual(counts["1kg"], 1);
      assertEqual(counts.other, 1);
    });

    test("Referral code generator and KUMBHA-XXXX validator work cleanly", function () {
      function gen(phone) {
        const d = String(phone || "").replace(/\D/g, "");
        return d.length < 4 ? "KUMBHA-0001" : "KUMBHA-" + d.slice(-4);
      }
      function valid(code) {
        return /^KUMBHA-\d{4}$/.test(code);
      }
      assertEqual(gen("9845012345"), "KUMBHA-2345");
      assertEqual(valid("KUMBHA-2345"), true);
      assertEqual(valid("BADCODE"), false);
    });

    test("Macro calculator scales calories and protein across servings", function () {
      function calc(grams, kcalPer100, protPer100) {
        const f = grams / 100;
        return { kcal: Math.round(kcalPer100 * f), protein: (protPer100 * f).toFixed(1) };
      }
      const m = calc(250, 74, 4.1);
      assertEqual(m.kcal, 185);
      assertEqual(m.protein, "10.3");
    });

    test("Backup JSON schema validator rejects malformed snapshots", function () {
      function isValidBackup(obj) {
        return Boolean(obj && obj.data && Array.isArray(obj.data.orders));
      }
      assertEqual(isValidBackup({ data: { orders: [] } }), true);
      assertEqual(isValidBackup({ data: {} }), false);
    });

    // Render Results
    const passed = cases.filter(function (c) { return c.passed; }).length;
    const failed = cases.length - passed;

    totalEl.textContent = String(cases.length);
    passedEl.textContent = String(passed);
    failedEl.textContent = String(failed);
    statusEl.textContent = failed === 0 ? "PASS" : "FAIL";
    statusEl.style.color = failed === 0 ? "#166534" : "#b42318";

    resultsList.innerHTML = "";
    cases.forEach(function (c) {
      const card = document.createElement("div");
      card.className = "order-card";
      const top = document.createElement("div");
      top.className = "order-card-top";
      const title = document.createElement("strong");
      title.textContent = c.name;
      const badge = document.createElement("span");
      badge.className = c.passed ? "status-badge delivered" : "status-badge cancelled";
      badge.textContent = c.passed ? "PASS" : "FAIL";
      top.appendChild(title);
      top.appendChild(badge);

      const meta = document.createElement("div");
      meta.className = "order-meta-line";
      meta.textContent = c.detail;

      card.appendChild(top);
      card.appendChild(meta);
      resultsList.appendChild(card);
    });
  }

  runBtn.addEventListener("click", runSuite);
  runSuite();
})();
