(function () {
  "use strict";

  const REVIEWS_KEY = "kumbha_dahi_reviews_v1";

  const DEFAULT_REVIEWS = [
    {
      id: "REV-101",
      author: "Meera Nair",
      city: "Koramangala",
      size: "500g",
      rating: 5,
      note: "Cuts cleanly like paneer—zero watery whey at the bottom and that faint earthy clay aroma takes me straight back to my grandmother's kitchen.",
      date: "2026-12-05"
    },
    {
      id: "REV-102",
      author: "Vikram Kulkarni",
      city: "Jayanagar",
      size: "1kg",
      rating: 5,
      note: "Switched our family to the 1kg Daily Ritual. The Malai-Rich top makes morning parathas and chaas effortless.",
      date: "2026-12-06"
    },
    {
      id: "REV-103",
      author: "Ananya Rao",
      city: "Indiranagar",
      size: "250g",
      rating: 4,
      note: "Love the 6 AM doorstep drop and the ₹15 credit for returning rinsed pots. Gentle tang, never overly sour.",
      date: "2026-12-06"
    }
  ];

  const gridEl = document.getElementById("reviewsGrid");
  const avgEl = document.getElementById("reviewsAverage");
  const countEl = document.getElementById("reviewsCount");
  const filterBtns = Array.from(document.querySelectorAll("#reviewFilterTabs .rev-tab"));
  const form = document.getElementById("reviewForm");
  const feedbackEl = document.getElementById("reviewFeedback");

  if (!gridEl || !form) return;

  let activeSize = "all";

  function loadReviews() {
    try {
      const raw = window.localStorage.getItem(REVIEWS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_err) {
      // Ignore storage errors
    }
    return DEFAULT_REVIEWS.slice();
  }

  function saveReviews(list) {
    try {
      window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function computeAverageRating(list) {
    if (!list.length) return "0.0";
    const total = list.reduce(function (sum, r) {
      return sum + Number(r.rating || 5);
    }, 0);
    return (total / list.length).toFixed(1);
  }

  function render() {
    const all = loadReviews();
    avgEl.textContent = computeAverageRating(all) + " ★";
    countEl.textContent = all.length + " verified morning notes";

    const filtered = all.filter(function (r) {
      return activeSize === "all" || r.size === activeSize;
    });

    gridEl.innerHTML = "";
    filtered.forEach(function (rev) {
      const card = document.createElement("article");
      card.className = "craft-card review-card";

      const head = document.createElement("div");
      head.className = "review-head";
      const stars = document.createElement("span");
      stars.className = "review-stars";
      stars.textContent = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);
      const tag = document.createElement("span");
      tag.className = "review-size-tag";
      tag.textContent = rev.size + " Matka";
      head.appendChild(stars);
      head.appendChild(tag);

      const quote = document.createElement("p");
      quote.className = "review-quote";
      quote.textContent = "“" + rev.note + "”";

      const author = document.createElement("div");
      author.className = "review-author";
      author.textContent = rev.author + (rev.city ? " · " + rev.city : "") + " · " + rev.date;

      card.appendChild(head);
      card.appendChild(quote);
      card.appendChild(author);
      gridEl.appendChild(card);
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      activeSize = btn.getAttribute("data-size");
      render();
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const author = document.getElementById("revAuthor").value.trim();
    const city = document.getElementById("revCity").value.trim();
    const size = document.getElementById("revSize").value;
    const rating = parseInt(document.getElementById("revRating").value, 10);
    const note = document.getElementById("revNote").value.trim();

    if (author.length < 2) {
      feedbackEl.textContent = "Please enter your name.";
      return;
    }
    if (note.length < 8) {
      feedbackEl.textContent = "Please write at least a short tasting note (8+ chars).";
      return;
    }

    const now = new Date();
    const dateStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    const list = loadReviews();
    const entry = {
      id: "REV-" + Math.floor(200 + Math.random() * 800),
      author: author,
      city: city,
      size: size,
      rating: rating,
      note: note,
      date: dateStr
    };
    list.unshift(entry);
    saveReviews(list);
    if (window.KumbhaApi) {
      window.KumbhaApi.createReview(entry);
    }
    form.reset();
    feedbackEl.textContent = "Thank you! Your morning tasting note has been published.";
    render();
  });

  render();
})();
