(function () {
  "use strict";

  const CUSTOMER_ACCOUNTS_KEY = "kumbha_dahi_customer_accounts_v1";
  const CUSTOMER_SESSION_KEY = "kumbha_dahi_customer_session_v1";
  const CUSTOMER_PROFILE_KEY = "kumbha_dahi_customer_profile_v1";
  const ADMIN_SESSION_KEY = "kumbha_dahi_admin_session_v1";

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
      role: "Operations Manager"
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

  function ensureCustomerAccounts() {
    const existing = getStorage(CUSTOMER_ACCOUNTS_KEY, []);
    if (!Array.isArray(existing) || existing.length === 0) {
      setStorage(CUSTOMER_ACCOUNTS_KEY, DEMO_CUSTOMERS);
      return DEMO_CUSTOMERS.slice();
    }
    return existing;
  }

  // ---------------------------------------------------------------------------
  // Customer Login & Registration Page
  // ---------------------------------------------------------------------------
  function initCustomerLoginPage() {
    const existingSession = getStorage(CUSTOMER_SESSION_KEY, null);
    if (existingSession && existingSession.phone) {
      window.location.href = "customer.html";
      return;
    }

    const tabSignInBtn = document.getElementById("tabSignInBtn");
    const tabRegisterBtn = document.getElementById("tabRegisterBtn");
    const signInForm = document.getElementById("customerSignInForm");
    const registerForm = document.getElementById("customerRegisterForm");
    const signInError = document.getElementById("custSignInError");
    const regError = document.getElementById("custRegError");
    const fillDemoBtn = document.getElementById("fillDemoCustomerBtn");

    function showTab(mode) {
      const isSignIn = mode === "signin";
      tabSignInBtn.classList.toggle("active", isSignIn);
      tabRegisterBtn.classList.toggle("active", !isSignIn);
      tabSignInBtn.setAttribute("aria-selected", String(isSignIn));
      tabRegisterBtn.setAttribute("aria-selected", String(!isSignIn));
      signInForm.hidden = !isSignIn;
      registerForm.hidden = isSignIn;
      signInError.textContent = "";
      regError.textContent = "";
    }

    tabSignInBtn.addEventListener("click", function () {
      showTab("signin");
    });
    tabRegisterBtn.addEventListener("click", function () {
      showTab("register");
    });

    fillDemoBtn.addEventListener("click", function () {
      showTab("signin");
      document.getElementById("custLoginPhone").value = DEMO_CUSTOMERS[0].phone;
      document.getElementById("custLoginPass").value = DEMO_CUSTOMERS[0].password;
      signInError.textContent = "";
    });

    signInForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const phone = document.getElementById("custLoginPhone").value.trim();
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

      setStorage(CUSTOMER_SESSION_KEY, {
        name: match.name,
        phone: match.phone,
        loggedInAt: new Date().toISOString()
      });

      const currentProf = getStorage(CUSTOMER_PROFILE_KEY, {});
      setStorage(CUSTOMER_PROFILE_KEY, {
        name: currentProf.name || match.name,
        phone: currentProf.phone || match.phone,
        address: currentProf.address || match.address || "",
        pincode: currentProf.pincode || match.pincode || "",
        notes: currentProf.notes || ""
      });

      window.location.href = "customer.html";
    });

    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const phone = document.getElementById("regPhone").value.trim();
      const address = document.getElementById("regAddress").value.trim();
      const pincode = document.getElementById("regPincode").value.trim();
      const pass = document.getElementById("regPass").value;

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
      setStorage(CUSTOMER_SESSION_KEY, {
        name: newAcc.name,
        phone: newAcc.phone,
        loggedInAt: new Date().toISOString()
      });
      setStorage(CUSTOMER_PROFILE_KEY, {
        name: newAcc.name,
        phone: newAcc.phone,
        address: newAcc.address,
        pincode: newAcc.pincode,
        notes: ""
      });

      window.location.href = "customer.html";
    });
  }

  // ---------------------------------------------------------------------------
  // Admin Login Page
  // ---------------------------------------------------------------------------
  function initAdminLoginPage() {
    const existingSession = getStorage(ADMIN_SESSION_KEY, null);
    if (existingSession && existingSession.email) {
      window.location.href = "admin.html";
      return;
    }

    const form = document.getElementById("adminSignInForm");
    const errEl = document.getElementById("adminLoginError");
    const fillDemoBtn = document.getElementById("fillDemoAdminBtn");

    fillDemoBtn.addEventListener("click", function () {
      document.getElementById("adminEmail").value = ADMIN_OPERATORS[0].email;
      document.getElementById("adminPasscode").value = ADMIN_OPERATORS[0].passcode;
      errEl.textContent = "";
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("adminEmail").value.trim().toLowerCase();
      const passcode = document.getElementById("adminPasscode").value;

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

      if (!op) {
        errEl.textContent = "Invalid operator email or passcode.";
        return;
      }

      setStorage(ADMIN_SESSION_KEY, {
        name: op.name,
        email: op.email,
        role: op.role,
        loggedInAt: new Date().toISOString()
      });

      window.location.href = "admin.html";
    });
  }

  if (document.getElementById("customerLoginPage")) {
    initCustomerLoginPage();
  } else if (document.getElementById("adminLoginPage")) {
    initAdminLoginPage();
  }
})();
