(function () {
  "use strict";

  const SUPPLIERS_KEY = "kumbha_dahi_suppliers_v1";

  const DEFAULT_LOTS = [
    { id: "LOT-401", farm: "Kanakapura Gir Collective", breed: "Gir A2", litres: 52, fatPct: 4.5, tempC: 4.2, status: "QC Pass" },
    { id: "LOT-402", farm: "Nandi Foothills Dairy", breed: "Sahiwal A2", litres: 38, fatPct: 5.4, tempC: 4.4, status: "QC Pass" }
  ];

  const form = document.getElementById("supplierIntakeForm");
  const tbody = document.getElementById("supplierLedgerBody");
  const summaryEl = document.getElementById("supplierSummaryText");

  if (!tbody) return;

  function loadLots() {
    try {
      const raw = window.localStorage.getItem(SUPPLIERS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_err) {
      // Ignore storage error
    }
    return DEFAULT_LOTS.slice();
  }

  function saveLots(list) {
    try {
      window.localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage error
    }
  }

  function summarizeLots(lots) {
    const passed = lots.filter(function (l) { return l.status === "QC Pass"; });
    const totalLitres = passed.reduce(function (s, l) { return s + Number(l.litres || 0); }, 0);
    const avgFat = passed.length > 0
      ? (passed.reduce(function (s, l) { return s + Number(l.fatPct || 0); }, 0) / passed.length).toFixed(2)
      : "0.00";
    return { totalLitres: totalLitres, avgFat: avgFat, count: lots.length };
  }

  function render() {
    const lots = loadLots();
    const stats = summarizeLots(lots);
    if (summaryEl) {
      summaryEl.textContent = stats.totalLitres + " L cleared A2 milk · Avg fat " + stats.avgFat + "%";
    }

    tbody.innerHTML = "";
    lots.forEach(function (lot) {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.textContent = lot.id;

      const tdFarm = document.createElement("td");
      const strong = document.createElement("strong");
      strong.textContent = lot.farm;
      tdFarm.appendChild(strong);

      const tdBreed = document.createElement("td");
      tdBreed.textContent = lot.breed;

      const tdLitres = document.createElement("td");
      tdLitres.textContent = lot.litres + " L";

      const tdQc = document.createElement("td");
      tdQc.textContent = lot.fatPct + "% fat · " + lot.tempC + "°C";

      const tdStat = document.createElement("td");
      const badge = document.createElement("button");
      badge.type = "button";
      badge.className = lot.status === "QC Pass" ? "status-badge delivered" : "status-badge cancelled";
      badge.style.cursor = "pointer";
      badge.textContent = lot.status;
      badge.title = "Click to toggle QC Pass / Hold";
      badge.addEventListener("click", function () {
        const all = loadLots();
        const target = all.find(function (x) { return x.id === lot.id; });
        if (target) {
          target.status = target.status === "QC Pass" ? "QC Hold" : "QC Pass";
          saveLots(all);
          render();
        }
      });
      tdStat.appendChild(badge);

      tr.appendChild(tdId);
      tr.appendChild(tdFarm);
      tr.appendChild(tdBreed);
      tr.appendChild(tdLitres);
      tr.appendChild(tdQc);
      tr.appendChild(tdStat);
      tbody.appendChild(tr);
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const farm = document.getElementById("supFarmName").value.trim();
      const breed = document.getElementById("supBreed").value;
      const litres = Number(document.getElementById("supLitres").value || "0");
      const fatPct = Number(document.getElementById("supFatPct").value || "0");
      const tempC = Number(document.getElementById("supTempC").value || "0");

      if (farm.length < 2 || litres <= 0 || fatPct <= 0) return;

      const lots = loadLots();
      lots.unshift({
        id: "LOT-" + Math.floor(500 + Math.random() * 499),
        farm: farm,
        breed: breed,
        litres: litres,
        fatPct: fatPct,
        tempC: tempC,
        status: tempC <= 6.0 && fatPct >= 3.8 ? "QC Pass" : "QC Hold"
      });
      saveLots(lots);
      form.reset();
      render();
    });
  }

  render();
})();
