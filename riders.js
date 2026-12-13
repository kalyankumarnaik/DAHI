(function () {
  "use strict";

  const ORDERS_KEY = "kumbha_dahi_orders_v1";
  const RIDERS = [
    { name: "Arjun Rao", zone: "Indiranagar / MG Road (560038, 560001)" },
    { name: "Karthik N", zone: "Koramangala / HSR (560034, 560102)" },
    { name: "Suresh M", zone: "Jayanagar / JP Nagar (560011, 560078)" }
  ];

  const form = document.getElementById("riderAssignForm");
  const orderSel = document.getElementById("riderOrderSelect");
  const riderSel = document.getElementById("riderNameSelect");
  const grid = document.getElementById("riderRosterGrid");
  const toastEl = document.getElementById("dashToast");

  if (!grid || !orderSel || !riderSel) return;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.hidden = true;
    }, 2500);
  }

  function loadOrders() {
    try {
      return JSON.parse(window.localStorage.getItem(ORDERS_KEY) || "[]");
    } catch (_err) {
      return [];
    }
  }

  function saveOrders(list) {
    try {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage error
    }
  }

  function render() {
    const orders = loadOrders();
    const active = orders.filter(function (o) {
      return o.status !== "Delivered" && o.status !== "Cancelled";
    });

    orderSel.innerHTML = "";
    if (active.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "No active orders to assign";
      orderSel.appendChild(opt);
    } else {
      active.forEach(function (ord) {
        const opt = document.createElement("option");
        opt.value = ord.id;
        opt.textContent = ord.id + " · " + (ord.customer ? ord.customer.pincode : "");
        orderSel.appendChild(opt);
      });
    }

    grid.innerHTML = "";
    RIDERS.forEach(function (rider) {
      const assigned = active.filter(function (o) {
        return o.riderName === rider.name;
      });
      const card = document.createElement("div");
      card.className = "batch-chip";

      const head = document.createElement("strong");
      head.textContent = rider.name + " (" + assigned.length + " drops)";

      const zone = document.createElement("div");
      zone.style.fontSize = "0.78rem";
      zone.style.color = "#575049";
      zone.style.marginTop = "0.2rem";
      zone.textContent = rider.zone;

      card.appendChild(head);
      card.appendChild(zone);

      assigned.forEach(function (ord) {
        const item = document.createElement("div");
        item.style.fontSize = "0.8rem";
        item.style.marginTop = "0.35rem";
        item.textContent = "• " + ord.id + " (" + (ord.customer ? ord.customer.name : "") + ")";
        card.appendChild(item);
      });

      grid.appendChild(card);
    });
  }

  RIDERS.forEach(function (r) {
    const opt = document.createElement("option");
    opt.value = r.name;
    opt.textContent = r.name;
    riderSel.appendChild(opt);
  });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const oid = orderSel.value;
      const riderName = riderSel.value;
      if (!oid) return;
      const all = loadOrders();
      const target = all.find(function (o) { return o.id === oid; });
      if (target) {
        target.riderName = riderName;
        saveOrders(all);
        render();
        showToast("Assigned " + oid + " to " + riderName);
      }
    });
  }

  window.addEventListener("storage", render);
  render();
})();
