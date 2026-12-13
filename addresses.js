(function () {
  "use strict";

  const ADDRESSES_KEY = "kumbha_dahi_addresses_v1";
  const PROFILE_KEY = "kumbha_dahi_customer_profile_v1";

  const DEFAULT_ADDRESSES = [
    { id: "ADDR-1", label: "Home", street: "42 Banyan Courtyard, Indiranagar 12th Main", pincode: "560038", isDefault: true },
    { id: "ADDR-2", label: "Office", street: "Level 4, Clayworks Hub, MG Road", pincode: "560001", isDefault: false }
  ];

  const form = document.getElementById("addressBookForm");
  const listEl = document.getElementById("addressBookList");
  const toastEl = document.getElementById("dashToast");

  if (!listEl) return;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.hidden = true;
    }, 2500);
  }

  function loadAddresses() {
    try {
      const raw = window.localStorage.getItem(ADDRESSES_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_err) {
      // Ignore storage error
    }
    return DEFAULT_ADDRESSES.map(function (a) { return Object.assign({}, a); });
  }

  function saveAddresses(list) {
    try {
      window.localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage error
    }
  }

  function syncDefaultToProfile(addr) {
    try {
      const prof = JSON.parse(window.localStorage.getItem(PROFILE_KEY) || "{}");
      prof.address = addr.street;
      prof.pincode = addr.pincode;
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(prof));
      const profAddrInput = document.getElementById("profAddress");
      const profPinInput = document.getElementById("profPincode");
      if (profAddrInput) profAddrInput.value = addr.street;
      if (profPinInput) profPinInput.value = addr.pincode;
    } catch (_err) {
      // Ignore storage error
    }
  }

  function render() {
    const items = loadAddresses();
    listEl.innerHTML = "";
    items.forEach(function (addr) {
      const card = document.createElement("div");
      card.className = "address-chip" + (addr.isDefault ? " default-addr" : "");

      const top = document.createElement("div");
      top.className = "order-card-top";
      const lbl = document.createElement("strong");
      lbl.textContent = addr.label + (addr.isDefault ? " (Default)" : "");
      top.appendChild(lbl);

      const p = document.createElement("div");
      p.className = "order-meta-line";
      p.textContent = addr.street + " — " + addr.pincode;

      const actions = document.createElement("div");
      actions.className = "order-actions";

      if (!addr.isDefault) {
        const useBtn = document.createElement("button");
        useBtn.type = "button";
        useBtn.className = "btn-secondary";
        useBtn.textContent = "Use as Default";
        useBtn.addEventListener("click", function () {
          const all = loadAddresses().map(function (a) {
            a.isDefault = a.id === addr.id;
            return a;
          });
          saveAddresses(all);
          syncDefaultToProfile(addr);
          render();
          showToast("Set " + addr.label + " as default dawn address.");
        });
        actions.appendChild(useBtn);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-danger";
      delBtn.textContent = "Remove";
      delBtn.addEventListener("click", function () {
        const remaining = loadAddresses().filter(function (a) { return a.id !== addr.id; });
        saveAddresses(remaining);
        render();
        showToast("Removed address " + addr.label);
      });
      actions.appendChild(delBtn);

      card.appendChild(top);
      card.appendChild(p);
      card.appendChild(actions);
      listEl.appendChild(card);
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const label = document.getElementById("addrLabel").value;
      const street = document.getElementById("addrStreet").value.trim();
      const pincode = document.getElementById("addrPincode").value.trim();
      if (street.length < 5 || !/^\d{6}$/.test(pincode)) {
        showToast("Enter a street address and valid 6-digit pincode.");
        return;
      }
      const all = loadAddresses();
      const created = {
        id: "ADDR-" + Math.floor(100 + Math.random() * 899),
        label: label,
        street: street,
        pincode: pincode,
        isDefault: all.length === 0
      };
      all.push(created);
      saveAddresses(all);
      if (created.isDefault) syncDefaultToProfile(created);
      form.reset();
      render();
      showToast("Saved " + label + " address.");
    });
  }

  render();
})();
