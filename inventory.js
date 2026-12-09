(function () {
  "use strict";

  const INVENTORY_KEY = "kumbha_dahi_inventory_v1";

  const DEFAULT_INVENTORY = [
    { id: "milk-a2", name: "A2 Gir & Sahiwal Milk", unit: "Litres", qty: 85, min: 25, step: 10 },
    { id: "pot-250", name: "250g Fired Clay Matkas", unit: "Pots", qty: 40, min: 15, step: 10 },
    { id: "pot-500", name: "500g Fired Clay Matkas", unit: "Pots", qty: 65, min: 20, step: 10 },
    { id: "pot-1kg", name: "1kg Feast Clay Handis", unit: "Pots", qty: 22, min: 10, step: 5 },
    { id: "clay-lids", name: "Unglazed Terracotta Lids", unit: "Lids", qty: 130, min: 30, step: 15 }
  ];

  const grid = document.getElementById("inventoryLedgerGrid");
  const alertEl = document.getElementById("inventoryLowAlert");
  const resetBtn = document.getElementById("resetInventoryBtn");

  if (!grid) return;

  function loadInventory() {
    try {
      const raw = window.localStorage.getItem(INVENTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_err) {
      // Ignore storage error
    }
    return DEFAULT_INVENTORY.map(function (i) { return Object.assign({}, i); });
  }

  function saveInventory(list) {
    try {
      window.localStorage.setItem(INVENTORY_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage error
    }
  }

  function render() {
    const items = loadInventory();
    const lowItems = items.filter(function (i) { return i.qty <= i.min; });

    if (alertEl) {
      if (lowItems.length > 0) {
        alertEl.textContent = "Low stock alert: " + lowItems.map(function (i) { return i.name; }).join(", ");
        alertEl.style.color = "#b42318";
      } else {
        alertEl.textContent = "All dairy & kiln stock levels healthy for tonight's 10:00 PM batch.";
        alertEl.style.color = "#166534";
      }
    }

    grid.innerHTML = "";
    items.forEach(function (item) {
      const isLow = item.qty <= item.min;
      const card = document.createElement("div");
      card.className = "inv-card" + (isLow ? " low-stock" : "");

      const title = document.createElement("strong");
      title.textContent = item.name;

      const qtyLine = document.createElement("div");
      qtyLine.className = "inv-qty-line";
      qtyLine.textContent = item.qty + " " + item.unit;

      const minNote = document.createElement("small");
      minNote.style.color = isLow ? "#b42318" : "#575049";
      minNote.textContent = isLow ? "LOW STOCK (Min " + item.min + ")" : "Threshold: " + item.min + " " + item.unit;

      const controls = document.createElement("div");
      controls.className = "inv-controls";

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "btn-secondary";
      decBtn.textContent = "−" + item.step;
      decBtn.addEventListener("click", function () {
        const list = loadInventory();
        const target = list.find(function (x) { return x.id === item.id; });
        if (target) {
          target.qty = Math.max(0, target.qty - target.step);
          saveInventory(list);
          render();
        }
      });

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "btn-primary";
      incBtn.textContent = "+" + item.step;
      incBtn.addEventListener("click", function () {
        const list = loadInventory();
        const target = list.find(function (x) { return x.id === item.id; });
        if (target) {
          target.qty += target.step;
          saveInventory(list);
          render();
        }
      });

      controls.appendChild(decBtn);
      controls.appendChild(incBtn);

      card.appendChild(title);
      card.appendChild(qtyLine);
      card.appendChild(minNote);
      card.appendChild(controls);
      grid.appendChild(card);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      saveInventory(DEFAULT_INVENTORY.map(function (i) { return Object.assign({}, i); }));
      render();
    });
  }

  render();
})();
