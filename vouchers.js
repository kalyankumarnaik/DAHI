(function (global) {
  "use strict";

  const VOUCHERS_KEY = "kumbha_dahi_vouchers_v1";

  const form = document.getElementById("voucherForm");
  const listEl = document.getElementById("voucherList");
  const toastEl = document.getElementById("dashToast");

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  function loadVouchers() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(VOUCHERS_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (_err) {
      return [];
    }
  }

  function saveVouchers(list) {
    try {
      window.localStorage.setItem(VOUCHERS_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage error
    }
  }

  function findActiveVoucher(code) {
    const clean = String(code || "").trim().toUpperCase();
    return loadVouchers().find(function (v) {
      return v.code === clean && !v.redeemed;
    }) || null;
  }

  function markVoucherRedeemed(code) {
    const clean = String(code || "").trim().toUpperCase();
    const list = loadVouchers();
    const target = list.find(function (v) { return v.code === clean && !v.redeemed; });
    if (target) {
      target.redeemed = true;
      saveVouchers(list);
      render();
    }
  }

  function render() {
    if (!listEl) return;
    const list = loadVouchers();
    listEl.innerHTML = "";
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No vouchers issued yet. Create a ₹250 or ₹500 digital gift voucher above.";
      listEl.appendChild(empty);
      return;
    }

    list.forEach(function (v) {
      const card = document.createElement("div");
      card.className = "order-card";
      const top = document.createElement("div");
      top.className = "order-card-top";
      const codeEl = document.createElement("strong");
      codeEl.textContent = v.code + " · ₹" + v.amount;
      const badge = document.createElement("span");
      badge.className = v.redeemed ? "status-badge cancelled" : "status-badge delivered";
      badge.textContent = v.redeemed ? "Redeemed" : "Active";
      top.appendChild(codeEl);
      top.appendChild(badge);

      const meta = document.createElement("div");
      meta.className = "order-meta-line";
      meta.textContent = "For " + v.recipient + " · Issued " + v.issuedDate;

      card.appendChild(top);
      card.appendChild(meta);
      listEl.appendChild(card);
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const recipient = document.getElementById("voucherRecipient").value.trim();
      const amount = parseInt(document.getElementById("voucherAmount").value, 10);
      if (recipient.length < 2) {
        showToast("Enter a recipient name.");
        return;
      }

      const code = "GIFT-" + Math.floor(1000 + Math.random() * 9000);
      const list = loadVouchers();
      const d = new Date();
      const issued = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      list.unshift({
        code: code,
        recipient: recipient,
        amount: amount,
        issuedDate: issued,
        redeemed: false
      });
      saveVouchers(list);
      form.reset();
      render();
      showToast("Issued voucher " + code + " (₹" + amount + ") — apply at checkout!");
    });
  }

  global.KumbhaVouchers = {
    findActiveVoucher: findActiveVoucher,
    markVoucherRedeemed: markVoucherRedeemed
  };

  render();
})(window);
