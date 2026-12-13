(function (global) {
  "use strict";

  // Nutrition per 100g across milk profiles
  const MACRO_PROFILES = {
    classic: { kcal: 74, protein: 4.1, fat: 4.3, calcium: 148 },
    malai: { kcal: 88, protein: 4.3, fat: 5.6, calcium: 154 },
    light: { kcal: 54, protein: 4.0, fat: 1.8, calcium: 152 }
  };

  function computeMacros(grams, profileKey) {
    const base = MACRO_PROFILES[profileKey] || MACRO_PROFILES.classic;
    const factor = Math.max(25, Number(grams || 100)) / 100;
    return {
      grams: Math.round(factor * 100),
      kcal: Math.round(base.kcal * factor),
      protein: (base.protein * factor).toFixed(1),
      fat: (base.fat * factor).toFixed(1),
      calcium: Math.round(base.calcium * factor)
    };
  }

  const slider = document.getElementById("macroServingSlider");
  const profileSel = document.getElementById("macroProfileSelect");
  const servingOut = document.getElementById("macroServingVal");
  const kcalOut = document.getElementById("macroKcalVal");
  const protOut = document.getElementById("macroProteinVal");
  const fatOut = document.getElementById("macroFatVal");
  const calcOut = document.getElementById("macroCalciumVal");

  function updateUI() {
    if (!slider || !profileSel) return;
    const res = computeMacros(slider.value, profileSel.value);
    if (servingOut) servingOut.textContent = res.grams + "g Matka Curd";
    if (kcalOut) kcalOut.textContent = res.kcal + " kcal";
    if (protOut) protOut.textContent = res.protein + " g";
    if (fatOut) fatOut.textContent = res.fat + " g";
    if (calcOut) calcOut.textContent = res.calcium + " mg";
  }

  if (slider && profileSel) {
    slider.addEventListener("input", updateUI);
    profileSel.addEventListener("change", updateUI);
    updateUI();
  }

  global.KumbhaMacros = { computeMacros: computeMacros };
})(window);
