(function (global) {
  "use strict";

  const LANG_KEY = "kumbha_dahi_lang_v1";

  const TRANSLATIONS = {
    en: {
      heroEyebrow: "Fresh Village A2 Milk · Terracotta Fired · Overnight Set",
      heroLine1: "Curd that remembers",
      heroLine2: "the warmth of the kiln.",
      heroSub: "Scroll slowly to witness ten quiet moments — from bare clay and fresh milk to thick, glossy morning dahi.",
      scrollCue: "Scroll to begin the ritual",
      orderEyebrow: "Reserve Tomorrow’s Morning Batch",
      orderTitle: "Choose Your Matka",
      orderLead: "Set fresh tonight in fired clay, sealed at dawn, and delivered cool in reusable terracotta.",
      addToBasket: "Add Matka to Basket",
      reviewsTitle: "What Early Risers Say",
      craftTitle: "No stabilizers. Only porous terracotta and eight quiet hours."
    },
    hi: {
      heroEyebrow: "ताज़ा गाँव का A2 दूध · मिट्टी का मटका · रात भर जमाया हुआ",
      heroLine1: "दही जो याद रखे",
      heroLine2: "भट्टी की सौंधी गर्माहट।",
      heroSub: "दस शांत पलों को देखने के लिए धीरे-धीरे स्क्रॉल करें — कच्चे मटके से सुबह के गाढ़े मलाईदार दही तक।",
      scrollCue: "शुरू करने के लिए स्क्रॉल करें",
      orderEyebrow: "कल सुबह का ताज़ा बैच बुक करें",
      orderTitle: "अपना मटका चुनें",
      orderLead: "आज रात पके मिट्टी के मटके में जमाकर, भोर में सील कर आपके घर ठंडा पहुँचाया जाता है।",
      addToBasket: "बास्केट में जोड़ें",
      reviewsTitle: "सुबह के ग्राहकों के अनुभव",
      craftTitle: "बिना किसी मिलावट के — सिर्फ़ मिट्टी का मटका और आठ शांत घंटे।"
    },
    kn: {
      heroEyebrow: "ತಾಜಾ ಹಳ್ಳಿಯ A2 ಹಾಲು · ಮಣ್ಣಿನ ಮಡಕೆ · ರಾತ್ರಿಪೂರ್ತಿ ಹೆಪ್ಪು",
      heroLine1: "ಮಣ್ಣಿನ ಸೊಗಡನ್ನು",
      heroLine2: "ನೆನಪಿಸುವ ತಾಜಾ ಮೊಸರು.",
      heroSub: "ಹತ್ತು ಶಾಂತ ಕ್ಷಣಗಳನ್ನು ನೋಡಲು ನಿಧಾನವಾಗಿ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ — ಮಡಕೆಯಿಂದ ಗಟ್ಟಿಯಾದ ಬೆಳಗಿನ ಮೊಸರಿನವರೆಗೆ.",
      scrollCue: "ಪ್ರಾರಂಭಿಸಲು ಸ್ಕ್ರಾಲ್ ಮಾಡಿ",
      orderEyebrow: "ನಾಳೆಯ ಬೆಳಗಿನ ಬ್ಯಾಚ್ ಕಾಯ್ದಿರಿಸಿ",
      orderTitle: "ನಿಮ್ಮ ಮಡಕೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
      orderLead: "ಇಂದು ರಾತ್ರಿ ಮಣ್ಣಿನ ಮಡಕೆಯಲ್ಲಿ ಹೆಪ್ಪು ಹಾಕಿ, ಬೆಳಿಗ್ಗೆ ತಂಪಾಗಿ ನಿಮ್ಮ ಮನೆ ಬಾಗಿಲಿಗೆ ತಲುಪಿಸಲಾಗುತ್ತದೆ.",
      addToBasket: "ಬ್ಯಾಸ್ಕೆಟ್‌ಗೆ ಸೇರಿಸಿ",
      reviewsTitle: "ಗ್ರಾಹಕರ ಅಭಿಪ್ರಾಯಗಳು",
      craftTitle: "ಯಾವುದೇ ಕೃತಕ ಅಂಶಗಳಿಲ್ಲ — ಕೇವಲ ಮಣ್ಣಿನ ಮಡಕೆ ಮತ್ತು ಎಂಟು ಗಂಟೆಗಳ ಶಾಂತಿ."
    }
  };

  function applyLanguage(langCode) {
    const dict = TRANSLATIONS[langCode] || TRANSLATIONS.en;
    const nodes = Array.from(document.querySelectorAll("[data-i18n]"));
    nodes.forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });
    try {
      window.localStorage.setItem(LANG_KEY, langCode);
    } catch (_err) {
      // Ignore storage error
    }
  }

  const switcher = document.getElementById("langSwitcher");
  let initial = "en";
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved && TRANSLATIONS[saved]) initial = saved;
  } catch (_err) {
    // Ignore storage error
  }

  if (switcher) {
    switcher.value = initial;
    switcher.addEventListener("change", function () {
      applyLanguage(switcher.value);
    });
  }

  applyLanguage(initial);
  global.KumbhaI18n = {
    TRANSLATIONS: TRANSLATIONS,
    applyLanguage: applyLanguage
  };
})(window);
