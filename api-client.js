(function (global) {
  "use strict";

  function resolveBaseUrl() {
    const env = global.KUMBHA_ENV || {};
    if (env.API_BASE_URL) {
      return String(env.API_BASE_URL).replace(/\/+$/, "");
    }
    if (global.location && (global.location.protocol === "http:" || global.location.protocol === "https:")) {
      return "";
    }
    return null;
  }

  async function requestJson(path, options) {
    const base = resolveBaseUrl();
    if (base === null || typeof global.fetch !== "function") return null;

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(function () { controller.abort(); }, 1800) : null;

    try {
      const res = await global.fetch(base + path, Object.assign({
        headers: { "Content-Type": "application/json" },
        signal: controller ? controller.signal : undefined
      }, options || {}));
      if (!res.ok) return null;
      return await res.json();
    } catch (_err) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  global.KumbhaApi = {
    isAvailable: function () {
      return resolveBaseUrl() !== null;
    },
    fetchOrders: function () {
      return requestJson("/api/orders", { method: "GET" });
    },
    createOrder: function (order) {
      return requestJson("/api/orders", {
        method: "POST",
        body: JSON.stringify(order)
      });
    },
    patchOrder: function (id, patch) {
      return requestJson("/api/orders/" + encodeURIComponent(id), {
        method: "PATCH",
        body: JSON.stringify(patch)
      });
    },
    createReview: function (review) {
      return requestJson("/api/reviews", {
        method: "POST",
        body: JSON.stringify(review)
      });
    }
  };
})(window);
