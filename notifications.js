(function () {
  "use strict";

  const ORDERS_KEY = "kumbha_dahi_orders_v1";

  const orderSel = document.getElementById("notifOrderSelect");
  const stageSel = document.getElementById("notifStageSelect");
  const previewEl = document.getElementById("notifPreviewText");
  const copyBtn = document.getElementById("copyNotifBtn");
  const statusEl = document.getElementById("notifCopyStatus");

  if (!orderSel || !stageSel || !previewEl) return;

  function loadOrders() {
    try {
      return JSON.parse(window.localStorage.getItem(ORDERS_KEY) || "[]");
    } catch (_err) {
      return [];
    }
  }

  function formatTemplate(order, stage) {
    const name = (order && order.customer && order.customer.name) || "Friend";
    const id = (order && order.id) || "KD-2026-0001";
    const drop = (order && order.deliveryDate) || "tomorrow morning";

    if (stage === "culturing") {
      return "Namaste " + name + "! Your Kumbha Dahi order " + id + " has been poured into fired clay at 10:00 PM and is setting quietly overnight for your " + drop + " drop.";
    }
    if (stage === "dispatch") {
      return "Good morning " + name + "! Your chilled matka (" + id + ") is out for dawn delivery and will arrive at your doorstep shortly.";
    }
    return "Delivered! Enjoy your fresh clay-set curd (" + id + "). Rinse and leave the empty terracotta pot outside on your next order for ₹15 clay credit.";
  }

  function populateOrders() {
    const orders = loadOrders();
    orderSel.innerHTML = "";
    if (orders.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Demo Order (KD-2026-0001)";
      orderSel.appendChild(opt);
      updatePreview();
      return;
    }

    orders.forEach(function (ord) {
      const opt = document.createElement("option");
      opt.value = ord.id;
      opt.textContent = ord.id + " · " + (ord.customer ? ord.customer.name : "Customer");
      orderSel.appendChild(opt);
    });
    updatePreview();
  }

  function updatePreview() {
    const orders = loadOrders();
    const match = orders.find(function (o) { return o.id === orderSel.value; }) || null;
    previewEl.value = formatTemplate(match, stageSel.value);
  }

  orderSel.addEventListener("change", updatePreview);
  stageSel.addEventListener("change", updatePreview);

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const text = previewEl.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (statusEl) statusEl.textContent = "Copied message to clipboard!";
        }).catch(function () {
          if (statusEl) statusEl.textContent = "Ready to copy from text box.";
        });
      } else if (statusEl) {
        statusEl.textContent = "Ready to copy from text box.";
      }
    });
  }

  window.addEventListener("storage", populateOrders);
  populateOrders();
})();
