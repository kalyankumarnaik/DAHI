(function (global) {
  "use strict";

  // Browser-safe runtime environment config (synced from .env via scripts/sync-env.mjs)
  global.KUMBHA_ENV = {
    APP_NAME: "Kumbha Dahi",
    APP_ENV: "development",
    CURRENCY_SYMBOL: "₹",
    DELIVERY_FEE: 30,
    FREE_DELIVERY_THRESHOLD: 299,
    POT_RETURN_CREDIT: 15,
    SUBSCRIPTION_DISCOUNT: 0.1,
    PROMO_DAHI10_RATE: 0.1,
    PROMO_MATKA50_AMOUNT: 50,
    PROMO_MATKA50_MIN: 250,
    ADMIN_LOCKOUT_MAX_ATTEMPTS: 3,
    ADMIN_LOCKOUT_DURATION_MS: 15000,
    API_BASE_URL: "",
    ENABLE_DEMO_SEED: true
  };
})(window);
