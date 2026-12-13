(function (global) {
  "use strict";

  const SESSION_KEY = "kumbha_dahi_customer_session_v1";
  const REFERRALS_KEY = "kumbha_dahi_referrals_v1";

  function getSession() {
    try {
      return JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
    } catch (_err) {
      return null;
    }
  }

  function getReferralCount() {
    try {
      return Math.max(0, Number(window.localStorage.getItem(REFERRALS_KEY) || "0") || 0);
    } catch (_err) {
      return 0;
    }
  }

  function generateCode(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (digits.length < 4) return "KUMBHA-0001";
    return "KUMBHA-" + digits.slice(-4);
  }

  function isValidReferralCode(code) {
    return /^KUMBHA-\d{4}$/.test(String(code || "").trim().toUpperCase());
  }

  function initReferralPanel() {
    const panel = document.getElementById("customerReferralPanel");
    if (!panel) return;

    const session = getSession();
    const codeEl = document.getElementById("referralCodeDisplay");
    const countEl = document.getElementById("referralStatsText");
    const copyBtn = document.getElementById("copyReferralBtn");
    const statusEl = document.getElementById("referralCopyStatus");

    const code = generateCode(session && session.phone);
    if (codeEl) codeEl.textContent = code;
    if (countEl) {
      const count = getReferralCount();
      countEl.textContent = count + " friend(s) invited · ₹" + count * 25 + " referral bonus unlocked";
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const text = "Use my Kumbha Dahi referral code " + code + " for ₹25 off your first morning matka!";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            if (statusEl) statusEl.textContent = "Copied invite message with code " + code + "!";
          }).catch(function () {
            if (statusEl) statusEl.textContent = "Share code: " + code;
          });
        } else if (statusEl) {
          statusEl.textContent = "Share code: " + code;
        }
      });
    }
  }

  global.KumbhaReferrals = {
    generateCode: generateCode,
    isValidReferralCode: isValidReferralCode,
    recordRedemption: function () {
      try {
        window.localStorage.setItem(REFERRALS_KEY, String(getReferralCount() + 1));
      } catch (_err) {
        // Ignore storage error
      }
    }
  };

  initReferralPanel();
})(window);
