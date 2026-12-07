(function () {
  "use strict";

  const CUSTOMER_ACCOUNTS_KEY = "kumbha_dahi_customer_accounts_v1";
  const CUSTOMER_SESSION_KEY = "kumbha_dahi_customer_session_v1";
  const CUSTOMER_PROFILE_KEY = "kumbha_dahi_customer_profile_v1";
  const REMEMBER_PHONE_KEY = "kumbha_dahi_remember_cust_phone_v1";
  const ADMIN_SESSION_KEY = "kumbha_dahi_admin_session_v1";
  const ADMIN_AUDIT_KEY = "kumbha_dahi_admin_audit_v1";
  const ADMIN_LOCK_KEY = "kumbha_dahi_admin_lock_v1";

  const DEMO_CUSTOMERS = [
    {
      name: "Ananya Rao",
      phone: "9845012345",
      password: "curd1234",
      address: "42 Banyan Courtyard, Indiranagar 12th Main",
      pincode: "560038"
    }
  ];

  const ADMIN_OPERATORS = [
    {
      name: "Kumbha Kitchen Lead",
      email: "admin@kumbhadahi.in",
      passcode: "matka@2026",
      role: "Kitchen Lead"
    },
    {
      name: "Dawn Rider Lead",
      email: "dispatch@kumbhadahi.in",
      passcode: "dawn@2026",
      role: "Dispatch Lead"
    }
  ];

  function getStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function setStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function ensureCustomerAccounts() {
    const existing = getStorage(CUSTOMER_ACCOUNTS_KEY, []);
    if (!Array.isArray(existing) || existing.length === 0) {
      setStorage(CUSTOMER_ACCOUNTS_KEY, DEMO_CUSTOMERS);
      return DEMO_CUSTOMERS.slice();
    }
    return existing;
  }

  function bindPasswordToggles() {
    const buttons = Array.from(document.querySelectorAll(".btn-toggle-pass"));
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const targetId = btn.getAttribute("data-target");
        const input = document.getElementById(targetId);
        if (!input) return;
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        btn.textContent = showing ? "Show" : "Hide";
      });
    });
  }

  function evaluatePasswordStrength(pass) {
    if (!pass) return { label: "—", width: "0%", color: "transparent" };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 9) score++;
    if (/[0-9]/.test(pass) && /[a-zA-Z]/.test(pass)) score++;
    if (/[^a-zA-Z0-9]/.test(pass)) score++;

    if (score <= 1) return { label: "Weak", width: "33%", color: "#b42318" };
    if (score === 2) return { label: "Fair", width: "66%", color: "#d97706" };
    return { label: "Strong", width: "100%", color: "#166534" };
  }

  function completeCustomerSignIn(account, rememberPhone) {
    if (rememberPhone) {
      setStorage(REMEMBER_PHONE_KEY, account.phone);
    } else {
      removeStorage(REMEMBER_PHONE_KEY);
    }

    setStorage(CUSTOMER_SESSION_KEY, {
      name: account.name,
      phone: account.phone,
      loggedInAt: new Date().toISOString()
    });

    const currentProf = getStorage(CUSTOMER_PROFILE_KEY, {});
    setStorage(CUSTOMER_PROFILE_KEY, {
      name: currentProf.name || account.name,
      phone: currentProf.phone || account.phone,
      address: currentProf.address || account.address || "",
      pincode: currentProf.pincode || account.pincode || "",
      notes: currentProf.notes || ""
    });

    window.location.href = "customer.html";
  }

  // ---------------------------------------------------------------------------
  // Customer Login, OTP Quick Login, Password Reset & Registration
  // ---------------------------------------------------------------------------
  function initCustomerLoginPage() {
    const existingSession = getStorage(CUSTOMER_SESSION_KEY, null);
    if (existingSession && existingSession.phone) {
      window.location.href = "customer.html";
      return;
    }

    bindPasswordToggles();

    const tabSignInBtn = document.getElementById("tabSignInBtn");
    const tabOtpBtn = document.getElementById("tabOtpBtn");
    const tabRegisterBtn = document.getElementById("tabRegisterBtn");
    const signInForm = document.getElementById("customerSignInForm");
    const otpForm = document.getElementById("customerOtpForm");
    const registerForm = document.getElementById("customerRegisterForm");
    const resetForm = document.getElementById("customerResetForm");

    const signInError = document.getElementById("custSignInError");
    const otpError = document.getElementById("custOtpError");
    const regError = document.getElementById("custRegError");
    const resetError = document.getElementById("custResetError");
    const resetSuccess = document.getElementById("custResetSuccess");

    const loginPhoneInput = document.getElementById("custLoginPhone");
    const rememberCheck = document.getElementById("rememberCustPhone");
    const openForgotBtn = document.getElementById("openForgotBtn");
    const backToSignInBtn = document.getElementById("backToSignInBtn");
    const fillDemoBtn = document.getElementById("fillDemoCustomerBtn");

    const sendOtpBtn = document.getElementById("sendOtpBtn");
    const otpPreviewBanner = document.getElementById("otpPreviewBanner");
    const regPassInput = document.getElementById("regPass");
    const regStrengthFill = document.getElementById("regStrengthFill");
    const regStrengthLabel = document.getElementById("regStrengthLabel");

    let activeOtp = null;
    let activeOtpPhone = "";

    const remembered = getStorage(REMEMBER_PHONE_KEY, "");
    if (remembered) {
      loginPhoneInput.value = remembered;
      document.getElementById("otpPhone").value = remembered;
    }

    function showView(mode) {
      const views = {
        signin: signInForm,
        otp: otpForm,
        register: registerForm,
        reset: resetForm
      };
      Object.keys(views).forEach(function (k) {
        views[k].hidden = k !== mode;
      });

      tabSignInBtn.classList.toggle("active", mode === "signin" || mode === "reset");
      tabOtpBtn.classList.toggle("active", mode === "otp");
      tabRegisterBtn.classList.toggle("active", mode === "register");

      tabSignInBtn.setAttribute("aria-selected", String(mode === "signin" || mode === "reset"));
      tabOtpBtn.setAttribute("aria-selected", String(mode === "otp"));
      tabRegisterBtn.setAttribute("aria-selected", String(mode === "register"));

      signInError.textContent = "";
      otpError.textContent = "";
      regError.textContent = "";
      resetError.textContent = "";
      resetSuccess.textContent = "";
    }

    tabSignInBtn.addEventListener("click", function () { showView("signin"); });
    tabOtpBtn.addEventListener("click", function () { showView("otp"); });
    tabRegisterBtn.addEventListener("click", function () { showView("register"); });
    openForgotBtn.addEventListener("click", function () {
      document.getElementById("resetPhone").value = loginPhoneInput.value.trim();
      showView("reset");
    });
    backToSignInBtn.addEventListener("click", function () { showView("signin"); });

    regPassInput.addEventListener("input", function () {
      const meter = evaluatePasswordStrength(regPassInput.value);
      regStrengthFill.style.width = meter.width;
      regStrengthFill.style.background = meter.color;
      regStrengthLabel.textContent = "Password strength: " + meter.label;
    });

    fillDemoBtn.addEventListener("click", function () {
      showView("signin");
      loginPhoneInput.value = DEMO_CUSTOMERS[0].phone;
      document.getElementById("custLoginPass").value = DEMO_CUSTOMERS[0].password;
      signInError.textContent = "";
    });

    signInForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const phone = loginPhoneInput.value.trim();
      const pass = document.getElementById("custLoginPass").value;

      if (!/^\d{10}$/.test(phone)) {
        signInError.textContent = "Enter a valid 10-digit mobile number.";
        return;
      }
      if (!pass) {
        signInError.textContent = "Please enter your password.";
        return;
      }

      const accounts = ensureCustomerAccounts();
      const match = accounts.find(function (acc) {
        return acc.phone === phone && acc.password === pass;
      });
      if (!match) {
        signInError.textContent = "Invalid mobile number or password.";
        return;
      }

      completeCustomerSignIn(match, rememberCheck.checked);
    });

    sendOtpBtn.addEventListener("click", function () {
      const phone = document.getElementById("otpPhone").value.trim();
      if (!/^\d{10}$/.test(phone)) {
        otpError.textContent = "Enter a valid 10-digit mobile number first.";
        return;
      }
      const accounts = ensureCustomerAccounts();
      const match = accounts.find(function (a) { return a.phone === phone; });
      if (!match) {
        otpError.textContent = "No account found for this mobile number. Please create an account.";
        return;
      }
      otpError.textContent = "";
      activeOtpPhone = phone;
      activeOtp = String(Math.floor(1000 + Math.random() * 9000));
      otpPreviewBanner.hidden = false;
      otpPreviewBanner.textContent = "Demo SMS OTP for " + phone + ": " + activeOtp;
    });

    otpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const phone = document.getElementById("otpPhone").value.trim();
      const entered = document.getElementById("otpCodeInput").value.trim();

      if (!activeOtp || phone !== activeOtpPhone) {
        otpError.textContent = "Please click Send OTP first.";
        return;
      }
      if (entered !== activeOtp) {
        otpError.textContent = "Incorrect 4-digit OTP.";
        return;
      }

      const accounts = ensureCustomerAccounts();
      const match = accounts.find(function (a) { return a.phone === phone; });
      if (!match) {
        otpError.textContent = "Account not found.";
        return;
      }
      completeCustomerSignIn(match, true);
    });

    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const phone = document.getElementById("regPhone").value.trim();
      const address = document.getElementById("regAddress").value.trim();
      const pincode = document.getElementById("regPincode").value.trim();
      const pass = regPassInput.value;

      if (name.length < 2) {
        regError.textContent = "Please enter your full name.";
        return;
      }
      if (!/^\d{10}$/.test(phone)) {
        regError.textContent = "Please enter a valid 10-digit mobile number.";
        return;
      }
      if (pincode && !/^\d{6}$/.test(pincode)) {
        regError.textContent = "Pincode must be 6 digits.";
        return;
      }
      if (pass.length < 4) {
        regError.textContent = "Password must be at least 4 characters.";
        return;
      }

      const accounts = ensureCustomerAccounts();
      if (accounts.some(function (a) { return a.phone === phone; })) {
        regError.textContent = "An account with this mobile number already exists. Please sign in.";
        return;
      }

      const newAcc = {
        name: name,
        phone: phone,
        password: pass,
        address: address,
        pincode: pincode
      };
      accounts.push(newAcc);
      setStorage(CUSTOMER_ACCOUNTS_KEY, accounts);
      completeCustomerSignIn(newAcc, true);
    });

    resetForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const phone = document.getElementById("resetPhone").value.trim();
      const newPass = document.getElementById("resetNewPass").value;
      resetSuccess.textContent = "";

      if (!/^\d{10}$/.test(phone)) {
        resetError.textContent = "Enter your 10-digit registered mobile number.";
        return;
      }
      if (newPass.length < 4) {
        resetError.textContent = "New password must be at least 4 characters.";
        return;
      }

      const accounts = ensureCustomerAccounts();
      const target = accounts.find(function (a) { return a.phone === phone; });
      if (!target) {
        resetError.textContent = "No customer account found for this mobile number.";
        return;
      }

      target.password = newPass;
      setStorage(CUSTOMER_ACCOUNTS_KEY, accounts);
      resetError.textContent = "";
      resetSuccess.textContent = "Password updated! You can now sign in with your new password.";
      loginPhoneInput.value = phone;
    });
  }

  // ---------------------------------------------------------------------------
  // Admin Operations Login (Shift Selector, Lockout Timer & Audit Log)
  // ---------------------------------------------------------------------------
  function initAdminLoginPage() {
    const existingSession = getStorage(ADMIN_SESSION_KEY, null);
    if (existingSession && existingSession.email) {
      window.location.href = "admin.html";
      return;
    }

    bindPasswordToggles();

    const form = document.getElementById("adminSignInForm");
    const errEl = document.getElementById("adminLoginError");
    const fillDemoBtn = document.getElementById("fillDemoAdminBtn");
    const signInBtn = document.getElementById("adminSignInBtn");
    const shiftSelect = document.getElementById("adminShift");
    const auditList = document.getElementById("adminAuditList");

    let lockTimer = null;

    function recordAudit(email, shift, outcome) {
      const logs = getStorage(ADMIN_AUDIT_KEY, []);
      logs.unshift({
        email: email,
        shift: shift,
        outcome: outcome,
        at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      });
      setStorage(ADMIN_AUDIT_KEY, logs.slice(0, 5));
      renderAuditLog();
    }

    function renderAuditLog() {
      const logs = getStorage(ADMIN_AUDIT_KEY, []);
      auditList.innerHTML = "";
      if (logs.length === 0) {
        const empty = document.createElement("span");
        empty.style.color = "#575049";
        empty.textContent = "No operator sign-in activity logged yet.";
        auditList.appendChild(empty);
        return;
      }
      logs.forEach(function (entry) {
        const row = document.createElement("div");
        row.className = "audit-item";
        const left = document.createElement("span");
        left.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = entry.email;
        left.appendChild(strong);
        left.appendChild(document.createTextNode(" · " + entry.outcome));
        const right = document.createElement("span");
        right.textContent = entry.at;
        row.appendChild(left);
        row.appendChild(right);
        auditList.appendChild(row);
      });
    }

    function syncLockoutState() {
      const lock = getStorage(ADMIN_LOCK_KEY, { failures: 0, lockedUntil: 0 });
      const now = Date.now();
      if (lock.lockedUntil && lock.lockedUntil > now) {
        const secs = Math.ceil((lock.lockedUntil - now) / 1000);
        signInBtn.disabled = true;
        errEl.textContent = "Too many failed attempts. Retry in " + secs + "s.";
        if (!lockTimer) {
          lockTimer = setInterval(function () {
            syncLockoutState();
          }, 500);
        }
        return true;
      }
      if (lockTimer) {
        clearInterval(lockTimer);
        lockTimer = null;
      }
      if (lock.lockedUntil && lock.lockedUntil <= now) {
        setStorage(ADMIN_LOCK_KEY, { failures: 0, lockedUntil: 0 });
        errEl.textContent = "";
      }
      signInBtn.disabled = false;
      return false;
    }

    fillDemoBtn.addEventListener("click", function () {
      document.getElementById("adminEmail").value = ADMIN_OPERATORS[0].email;
      document.getElementById("adminPasscode").value = ADMIN_OPERATORS[0].passcode;
      errEl.textContent = "";
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (syncLockoutState()) return;

      const email = document.getElementById("adminEmail").value.trim().toLowerCase();
      const passcode = document.getElementById("adminPasscode").value;
      const shift = shiftSelect.value;

      if (!email || email.indexOf("@") === -1) {
        errEl.textContent = "Please enter a valid operator email.";
        return;
      }
      if (!passcode) {
        errEl.textContent = "Please enter your operator passcode.";
        return;
      }

      const op = ADMIN_OPERATORS.find(function (item) {
        return item.email === email && item.passcode === passcode;
      });

      const ENV = window.KUMBHA_ENV || {};
      const maxAttempts = typeof ENV.ADMIN_LOCKOUT_MAX_ATTEMPTS === "number" ? ENV.ADMIN_LOCKOUT_MAX_ATTEMPTS : 3;
      const lockDurationMs = typeof ENV.ADMIN_LOCKOUT_DURATION_MS === "number" ? ENV.ADMIN_LOCKOUT_DURATION_MS : 15000;

      if (!op) {
        const lock = getStorage(ADMIN_LOCK_KEY, { failures: 0, lockedUntil: 0 });
        const failures = (lock.failures || 0) + 1;
        recordAudit(email, shift, "Failed attempt #" + failures);
        if (failures >= maxAttempts) {
          setStorage(ADMIN_LOCK_KEY, { failures: failures, lockedUntil: Date.now() + lockDurationMs });
          syncLockoutState();
        } else {
          setStorage(ADMIN_LOCK_KEY, { failures: failures, lockedUntil: 0 });
          errEl.textContent = "Invalid operator email or passcode (" + (maxAttempts - failures) + " attempt(s) left).";
        }
        return;
      }

      setStorage(ADMIN_LOCK_KEY, { failures: 0, lockedUntil: 0 });
      recordAudit(op.email, shift, "Signed in (" + op.role + ")");
      setStorage(ADMIN_SESSION_KEY, {
        name: op.name,
        email: op.email,
        role: op.role,
        shift: shift,
        loggedInAt: new Date().toISOString()
      });

      window.location.href = "admin.html";
    });

    renderAuditLog();
    syncLockoutState();
  }

  if (document.getElementById("customerLoginPage")) {
    initCustomerLoginPage();
  } else if (document.getElementById("adminLoginPage")) {
    initAdminLoginPage();
  }
})();
