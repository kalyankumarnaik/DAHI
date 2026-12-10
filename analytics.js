(function () {
  "use strict";

  const ORDERS_KEY = "kumbha_dahi_orders_v1";
  const canvas = document.getElementById("adminDemandChart");
  const summaryEl = document.getElementById("analyticsChartSummary");

  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  function loadOrders() {
    try {
      return JSON.parse(window.localStorage.getItem(ORDERS_KEY) || "[]");
    } catch (_err) {
      return [];
    }
  }

  function bucketOrders(orders) {
    const buckets = [
      { label: "250g Matka", units: 0, revenue: 0, color: "#38A8E0" },
      { label: "500g Matka", units: 0, revenue: 0, color: "#B85636" },
      { label: "1kg Handi", units: 0, revenue: 0, color: "#87371D" },
      { label: "Pairings", units: 0, revenue: 0, color: "#575049" }
    ];

    orders
      .filter(function (o) { return o.status !== "Cancelled"; })
      .forEach(function (ord) {
        (ord.items || []).forEach(function (it) {
          const title = String(it.title || "");
          let target = buckets[3];
          if (title.indexOf("250g") !== -1) target = buckets[0];
          else if (title.indexOf("500g") !== -1) target = buckets[1];
          else if (title.indexOf("1kg") !== -1) target = buckets[2];

          const qty = Number(it.qty || 1);
          const rev = Number(it.price || 0) * qty;
          target.units += qty;
          target.revenue += rev;
        });
      });

    return buckets;
  }

  function drawChart() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width || 680;
    const h = rect.height || 230;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#FAF6EE";
    ctx.fillRect(0, 0, w, h);

    const orders = loadOrders();
    const buckets = bucketOrders(orders);
    const maxRev = Math.max(
      100,
      buckets.reduce(function (m, b) { return Math.max(m, b.revenue); }, 0)
    );
    const totalUnits = buckets.reduce(function (s, b) { return s + b.units; }, 0);
    const totalRev = buckets.reduce(function (s, b) { return s + b.revenue; }, 0);

    if (summaryEl) {
      summaryEl.textContent = totalUnits + " units · ₹" + totalRev + " across active & delivered orders";
    }

    const padL = 44;
    const padR = 24;
    const padT = 28;
    const padB = 38;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Horizontal grid lines
    ctx.strokeStyle = "rgba(28, 25, 23, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = padT + (plotH * i) / 3;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    const slotW = plotW / buckets.length;
    const barW = Math.min(72, slotW * 0.5);

    buckets.forEach(function (b, idx) {
      const cx = padL + slotW * (idx + 0.5);
      const barH = b.revenue > 0 ? Math.max(8, (b.revenue / maxRev) * plotH) : 4;
      const barY = padT + plotH - barH;

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, barY, barW, barH, [8, 8, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#1C1917";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("₹" + b.revenue + " (" + b.units + ")", cx, barY - 8);

      ctx.fillStyle = "#575049";
      ctx.font = "12px sans-serif";
      ctx.fillText(b.label, cx, h - 14);
    });
  }

  window.addEventListener("resize", drawChart);
  window.addEventListener("storage", drawChart);
  drawChart();
})();
