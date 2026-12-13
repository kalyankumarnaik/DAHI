(function () {
  "use strict";

  const ORDERS_KEY = "kumbha_dahi_orders_v1";
  const exportBtn = document.getElementById("custExportCsvBtn");
  const listEl = document.getElementById("careGuideList");
  const toastEl = document.getElementById("dashToast");

  const CARE_TIPS = [
    {
      title: "Keep the Clay Lid On in the Fridge",
      body: "Always chill your opened matka between 2°C and 5°C with its breathable terracotta lid to preserve live probiotics without drying out the top cream layer."
    },
    {
      title: "Use a Clean Wooden or Steel Spoon",
      body: "Scoop gently from one edge rather than stirring the whole pot—this keeps the remaining set curd firm and prevents whey separation."
    },
    {
      title: "Rinse Without Soap Before Returning (+₹15)",
      body: "Unglazed river clay is porous and absorbs detergent scent. Rinse thoroughly with warm water only, air-dry upside down, and leave it in your morning doorstep bag."
    },
    {
      title: "Reuse Extra Pots in Your Kitchen or Balcony",
      body: "Keeping a matka? Season it by soaking in water overnight, then reuse it for sprouting lentils, chilling drinking water, or planting kitchen herbs."
    }
  ];

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  function escapeCsvCell(val) {
    return '"' + String(val || "").replace(/"/g, '""') + '"';
  }

  if (listEl) {
    listEl.innerHTML = "";
    CARE_TIPS.forEach(function (tip, idx) {
      const det = document.createElement("details");
      det.className = "care-item";
      if (idx === 0) det.open = true;
      const sum = document.createElement("summary");
      sum.textContent = tip.title;
      const p = document.createElement("p");
      p.textContent = tip.body;
      det.appendChild(sum);
      det.appendChild(p);
      listEl.appendChild(det);
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", function () {
      let orders = [];
      try {
        orders = JSON.parse(window.localStorage.getItem(ORDERS_KEY) || "[]");
      } catch (_err) {
        orders = [];
      }
      if (orders.length === 0) {
        showToast("No orders to export yet.");
        return;
      }

      const headers = ["Order ID", "Drop Date", "Items", "Total INR", "Payment", "Status", "Pot Returned"];
      const rows = orders.map(function (o) {
        const itemsText = (o.items || []).map(function (i) { return i.qty + "x " + i.title; }).join(" | ");
        return [
          o.id,
          o.deliveryDate,
          itemsText,
          o.total,
          o.payment,
          o.status,
          o.potReturned ? "Yes" : "No"
        ].map(escapeCsvCell).join(",");
      });

      const csv = [headers.join(",")].concat(rows).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "my-kumbha-dahi-orders.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Downloaded my-kumbha-dahi-orders.csv");
    });
  }
})();
