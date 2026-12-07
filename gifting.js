(function () {
  "use strict";

  const GIFT_STORAGE_KEY = "kumbha_dahi_gift_inquiries_v1";

  const form = document.getElementById("giftOrderForm");
  const packSelect = document.getElementById("giftPackType");
  const qtyInput = document.getElementById("giftQty");
  const ribbonSelect = document.getElementById("giftRibbon");
  const msgInput = document.getElementById("giftMessage");
  const dateInput = document.getElementById("giftEventDate");
  const errEl = document.getElementById("giftError");

  const previewRibbon = document.getElementById("previewRibbon");
  const previewTitle = document.getElementById("previewTitle");
  const previewBreakdown = document.getElementById("previewBreakdown");
  const previewMessage = document.getElementById("previewMessage");
  const previewTotal = document.getElementById("previewTotal");
  const inquiriesList = document.getElementById("giftInquiriesList");
  const toastEl = document.getElementById("dashToast");

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  function getDiscountRate(qty) {
    if (qty >= 50) return 0.15;
    if (qty >= 25) return 0.1;
    if (qty >= 10) return 0.05;
    return 0;
  }

  function calculateGiftQuote(unitPrice, qty) {
    const rate = getDiscountRate(qty);
    const gross = unitPrice * qty;
    const discount = Math.round(gross * rate);
    return {
      rate: rate,
      gross: gross,
      discount: discount,
      total: gross - discount
    };
  }

  function updatePreview() {
    const opt = packSelect.options[packSelect.selectedIndex];
    const unitPrice = parseInt(opt.getAttribute("data-price"), 10);
    const qty = Math.max(5, Math.min(200, parseInt(qtyInput.value || "5", 10)));
    const quote = calculateGiftQuote(unitPrice, qty);

    previewRibbon.textContent = ribbonSelect.value;
    previewTitle.textContent = opt.value;
    previewMessage.textContent = "“" + (msgInput.value.trim() || "Warm morning wishes.") + "”";
    previewBreakdown.textContent =
      qty +
      " boxes · " +
      (quote.rate > 0 ? Math.round(quote.rate * 100) + "% bulk discount applied (−₹" + quote.discount + ")" : "Standard rate");
    previewTotal.textContent = "₹" + quote.total.toLocaleString("en-IN");
  }

  function getInquiries() {
    try {
      return JSON.parse(window.localStorage.getItem(GIFT_STORAGE_KEY) || "[]");
    } catch (_err) {
      return [];
    }
  }

  function saveInquiries(list) {
    try {
      window.localStorage.setItem(GIFT_STORAGE_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage error
    }
  }

  function renderInquiries() {
    const list = getInquiries();
    inquiriesList.innerHTML = "";
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No gift quotes saved yet. Configure a hamper on the left.";
      inquiriesList.appendChild(empty);
      return;
    }

    list.forEach(function (item) {
      const card = document.createElement("div");
      card.className = "order-card";
      const top = document.createElement("div");
      top.className = "order-card-top";
      const idEl = document.createElement("strong");
      idEl.textContent = item.id + " · " + item.organizer;
      const badge = document.createElement("span");
      badge.className = "status-badge";
      badge.textContent = "Quote Saved";
      top.appendChild(idEl);
      top.appendChild(badge);

      const meta = document.createElement("div");
      meta.className = "order-meta-line";
      meta.textContent = item.qty + "× " + item.pack + " · Drop " + item.eventDate + " · ₹" + item.total;

      card.appendChild(top);
      card.appendChild(meta);
      inquiriesList.appendChild(card);
    });
  }

  const d = new Date();
  d.setDate(d.getDate() + 2);
  const minDate = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  dateInput.min = minDate;
  dateInput.value = minDate;

  [packSelect, qtyInput, ribbonSelect, msgInput].forEach(function (el) {
    el.addEventListener("input", updatePreview);
    el.addEventListener("change", updatePreview);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const organizer = document.getElementById("giftContactName").value.trim();
    const phone = document.getElementById("giftContactPhone").value.trim();
    const eventDate = dateInput.value;

    if (organizer.length < 2) {
      errEl.textContent = "Please enter an organizer or company name.";
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      errEl.textContent = "Please enter a valid 10-digit contact number.";
      return;
    }
    if (!eventDate) {
      errEl.textContent = "Please select an event delivery date.";
      return;
    }

    errEl.textContent = "";
    const opt = packSelect.options[packSelect.selectedIndex];
    const unitPrice = parseInt(opt.getAttribute("data-price"), 10);
    const qty = Math.max(5, Math.min(200, parseInt(qtyInput.value || "5", 10)));
    const quote = calculateGiftQuote(unitPrice, qty);

    const list = getInquiries();
    const newQuote = {
      id: "GFT-" + Math.floor(1000 + Math.random() * 9000),
      organizer: organizer,
      phone: phone,
      pack: opt.value,
      ribbon: ribbonSelect.value,
      message: msgInput.value.trim(),
      qty: qty,
      eventDate: eventDate,
      total: quote.total
    };
    list.unshift(newQuote);
    saveInquiries(list);
    renderInquiries();
    showToast("Saved gift quote " + newQuote.id + " (₹" + quote.total + ")");
  });

  updatePreview();
  renderInquiries();
})();
