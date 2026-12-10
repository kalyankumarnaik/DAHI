(function () {
  "use strict";

  const STORAGE_ORDERS_KEY = "kumbha_dahi_orders_v1";
  const STORAGE_BASKET_KEY = "kumbha_dahi_basket_v1";
  const STORAGE_PROFILE_KEY = "kumbha_dahi_customer_profile_v1";
  const CUSTOMER_SESSION_KEY = "kumbha_dahi_customer_session_v1";
  const ADMIN_SESSION_KEY = "kumbha_dahi_admin_session_v1";

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_err) {
      // Ignore storage errors
    }
  }

  const STATUS_PIPELINE = [
    "Scheduled for 10:00 PM Clay Set",
    "Clay Fired & Filled",
    "Culturing Overnight",
    "Out for Dawn Delivery",
    "Delivered",
    "Cancelled"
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
      // Ignore restricted storage errors
    }
  }

  function showToast(msg) {
    const toast = document.getElementById("dashToast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  function getOrders() {
    return getStorage(STORAGE_ORDERS_KEY, []);
  }

  function saveOrders(orders) {
    setStorage(STORAGE_ORDERS_KEY, orders);
  }

  function isDelivered(status) {
    return status === "Delivered";
  }

  function isCancelled(status) {
    return status === "Cancelled";
  }

  function isActive(status) {
    return !isDelivered(status) && !isCancelled(status);
  }

  function formatDateOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return yyyy + "-" + mm + "-" + dd;
  }

  function seedSampleOrders() {
    const existing = getOrders();
    const samples = [
      {
        id: "KD-2026-4108",
        createdAt: new Date().toLocaleString(),
        deliveryDate: formatDateOffset(1),
        customer: {
          name: "Ananya Rao",
          phone: "9845012345",
          address: "42 Banyan Courtyard, Indiranagar 12th Main",
          pincode: "560038",
          notes: "Hang in doorstep cotton bag"
        },
        payment: "UPI (GPay / PhonePe / Paytm)",
        paymentStatus: "Paid",
        items: [
          {
            key: "500g Family Matka|Classic A2 Whole|One-Time Batch|6:00 AM – 7:00 AM",
            title: "500g Family Matka",
            subtitle: "Classic A2 Whole · One-Time Batch · 6:00 AM – 7:00 AM",
            price: 195,
            qty: 2
          },
          {
            key: "addon|neem-spoon",
            title: "Hand-Carved Neem Spoon",
            subtitle: "Morning Table Pairing",
            price: 85,
            qty: 1
          }
        ],
        total: 475,
        status: "Culturing Overnight",
        potReturned: false,
        adminNote: "Batch #B14 — milk simmered 5:15 PM"
      },
      {
        id: "KD-2026-4105",
        createdAt: new Date().toLocaleString(),
        deliveryDate: formatDateOffset(1),
        customer: {
          name: "Vikram Kulkarni",
          phone: "9900112233",
          address: "18 Terracotta Lane, Jayanagar 4th Block",
          pincode: "560011",
          notes: "Do not ring bell before 7 AM"
        },
        payment: "Pay on Dawn Delivery",
        paymentStatus: "Pending on Delivery",
        items: [
          {
            key: "1kg Feast Handi|Malai-Rich Top|Daily Morning (10% Off)|7:30 AM – 8:30 AM",
            title: "1kg Feast Handi",
            subtitle: "Malai-Rich Top · Daily Morning (10% Off) · 7:30 AM – 8:30 AM",
            price: 324,
            qty: 1
          }
        ],
        total: 324,
        status: "Scheduled for 10:00 PM Clay Set",
        potReturned: false,
        adminNote: ""
      },
      {
        id: "KD-2026-4091",
        createdAt: new Date().toLocaleString(),
        deliveryDate: formatDateOffset(0),
        customer: {
          name: "Meera Nair",
          phone: "9880223344",
          address: "704 Skyview Residency, Koramangala",
          pincode: "560034",
          notes: "Security gate #2"
        },
        payment: "Credit / Debit Card",
        paymentStatus: "Paid",
        items: [
          {
            key: "250g Tasting Matka|Light Skimmed|One-Time Batch|6:00 AM – 7:00 AM",
            title: "250g Tasting Matka",
            subtitle: "Light Skimmed · One-Time Batch · 6:00 AM – 7:00 AM",
            price: 110,
            qty: 2
          }
        ],
        total: 250,
        status: "Delivered",
        potReturned: true,
        adminNote: "Delivered 6:18 AM, empty pot collected"
      }
    ];

    const existingIds = new Set(
      existing.map(function (o) {
        return o.id;
      })
    );
    const merged = existing.slice();
    let added = 0;
    samples.forEach(function (s) {
      if (!existingIds.has(s.id)) {
        merged.push(s);
        added++;
      }
    });
    saveOrders(merged);
    showToast(added > 0 ? "Loaded " + added + " sample order(s)." : "Sample orders are already loaded.");
  }

  function statusBadgeClass(status) {
    if (isDelivered(status)) return "status-badge delivered";
    if (isCancelled(status)) return "status-badge cancelled";
    return "status-badge";
  }

  function pipelineIndex(status) {
    const idx = STATUS_PIPELINE.indexOf(status);
    return idx >= 0 && idx <= 4 ? idx : -1;
  }

  function addItemsToBasketAndRedirect(items) {
    const basket = getStorage(STORAGE_BASKET_KEY, []);
    items.forEach(function (it) {
      const match = basket.find(function (b) {
        return b.key === it.key;
      });
      if (match) match.qty += it.qty;
      else basket.push(Object.assign({}, it));
    });
    setStorage(STORAGE_BASKET_KEY, basket);
    window.location.href = "index.html#order";
  }

  // ===========================================================================
  // CUSTOMER DASHBOARD
  // ===========================================================================
  function initCustomerDashboard() {
    const custSession = getStorage(CUSTOMER_SESSION_KEY, null);
    if (!custSession || !custSession.phone) {
      window.location.href = "customer-login.html";
      return;
    }

    const custSessionPill = document.getElementById("custSessionPill");
    const custSignOutBtn = document.getElementById("custSignOutBtn");
    if (custSessionPill) {
      custSessionPill.textContent = custSession.name + " · " + custSession.phone;
    }
    if (custSignOutBtn) {
      custSignOutBtn.addEventListener("click", function () {
        removeStorage(CUSTOMER_SESSION_KEY);
        window.location.href = "customer-login.html";
      });
    }

    const greetingEl = document.getElementById("customerGreeting");
    const activeCountEl = document.getElementById("custActiveCount");
    const totalCountEl = document.getElementById("custTotalCount");
    const creditsEl = document.getElementById("custCredits");
    const spentEl = document.getElementById("custTotalSpent");
    const trackerTitle = document.getElementById("trackerOrderTitle");
    const trackerBadge = document.getElementById("trackerStatusBadge");
    const trackerMeta = document.getElementById("trackerOrderMeta");
    const pipeSteps = Array.from(document.querySelectorAll("#customerPipeline .pipe-step"));
    const ordersContainer = document.getElementById("customerOrdersContainer");
    const searchInput = document.getElementById("custSearchInput");
    const filterTabs = Array.from(document.querySelectorAll("#custFilterTabs .tab-btn"));
    const seedBtn = document.getElementById("seedDemoOrdersBtn");

    const profileForm = document.getElementById("customerProfileForm");
    const profName = document.getElementById("profName");
    const profPhone = document.getElementById("profPhone");
    const profAddress = document.getElementById("profAddress");
    const profPincode = document.getElementById("profPincode");
    const profNotes = document.getElementById("profNotes");

    const backdrop = document.getElementById("dashBackdrop");
    const receiptModal = document.getElementById("receiptModal");
    const receiptTitle = document.getElementById("receiptTitle");
    const receiptBody = document.getElementById("receiptBody");
    const closeReceiptBtn = document.getElementById("closeReceiptBtn");

    let activeFilter = "all";

    function loadProfile() {
      const prof = getStorage(STORAGE_PROFILE_KEY, {});
      if (prof.name) {
        profName.value = prof.name;
        greetingEl.textContent = "Welcome back, " + prof.name;
      }
      if (prof.phone) profPhone.value = prof.phone;
      if (prof.address) profAddress.value = prof.address;
      if (prof.pincode) profPincode.value = prof.pincode;
      if (prof.notes) profNotes.value = prof.notes;
    }

    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const profile = {
        name: profName.value.trim(),
        phone: profPhone.value.trim(),
        address: profAddress.value.trim(),
        pincode: profPincode.value.trim(),
        notes: profNotes.value.trim()
      };
      setStorage(STORAGE_PROFILE_KEY, profile);
      if (profile.name) {
        greetingEl.textContent = "Welcome back, " + profile.name;
      }
      showToast("Saved dawn delivery profile.");
    });

    function openReceipt(order) {
      receiptTitle.textContent = "Receipt · " + order.id;
      receiptBody.innerHTML = "";

      const lines = [
        "Status: " + order.status,
        "Delivery Date: " + order.deliveryDate,
        "Customer: " + order.customer.name + " (" + order.customer.phone + ")",
        "Address: " + order.customer.address + " — " + order.customer.pincode,
        "Payment: " + order.payment + " (" + (order.paymentStatus || "Confirmed") + ")",
        order.customer.notes ? "Note: " + order.customer.notes : ""
      ].filter(Boolean);

      lines.forEach(function (txt) {
        const p = document.createElement("p");
        p.style.margin = "0.25rem 0";
        p.style.fontSize = "0.88rem";
        p.textContent = txt;
        receiptBody.appendChild(p);
      });

      const hr = document.createElement("hr");
      hr.style.margin = "0.85rem 0";
      hr.style.border = "none";
      hr.style.borderTop = "1px solid rgba(28,25,23,0.12)";
      receiptBody.appendChild(hr);

      order.items.forEach(function (it) {
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.fontSize = "0.9rem";
        row.style.marginBottom = "0.35rem";
        const left = document.createElement("span");
        left.textContent = it.qty + "× " + it.title;
        const right = document.createElement("strong");
        right.textContent = "₹" + it.price * it.qty;
        row.appendChild(left);
        row.appendChild(right);
        receiptBody.appendChild(row);
      });

      const totalRow = document.createElement("div");
      totalRow.style.display = "flex";
      totalRow.style.justifyContent = "space-between";
      totalRow.style.marginTop = "0.85rem";
      totalRow.style.paddingTop = "0.65rem";
      totalRow.style.borderTop = "1px solid rgba(28,25,23,0.18)";
      totalRow.innerHTML = "<strong>Total Paid / Payable</strong>";
      const totalVal = document.createElement("strong");
      totalVal.textContent = "₹" + order.total;
      totalRow.appendChild(totalVal);
      receiptBody.appendChild(totalRow);

      const printRow = document.createElement("div");
      printRow.style.marginTop = "1rem";
      printRow.style.textAlign = "right";
      const printBtn = document.createElement("button");
      printBtn.type = "button";
      printBtn.className = "btn-secondary";
      printBtn.textContent = "Print Receipt";
      printBtn.addEventListener("click", function () {
        window.print();
      });
      printRow.appendChild(printBtn);
      receiptBody.appendChild(printRow);

      backdrop.hidden = false;
      receiptModal.hidden = false;
    }

    function closeReceipt() {
      backdrop.hidden = true;
      receiptModal.hidden = true;
    }

    closeReceiptBtn.addEventListener("click", closeReceipt);
    backdrop.addEventListener("click", closeReceipt);

    function render() {
      const orders = getOrders();
      const activeOrders = orders.filter(function (o) {
        return isActive(o.status);
      });
      const returnedCount = orders.filter(function (o) {
        return o.potReturned;
      }).length;
      const totalSpent = orders
        .filter(function (o) {
          return !isCancelled(o.status);
        })
        .reduce(function (sum, o) {
          return sum + o.total;
        }, 0);

      const potCreditUnit = (window.KUMBHA_ENV && typeof window.KUMBHA_ENV.POT_RETURN_CREDIT === "number")
        ? window.KUMBHA_ENV.POT_RETURN_CREDIT
        : 15;
      activeCountEl.textContent = String(activeOrders.length);
      totalCountEl.textContent = String(orders.length);
      creditsEl.textContent = "₹" + returnedCount * potCreditUnit;
      spentEl.textContent = "₹" + totalSpent;
      if (window.KumbhaLoyalty && window.KumbhaLoyalty.refresh) {
        window.KumbhaLoyalty.refresh();
      }

      // Update Live Pipeline Tracker
      const tracked = activeOrders[0] || orders[0];
      if (tracked) {
        trackerTitle.textContent = tracked.id + " · " + tracked.items.map(function (i) { return i.qty + "× " + i.title; }).join(", ");
        trackerBadge.textContent = tracked.status;
        trackerBadge.className = statusBadgeClass(tracked.status);
        trackerMeta.textContent = "Drop Date: " + tracked.deliveryDate + " · " + tracked.customer.address;

        const stepIdx = pipelineIndex(tracked.status);
        pipeSteps.forEach(function (stepEl, idx) {
          stepEl.classList.remove("done", "active");
          if (stepIdx >= 0) {
            if (idx < stepIdx || (stepIdx === 4 && idx === 4)) stepEl.classList.add("done");
            else if (idx === stepIdx) stepEl.classList.add("active");
          }
        });
      } else {
        trackerTitle.textContent = "No Active Batch Yet";
        trackerBadge.textContent = "Waiting for Order";
        trackerBadge.className = "status-badge";
        trackerMeta.textContent = "Place an order on the storefront or click Load Sample Orders to follow fermentation live.";
        pipeSteps.forEach(function (stepEl) {
          stepEl.classList.remove("done", "active");
        });
      }

      // Filter Orders List
      const query = searchInput.value.trim().toLowerCase();
      const filtered = orders.filter(function (ord) {
        if (activeFilter === "active" && !isActive(ord.status)) return false;
        if (activeFilter === "delivered" && !isDelivered(ord.status)) return false;
        if (activeFilter === "cancelled" && !isCancelled(ord.status)) return false;
        if (!query) return true;
        const haystack = [
          ord.id,
          ord.customer.name,
          ord.customer.address,
          ord.items.map(function (i) { return i.title; }).join(" ")
        ]
          .join(" ")
          .toLowerCase();
        return haystack.indexOf(query) !== -1;
      });

      ordersContainer.innerHTML = "";
      if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = orders.length === 0
          ? "No orders yet. Visit the storefront or click Load Sample Orders above."
          : "No orders match this search or filter.";
        ordersContainer.appendChild(empty);
        return;
      }

      filtered.forEach(function (ord) {
        const card = document.createElement("article");
        card.className = "order-card";

        const top = document.createElement("div");
        top.className = "order-card-top";
        const idStrong = document.createElement("strong");
        idStrong.textContent = ord.id + " · Drop " + ord.deliveryDate;
        const badge = document.createElement("span");
        badge.className = statusBadgeClass(ord.status);
        badge.textContent = ord.status;
        top.appendChild(idStrong);
        top.appendChild(badge);

        const meta = document.createElement("div");
        meta.className = "order-meta-line";
        meta.textContent =
          ord.items
            .map(function (i) {
              return i.qty + "× " + i.title + " (" + i.subtitle + ")";
            })
            .join(" · ");

        const foot = document.createElement("div");
        foot.className = "order-card-foot";
        const totalEl = document.createElement("strong");
        totalEl.textContent = "₹" + ord.total + " · " + ord.payment;

        const actions = document.createElement("div");
        actions.className = "order-actions";

        const receiptBtn = document.createElement("button");
        receiptBtn.type = "button";
        receiptBtn.className = "btn-secondary";
        receiptBtn.textContent = "Receipt";
        receiptBtn.addEventListener("click", function () {
          openReceipt(ord);
        });
        actions.appendChild(receiptBtn);

        const reorderBtn = document.createElement("button");
        reorderBtn.type = "button";
        reorderBtn.className = "btn-secondary";
        reorderBtn.textContent = "Reorder";
        reorderBtn.addEventListener("click", function () {
          addItemsToBasketAndRedirect(ord.items);
        });
        actions.appendChild(reorderBtn);

        if (isDelivered(ord.status) && !ord.potReturned) {
          const returnBtn = document.createElement("button");
          returnBtn.type = "button";
          returnBtn.className = "btn-primary";
          returnBtn.textContent = "Return Clay Pot (+₹15)";
          returnBtn.addEventListener("click", function () {
            const all = getOrders();
            const target = all.find(function (x) { return x.id === ord.id; });
            if (target) {
              target.potReturned = true;
              saveOrders(all);
              render();
              showToast("Pot return logged! ₹15 clay credit added.");
            }
          });
          actions.appendChild(returnBtn);
        }

        const isDailyOrder = ord.items.some(function (i) {
          return i.subtitle && i.subtitle.indexOf("Daily Morning") !== -1;
        });

        if (isActive(ord.status) && isDailyOrder) {
          const pauseBtn = document.createElement("button");
          pauseBtn.type = "button";
          pauseBtn.className = "btn-secondary";
          pauseBtn.textContent = ord.paused ? "Resume Ritual" : "Pause Ritual";
          pauseBtn.addEventListener("click", function () {
            const all = getOrders();
            const target = all.find(function (x) { return x.id === ord.id; });
            if (target) {
              target.paused = !target.paused;
              saveOrders(all);
              render();
              showToast(target.paused ? "Paused Daily Ritual " + ord.id : "Resumed Daily Ritual " + ord.id);
            }
          });
          actions.appendChild(pauseBtn);

          const skipBtn = document.createElement("button");
          skipBtn.type = "button";
          skipBtn.className = "btn-secondary";
          skipBtn.textContent = "Skip +1 Day";
          skipBtn.addEventListener("click", function () {
            const all = getOrders();
            const target = all.find(function (x) { return x.id === ord.id; });
            if (target && target.deliveryDate) {
              const dt = new Date(target.deliveryDate + "T00:00:00");
              dt.setDate(dt.getDate() + 1);
              const yyyy = dt.getFullYear();
              const mm = String(dt.getMonth() + 1).padStart(2, "0");
              const dd = String(dt.getDate()).padStart(2, "0");
              target.deliveryDate = yyyy + "-" + mm + "-" + dd;
              saveOrders(all);
              render();
              showToast("Shifted next drop to " + target.deliveryDate);
            }
          });
          actions.appendChild(skipBtn);
        }

        if (isActive(ord.status)) {
          const cancelBtn = document.createElement("button");
          cancelBtn.type = "button";
          cancelBtn.className = "btn-danger";
          cancelBtn.textContent = "Cancel";
          cancelBtn.addEventListener("click", function () {
            const all = getOrders();
            const target = all.find(function (x) { return x.id === ord.id; });
            if (target) {
              target.status = "Cancelled";
              saveOrders(all);
              render();
              showToast("Cancelled reservation " + ord.id);
            }
          });
          actions.appendChild(cancelBtn);
        }

        foot.appendChild(totalEl);
        foot.appendChild(actions);

        card.appendChild(top);
        card.appendChild(meta);
        card.appendChild(foot);
        ordersContainer.appendChild(card);
      });
    }

    searchInput.addEventListener("input", render);
    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        filterTabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        activeFilter = tab.getAttribute("data-filter");
        render();
      });
    });

    seedBtn.addEventListener("click", function () {
      seedSampleOrders();
      render();
    });

    window.addEventListener("storage", function (e) {
      if (e.key === STORAGE_ORDERS_KEY || e.key === STORAGE_PROFILE_KEY) {
        loadProfile();
        render();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeReceipt();
    });

    loadProfile();
    render();
  }

  // ===========================================================================
  // ADMIN OPERATIONS DASHBOARD
  // ===========================================================================
  function initAdminDashboard() {
    const adminSession = getStorage(ADMIN_SESSION_KEY, null);
    if (!adminSession || !adminSession.email) {
      window.location.href = "admin-login.html";
      return;
    }

    const adminSessionPill = document.getElementById("adminSessionPill");
    const adminSignOutBtn = document.getElementById("adminSignOutBtn");
    if (adminSessionPill) {
      const shiftTag = adminSession.shift ? " · " + adminSession.shift.split(" (")[0] : "";
      adminSessionPill.textContent = (adminSession.role || adminSession.name) + shiftTag;
    }
    if (adminSignOutBtn) {
      adminSignOutBtn.addEventListener("click", function () {
        removeStorage(ADMIN_SESSION_KEY);
        window.location.href = "admin-login.html";
      });
    }

    const revEl = document.getElementById("adminRevenue");
    const paidSplitEl = document.getElementById("adminPaidSplit");
    const activeOrdersEl = document.getElementById("adminActiveOrders");
    const totalUnitsEl = document.getElementById("adminTotalUnits");
    const deliveredCountEl = document.getElementById("adminDeliveredCount");
    const returnedPotsEl = document.getElementById("adminReturnedPots");
    const slotSplitSummary = document.getElementById("slotSplitSummary");
    const batchGrid = document.getElementById("adminBatchGrid");
    const routeGrid = document.getElementById("adminRouteGrid");
    const printRouteBtn = document.getElementById("printRouteBtn");

    if (printRouteBtn) {
      printRouteBtn.addEventListener("click", function () {
        window.print();
      });
    }

    const searchInput = document.getElementById("adminSearchInput");
    const statusFilter = document.getElementById("adminStatusFilter");
    const slotFilter = document.getElementById("adminSlotFilter");
    const ordersBody = document.getElementById("adminOrdersBody");
    const emptyState = document.getElementById("adminEmptyState");

    const bulkBar = document.getElementById("adminBulkBar");
    const bulkSelectedCount = document.getElementById("bulkSelectedCount");
    const bulkStatusSelect = document.getElementById("bulkStatusSelect");
    const applyBulkBtn = document.getElementById("applyBulkBtn");
    const selectAllCheckbox = document.getElementById("selectAllCheckbox");

    const seedBtn = document.getElementById("adminSeedBtn");
    const exportCsvBtn = document.getElementById("exportCsvBtn");

    const backdrop = document.getElementById("dashBackdrop");
    const inspectorModal = document.getElementById("inspectorModal");
    const inspectorTitle = document.getElementById("inspectorTitle");
    const inspectorBody = document.getElementById("inspectorBody");
    const closeInspectorBtn = document.getElementById("closeInspectorBtn");

    const selectedIds = new Set();

    function closeInspector() {
      backdrop.hidden = true;
      inspectorModal.hidden = true;
    }

    closeInspectorBtn.addEventListener("click", closeInspector);
    backdrop.addEventListener("click", closeInspector);

    function openInspector(order) {
      inspectorTitle.textContent = "Inspect · " + order.id;
      inspectorBody.innerHTML = "";

      const summary = document.createElement("div");
      summary.className = "order-meta-line";
      [
        "Customer: " + order.customer.name + " (" + order.customer.phone + ")",
        "Address: " + order.customer.address + " — " + order.customer.pincode,
        "Drop Date: " + order.deliveryDate,
        "Doorstep Note: " + (order.customer.notes || "None"),
        "Payment Method: " + order.payment
      ].forEach(function (line) {
        const d = document.createElement("div");
        d.textContent = line;
        summary.appendChild(d);
      });
      inspectorBody.appendChild(summary);

      // Items list
      const itemsHeading = document.createElement("strong");
      itemsHeading.textContent = "Items (" + order.items.length + ")";
      inspectorBody.appendChild(itemsHeading);

      const itemsBox = document.createElement("div");
      itemsBox.style.margin = "0.5rem 0 1rem";
      order.items.forEach(function (it) {
        const line = document.createElement("div");
        line.style.fontSize = "0.86rem";
        line.textContent = "• " + it.qty + "× " + it.title + " (" + it.subtitle + ") — ₹" + it.price * it.qty;
        itemsBox.appendChild(line);
      });
      inspectorBody.appendChild(itemsBox);

      // Payment status + internal kitchen note form
      const form = document.createElement("form");
      form.className = "profile-form";

      const payField = document.createElement("div");
      payField.className = "field";
      const payLabel = document.createElement("label");
      payLabel.textContent = "Payment Status";
      const paySelect = document.createElement("select");
      ["Paid", "Pending on Delivery", "Refunded"].forEach(function (optVal) {
        const opt = document.createElement("option");
        opt.value = optVal;
        opt.textContent = optVal;
        if ((order.paymentStatus || (order.payment.indexOf("Doorstep") !== -1 ? "Pending on Delivery" : "Paid")) === optVal) {
          opt.selected = true;
        }
        paySelect.appendChild(opt);
      });
      payField.appendChild(payLabel);
      payField.appendChild(paySelect);

      const noteField = document.createElement("div");
      noteField.className = "field";
      const noteLabel = document.createElement("label");
      noteLabel.textContent = "Kitchen / Rider Notes";
      const noteInput = document.createElement("textarea");
      noteInput.rows = 3;
      noteInput.value = order.adminNote || "";
      noteInput.placeholder = "Batch pot # / rider assignment / chilled pack notes...";
      noteField.appendChild(noteLabel);
      noteField.appendChild(noteInput);

      const actionRow = document.createElement("div");
      actionRow.style.display = "flex";
      actionRow.style.justifyContent = "space-between";
      actionRow.style.gap = "0.75rem";
      actionRow.style.marginTop = "0.4rem";

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn-danger";
      deleteBtn.textContent = "Delete Order";
      deleteBtn.addEventListener("click", function () {
        const remaining = getOrders().filter(function (o) {
          return o.id !== order.id;
        });
        saveOrders(remaining);
        selectedIds.delete(order.id);
        closeInspector();
        render();
        showToast("Deleted order " + order.id);
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "submit";
      saveBtn.className = "btn-primary";
      saveBtn.textContent = "Save Ops Update";

      actionRow.appendChild(deleteBtn);
      actionRow.appendChild(saveBtn);

      form.appendChild(payField);
      form.appendChild(noteField);
      form.appendChild(actionRow);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const all = getOrders();
        const target = all.find(function (o) {
          return o.id === order.id;
        });
        if (target) {
          target.paymentStatus = paySelect.value;
          target.adminNote = noteInput.value.trim();
          saveOrders(all);
          if (window.KumbhaApi) {
            window.KumbhaApi.patchOrder(order.id, {
              paymentStatus: target.paymentStatus,
              adminNote: target.adminNote
            });
          }
          closeInspector();
          render();
          showToast("Updated ops details for " + order.id);
        }
      });

      inspectorBody.appendChild(form);
      backdrop.hidden = false;
      inspectorModal.hidden = false;
    }

    function updateBulkBar() {
      if (selectedIds.size > 0) {
        bulkBar.hidden = false;
        bulkSelectedCount.textContent = selectedIds.size + " selected";
      } else {
        bulkBar.hidden = true;
      }
    }

    function render() {
      const orders = getOrders();

      // KPIs
      const nonCancelled = orders.filter(function (o) {
        return !isCancelled(o.status);
      });
      const activeOrders = orders.filter(function (o) {
        return isActive(o.status);
      });
      const delivered = orders.filter(function (o) {
        return isDelivered(o.status);
      });

      const gross = nonCancelled.reduce(function (sum, o) {
        return sum + o.total;
      }, 0);
      const paidCount = nonCancelled.filter(function (o) {
        return (o.paymentStatus || (o.payment.indexOf("Doorstep") !== -1 ? "Pending on Delivery" : "Paid")) === "Paid";
      }).length;
      const codCount = nonCancelled.length - paidCount;

      const activeUnits = activeOrders.reduce(function (sum, o) {
        return (
          sum +
          o.items.reduce(function (s, i) {
            return s + i.qty;
          }, 0)
        );
      }, 0);
      const returnedPots = orders.filter(function (o) {
        return o.potReturned;
      }).length;

      revEl.textContent = "₹" + gross;
      paidSplitEl.textContent = paidCount + " paid · " + codCount + " doorstep";
      activeOrdersEl.textContent = String(activeOrders.length);
      totalUnitsEl.textContent = String(activeUnits);
      deliveredCountEl.textContent = String(delivered.length);
      returnedPotsEl.textContent = returnedPots + " clay pots returned";

      // Kitchen Aggregation
      const aggregation = {};
      let slot6 = 0;
      let slot730 = 0;
      activeOrders.forEach(function (ord) {
        const allSub = ord.items.map(function (i) { return i.subtitle; }).join(" ");
        if (allSub.indexOf("6:00 AM") !== -1) slot6++;
        if (allSub.indexOf("7:30 AM") !== -1) slot730++;
        ord.items.forEach(function (it) {
          const k = it.title;
          aggregation[k] = (aggregation[k] || 0) + it.qty;
        });
      });
      slotSplitSummary.textContent = "6:00 AM drop: " + slot6 + " order(s) · 7:30 AM drop: " + slot730 + " order(s)";

      batchGrid.innerHTML = "";
      const aggKeys = Object.keys(aggregation);
      if (aggKeys.length === 0) {
        const emptyChip = document.createElement("div");
        emptyChip.className = "empty-state";
        emptyChip.style.gridColumn = "1 / -1";
        emptyChip.textContent = "No active clay pots queued for tonight's 10:00 PM culture set.";
        batchGrid.appendChild(emptyChip);
      } else {
        aggKeys.forEach(function (name) {
          const chip = document.createElement("div");
          chip.className = "batch-chip";
          const strong = document.createElement("strong");
          strong.textContent = name;
          const span = document.createElement("span");
          span.textContent = aggregation[name] + " unit(s) to prep";
          chip.appendChild(strong);
          chip.appendChild(span);
          batchGrid.appendChild(chip);
        });
      }

      // Dawn Rider Route-Sheet Grouped by Pincode
      if (routeGrid) {
        const byPin = {};
        activeOrders.forEach(function (ord) {
          if (ord.paused) return;
          const pin = (ord.customer && ord.customer.pincode) || "Unassigned";
          if (!byPin[pin]) byPin[pin] = [];
          byPin[pin].push(ord);
        });
        routeGrid.innerHTML = "";
        const pins = Object.keys(byPin).sort();
        if (pins.length === 0) {
          const emptyRoute = document.createElement("div");
          emptyRoute.className = "empty-state";
          emptyRoute.style.gridColumn = "1 / -1";
          emptyRoute.textContent = "No active unpaused deliveries scheduled for dawn dispatch.";
          routeGrid.appendChild(emptyRoute);
        } else {
          pins.forEach(function (pin) {
            const card = document.createElement("div");
            card.className = "batch-chip";
            const head = document.createElement("strong");
            head.textContent = "Pincode " + pin + " (" + byPin[pin].length + " drop)";
            card.appendChild(head);
            byPin[pin].forEach(function (o) {
              const line = document.createElement("div");
              line.style.fontSize = "0.8rem";
              line.style.marginTop = "0.35rem";
              line.style.color = "#575049";
              line.textContent = o.id + " · " + o.customer.name + " (" + o.customer.phone + ")";
              card.appendChild(line);
            });
            routeGrid.appendChild(card);
          });
        }
      }

      // Filter Table
      const q = searchInput.value.trim().toLowerCase();
      const sFilt = statusFilter.value;
      const slFilt = slotFilter.value;

      const filtered = orders.filter(function (ord) {
        if (sFilt !== "all" && ord.status !== sFilt) return false;
        if (slFilt !== "all") {
          const hasSlot = ord.items.some(function (i) {
            return i.subtitle.indexOf(slFilt) !== -1;
          });
          if (!hasSlot) return false;
        }
        if (!q) return true;
        const hay = [ord.id, ord.customer.name, ord.customer.phone, ord.customer.pincode, ord.customer.address]
          .join(" ")
          .toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      ordersBody.innerHTML = "";
      emptyState.hidden = filtered.length > 0;
      selectAllCheckbox.checked =
        filtered.length > 0 &&
        filtered.every(function (o) {
          return selectedIds.has(o.id);
        });

      filtered.forEach(function (ord) {
        const tr = document.createElement("tr");

        // Checkbox
        const tdCheck = document.createElement("td");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = selectedIds.has(ord.id);
        cb.addEventListener("change", function () {
          if (cb.checked) selectedIds.add(ord.id);
          else selectedIds.delete(ord.id);
          updateBulkBar();
        });
        tdCheck.appendChild(cb);

        // Order ID & Date
        const tdId = document.createElement("td");
        const idStrong = document.createElement("strong");
        idStrong.textContent = ord.id;
        const dateSmall = document.createElement("div");
        dateSmall.style.fontSize = "0.78rem";
        dateSmall.style.color = "#575049";
        dateSmall.textContent = "Drop: " + ord.deliveryDate;
        tdId.appendChild(idStrong);
        tdId.appendChild(dateSmall);

        // Customer
        const tdCust = document.createElement("td");
        const custName = document.createElement("strong");
        custName.textContent = ord.customer.name;
        const custSub = document.createElement("div");
        custSub.style.fontSize = "0.78rem";
        custSub.style.color = "#575049";
        custSub.textContent = ord.customer.phone + " · " + ord.customer.pincode;
        tdCust.appendChild(custName);
        tdCust.appendChild(custSub);

        // Items
        const tdItems = document.createElement("td");
        tdItems.textContent = ord.items
          .map(function (i) {
            return i.qty + "× " + i.title;
          })
          .join(", ");

        // Amount & Pay
        const tdPay = document.createElement("td");
        const amt = document.createElement("strong");
        amt.textContent = "₹" + ord.total;
        const payMeta = document.createElement("div");
        payMeta.style.fontSize = "0.76rem";
        payMeta.style.color = "#575049";
        payMeta.textContent = ord.paymentStatus || (ord.payment.indexOf("Doorstep") !== -1 ? "Pending on Delivery" : "Paid");
        tdPay.appendChild(amt);
        tdPay.appendChild(payMeta);

        // Status dropdown
        const tdStatus = document.createElement("td");
        const sel = document.createElement("select");
        sel.className = "status-select";
        STATUS_PIPELINE.forEach(function (st) {
          const opt = document.createElement("option");
          opt.value = st;
          opt.textContent = st;
          if (ord.status === st) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", function () {
          const all = getOrders();
          const target = all.find(function (o) {
            return o.id === ord.id;
          });
          if (target) {
            target.status = sel.value;
            saveOrders(all);
            if (window.KumbhaApi) {
              window.KumbhaApi.patchOrder(ord.id, { status: target.status });
            }
            render();
            showToast(ord.id + " → " + sel.value);
          }
        });
        tdStatus.appendChild(sel);

        // Actions
        const tdAct = document.createElement("td");
        const inspectBtn = document.createElement("button");
        inspectBtn.type = "button";
        inspectBtn.className = "btn-secondary";
        inspectBtn.textContent = "Inspect";
        inspectBtn.addEventListener("click", function () {
          openInspector(ord);
        });
        tdAct.appendChild(inspectBtn);

        tr.appendChild(tdCheck);
        tr.appendChild(tdId);
        tr.appendChild(tdCust);
        tr.appendChild(tdItems);
        tr.appendChild(tdPay);
        tr.appendChild(tdStatus);
        tr.appendChild(tdAct);
        ordersBody.appendChild(tr);
      });

      updateBulkBar();
    }

    selectAllCheckbox.addEventListener("change", function () {
      const q = searchInput.value.trim().toLowerCase();
      const sFilt = statusFilter.value;
      const slFilt = slotFilter.value;
      const orders = getOrders();
      orders.forEach(function (ord) {
        if (sFilt !== "all" && ord.status !== sFilt) return;
        if (slFilt !== "all" && !ord.items.some(function (i) { return i.subtitle.indexOf(slFilt) !== -1; })) return;
        if (q) {
          const hay = [ord.id, ord.customer.name, ord.customer.phone, ord.customer.pincode, ord.customer.address]
            .join(" ")
            .toLowerCase();
          if (hay.indexOf(q) === -1) return;
        }
        if (selectAllCheckbox.checked) selectedIds.add(ord.id);
        else selectedIds.delete(ord.id);
      });
      render();
    });

    applyBulkBtn.addEventListener("click", function () {
      if (selectedIds.size === 0) return;
      const nextStatus = bulkStatusSelect.value;
      const all = getOrders();
      let updated = 0;
      all.forEach(function (ord) {
        if (selectedIds.has(ord.id)) {
          ord.status = nextStatus;
          updated++;
        }
      });
      saveOrders(all);
      selectedIds.clear();
      render();
      showToast("Updated " + updated + " order(s) to " + nextStatus);
    });

    exportCsvBtn.addEventListener("click", function () {
      const orders = getOrders();
      if (orders.length === 0) {
        showToast("No orders to export yet.");
        return;
      }
      const headers = ["Order ID", "Delivery Date", "Customer", "Phone", "Address", "Pincode", "Items", "Total INR", "Payment", "Status"];
      const rows = orders.map(function (o) {
        const itemText = o.items
          .map(function (i) {
            return i.qty + "x " + i.title;
          })
          .join(" | ");
        return [
          o.id,
          o.deliveryDate,
          o.customer.name,
          o.customer.phone,
          o.customer.address,
          o.customer.pincode,
          itemText,
          o.total,
          o.payment,
          o.status
        ]
          .map(function (val) {
            return '"' + String(val || "").replace(/"/g, '""') + '"';
          })
          .join(",");
      });
      const csv = [headers.join(",")].concat(rows).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kumbha-dahi-orders.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Exported kumbha-dahi-orders.csv");
    });

    seedBtn.addEventListener("click", function () {
      seedSampleOrders();
      render();
    });

    [searchInput, statusFilter, slotFilter].forEach(function (el) {
      el.addEventListener("input", render);
      el.addEventListener("change", render);
    });

    window.addEventListener("storage", function (e) {
      if (e.key === STORAGE_ORDERS_KEY) render();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeInspector();
    });

    render();
  }

  if (document.getElementById("customerDashboard")) {
    initCustomerDashboard();
  } else if (document.getElementById("adminDashboard")) {
    initAdminDashboard();
  }
})();
