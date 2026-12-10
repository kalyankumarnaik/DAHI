(function (global) {
  "use strict";

  const ORDERS_KEY = "kumbha_dahi_orders_v1";
  const REDEEMED_CREDITS_KEY = "kumbha_dahi_redeemed_credits_v1";

  function getOrdersSafe() {
    try {
      return JSON.parse(window.localStorage.getItem(ORDERS_KEY) || "[]");
    } catch (_err) {
      return [];
    }
  }

  function getRedeemedTotal() {
    try {
      return Math.max(0, Number(window.localStorage.getItem(REDEEMED_CREDITS_KEY) || "0") || 0);
    } catch (_err) {
      return 0;
    }
  }

  function computeLoyaltySnapshot(orders, creditPerPot, redeemedAmount) {
    const validOrders = orders.filter(function (o) {
      return o.status !== "Cancelled";
    });
    const totalSpent = validOrders.reduce(function (s, o) {
      return s + Number(o.total || 0);
    }, 0);
    const returnedPots = orders.filter(function (o) {
      return Boolean(o.potReturned);
    }).length;

    const coins = Math.floor(totalSpent / 10) + returnedPots * 15;
    const grossCredits = returnedPots * creditPerPot;
    const availableCredits = Math.max(0, grossCredits - redeemedAmount);

    let tier = "Clay Starter";
    let nextTarget = 500;
    if (coins >= 1500) {
      tier = "Dawn Patron";
      nextTarget = 1500;
    } else if (coins >= 500) {
      tier = "Matka Regular";
      nextTarget = 1500;
    }

    const progressPct = tier === "Dawn Patron" ? 100 : Math.min(100, Math.round((coins / nextTarget) * 100));

    return {
      coins: coins,
      tier: tier,
      nextTarget: nextTarget,
      progressPct: progressPct,
      returnedPots: returnedPots,
      availableCredits: availableCredits
    };
  }

  function renderLoyaltyPanel() {
    const panel = document.getElementById("customerLoyaltyPanel");
    if (!panel) return;

    const env = global.KUMBHA_ENV || {};
    const unit = typeof env.POT_RETURN_CREDIT === "number" ? env.POT_RETURN_CREDIT : 15;
    const snap = computeLoyaltySnapshot(getOrdersSafe(), unit, getRedeemedTotal());

    const tierEl = document.getElementById("loyaltyTierBadge");
    const coinsEl = document.getElementById("loyaltyCoinsValue");
    const availEl = document.getElementById("loyaltyAvailableCredits");
    const fillEl = document.getElementById("loyaltyProgressFill");
    const noteEl = document.getElementById("loyaltyProgressNote");

    if (tierEl) tierEl.textContent = snap.tier;
    if (coinsEl) coinsEl.textContent = snap.coins + " Clay Coins";
    if (availEl) availEl.textContent = "₹" + snap.availableCredits + " redeemable at checkout";
    if (fillEl) fillEl.style.width = snap.progressPct + "%";
    if (noteEl) {
      noteEl.textContent =
        snap.tier === "Dawn Patron"
          ? "Top tier unlocked — priority 6:00 AM drops & complimentary festival lids."
          : snap.nextTarget - snap.coins + " more Clay Coins to reach " + (snap.tier === "Clay Starter" ? "Matka Regular" : "Dawn Patron") + ".";
    }
  }

  global.KumbhaLoyalty = {
    computeSnapshot: computeLoyaltySnapshot,
    refresh: renderLoyaltyPanel,
    getAvailableCredits: function () {
      const env = global.KUMBHA_ENV || {};
      const unit = typeof env.POT_RETURN_CREDIT === "number" ? env.POT_RETURN_CREDIT : 15;
      return computeLoyaltySnapshot(getOrdersSafe(), unit, getRedeemedTotal()).availableCredits;
    },
    redeemCredits: function (amount) {
      if (amount <= 0) return;
      const next = getRedeemedTotal() + amount;
      try {
        window.localStorage.setItem(REDEEMED_CREDITS_KEY, String(next));
      } catch (_err) {
        // Ignore storage error
      }
      renderLoyaltyPanel();
    }
  };

  renderLoyaltyPanel();
  window.addEventListener("storage", renderLoyaltyPanel);
})(window);
