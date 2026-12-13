(function () {
  "use strict";

  const modal = document.getElementById("shortcutsModal");
  const backdrop = document.getElementById("modalBackdrop");
  const openBtn = document.getElementById("openShortcutsBtn");
  const closeBtn = document.getElementById("closeShortcutsBtn");

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  function openShortcuts() {
    if (!modal || !backdrop) return;
    backdrop.hidden = false;
    modal.hidden = false;
  }

  function closeShortcuts() {
    if (!modal || !backdrop) return;
    modal.hidden = true;
    const checkoutModal = document.getElementById("checkoutModal");
    const ordersModal = document.getElementById("ordersModal");
    if ((!checkoutModal || checkoutModal.hidden) && (!ordersModal || ordersModal.hidden)) {
      backdrop.hidden = true;
    }
  }

  if (openBtn) {
    openBtn.addEventListener("click", function (e) {
      e.preventDefault();
      openShortcuts();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeShortcuts);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) closeShortcuts();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;

    if (e.key === "/") {
      e.preventDefault();
      const orderSec = document.getElementById("order");
      if (orderSec) orderSec.scrollIntoView({ behavior: "smooth" });
    } else if (e.key.toLowerCase() === "b") {
      const cartBtn = document.getElementById("openCartBtn");
      if (cartBtn) cartBtn.click();
    } else if (e.key.toLowerCase() === "t") {
      const themeBtn = document.getElementById("themeToggleBtn");
      if (themeBtn) themeBtn.click();
    } else if (e.key === "?") {
      e.preventDefault();
      if (modal && !modal.hidden) closeShortcuts();
      else openShortcuts();
    }
  });
})();
