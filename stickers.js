(function () {
  "use strict";

  const ORDERS_KEY = "kumbha_dahi_orders_v1";
  const grid = document.getElementById("stickerPreviewGrid");
  const printBtn = document.getElementById("printStickersBtn");

  if (!grid) return;

  function loadOrders() {
    try {
      return JSON.parse(window.localStorage.getItem(ORDERS_KEY) || "[]");
    } catch (_err) {
      return [];
    }
  }

  function buildLabels(orders) {
    const labels = [];
    orders
      .filter(function (o) {
        return o.status !== "Delivered" && o.status !== "Cancelled";
      })
      .forEach(function (ord) {
        (ord.items || []).forEach(function (it) {
          if (String(it.title || "").indexOf("Matka") === -1 && String(it.title || "").indexOf("Handi") === -1) {
            return;
          }
          const count = Math.max(1, Number(it.qty || 1));
          for (let q = 0; q < count; q++) {
            labels.push({
              orderId: ord.id,
              customer: ord.customer ? ord.customer.name : "Customer",
              pot: it.title,
              profile: (it.subtitle || "").split(" · ")[0] || "Classic A2",
              dropDate: ord.deliveryDate || "Tomorrow",
              batch: "B-2026-14"
            });
          }
        });
      });
    return labels;
  }

  function render() {
    const labels = buildLabels(loadOrders());
    grid.innerHTML = "";
    if (labels.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.gridColumn = "1 / -1";
      empty.textContent = "No active matka labels to print. Load Sample Orders or place a batch.";
      grid.appendChild(empty);
      return;
    }

    labels.forEach(function (lbl) {
      const card = document.createElement("div");
      card.className = "batch-chip sticker-card";

      const brand = document.createElement("strong");
      brand.style.color = "#B85636";
      brand.textContent = "KUMBHA DAHI · " + lbl.pot;

      const cust = document.createElement("div");
      cust.style.fontSize = "0.84rem";
      cust.style.marginTop = "0.25rem";
      cust.textContent = lbl.orderId + " · " + lbl.customer;

      const meta = document.createElement("small");
      meta.style.color = "#575049";
      meta.textContent = lbl.profile + " · Batch " + lbl.batch + " · Drop " + lbl.dropDate;

      card.appendChild(brand);
      card.appendChild(cust);
      card.appendChild(meta);
      grid.appendChild(card);
    });
  }

  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  window.addEventListener("storage", render);
  render();
})();
