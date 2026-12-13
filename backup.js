(function () {
  "use strict";

  const BACKUP_KEYS = {
    orders: "kumbha_dahi_orders_v1",
    inventory: "kumbha_dahi_inventory_v1",
    reviews: "kumbha_dahi_reviews_v1",
    gifts: "kumbha_dahi_gift_inquiries_v1"
  };

  const exportBtn = document.getElementById("exportBackupBtn");
  const restoreInput = document.getElementById("restoreBackupInput");
  const restoreBtn = document.getElementById("restoreBackupBtn");
  const toastEl = document.getElementById("dashToast");

  if (!exportBtn) return;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.hidden = true;
    }, 2800);
  }

  function buildBackupPayload() {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      version: "1.0",
      data: {}
    };
    Object.keys(BACKUP_KEYS).forEach(function (k) {
      try {
        snapshot.data[k] = JSON.parse(window.localStorage.getItem(BACKUP_KEYS[k]) || "[]");
      } catch (_err) {
        snapshot.data[k] = [];
      }
    });
    return snapshot;
  }

  function validateBackupPayload(obj) {
    if (!obj || typeof obj !== "object" || !obj.data || typeof obj.data !== "object") {
      return false;
    }
    return Array.isArray(obj.data.orders);
  }

  exportBtn.addEventListener("click", function () {
    const payload = buildBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const d = new Date();
    const stamp = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const a = document.createElement("a");
    a.href = url;
    a.download = "kumbha-dahi-backup-" + stamp + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Downloaded JSON backup snapshot.");
  });

  if (restoreBtn && restoreInput) {
    restoreBtn.addEventListener("click", function () {
      restoreInput.click();
    });

    restoreInput.addEventListener("change", function () {
      const file = restoreInput.files && restoreInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (!validateBackupPayload(parsed)) {
            showToast("Invalid backup JSON schema.");
            return;
          }
          Object.keys(BACKUP_KEYS).forEach(function (k) {
            if (Array.isArray(parsed.data[k])) {
              window.localStorage.setItem(BACKUP_KEYS[k], JSON.stringify(parsed.data[k]));
            }
          });
          showToast("Backup restored! Reloading ops view...");
          setTimeout(function () {
            window.location.reload();
          }, 700);
        } catch (_err) {
          showToast("Could not parse backup JSON file.");
        }
      };
      reader.readAsText(file);
    });
  }
})();
