(function () {
  "use strict";

  const STORAGE_BASKET_KEY = "kumbha_dahi_basket_v1";

  const RECIPES = [
    {
      id: "kesar-mango-lassi",
      category: "Drinks",
      title: "Alphonso Kesar Matka Lassi",
      prepMins: 6,
      recommendedSize: "500g Family Matka",
      recommendedStyle: "Malai-Rich Top",
      recommendedPrice: 195,
      ingredients: [
        { qty: 200, unit: "g", name: "chilled Kumbha Dahi (Malai-Rich)" },
        { qty: 120, unit: "g", name: "ripe Alphonso mango pulp" },
        { qty: 1, unit: "tbsp", name: "raw wildflower honey or jaggery" },
        { qty: 4, unit: "strands", name: "Kashmiri saffron soaked in warm milk" }
      ],
      steps: "Whisk the clay-set curd gently with a wooden mathani until silky—avoid high-speed blades to keep the lassi velvety. Fold in mango pulp, honey, and saffron."
    },
    {
      id: "tadka-jeera-chaas",
      category: "Drinks",
      title: "Smoked Cumin & Curry Leaf Chaas",
      prepMins: 5,
      recommendedSize: "500g Family Matka",
      recommendedStyle: "Light Set",
      recommendedPrice: 195,
      ingredients: [
        { qty: 150, unit: "g", name: "Kumbha Dahi (Light Set)" },
        { qty: 220, unit: "ml", name: "cold earthenware water" },
        { qty: 0.5, unit: "tsp", name: "roasted crushed cumin & black salt" },
        { qty: 6, unit: "leaves", name: "fresh curry leaves + crushed ginger" }
      ],
      steps: "Churn curd with cool water until frothy. Top with crushed roasted jeera, ginger juice, and crisp curry leaves."
    },
    {
      id: "jaggery-cardamom-doi",
      category: "Desserts",
      title: "Nolen Gur & Roasted Pistachio Doi",
      prepMins: 10,
      recommendedSize: "250g Tasting Matka",
      recommendedStyle: "Malai-Rich Top",
      recommendedPrice: 110,
      ingredients: [
        { qty: 220, unit: "g", name: "thick Kumbha Dahi (drained 20 mins)" },
        { qty: 2.5, unit: "tbsp", name: "melted date-palm jaggery syrup" },
        { qty: 0.25, unit: "tsp", name: "freshly pounded green cardamom" },
        { qty: 10, unit: "g", name: "slivered roasted pistachios" }
      ],
      steps: "Fold melted jaggery and cardamom slowly into drained curd, return to the terracotta cup, chill 30 minutes, and scatter pistachios."
    },
    {
      id: "pomegranate-mint-raita",
      category: "Savory Sides",
      title: "Anar-Pudina Feast Raita",
      prepMins: 7,
      recommendedSize: "1kg Feast Handi",
      recommendedStyle: "Classic A2 Whole",
      recommendedPrice: 360,
      ingredients: [
        { qty: 250, unit: "g", name: "Kumbha Dahi (Classic A2 Whole)" },
        { qty: 60, unit: "g", name: "ruby pomegranate arils" },
        { qty: 1.5, unit: "tbsp", name: "finely ribboned mint leaves" },
        { qty: 0.5, unit: "tsp", name: "toasted cumin + pink Himalayan salt" }
      ],
      steps: "Lightly whip curd until glossy without thinning. Fold in pomegranate seeds, mint, and spices right before serving alongside biryani or parathas."
    },
    {
      id: "roasted-garlic-hung-dip",
      category: "Savory Sides",
      title: "Caramelized Garlic & Herb Labneh",
      prepMins: 15,
      recommendedSize: "500g Family Matka",
      recommendedStyle: "Classic A2 Whole",
      recommendedPrice: 195,
      ingredients: [
        { qty: 300, unit: "g", name: "Kumbha Dahi (chilled)" },
        { qty: 4, unit: "cloves", name: "slow-roasted golden garlic" },
        { qty: 1, unit: "tbsp", name: "cold-pressed olive or mustard oil" },
        { qty: 1, unit: "tsp", name: "cracked black pepper & chives" }
      ],
      steps: "Mash roasted garlic into a smooth paste, swirl into thick clay-set curd, drizzle with oil, and serve with warm sourdough or khakra."
    },
    {
      id: "rose-almond-shrikhand",
      category: "Desserts",
      title: "Damask Rose & Charoli Shrikhand",
      prepMins: 12,
      recommendedSize: "500g Family Matka",
      recommendedStyle: "Malai-Rich Top",
      recommendedPrice: 195,
      ingredients: [
        { qty: 280, unit: "g", name: "hung Kumbha Dahi chakka" },
        { qty: 2, unit: "tbsp", name: "unrefined cane sugar + rose water" },
        { qty: 8, unit: "g", name: "toasted charoli & almond slivers" },
        { qty: 1, unit: "tsp", name: "dried organic rose petals" }
      ],
      steps: "Whip hung curd with cane sugar and rose water until cloud-light. Spoon into chilled clay kulhads and garnish with charoli nuts."
    }
  ];

  const grid = document.getElementById("recipesGrid");
  const searchInput = document.getElementById("recipeSearchInput");
  const catTabs = Array.from(document.querySelectorAll("#recipeCategoryTabs .tab-btn"));
  const scaleBtns = Array.from(document.querySelectorAll(".scale-btn"));
  const toastEl = document.getElementById("dashToast");

  let activeCat = "all";
  let scaleFactor = 1;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  function formatQty(val) {
    const scaled = Math.round(val * scaleFactor * 100) / 100;
    return Number.isInteger(scaled) ? String(scaled) : String(scaled);
  }

  function addRecipeMatkaToBasket(recipe) {
    let basket = [];
    try {
      basket = JSON.parse(window.localStorage.getItem(STORAGE_BASKET_KEY) || "[]");
    } catch (_err) {
      basket = [];
    }
    const key = [recipe.recommendedSize, recipe.recommendedStyle, "One-Time Batch", "6:00 AM – 7:00 AM"].join("|");
    const existing = basket.find(function (b) { return b.key === key; });
    if (existing) {
      existing.qty += 1;
    } else {
      basket.push({
        key: key,
        title: recipe.recommendedSize,
        subtitle: recipe.recommendedStyle + " · One-Time Batch · 6:00 AM – 7:00 AM",
        price: recipe.recommendedPrice,
        qty: 1
      });
    }
    try {
      window.localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(basket));
    } catch (_err) {
      // Ignore storage error
    }
    showToast("Added " + recipe.recommendedSize + " (" + recipe.recommendedStyle + ") to your basket!");
  }

  function render() {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = RECIPES.filter(function (r) {
      if (activeCat !== "all" && r.category !== activeCat) return false;
      if (!q) return true;
      const hay = [
        r.title,
        r.category,
        r.steps,
        r.ingredients.map(function (i) { return i.name; }).join(" ")
      ]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    grid.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.style.gridColumn = "1 / -1";
      empty.textContent = "No recipes match your search.";
      grid.appendChild(empty);
      return;
    }

    filtered.forEach(function (recipe) {
      const card = document.createElement("article");
      card.className = "recipe-card";

      const top = document.createElement("div");
      const tag = document.createElement("span");
      tag.className = "recipe-tag";
      tag.textContent = recipe.category;

      const title = document.createElement("h3");
      title.textContent = recipe.title;

      const meta = document.createElement("div");
      meta.className = "recipe-meta";
      meta.textContent = recipe.prepMins + " mins · Scaled for " + scaleFactor + "× serving(s)";

      const ul = document.createElement("ul");
      ul.className = "ingredient-list";
      recipe.ingredients.forEach(function (ing) {
        const li = document.createElement("li");
        li.textContent = formatQty(ing.qty) + " " + ing.unit + " " + ing.name;
        ul.appendChild(li);
      });

      const steps = document.createElement("p");
      steps.className = "recipe-steps";
      steps.textContent = recipe.steps;

      top.appendChild(tag);
      top.appendChild(title);
      top.appendChild(meta);
      top.appendChild(ul);
      top.appendChild(steps);

      const foot = document.createElement("div");
      foot.className = "order-card-foot";
      const recText = document.createElement("small");
      recText.style.color = "#575049";
      recText.textContent = "Best with: " + recipe.recommendedSize;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-primary";
      addBtn.textContent = "+ Add Matka (₹" + recipe.recommendedPrice + ")";
      addBtn.addEventListener("click", function () {
        addRecipeMatkaToBasket(recipe);
      });

      foot.appendChild(recText);
      foot.appendChild(addBtn);

      card.appendChild(top);
      card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  searchInput.addEventListener("input", render);
  catTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      catTabs.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      activeCat = tab.getAttribute("data-cat");
      render();
    });
  });

  scaleBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      scaleBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      scaleFactor = parseInt(btn.getAttribute("data-scale"), 10);
      render();
    });
  });

  render();
})();
