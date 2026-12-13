(function (global) {
  "use strict";

  const THEME_KEY = "kumbha_dahi_theme_v1";

  function applyTheme(mode) {
    const isLamp = mode === "lamp";
    document.body.classList.toggle("lamp-theme", isLamp);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.setAttribute("aria-pressed", String(isLamp));
      btn.textContent = isLamp ? "☀️ Day" : "🌙 Lamp";
      btn.title = isLamp ? "Switch to Daylight Paper theme" : "Switch to Warm Evening Lamp theme";
    }
  }

  function loadTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY) || "day";
    } catch (_err) {
      return "day";
    }
  }

  function saveTheme(mode) {
    try {
      window.localStorage.setItem(THEME_KEY, mode);
    } catch (_err) {
      // Ignore storage error
    }
  }

  const toggleBtn = document.getElementById("themeToggleBtn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      const next = document.body.classList.contains("lamp-theme") ? "day" : "lamp";
      saveTheme(next);
      applyTheme(next);
    });
  }

  window.addEventListener("storage", function (e) {
    if (e.key === THEME_KEY) {
      applyTheme(e.newValue || "day");
    }
  });

  applyTheme(loadTheme());
  global.KumbhaTheme = { applyTheme: applyTheme };
})(window);
