(function () {
  "use strict";

  const chartCanvas = document.getElementById("thermalChartCanvas");
  const ctx = chartCanvas.getContext("2d");
  const lookupForm = document.getElementById("batchLookupForm");
  const batchInput = document.getElementById("batchCodeInput");
  const certBox = document.getElementById("certResultBox");

  const TELEMETRY = [
    { hour: "10 PM", temp: 42.0, ph: 6.6 },
    { hour: "11 PM", temp: 39.5, ph: 6.35 },
    { hour: "12 AM", temp: 37.2, ph: 5.95 },
    { hour: "1 AM", temp: 35.0, ph: 5.5 },
    { hour: "2 AM", temp: 33.1, ph: 5.12 },
    { hour: "3 AM", temp: 31.4, ph: 4.86 },
    { hour: "4 AM", temp: 29.8, ph: 4.69 },
    { hour: "5 AM", temp: 28.7, ph: 4.6 },
    { hour: "6 AM", temp: 28.0, ph: 4.55 }
  ];

  const BATCH_RECORDS = {
    "B-2026-14": {
      herd: "Kanakapura Gir Pasture Herd #04",
      milkFat: "4.4% Natural A2",
      culture: "Heirloom 18th-Gen Jaman",
      kilnBatch: "Terracotta Kiln #K9 (920°C)",
      dawnPh: "4.55 pH",
      clearedBy: "Dr. N. Deshmukh (Dairy QC)"
    },
    "B-2026-15": {
      herd: "Nandi Foothills Sahiwal Herd #02",
      milkFat: "5.5% Malai-Rich A2",
      culture: "Heirloom 18th-Gen Jaman",
      kilnBatch: "Terracotta Kiln #K11 (925°C)",
      dawnPh: "4.52 pH",
      clearedBy: "Dr. N. Deshmukh (Dairy QC)"
    }
  };

  function drawChart() {
    const rect = chartCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width || 620;
    const h = rect.height || 290;
    chartCanvas.width = Math.round(w * dpr);
    chartCanvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#FAF6EE";
    ctx.fillRect(0, 0, w, h);

    const padL = 48;
    const padR = 48;
    const padT = 34;
    const padB = 42;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Grid lines
    ctx.strokeStyle = "rgba(28, 25, 23, 0.08)";
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const gy = padT + (plotH * g) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(w - padR, gy);
      ctx.stroke();
    }

    // Plot Temperature Curve (Terracotta)
    ctx.strokeStyle = "#B85636";
    ctx.lineWidth = 3;
    ctx.beginPath();
    TELEMETRY.forEach(function (pt, idx) {
      const x = padL + (plotW * idx) / (TELEMETRY.length - 1);
      const y = padT + ((44 - pt.temp) / (44 - 26)) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Plot pH Curve (Sky Blue)
    ctx.strokeStyle = "#38A8E0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    TELEMETRY.forEach(function (pt, idx) {
      const x = padL + (plotW * idx) / (TELEMETRY.length - 1);
      const y = padT + ((7.0 - pt.ph) / (7.0 - 4.2)) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Points & X-axis labels
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    TELEMETRY.forEach(function (pt, idx) {
      const x = padL + (plotW * idx) / (TELEMETRY.length - 1);
      const ty = padT + ((44 - pt.temp) / (44 - 26)) * plotH;
      const py = padT + ((7.0 - pt.ph) / (7.0 - 4.2)) * plotH;

      ctx.fillStyle = "#B85636";
      ctx.beginPath();
      ctx.arc(x, ty, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#38A8E0";
      ctx.beginPath();
      ctx.arc(x, py, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#575049";
      ctx.fillText(pt.hour, x, h - 14);
    });

    // Legend
    ctx.textAlign = "left";
    ctx.font = "bold 12px sans-serif";
    ctx.fillStyle = "#B85636";
    ctx.fillText("● Clay Temp (42°C → 28°C)", padL, 20);
    ctx.fillStyle = "#2288BE";
    ctx.fillText("● Curd pH (6.6 → 4.55)", padL + 180, 20);
  }

  function renderCertificate(code) {
    const clean = code.trim().toUpperCase();
    certBox.innerHTML = "";

    let rec = BATCH_RECORDS[clean];
    let titleText = "Verified Batch: " + clean;
    if (!rec && clean.indexOf("KD-") === 0) {
      rec = BATCH_RECORDS["B-2026-14"];
      titleText = "Order " + clean + " → Assigned Batch B-2026-14";
    }

    if (!rec) {
      const p = document.createElement("strong");
      p.style.color = "#b42318";
      p.textContent = "Batch ID not found. Try B-2026-14, B-2026-15, or an active KD- Order ID.";
      certBox.appendChild(p);
      return;
    }

    const head = document.createElement("strong");
    head.style.display = "block";
    head.style.marginBottom = "0.5rem";
    head.style.color = "#166534";
    head.textContent = "✓ " + titleText;
    certBox.appendChild(head);

    [
      "Milk Source: " + rec.herd,
      "Fat Profile: " + rec.milkFat,
      "Starter Culture: " + rec.culture,
      "Vessel Spec: " + rec.kilnBatch,
      "Dawn Acidity: " + rec.dawnPh,
      "Lab Sign-off: " + rec.clearedBy
    ].forEach(function (line) {
      const div = document.createElement("div");
      div.style.marginBottom = "0.25rem";
      div.textContent = line;
      certBox.appendChild(div);
    });
  }

  lookupForm.addEventListener("submit", function (e) {
    e.preventDefault();
    renderCertificate(batchInput.value);
  });

  window.addEventListener("resize", drawChart);
  drawChart();
  renderCertificate(batchInput.value);
})();
