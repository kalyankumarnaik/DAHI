(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Math & Interpolation Helpers
  // ---------------------------------------------------------------------------
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOut(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOut(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function seg(p, start, end) {
    return clamp((p - start) / (end - start), 0, 1);
  }

  function lerpColor(c1, c2, t) {
    t = clamp(t, 0, 1);
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  // ---------------------------------------------------------------------------
  // Story Chapter Metadata (Sections 1–4, Clips 1–10)
  // ---------------------------------------------------------------------------
  const CLIPS = [
    {
      start: 0.0,
      end: 0.1,
      section: "SECTION 1 · HERO",
      clip: "CLIP 01 / 10",
      title: "The Matka Arrives",
      desc: "A handmade terracotta matka rolls onto open cotton paper framed by quiet village ink."
    },
    {
      start: 0.1,
      end: 0.2,
      section: "SECTION 1 · HERO",
      clip: "CLIP 02 / 10",
      title: "Fresh Morning Milk",
      desc: "A glass mug pours thick, farm-fresh A2 cow milk straight into the breathing clay pot."
    },
    {
      start: 0.2,
      end: 0.3,
      section: "SECTION 2 · SETTING THE CURD",
      clip: "CLIP 03 / 10",
      title: "The Crane Rises",
      desc: "The camera glides upward until it looks straight down into the brimming clay vessel."
    },
    {
      start: 0.3,
      end: 0.4,
      section: "SECTION 2 · SETTING THE CURD",
      clip: "CLIP 04 / 10",
      title: "A Spoon of Culture",
      desc: "A steel spoon dips a thick scoop of heirloom starter curd gently into the warm milk."
    },
    {
      start: 0.4,
      end: 0.5,
      section: "SECTION 3 · STIRRED & OVERNIGHT",
      clip: "CLIP 05 / 10",
      title: "Sky-Blue Paint Floods",
      desc: "Glossy sky-blue paint surges downward, transforming the village sketch into a calm blue canvas."
    },
    {
      start: 0.5,
      end: 0.6,
      section: "SECTION 3 · STIRRED & OVERNIGHT",
      clip: "CLIP 06 / 10",
      title: "Stirred in Gentle Circles",
      desc: "Slow circular folds weave the starter evenly through the milk before resting against the rim."
    },
    {
      start: 0.6,
      end: 0.72,
      section: "SECTION 3 · STIRRED & OVERNIGHT",
      clip: "CLIP 07 / 10",
      title: "Eight Hours Till Sunrise",
      desc: "Moonlight gives way to dawn as the milk thickens quietly into glossy, velvety curd."
    },
    {
      start: 0.72,
      end: 0.81,
      section: "SECTION 4 · PACKED & READY",
      clip: "CLIP 08 / 10",
      title: "Crowned With Clay",
      desc: "A matching hand-fired terracotta lid lowers softly to seal in the morning set."
    },
    {
      start: 0.81,
      end: 0.91,
      section: "SECTION 4 · PACKED & READY",
      clip: "CLIP 09 / 10",
      title: "Return to Morning Paper",
      desc: "The camera swings down to three-quarter view as blue paint washes back to crisp sketched paper."
    },
    {
      start: 0.91,
      end: 1.0,
      section: "SECTION 4 · PACKED & READY",
      clip: "CLIP 10 / 10",
      title: "Sealed With Kumbha Dahi",
      desc: "Our round brand sticker flips in and presses cleanly onto the terracotta belly — ready for dawn delivery."
    }
  ];

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------
  const storyTrack = document.getElementById("story-stage");
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d");
  const siteHeader = document.getElementById("siteHeader");
  const heroIntro = document.getElementById("heroIntro");
  const celestialHud = document.getElementById("celestialHud");
  const celestialIcon = document.getElementById("celestialIcon");
  const celestialTime = document.getElementById("celestialTime");
  const celestialPhase = document.getElementById("celestialPhase");
  const storyCaption = document.getElementById("storyCaption");
  const captionSection = document.getElementById("captionSection");
  const captionClip = document.getElementById("captionClip");
  const captionTitle = document.getElementById("captionTitle");
  const captionDesc = document.getElementById("captionDesc");
  const scrubberFill = document.getElementById("scrubberFill");
  const stepPills = Array.from(document.querySelectorAll(".step-pill"));
  const autoPlayBtn = document.getElementById("autoPlayBtn");

  // Canvas logical size
  let width = 1280;
  let height = 720;
  let targetProgress = 0;
  let currentProgress = 0;
  let autoPlaying = false;
  let lastTimestamp = 0;
  let activeClipIdx = -1;

  // ---------------------------------------------------------------------------
  // Canvas Sizing
  // ---------------------------------------------------------------------------
  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // ---------------------------------------------------------------------------
  // Scroll Progress Calculation
  // ---------------------------------------------------------------------------
  function computeScrollProgress() {
    const rect = storyTrack.getBoundingClientRect();
    const totalScrollable = storyTrack.offsetHeight - window.innerHeight;
    if (totalScrollable <= 0) return 0;
    return clamp(-rect.top / totalScrollable, 0, 1);
  }

  // Stop auto-play if user manually scrolls via wheel or touch
  ["wheel", "touchstart"].forEach(function (evt) {
    window.addEventListener(
      evt,
      function () {
        if (autoPlaying) stopAutoPlay();
      },
      { passive: true }
    );
  });

  window.addEventListener(
    "scroll",
    function () {
      if (!autoPlaying) {
        targetProgress = computeScrollProgress();
      }
    },
    { passive: true }
  );

  // Scrubber Pill Navigation
  stepPills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      stopAutoPlay();
      const targetP = parseFloat(pill.getAttribute("data-progress") || "0");
      const totalScrollable = storyTrack.offsetHeight - window.innerHeight;
      const trackTop = storyTrack.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: trackTop + targetP * totalScrollable,
        behavior: "smooth"
      });
    });
  });

  // Auto-Play Story Control
  function stopAutoPlay() {
    autoPlaying = false;
    autoPlayBtn.setAttribute("aria-pressed", "false");
    autoPlayBtn.querySelector(".play-icon").textContent = "▶";
    autoPlayBtn.querySelector(".play-label").textContent = "Auto-Play Story";
  }

  autoPlayBtn.addEventListener("click", function () {
    if (autoPlaying) {
      stopAutoPlay();
      return;
    }
    if (computeScrollProgress() >= 0.98) {
      window.scrollTo({ top: 0, behavior: "auto" });
      currentProgress = 0;
      targetProgress = 0;
    }
    autoPlaying = true;
    autoPlayBtn.setAttribute("aria-pressed", "true");
    autoPlayBtn.querySelector(".play-icon").textContent = "❚❚";
    autoPlayBtn.querySelector(".play-label").textContent = "Playing Story";
  });

  // ---------------------------------------------------------------------------
  // Procedural Artwork Layers
  // ---------------------------------------------------------------------------
  function drawPaperBackground(w, h) {
    ctx.fillStyle = "#FAF6EE";
    ctx.fillRect(0, 0, w, h);

    // Subtle paper fiber flecks
    ctx.save();
    ctx.fillStyle = "rgba(130, 110, 88, 0.045)";
    for (let i = 0; i < 90; i++) {
      const px = ((i * 193) % 997) / 997 * w;
      const py = ((i * 317) % 991) / 991 * h;
      ctx.fillRect(px, py, 2, 1.5);
    }
    ctx.restore();
  }

  function drawTopSkyBlueDrips(w, h, floodAmount) {
    const baseBand = h * 0.08;
    const extraH = floodAmount * (h * 1.15);

    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, 0, Math.max(baseBand + extraH + h * 0.12, h * 0.25));
    grad.addColorStop(0, "#4DC0F5");
    grad.addColorStop(0.55, "#38A8E0");
    grad.addColorStop(1, "#2A96CE");
    ctx.fillStyle = grad;

    if (floodAmount >= 0.99) {
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      return;
    }

    const dripScale = (1 - floodAmount * 0.65) * h * 0.085;
    const samples = 120;

    function dripDepth(nx) {
      const waveA = Math.pow(0.5 + 0.5 * Math.sin(nx * Math.PI * 10 + 0.4), 2.4);
      const waveB = Math.pow(0.5 + 0.5 * Math.sin(nx * Math.PI * 6.2 - 1.1), 3.0);
      return (waveA * 0.58 + waveB * 0.42) * dripScale;
    }

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    for (let i = samples; i >= 0; i--) {
      const nx = i / samples;
      const x = nx * w;
      const y = baseBand + extraH + dripDepth(nx);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Glossy specular highlights on drip tips
    if (floodAmount < 0.7) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      [0.14, 0.34, 0.54, 0.74, 0.91].forEach(function (nx) {
        const lx = nx * w;
        const ly = baseBand + extraH + dripDepth(nx);
        ctx.beginPath();
        ctx.moveTo(lx - 6, ly - 10);
        ctx.lineTo(lx + 4, ly - 5);
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawVillageInkSketch(w, h, alpha, cornerOnlyFactor) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#1C1917";
    ctx.fillStyle = "#1C1917";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const horizonY = h * 0.68;
    const scale = Math.min(w, h) / 720;

    // Horizon ink strokes (fade out when cornerOnlyFactor > 0)
    if (cornerOnlyFactor < 0.9) {
      ctx.save();
      ctx.globalAlpha = alpha * (1 - cornerOnlyFactor);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(w * 0.03, horizonY);
      ctx.quadraticCurveTo(w * 0.2, horizonY - 4, w * 0.35, horizonY + 1);
      ctx.moveTo(w * 0.65, horizonY + 1);
      ctx.quadraticCurveTo(w * 0.82, horizonY - 5, w * 0.97, horizonY);
      ctx.stroke();

      // LEFT SIDE: Thatched Hut
      const hx = w * 0.13;
      const hy = horizonY;
      ctx.lineWidth = 1.6;
      // Hut walls
      ctx.beginPath();
      ctx.rect(hx - 48 * scale, hy - 54 * scale, 96 * scale, 54 * scale);
      // Doorway
      ctx.moveTo(hx - 14 * scale, hy);
      ctx.lineTo(hx - 14 * scale, hy - 32 * scale);
      ctx.quadraticCurveTo(hx, hy - 40 * scale, hx + 14 * scale, hy - 32 * scale);
      ctx.lineTo(hx + 14 * scale, hy);
      // Thatch roof
      ctx.moveTo(hx - 64 * scale, hy - 50 * scale);
      ctx.quadraticCurveTo(hx, hy - 105 * scale, hx + 64 * scale, hy - 50 * scale);
      ctx.closePath();
      ctx.stroke();
      // Thatch hatching lines
      ctx.lineWidth = 1;
      for (let t = -44; t <= 44; t += 11) {
        ctx.beginPath();
        ctx.moveTo(hx + t * scale * 0.5, hy - 78 * scale);
        ctx.lineTo(hx + t * scale * 1.1, hy - 52 * scale);
        ctx.stroke();
      }

      // LEFT: Banyan Tree behind/beside hut
      const bx = w * 0.26;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx - 10 * scale, hy);
      ctx.quadraticCurveTo(bx - 6 * scale, hy - 55 * scale, bx - 16 * scale, hy - 92 * scale);
      ctx.moveTo(bx + 10 * scale, hy);
      ctx.quadraticCurveTo(bx + 8 * scale, hy - 55 * scale, bx + 18 * scale, hy - 90 * scale);
      // Canopy
      ctx.moveTo(bx - 65 * scale, hy - 95 * scale);
      ctx.bezierCurveTo(bx - 80 * scale, hy - 145 * scale, bx - 25 * scale, hy - 165 * scale, bx, hy - 150 * scale);
      ctx.bezierCurveTo(bx + 35 * scale, hy - 170 * scale, bx + 85 * scale, hy - 140 * scale, bx + 65 * scale, hy - 92 * scale);
      ctx.quadraticCurveTo(bx, hy - 82 * scale, bx - 65 * scale, hy - 95 * scale);
      ctx.stroke();
      // Aerial hanging roots
      ctx.lineWidth = 1;
      [-38, -24, 26, 42].forEach(function (rx) {
        ctx.beginPath();
        ctx.moveTo(bx + rx * scale, hy - 92 * scale);
        ctx.lineTo(bx + rx * scale, hy - 18 * scale);
        ctx.stroke();
      });

      // LEFT-MID: Grazing Cow sketch
      const cx = w * 0.06;
      const cy = hy + 18 * scale;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 22 * scale, 26 * scale, 13 * scale, 0, 0, Math.PI * 2);
      // Head & horns
      ctx.moveTo(cx + 22 * scale, cy - 26 * scale);
      ctx.lineTo(cx + 36 * scale, cy - 30 * scale);
      ctx.lineTo(cx + 39 * scale, cy - 19 * scale);
      ctx.lineTo(cx + 25 * scale, cy - 17 * scale);
      ctx.moveTo(cx + 28 * scale, cy - 30 * scale);
      ctx.quadraticCurveTo(cx + 26 * scale, cy - 39 * scale, cx + 21 * scale, cy - 38 * scale);
      // Legs
      ctx.moveTo(cx - 16 * scale, cy - 10 * scale);
      ctx.lineTo(cx - 17 * scale, cy + 8 * scale);
      ctx.moveTo(cx - 6 * scale, cy - 10 * scale);
      ctx.lineTo(cx - 6 * scale, cy + 8 * scale);
      ctx.moveTo(cx + 12 * scale, cy - 10 * scale);
      ctx.lineTo(cx + 12 * scale, cy + 8 * scale);
      ctx.moveTo(cx + 20 * scale, cy - 11 * scale);
      ctx.lineTo(cx + 22 * scale, cy + 8 * scale);
      ctx.stroke();

      // RIGHT SIDE: Stone Well & Pulley
      const wx = w * 0.77;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(wx - 34 * scale, hy - 28 * scale, 68 * scale, 28 * scale);
      // Stone bricks
      ctx.moveTo(wx - 34 * scale, hy - 14 * scale);
      ctx.lineTo(wx + 34 * scale, hy - 14 * scale);
      ctx.moveTo(wx, hy - 28 * scale);
      ctx.lineTo(wx, hy - 14 * scale);
      ctx.moveTo(wx - 16 * scale, hy - 14 * scale);
      ctx.lineTo(wx - 16 * scale, hy);
      ctx.moveTo(wx + 16 * scale, hy - 14 * scale);
      ctx.lineTo(wx + 16 * scale, hy);
      // Pulley frame
      ctx.moveTo(wx - 24 * scale, hy - 28 * scale);
      ctx.lineTo(wx - 24 * scale, hy - 74 * scale);
      ctx.lineTo(wx + 24 * scale, hy - 74 * scale);
      ctx.lineTo(wx + 24 * scale, hy - 28 * scale);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(wx, hy - 64 * scale, 7 * scale, 0, Math.PI * 2);
      ctx.stroke();

      // RIGHT: Haystack & Traditional Milk Cans
      const sx = w * 0.9;
      ctx.beginPath();
      ctx.moveTo(sx - 38 * scale, hy);
      ctx.quadraticCurveTo(sx, hy - 68 * scale, sx + 38 * scale, hy);
      ctx.closePath();
      ctx.stroke();
      // Milk cans in foreground right
      const mx = w * 0.85;
      const my = hy + 24 * scale;
      [0, 26 * scale].forEach(function (dx) {
        ctx.beginPath();
        ctx.rect(mx + dx, my - 26 * scale, 18 * scale, 26 * scale);
        ctx.moveTo(mx + dx + 2 * scale, my - 26 * scale);
        ctx.lineTo(mx + dx + 5 * scale, my - 33 * scale);
        ctx.lineTo(mx + dx + 13 * scale, my - 33 * scale);
        ctx.lineTo(mx + dx + 16 * scale, my - 26 * scale);
        ctx.stroke();
      });

      ctx.restore();
    }

    // Corner grass & leaf tufts (stay visible in top-down & final corner view)
    ctx.lineWidth = 1.3;
    const tufts = [
      [w * 0.08, h * 0.86],
      [w * 0.14, h * 0.22],
      [w * 0.91, h * 0.85],
      [w * 0.86, h * 0.24]
    ];
    tufts.forEach(function (pt) {
      const gx = pt[0];
      const gy = pt[1];
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx - 8, gy - 22, gx - 16, gy - 26);
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + 2, gy - 26, gx + 4, gy - 32);
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + 10, gy - 18, gx + 18, gy - 22);
      ctx.stroke();
    });

    ctx.restore();
  }

  // Draw photoreal-shaded Terracotta Matka (smoothly interpolates elevation -> top-down)
  function drawMatka(opts) {
    const cx = opts.cx;
    const cy = opts.cy;
    const radius = opts.radius;
    const rollAngle = opts.rollAngle || 0;
    const topDown = opts.topDown || 0; // 0 = front/3-quarter view, 1 = pure top-down
    const milkLevel = opts.milkLevel || 0; // 0..1
    const swirlAmount = opts.swirlAmount || 0; // 0..1
    const setAmount = opts.setAmount || 0; // 0..1
    const lidAmount = opts.lidAmount || 0; // 0..1 (1 = lid resting on pot)
    const lidOffsetY = opts.lidOffsetY || 0;
    const lidScale = opts.lidScale || 1;
    const stickerFlip = opts.stickerFlip || 0; // 0 = hidden, 0..1 = flips & presses onto pot

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rollAngle);

    // Ground soft shadow
    const shadowScale = lerp(1, 1.08, topDown);
    ctx.save();
    ctx.fillStyle = "rgba(28, 25, 23, 0.18)";
    ctx.beginPath();
    ctx.ellipse(
      lerp(8, 12, topDown),
      lerp(radius * 0.96, 14, topDown),
      radius * 0.92 * shadowScale,
      lerp(radius * 0.2, radius * 0.92, topDown),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    // Small patch of earth in front view
    if (topDown < 0.7) {
      ctx.save();
      ctx.globalAlpha = 1 - topDown / 0.7;
      ctx.fillStyle = "#C6A484";
      ctx.beginPath();
      ctx.ellipse(0, radius * 0.96, radius * 0.85, radius * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Matka Outer Terracotta Body
    const bodyGrad = ctx.createRadialGradient(
      -radius * 0.28,
      lerp(-radius * 0.2, -radius * 0.25, topDown),
      radius * 0.1,
      0,
      0,
      radius * 1.15
    );
    bodyGrad.addColorStop(0, "#DF845F");
    bodyGrad.addColorStop(0.55, "#B85636");
    bodyGrad.addColorStop(1, "#79311A");
    ctx.fillStyle = bodyGrad;

    if (topDown < 0.98) {
      // Morphing belly silhouette -> circle
      const bellyW = radius;
      const topY = lerp(-radius * 0.82, -radius, topDown);
      const botY = lerp(radius * 0.92, radius, topDown);
      const neckR = lerp(radius * 0.62, radius * 0.92, topDown);

      ctx.beginPath();
      ctx.moveTo(-neckR, topY);
      ctx.bezierCurveTo(-bellyW * 1.18, lerp(-radius * 0.2, -radius * 0.4, topDown), -bellyW * 1.12, botY * 0.8, 0, botY);
      ctx.bezierCurveTo(bellyW * 1.12, botY * 0.8, bellyW * 1.18, lerp(-radius * 0.2, -radius * 0.4, topDown), neckR, topY);
      ctx.closePath();
      ctx.fill();

      // Subtle wheel-thrown clay rings
      ctx.strokeStyle = "rgba(85, 30, 12, 0.22)";
      ctx.lineWidth = 1.5;
      [-0.1, 0.25].forEach(function (ry) {
        if (topDown < 0.6) {
          ctx.beginPath();
          ctx.ellipse(0, radius * ry, radius * 0.92, radius * 0.08 * (1 - topDown), 0, 0.1, Math.PI - 0.1);
          ctx.stroke();
        }
      });
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Matka Rim & Opening
    const rimCy = lerp(-radius * 0.82, 0, topDown);
    const rimRx = lerp(radius * 0.65, radius * 0.96, topDown);
    const rimRy = lerp(radius * 0.18, radius * 0.96, topDown);

    // Outer terracotta rim lip
    ctx.fillStyle = "#9E4629";
    ctx.strokeStyle = "#6F2B15";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, rimCy, rimRx, rimRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner mouth cavity
    const innerRx = rimRx * 0.84;
    const innerRy = rimRy * 0.84;
    ctx.fillStyle = "#4A1C0D";
    ctx.beginPath();
    ctx.ellipse(0, rimCy, innerRx, innerRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Milk / Curd Surface inside opening
    if (milkLevel > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, rimCy, innerRx, innerRy, 0, 0, Math.PI * 2);
      ctx.clip();

      const fillRise = lerp(innerRy * 0.85, 0, milkLevel);
      const milkColor = lerpColor([252, 249, 242], [255, 254, 250], setAmount);
      const milkGrad = ctx.createRadialGradient(-innerRx * 0.22, rimCy - innerRy * 0.22, 4, 0, rimCy + fillRise, innerRx);
      milkGrad.addColorStop(0, "#FFFFFF");
      milkGrad.addColorStop(0.7, milkColor);
      milkGrad.addColorStop(1, "#EDE5D5");

      ctx.fillStyle = milkGrad;
      ctx.beginPath();
      ctx.ellipse(0, rimCy + fillRise * (1 - topDown), innerRx * (0.7 + 0.3 * milkLevel), innerRy * (0.7 + 0.3 * milkLevel), 0, 0, Math.PI * 2);
      ctx.fill();

      // Gentle Stirring Swirls (Clip 6 -> early Clip 7)
      if (swirlAmount > 0.01 && setAmount < 0.95) {
        ctx.save();
        ctx.globalAlpha = swirlAmount * (1 - setAmount * 0.92);
        ctx.strokeStyle = "rgba(218, 208, 192, 0.72)";
        ctx.lineWidth = 2.2;
        for (let s = 0; s < 3; s++) {
          ctx.beginPath();
          const baseAng = s * ((Math.PI * 2) / 3) + swirlAmount * 3.5;
          for (let a = 0; a < 24; a++) {
            const frac = a / 24;
            const r = innerRx * 0.14 + frac * innerRx * 0.65;
            const ang = baseAng + frac * 2.8;
            const sx = Math.cos(ang) * r;
            const sy = rimCy + Math.sin(ang) * r * (innerRy / innerRx);
            if (a === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Glossy Curd Sheen when Set (Clip 7+)
      if (setAmount > 0.1) {
        ctx.save();
        ctx.globalAlpha = setAmount * 0.65;
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        ctx.ellipse(-innerRx * 0.32, rimCy - innerRy * 0.3, innerRx * 0.24, innerRy * 0.11, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Overnight Clock Directly on the Curd Surface (Tip from doc!)
      if (opts.clockAlpha > 0.02 && topDown > 0.7) {
        drawCurdClock(0, rimCy, innerRx * 0.72, opts.clockHourFrac, opts.clockAlpha);
      }

      ctx.restore();
    }

    // Matching Terracotta Clay Lid (Clips 8–10)
    if (lidAmount > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp(lidAmount * 1.4, 0, 1);
      ctx.translate(0, rimCy + lidOffsetY);
      ctx.scale(lidScale, lidScale);

      const lidRx = rimRx * 1.05;
      const lidRy = rimRy * 1.05;

      // Lid shadow on matka rim
      ctx.fillStyle = "rgba(35, 14, 6, 0.24)";
      ctx.beginPath();
      ctx.ellipse(4, 6, lidRx, lidRy, 0, 0, Math.PI * 2);
      ctx.fill();

      const lidGrad = ctx.createRadialGradient(-lidRx * 0.25, -lidRy * 0.25, 4, 0, 0, lidRx);
      lidGrad.addColorStop(0, "#DC815D");
      lidGrad.addColorStop(0.6, "#B85636");
      lidGrad.addColorStop(1, "#7F331B");
      ctx.fillStyle = lidGrad;

      if (topDown > 0.85) {
        // Top-down lid circle + center knob
        ctx.beginPath();
        ctx.arc(0, 0, lidRx, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#702C16";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, lidRx * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = "#C66441";
        ctx.fill();
        ctx.stroke();
      } else {
        // 3/4 view dome lid + knob
        ctx.beginPath();
        ctx.moveTo(-lidRx, 0);
        ctx.quadraticCurveTo(0, -radius * 0.42 * (1 - topDown), lidRx, 0);
        ctx.ellipse(0, 0, lidRx, lidRy, 0, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#702C16";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Lid knob
        const knobY = -radius * 0.26 * (1 - topDown);
        ctx.beginPath();
        ctx.ellipse(0, knobY, radius * 0.13, radius * 0.08, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#CC6B48";
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    // Round Kumbha Dahi Brand Sticker Pressing onto Pot Belly (Clip 10)
    if (stickerFlip > 0.01 && topDown < 0.25) {
      drawBrandSticker(0, radius * 0.15, radius * 0.42, stickerFlip);
    }

    ctx.restore();
  }

  function drawCurdClock(cx, cy, r, hourFrac, alpha) {
    // hourFrac: 0 = 10:00 PM, 1 = 6:00 AM (8 hours total)
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);

    // Minimalist clock ticks directly on curd
    ctx.strokeStyle = "rgba(56, 168, 224, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.86), Math.sin(a) * (r * 0.86));
      ctx.lineTo(Math.cos(a) * (r * 0.96), Math.sin(a) * (r * 0.96));
      ctx.stroke();
    }

    // Hour hand sweeping 10 o'clock -> 6 o'clock (8/12 of clock)
    const hourAngle = ((-2 / 12) + (8 / 12) * hourFrac) * Math.PI * 2 - Math.PI / 2;
    const minAngle = hourFrac * 8 * Math.PI * 2 - Math.PI / 2;

    ctx.strokeStyle = "rgba(28, 25, 23, 0.65)";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(hourAngle) * r * 0.52, Math.sin(hourAngle) * r * 0.52);
    ctx.stroke();

    ctx.strokeStyle = "rgba(184, 86, 54, 0.75)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(minAngle) * r * 0.76, Math.sin(minAngle) * r * 0.76);
    ctx.stroke();

    ctx.fillStyle = "#1C1917";
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBrandSticker(cx, cy, r, flipProgress) {
    const pressScale = lerp(1.22, 1.0, easeOut(flipProgress));
    const flipX = Math.abs(Math.cos((1 - flipProgress) * Math.PI * 0.5));
    const liftY = lerp(-24, 0, easeOut(flipProgress));

    ctx.save();
    ctx.translate(cx, cy + liftY);
    ctx.scale(Math.max(0.05, flipX) * pressScale, pressScale);

    // Sticker shadow
    ctx.fillStyle = "rgba(28, 25, 23, 0.24)";
    ctx.beginPath();
    ctx.arc(2, 4, r, 0, Math.PI * 2);
    ctx.fill();

    // Sticker cream disc
    ctx.fillStyle = "#FAF6EE";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Sky-blue outer ring
    ctx.strokeStyle = "#38A8E0";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dashed terracotta inner ring
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = "#B85636";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Mini matka emblem
    ctx.fillStyle = "#B85636";
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFDF9";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.12, r * 0.16, r * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#38A8E0";
    ctx.beginPath();
    ctx.arc(0, -r * 0.25, r * 0.06, 0, Math.PI * 2);
    ctx.fill();

    // Brand typography
    ctx.fillStyle = "#1C1917";
    ctx.font = "bold " + Math.round(r * 0.23) + "px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("KUMBHA", 0, -r * 0.36);
    ctx.fillStyle = "#B85636";
    ctx.font = "bold " + Math.round(r * 0.19) + "px Georgia, serif";
    ctx.fillText("MATKA DAHI", 0, r * 0.58);

    ctx.restore();
  }

  function drawGlassMilkMugAndPour(cx, matkaTopY, pourT) {
    if (pourT <= 0.01 || pourT >= 0.99) return;

    // Enter -> tilt & pour -> retreat
    const enterT = easeOut(seg(pourT, 0, 0.25));
    const retreatT = easeInOut(seg(pourT, 0.78, 1.0));
    const mugAlpha = enterT * (1 - retreatT);
    const tiltAngle = lerp(0.15, -0.78, easeInOut(seg(pourT, 0.12, 0.35))) * (1 - retreatT * 0.5);

    const mugX = cx + lerp(110, 82, enterT);
    const mugY = matkaTopY - lerp(230, 128, enterT) - retreatT * 160;

    ctx.save();
    ctx.globalAlpha = mugAlpha;

    // Creamy Pour Stream (active mid-clip)
    const streamStrength = seg(pourT, 0.22, 0.38) * (1 - seg(pourT, 0.75, 0.9));
    if (streamStrength > 0.02) {
      ctx.save();
      ctx.strokeStyle = "#FFFDF9";
      ctx.lineWidth = 16 * streamStrength;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(mugX - 36, mugY + 12);
      ctx.quadraticCurveTo(cx + 12, mugY + 55, cx, matkaTopY + 8);
      ctx.stroke();

      // Subtle milk splash highlight at entry
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      ctx.ellipse(cx, matkaTopY + 6, 22 * streamStrength, 6 * streamStrength, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glass Mug Body
    ctx.translate(mugX, mugY);
    ctx.rotate(tiltAngle);

    ctx.fillStyle = "rgba(230, 244, 252, 0.55)";
    ctx.strokeStyle = "rgba(65, 92, 110, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-34, -44, 68, 86, 10);
    ctx.fill();
    ctx.stroke();

    // Milk inside mug
    ctx.fillStyle = "#FFFDF9";
    ctx.beginPath();
    ctx.roundRect(-30, -14 + 26 * seg(pourT, 0.25, 0.8), 60, 52 - 26 * seg(pourT, 0.25, 0.8), 7);
    ctx.fill();

    // Mug handle
    ctx.beginPath();
    ctx.arc(34, 0, 18, -Math.PI / 2, Math.PI / 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(180, 210, 228, 0.7)";
    ctx.stroke();

    ctx.restore();
  }

  function drawSteelSpoon(cx, cy, matkaRadius, spoonMode, t) {
    // spoonMode: "dip" (Clip 4) or "stir" (Clip 6)
    ctx.save();

    let sx = cx;
    let sy = cy;
    let angle = -0.65;
    let alpha = 1;
    let curdScoop = 0;

    if (spoonMode === "dip") {
      const enter = easeOut(seg(t, 0, 0.45));
      const dip = Math.sin(seg(t, 0.4, 0.85) * Math.PI);
      sx = cx + lerp(matkaRadius * 1.9, matkaRadius * 0.28, enter);
      sy = cy + lerp(matkaRadius * 1.6, matkaRadius * 0.2, enter) + dip * 10;
      angle = lerp(-0.55, -0.78, enter);
      curdScoop = 1 - seg(t, 0.55, 0.85);
      alpha = clamp(t * 4, 0, 1);
    } else if (spoonMode === "stir") {
      const orbitT = seg(t, 0, 0.78);
      const restT = easeInOut(seg(t, 0.78, 1));
      const orbitAngle = orbitT * Math.PI * 4.2;
      const orbitR = matkaRadius * 0.32 * (1 - restT * 0.25);
      sx = cx + Math.cos(orbitAngle) * orbitR;
      sy = cy + Math.sin(orbitAngle) * orbitR;
      angle = -0.7 + Math.sin(orbitAngle) * 0.15;
    } else if (spoonMode === "exit") {
      alpha = 1 - easeOut(t);
      sx = cx + matkaRadius * 0.25 + t * 90;
      sy = cy + matkaRadius * 0.15 + t * 90;
      angle = -0.7;
    }

    if (alpha <= 0.01) {
      ctx.restore();
      return;
    }

    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.rotate(angle);

    // Spoon shadow
    ctx.fillStyle = "rgba(28, 25, 23, 0.18)";
    ctx.beginPath();
    ctx.ellipse(4, 6, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Steel handle extending bottom-right
    const handleGrad = ctx.createLinearGradient(0, -5, 190, 5);
    handleGrad.addColorStop(0, "#B8C0C8");
    handleGrad.addColorStop(0.5, "#F2F5F8");
    handleGrad.addColorStop(1, "#8D96A0");
    ctx.fillStyle = handleGrad;
    ctx.beginPath();
    ctx.roundRect(16, -6, 170, 12, 6);
    ctx.fill();

    // Spoon bowl
    const bowlGrad = ctx.createRadialGradient(-8, -4, 3, 0, 0, 28);
    bowlGrad.addColorStop(0, "#FFFFFF");
    bowlGrad.addColorStop(0.55, "#CBD2D9");
    bowlGrad.addColorStop(1, "#8B95A1");
    ctx.fillStyle = bowlGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thick white curd scoop on spoon
    if (curdScoop > 0.02) {
      ctx.fillStyle = "#FFFDF9";
      ctx.beginPath();
      ctx.ellipse(-2, -1, 20 * curdScoop, 12 * curdScoop, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawOvernightAtmosphere(w, h, overnightT) {
    if (overnightT <= 0.01) return;

    // Moon-to-sunrise sky & night tint (0 -> 0.5 midnight, 0.5 -> 1.0 sunrise to calm morning)
    const nightStrength = Math.sin(clamp(overnightT, 0, 1) * Math.PI);
    const sunriseStrength = seg(overnightT, 0.55, 0.92) * (1 - seg(overnightT, 0.92, 1.0));

    ctx.save();

    // Night indigo tint over the scene
    ctx.fillStyle = "rgba(15, 23, 46, " + (nightStrength * 0.58).toFixed(3) + ")";
    ctx.fillRect(0, 0, w, h);

    // Warm golden sunrise glow washing in
    if (sunriseStrength > 0.01) {
      const sunGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
      sunGrad.addColorStop(0, "rgba(255, 193, 118, " + (sunriseStrength * 0.45).toFixed(3) + ")");
      sunGrad.addColorStop(1, "rgba(255, 193, 118, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h * 0.65);
    }

    // Celestial arc (Moon & stars -> Sunrise orb)
    const arcX = lerp(w * 0.18, w * 0.82, overnightT);
    const arcY = h * 0.24 - Math.sin(overnightT * Math.PI) * (h * 0.14);

    if (overnightT < 0.62) {
      // Twinkling stars
      const starAlpha = clamp(nightStrength * 1.2, 0, 0.85) * (1 - seg(overnightT, 0.45, 0.62));
      ctx.fillStyle = "rgba(255, 253, 240, " + starAlpha.toFixed(3) + ")";
      [
        [0.14, 0.14],
        [0.28, 0.1],
        [0.42, 0.16],
        [0.64, 0.11],
        [0.78, 0.17],
        [0.88, 0.13]
      ].forEach(function (st) {
        ctx.beginPath();
        ctx.arc(st[0] * w, st[1] * h, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Crescent Moon (clean geometric crescent without destination-out)
      const moonAlpha = 1 - seg(overnightT, 0.48, 0.62);
      ctx.save();
      ctx.globalAlpha = moonAlpha;
      ctx.fillStyle = "#FFF7D6";
      ctx.beginPath();
      ctx.arc(arcX, arcY, 18, -Math.PI * 0.45, Math.PI * 0.75, false);
      ctx.quadraticCurveTo(
        arcX + 2,
        arcY - 2,
        arcX + Math.cos(-Math.PI * 0.45) * 18,
        arcY + Math.sin(-Math.PI * 0.45) * 18
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Rising Morning Sun
      const sunAlpha = seg(overnightT, 0.58, 0.75) * (1 - seg(overnightT, 0.92, 1.0));
      ctx.save();
      ctx.globalAlpha = sunAlpha;
      const orbGrad = ctx.createRadialGradient(arcX, arcY, 4, arcX, arcY, 44);
      orbGrad.addColorStop(0, "#FFF7CC");
      orbGrad.addColorStop(0.45, "#FFC46B");
      orbGrad.addColorStop(1, "rgba(255, 196, 107, 0)");
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(arcX, arcY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Main Frame Renderer (Progress p in [0, 1])
  // ---------------------------------------------------------------------------
  function renderScene(p) {
    const w = width;
    const h = height;
    const centerX = w * 0.5;
    const baseRadius = Math.min(w, h) * 0.165;

    // 1. Paper Background
    drawPaperBackground(w, h);

    // 2. Determine sky-blue flood amount:
    //    0 in Clips 1-4 -> floods 0->1 in Clip 5 -> stays 1 in Clips 6-8 -> washes back 1->0 in Clip 9
    let flood = 0;
    if (p >= 0.4 && p < 0.5) {
      flood = easeInOut(seg(p, 0.4, 0.5));
    } else if (p >= 0.5 && p < 0.81) {
      flood = 1;
    } else if (p >= 0.81 && p < 0.91) {
      flood = 1 - easeInOut(seg(p, 0.81, 0.91));
    }

    // 3. Village Ink Sketch visibility (fades as camera rises to top-down in Clip 3, returns cleanly in corners in Clip 9–10)
    let villageAlpha = 1;
    let cornerOnly = 0;
    if (p >= 0.2 && p < 0.3) {
      cornerOnly = easeInOut(seg(p, 0.2, 0.3));
    } else if (p >= 0.3 && p < 0.4) {
      cornerOnly = 1;
    } else if (p >= 0.4 && p < 0.81) {
      villageAlpha = 1 - flood;
      cornerOnly = 1;
    } else if (p >= 0.81) {
      villageAlpha = easeInOut(seg(p, 0.83, 0.91));
      cornerOnly = 1;
    }

    drawVillageInkSketch(w, h, villageAlpha, cornerOnly);

    // 4. Glossy Sky-Blue Paint Drips / Flood Backdrop
    drawTopSkyBlueDrips(w, h, flood);

    // 5. Compute Matka State across Clips 1–10
    let matkaX = centerX;
    let matkaY = h * 0.58;
    let rollAngle = 0;
    let topDown = 0;
    let milkLevel = 0;
    let swirlAmount = 0;
    let setAmount = 0;
    let lidAmount = 0;
    let lidOffsetY = 0;
    let lidScale = 1;
    let stickerFlip = 0;
    let clockAlpha = 0;
    let clockHourFrac = 0;

    if (p < 0.1) {
      // Clip 1: Matka rolls in from the left
      const t = easeOut(seg(p, 0.0, 0.1));
      matkaX = lerp(-baseRadius * 1.4, centerX, t);
      rollAngle = lerp(-Math.PI * 1.6, 0, t);
    } else if (p < 0.2) {
      // Clip 2: Milk pours in
      milkLevel = easeInOut(seg(p, 0.12, 0.19));
    } else if (p < 0.3) {
      // Clip 3: Crane rises to top-down view
      const t = easeInOut(seg(p, 0.2, 0.3));
      topDown = t;
      matkaY = lerp(h * 0.58, h * 0.5, t);
      milkLevel = 1;
    } else if (p < 0.5) {
      // Clips 4 & 5: Top-down
      topDown = 1;
      matkaY = h * 0.5;
      milkLevel = 1;
    } else if (p < 0.6) {
      // Clip 6: Stirred in circles
      topDown = 1;
      matkaY = h * 0.5;
      milkLevel = 1;
      swirlAmount = easeInOut(seg(p, 0.51, 0.59));
    } else if (p < 0.72) {
      // Clip 7: Overnight set + curd clock
      const t = seg(p, 0.6, 0.72);
      topDown = 1;
      matkaY = h * 0.5;
      milkLevel = 1;
      swirlAmount = 1;
      setAmount = easeInOut(t);
      clockHourFrac = t;
      clockAlpha = Math.sin(clamp(t, 0, 1) * Math.PI) * 0.9;
    } else if (p < 0.81) {
      // Clip 8: Clay lid descends onto top-down pot
      const t = easeOut(seg(p, 0.72, 0.81));
      topDown = 1;
      matkaY = h * 0.5;
      milkLevel = 1;
      setAmount = 1;
      lidAmount = t;
      lidOffsetY = lerp(-85, 0, t);
      lidScale = lerp(1.38, 1.0, t);
    } else if (p < 0.91) {
      // Clip 9: Swing down to 3/4 front product view
      const t = easeInOut(seg(p, 0.81, 0.91));
      topDown = 1 - t;
      matkaY = lerp(h * 0.5, h * 0.56, t);
      milkLevel = 1;
      setAmount = 1;
      lidAmount = 1;
    } else {
      // Clip 10: Brand sticker flips & presses onto belly
      topDown = 0;
      matkaY = h * 0.56;
      milkLevel = 1;
      setAmount = 1;
      lidAmount = 1;
      stickerFlip = seg(p, 0.92, 0.99);
    }

    drawMatka({
      cx: matkaX,
      cy: matkaY,
      radius: baseRadius * lerp(1, 1.12, topDown),
      rollAngle: rollAngle,
      topDown: topDown,
      milkLevel: milkLevel,
      swirlAmount: swirlAmount,
      setAmount: setAmount,
      lidAmount: lidAmount,
      lidOffsetY: lidOffsetY,
      lidScale: lidScale,
      stickerFlip: stickerFlip,
      clockAlpha: clockAlpha,
      clockHourFrac: clockHourFrac
    });

    // 6. Foreground Elements (Milk Mug, Spoon, Overnight Atmosphere)
    if (p >= 0.1 && p < 0.2) {
      drawGlassMilkMugAndPour(centerX, matkaY - baseRadius * 0.82, seg(p, 0.1, 0.2));
    }

    if (p >= 0.3 && p < 0.4) {
      drawSteelSpoon(centerX, matkaY, baseRadius * 1.12, "dip", seg(p, 0.3, 0.4));
    } else if (p >= 0.5 && p < 0.6) {
      drawSteelSpoon(centerX, matkaY, baseRadius * 1.12, "stir", seg(p, 0.5, 0.6));
    } else if (p >= 0.6 && p < 0.64) {
      drawSteelSpoon(centerX, matkaY, baseRadius * 1.12, "exit", seg(p, 0.6, 0.64));
    }

    if (p >= 0.6 && p < 0.72) {
      drawOvernightAtmosphere(w, h, seg(p, 0.6, 0.72));
    }
  }

  // ---------------------------------------------------------------------------
  // UI & Caption Synchronization
  // ---------------------------------------------------------------------------
  function syncUI(p) {
    // Hero intro fades out cleanly once scrolling starts
    const heroFade = 1 - clamp(p / 0.06, 0, 1);
    heroIntro.style.opacity = heroFade.toFixed(2);
    heroIntro.style.transform = "translateX(-50%) translateY(" + ((1 - heroFade) * -18).toFixed(1) + "px)";

    // Scrubber fill
    scrubberFill.style.width = (p * 100).toFixed(2) + "%";

    // Active clip caption
    let clipIdx = CLIPS.length - 1;
    for (let i = 0; i < CLIPS.length; i++) {
      if (p >= CLIPS[i].start && p < CLIPS[i].end) {
        clipIdx = i;
        break;
      }
    }
    if (clipIdx !== activeClipIdx) {
      activeClipIdx = clipIdx;
      const meta = CLIPS[clipIdx];
      captionSection.textContent = meta.section;
      captionClip.textContent = meta.clip;
      captionTitle.textContent = meta.title;
      captionDesc.textContent = meta.desc;
    }

    // Highlight active scrubber pill
    const pillIndex = p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.6 ? 2 : p < 0.78 ? 3 : 4;
    stepPills.forEach(function (pill, idx) {
      pill.classList.toggle("active", idx === pillIndex);
    });

    // Night HUD & dark header during Clip 7 overnight fermentation
    const isOvernight = p >= 0.6 && p < 0.72;
    celestialHud.classList.toggle("visible", isOvernight);
    storyCaption.classList.toggle("night-card", isOvernight && p < 0.7);
    siteHeader.classList.toggle("dark-mode", isOvernight && p < 0.69);

    if (isOvernight) {
      const t = seg(p, 0.6, 0.72);
      const totalMins = Math.round(t * 480); // 8 hours = 480 mins from 10:00 PM
      const hour24 = (22 + Math.floor(totalMins / 60)) % 24;
      const mins = totalMins % 60;
      const ampm = hour24 >= 12 ? "PM" : "AM";
      const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
      const padMins = mins < 10 ? "0" + mins : String(mins);

      celestialTime.textContent = hour12 + ":" + padMins + " " + ampm;
      if (t < 0.35) {
        celestialIcon.textContent = "🌙";
        celestialPhase.textContent = "Culturing Begins";
      } else if (t < 0.7) {
        celestialIcon.textContent = "✨";
        celestialPhase.textContent = "Thickening Quietly";
      } else {
        celestialIcon.textContent = "🌅";
        celestialPhase.textContent = "Morning Set Complete";
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Animation Loop
  // ---------------------------------------------------------------------------
  function tick(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    if (autoPlaying) {
      targetProgress = clamp(targetProgress + dt * 0.048, 0, 1);
      const totalScrollable = storyTrack.offsetHeight - window.innerHeight;
      const trackTop = storyTrack.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: trackTop + targetProgress * totalScrollable,
        behavior: "instant"
      });
      if (targetProgress >= 1) {
        stopAutoPlay();
      }
    }

    currentProgress += (targetProgress - currentProgress) * 0.16;
    if (Math.abs(targetProgress - currentProgress) < 0.0004) {
      currentProgress = targetProgress;
    }

    renderScene(currentProgress);
    syncUI(currentProgress);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  // ---------------------------------------------------------------------------
  // End-to-End Order Configurator, Persistent Basket, Checkout & Order History
  // ---------------------------------------------------------------------------
  const STORAGE_BASKET_KEY = "kumbha_dahi_basket_v1";
  const STORAGE_ORDERS_KEY = "kumbha_dahi_orders_v1";

  function safeStorageGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Ignore storage errors on restricted origins
    }
  }

  const state = {
    size: "500g Family Matka",
    basePrice: 195,
    style: "Classic A2 Whole",
    freq: "One-Time Batch",
    freqDiscount: 0,
    slot: "6:00 AM – 7:00 AM",
    qty: 1,
    promoCode: "",
    basket: safeStorageGet(STORAGE_BASKET_KEY, []),
    orders: safeStorageGet(STORAGE_ORDERS_KEY, [])
  };

  const sizeButtons = Array.from(document.querySelectorAll("#sizeOptions .opt-btn"));
  const styleButtons = Array.from(document.querySelectorAll("#styleOptions .opt-btn"));
  const freqButtons = Array.from(document.querySelectorAll("#frequencyOptions .opt-btn"));
  const slotButtons = Array.from(document.querySelectorAll("#slotOptions .opt-btn"));
  const summarySelection = document.getElementById("summarySelection");
  const summaryPrice = document.getElementById("summaryPrice");
  const selectedSizeBadge = document.getElementById("selectedSizeBadge");
  const showcaseSvg = document.querySelector(".showcase-svg");
  const qtyMinusBtn = document.getElementById("qtyMinusBtn");
  const qtyPlusBtn = document.getElementById("qtyPlusBtn");
  const qtyValue = document.getElementById("qtyValue");
  const addToBasketBtn = document.getElementById("addToBasketBtn");
  const addonButtons = Array.from(document.querySelectorAll(".btn-addon"));

  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsEl = document.getElementById("cartItems");
  const cartCountEl = document.getElementById("cartCount");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const cartDiscountRow = document.getElementById("cartDiscountRow");
  const cartDiscountEl = document.getElementById("cartDiscount");
  const cartDeliveryEl = document.getElementById("cartDelivery");
  const cartTotalEl = document.getElementById("cartTotal");
  const promoInput = document.getElementById("promoInput");
  const applyPromoBtn = document.getElementById("applyPromoBtn");
  const promoFeedback = document.getElementById("promoFeedback");
  const usePotCreditRow = document.getElementById("usePotCreditRow");
  const usePotCreditCheck = document.getElementById("usePotCreditCheck");
  const availableCreditLabel = document.getElementById("availableCreditLabel");
  const proceedCheckoutBtn = document.getElementById("proceedCheckoutBtn");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const checkoutModal = document.getElementById("checkoutModal");
  const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
  const checkoutForm = document.getElementById("checkoutForm");
  const checkoutItemsMini = document.getElementById("checkoutItemsMini");
  const checkoutGrandTotal = document.getElementById("checkoutGrandTotal");
  const checkoutError = document.getElementById("checkoutError");
  const orderConfirmationView = document.getElementById("orderConfirmationView");
  const confirmOrderId = document.getElementById("confirmOrderId");
  const confirmDetails = document.getElementById("confirmDetails");
  const viewAllOrdersFromConfirmBtn = document.getElementById("viewAllOrdersFromConfirmBtn");
  const continueShoppingBtn = document.getElementById("continueShoppingBtn");

  const openOrdersBtn = document.getElementById("openOrdersBtn");
  const ordersCountEl = document.getElementById("ordersCount");
  const ordersModal = document.getElementById("ordersModal");
  const closeOrdersBtn = document.getElementById("closeOrdersBtn");
  const ordersList = document.getElementById("ordersList");
  const toastBanner = document.getElementById("toastBanner");
  const deliveryDateInput = document.getElementById("deliveryDate");
  const paymentRadios = Array.from(document.querySelectorAll('input[name="paymentMethod"]'));

  let toastTimer = null;
  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastBanner.hidden = true;
    }, 2600);
  }

  function unitPriceForCurrentConfig() {
    return Math.round(state.basePrice * (1 - state.freqDiscount));
  }

  function updateOrderSummary() {
    const unit = unitPriceForCurrentConfig();
    const total = unit * state.qty;
    summarySelection.textContent = state.size + " · " + state.style + " · " + state.freq + " · " + state.slot;
    summaryPrice.textContent = "₹" + total;
    qtyValue.textContent = String(state.qty);
    selectedSizeBadge.textContent = state.size + (state.freqDiscount > 0 ? " (Daily)" : "");
    if (showcaseSvg) {
      const scale = state.size.startsWith("250g") ? 0.88 : state.size.startsWith("1kg") ? 1.08 : 1;
      showcaseSvg.style.transform = "scale(" + scale + ")";
    }
  }

  function bindOptionGroup(buttons, onSelect) {
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.remove("selected");
        });
        btn.classList.add("selected");
        onSelect(btn);
        updateOrderSummary();
      });
    });
  }

  bindOptionGroup(sizeButtons, function (btn) {
    state.size = btn.getAttribute("data-size");
    state.basePrice = parseInt(btn.getAttribute("data-price"), 10);
  });

  bindOptionGroup(styleButtons, function (btn) {
    state.style = btn.getAttribute("data-style");
  });

  bindOptionGroup(freqButtons, function (btn) {
    state.freq = btn.getAttribute("data-freq");
    state.freqDiscount = parseFloat(btn.getAttribute("data-discount") || "0");
  });

  bindOptionGroup(slotButtons, function (btn) {
    state.slot = btn.getAttribute("data-slot");
  });

  qtyMinusBtn.addEventListener("click", function () {
    state.qty = Math.max(1, state.qty - 1);
    updateOrderSummary();
  });

  qtyPlusBtn.addEventListener("click", function () {
    state.qty = Math.min(12, state.qty + 1);
    updateOrderSummary();
  });

  function calculateTotals() {
    const ENV = window.KUMBHA_ENV || {};
    const dahi10Rate = typeof ENV.PROMO_DAHI10_RATE === "number" ? ENV.PROMO_DAHI10_RATE : 0.1;
    const matka50Amount = typeof ENV.PROMO_MATKA50_AMOUNT === "number" ? ENV.PROMO_MATKA50_AMOUNT : 50;
    const matka50Min = typeof ENV.PROMO_MATKA50_MIN === "number" ? ENV.PROMO_MATKA50_MIN : 250;
    const freeThreshold = typeof ENV.FREE_DELIVERY_THRESHOLD === "number" ? ENV.FREE_DELIVERY_THRESHOLD : 299;
    const baseDeliveryFee = typeof ENV.DELIVERY_FEE === "number" ? ENV.DELIVERY_FEE : 30;

    const subtotal = state.basket.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);

    let discount = 0;
    const activeVoucher = window.KumbhaVouchers ? window.KumbhaVouchers.findActiveVoucher(state.promoCode) : null;
    if (state.promoCode === "DAHI10" && subtotal > 0) {
      discount = Math.round(subtotal * dahi10Rate);
    } else if (state.promoCode === "MATKA50" && subtotal >= matka50Min) {
      discount = matka50Amount;
    } else if (/^KUMBHA-\d{4}$/.test(state.promoCode) && subtotal >= 150) {
      discount = 25;
    } else if (activeVoucher && subtotal > 0) {
      discount = Math.min(activeVoucher.amount, subtotal);
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const delivery = subtotal === 0 ? 0 : afterDiscount >= freeThreshold ? 0 : baseDeliveryFee;

    let creditApplied = 0;
    const availCredits = window.KumbhaLoyalty ? window.KumbhaLoyalty.getAvailableCredits() : 0;
    if (usePotCreditCheck && usePotCreditCheck.checked && availCredits > 0 && afterDiscount > 0) {
      creditApplied = Math.min(availCredits, afterDiscount + delivery);
    }

    return {
      subtotal: subtotal,
      discount: discount + creditApplied,
      creditApplied: creditApplied,
      availableCredits: availCredits,
      delivery: delivery,
      grandTotal: Math.max(0, afterDiscount + delivery - creditApplied)
    };
  }

  function addItemToBasket(item) {
    const existing = state.basket.find(function (b) {
      return b.key === item.key;
    });
    if (existing) {
      existing.qty += item.qty;
    } else {
      state.basket.push(item);
    }
    safeStorageSet(STORAGE_BASKET_KEY, state.basket);
    renderBasket();
    showToast("Added " + item.qty + "× " + item.title + " to basket");
  }

  function openCart() {
    cartBackdrop.hidden = false;
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    cartBackdrop.hidden = true;
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
  }

  function closeModals() {
    modalBackdrop.hidden = true;
    checkoutModal.hidden = true;
    ordersModal.hidden = true;
  }

  function renderBasket() {
    const totalUnits = state.basket.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    cartCountEl.textContent = String(totalUnits);

    const totals = calculateTotals();
    if (usePotCreditRow && availableCreditLabel) {
      if (totals.availableCredits > 0) {
        usePotCreditRow.hidden = false;
        availableCreditLabel.textContent = "Apply ₹" + totals.availableCredits + " clay pot return credit";
      } else {
        usePotCreditRow.hidden = true;
      }
    }
    cartSubtotalEl.textContent = "₹" + totals.subtotal;
    if (totals.discount > 0) {
      cartDiscountRow.hidden = false;
      cartDiscountEl.textContent = "−₹" + totals.discount;
    } else {
      cartDiscountRow.hidden = true;
    }
    cartDeliveryEl.textContent = totals.subtotal === 0 ? "₹0" : totals.delivery === 0 ? "FREE" : "₹" + totals.delivery;
    cartTotalEl.textContent = "₹" + totals.grandTotal;
    proceedCheckoutBtn.disabled = state.basket.length === 0;

    if (state.basket.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your basket is empty. Pick a clay matka from the morning batch.</p>';
      return;
    }

    cartItemsEl.innerHTML = "";
    state.basket.forEach(function (item, index) {
      const row = document.createElement("div");
      row.className = "cart-item";

      const left = document.createElement("div");
      const titleEl = document.createElement("strong");
      titleEl.textContent = item.title;
      const metaEl = document.createElement("small");
      metaEl.textContent = item.subtitle;
      left.appendChild(titleEl);
      left.appendChild(metaEl);

      const right = document.createElement("div");
      right.className = "cart-item-actions";
      const lineTotal = document.createElement("strong");
      lineTotal.textContent = "₹" + item.price * item.qty;

      const stepper = document.createElement("div");
      stepper.className = "mini-stepper";
      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.textContent = "−";
      minusBtn.addEventListener("click", function () {
        if (item.qty > 1) {
          item.qty -= 1;
        } else {
          state.basket.splice(index, 1);
        }
        safeStorageSet(STORAGE_BASKET_KEY, state.basket);
        renderBasket();
      });

      const qtySpan = document.createElement("span");
      qtySpan.textContent = String(item.qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", function () {
        item.qty += 1;
        safeStorageSet(STORAGE_BASKET_KEY, state.basket);
        renderBasket();
      });

      stepper.appendChild(minusBtn);
      stepper.appendChild(qtySpan);
      stepper.appendChild(plusBtn);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "cart-remove";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", function () {
        state.basket.splice(index, 1);
        safeStorageSet(STORAGE_BASKET_KEY, state.basket);
        renderBasket();
      });

      right.appendChild(lineTotal);
      right.appendChild(stepper);
      right.appendChild(removeBtn);

      row.appendChild(left);
      row.appendChild(right);
      cartItemsEl.appendChild(row);
    });
  }

  addToBasketBtn.addEventListener("click", function () {
    const unit = unitPriceForCurrentConfig();
    addItemToBasket({
      key: [state.size, state.style, state.freq, state.slot].join("|"),
      title: state.size,
      subtitle: state.style + " · " + state.freq + " · " + state.slot,
      price: unit,
      qty: state.qty
    });
    openCart();
  });

  addonButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.getAttribute("data-addon-id");
      const name = btn.getAttribute("data-addon-name");
      const price = parseInt(btn.getAttribute("data-addon-price"), 10);
      addItemToBasket({
        key: "addon|" + id,
        title: name,
        subtitle: "Morning Table Pairing",
        price: price,
        qty: 1
      });
    });
  });

  applyPromoBtn.addEventListener("click", function () {
    const code = promoInput.value.trim().toUpperCase();
    if (!code) {
      state.promoCode = "";
      promoFeedback.textContent = "";
      renderBasket();
      return;
    }
    const totals = calculateTotals();
    if (code === "DAHI10") {
      state.promoCode = "DAHI10";
      promoFeedback.textContent = "Applied DAHI10: 10% off your batch!";
    } else if (code === "MATKA50") {
      if (totals.subtotal < 250) {
        promoFeedback.textContent = "MATKA50 requires ₹250 minimum subtotal.";
      } else {
        state.promoCode = "MATKA50";
        promoFeedback.textContent = "Applied MATKA50: ₹50 off!";
      }
    } else if (/^KUMBHA-\d{4}$/.test(code)) {
      if (totals.subtotal < 150) {
        promoFeedback.textContent = "Referral codes require ₹150 minimum subtotal.";
      } else {
        state.promoCode = code;
        promoFeedback.textContent = "Applied referral " + code + ": ₹25 off!";
      }
    } else if (window.KumbhaVouchers && window.KumbhaVouchers.findActiveVoucher(code)) {
      const v = window.KumbhaVouchers.findActiveVoucher(code);
      state.promoCode = code;
      promoFeedback.textContent = "Applied gift voucher " + code + ": up to ₹" + v.amount + " off!";
    } else {
      state.promoCode = "";
      promoFeedback.textContent = "Invalid code. Try DAHI10, MATKA50, KUMBHA-XXXX, or GIFT-XXXX.";
    }
    renderBasket();
  });

  function setDefaultDeliveryDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const dd = String(tomorrow.getDate()).padStart(2, "0");
    const iso = yyyy + "-" + mm + "-" + dd;
    deliveryDateInput.min = iso;
    if (!deliveryDateInput.value) {
      deliveryDateInput.value = iso;
    }
  }
  setDefaultDeliveryDate();

  paymentRadios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      paymentRadios.forEach(function (r) {
        r.closest(".pay-option").classList.toggle("selected", r.checked);
      });
    });
  });

  proceedCheckoutBtn.addEventListener("click", function () {
    if (state.basket.length === 0) return;
    closeCart();
    checkoutError.textContent = "";
    checkoutForm.hidden = false;
    orderConfirmationView.hidden = true;

    const savedProfile = safeStorageGet("kumbha_dahi_customer_profile_v1", {});
    if (savedProfile.name && !document.getElementById("custName").value) {
      document.getElementById("custName").value = savedProfile.name;
    }
    if (savedProfile.phone && !document.getElementById("custPhone").value) {
      document.getElementById("custPhone").value = savedProfile.phone;
    }
    if (savedProfile.address && !document.getElementById("custAddress").value) {
      document.getElementById("custAddress").value = savedProfile.address;
    }
    if (savedProfile.pincode && !document.getElementById("custPincode").value) {
      document.getElementById("custPincode").value = savedProfile.pincode;
    }
    if (savedProfile.notes && !document.getElementById("deliveryNotes").value) {
      document.getElementById("deliveryNotes").value = savedProfile.notes;
    }

    const totals = calculateTotals();
    checkoutItemsMini.textContent =
      state.basket
        .map(function (i) {
          return i.qty + "× " + i.title;
        })
        .join(" · ") +
      (totals.delivery === 0 ? " (Free delivery)" : " (+₹" + totals.delivery + " delivery)");
    checkoutGrandTotal.textContent = "₹" + totals.grandTotal;

    modalBackdrop.hidden = false;
    checkoutModal.hidden = false;
  });

  checkoutForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("custName").value.trim();
    const phone = document.getElementById("custPhone").value.trim();
    const address = document.getElementById("custAddress").value.trim();
    const pincode = document.getElementById("custPincode").value.trim();
    const dateVal = deliveryDateInput.value;
    const notes = document.getElementById("deliveryNotes").value.trim();
    const payment = document.querySelector('input[name="paymentMethod"]:checked').value;

    if (name.length < 2) {
      checkoutError.textContent = "Please enter your full name.";
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      checkoutError.textContent = "Please enter a valid 10-digit mobile number.";
      return;
    }
    if (address.length < 6) {
      checkoutError.textContent = "Please enter your complete street / flat delivery address.";
      return;
    }
    if (!/^\d{6}$/.test(pincode)) {
      checkoutError.textContent = "Please enter a valid 6-digit pincode.";
      return;
    }
    if (!dateVal) {
      checkoutError.textContent = "Please select a morning delivery date.";
      return;
    }

    checkoutError.textContent = "";
    const totals = calculateTotals();
    const orderId = "KD-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));
    const newOrder = {
      id: orderId,
      createdAt: new Date().toLocaleString(),
      deliveryDate: dateVal,
      customer: { name: name, phone: phone, address: address, pincode: pincode, notes: notes },
      payment: payment,
      paymentStatus: payment.indexOf("Doorstep") !== -1 ? "Pending on Delivery" : "Paid",
      items: state.basket.map(function (i) {
        return Object.assign({}, i);
      }),
      total: totals.grandTotal,
      status: "Scheduled for 10:00 PM Clay Set",
      potReturned: false,
      adminNote: ""
    };

    safeStorageSet("kumbha_dahi_customer_profile_v1", {
      name: name,
      phone: phone,
      address: address,
      pincode: pincode,
      notes: notes
    });

    state.orders.unshift(newOrder);
    safeStorageSet(STORAGE_ORDERS_KEY, state.orders);
    if (totals.creditApplied > 0 && window.KumbhaLoyalty) {
      window.KumbhaLoyalty.redeemCredits(totals.creditApplied);
      if (usePotCreditCheck) usePotCreditCheck.checked = false;
    }
    if (window.KumbhaVouchers && /^GIFT-\d{4}$/.test(state.promoCode)) {
      window.KumbhaVouchers.markVoucherRedeemed(state.promoCode);
    }
    if (window.KumbhaApi) {
      window.KumbhaApi.createOrder(newOrder);
    }
    state.basket = [];
    state.promoCode = "";
    promoInput.value = "";
    promoFeedback.textContent = "";
    safeStorageSet(STORAGE_BASKET_KEY, state.basket);

    renderBasket();
    renderOrdersList();

    checkoutForm.hidden = true;
    orderConfirmationView.hidden = false;
    confirmOrderId.textContent = orderId;
    confirmDetails.innerHTML = "";

    [
      "Delivering to: " + name + " (" + phone + ")",
      "Address: " + address + " — " + pincode,
      "Morning Drop Date: " + dateVal,
      "Payment: " + payment + " · Paid/Due: ₹" + totals.grandTotal,
      notes ? "Doorstep Note: " + notes : ""
    ]
      .filter(Boolean)
      .forEach(function (line) {
        const div = document.createElement("div");
        div.textContent = line;
        confirmDetails.appendChild(div);
      });
  });

  function renderOrdersList() {
    if (state.orders.length > 0) {
      ordersCountEl.hidden = false;
      ordersCountEl.textContent = String(state.orders.length);
    } else {
      ordersCountEl.hidden = true;
    }

    if (state.orders.length === 0) {
      ordersList.innerHTML = '<p class="cart-empty">No orders placed yet. Configure a matka to reserve tomorrow\'s morning batch.</p>';
      return;
    }

    ordersList.innerHTML = "";
    state.orders.forEach(function (ord) {
      const card = document.createElement("div");
      card.className = "order-history-card";

      const head = document.createElement("div");
      head.className = "order-history-head";
      const idStrong = document.createElement("strong");
      idStrong.textContent = ord.id;
      const statusSpan = document.createElement("span");
      statusSpan.className = "order-status-pill";
      statusSpan.textContent = ord.status;
      head.appendChild(idStrong);
      head.appendChild(statusSpan);

      const meta = document.createElement("div");
      meta.className = "order-history-meta";
      meta.textContent =
        ord.items
          .map(function (i) {
            return i.qty + "× " + i.title;
          })
          .join(", ") +
        " · Drop: " +
        ord.deliveryDate +
        " · " +
        ord.payment;

      const foot = document.createElement("div");
      foot.className = "order-history-foot";
      const totalStrong = document.createElement("strong");
      totalStrong.textContent = "₹" + ord.total;

      const reorderBtn = document.createElement("button");
      reorderBtn.type = "button";
      reorderBtn.className = "btn-addon";
      reorderBtn.textContent = "Reorder Batch";
      reorderBtn.addEventListener("click", function () {
        ord.items.forEach(function (it) {
          addItemToBasket(Object.assign({}, it));
        });
        closeModals();
        openCart();
      });

      foot.appendChild(totalStrong);
      foot.appendChild(reorderBtn);

      card.appendChild(head);
      card.appendChild(meta);
      card.appendChild(foot);
      ordersList.appendChild(card);
    });
  }

  openCartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  if (usePotCreditCheck) {
    usePotCreditCheck.addEventListener("change", renderBasket);
  }
  cartBackdrop.addEventListener("click", closeCart);
  closeCheckoutBtn.addEventListener("click", closeModals);
  continueShoppingBtn.addEventListener("click", closeModals);
  modalBackdrop.addEventListener("click", closeModals);

  openOrdersBtn.addEventListener("click", function () {
    closeCart();
    renderOrdersList();
    modalBackdrop.hidden = false;
    ordersModal.hidden = false;
  });

  closeOrdersBtn.addEventListener("click", closeModals);

  viewAllOrdersFromConfirmBtn.addEventListener("click", function () {
    checkoutModal.hidden = true;
    renderOrdersList();
    ordersModal.hidden = false;
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeCart();
      closeModals();
    }
  });

  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_BASKET_KEY) {
      state.basket = safeStorageGet(STORAGE_BASKET_KEY, []);
      renderBasket();
    }
    if (e.key === STORAGE_ORDERS_KEY) {
      state.orders = safeStorageGet(STORAGE_ORDERS_KEY, []);
      renderOrdersList();
    }
  });

  // ---------------------------------------------------------------------------
  // Pincode Serviceability Checker & PWA Service Worker Registration
  // ---------------------------------------------------------------------------
  const SERVICEABLE_PREFIXES = {
    "560": "Bengaluru Dawn Hub (6:00 AM & 7:30 AM slots open)",
    "400": "Mumbai Coastal Cold-Chain (6:00 AM & 7:30 AM slots open)",
    "411": "Pune Heritage Clay Hub (6:00 AM & 7:30 AM slots open)",
    "500": "Hyderabad Morning Express (7:30 AM slot open)",
    "110": "Delhi NCR Dawn Route (6:00 AM & 7:30 AM slots open)"
  };

  const pincodeInput = document.getElementById("pincodeCheckInput");
  const checkPincodeBtn = document.getElementById("checkPincodeBtn");
  const pincodeResult = document.getElementById("pincodeResult");

  if (checkPincodeBtn && pincodeInput && pincodeResult) {
    checkPincodeBtn.addEventListener("click", function () {
      const pin = pincodeInput.value.trim();
      if (!/^\d{6}$/.test(pin)) {
        pincodeResult.style.color = "#b42318";
        pincodeResult.textContent = "Please enter a valid 6-digit pincode.";
        return;
      }
      const hub = SERVICEABLE_PREFIXES[pin.slice(0, 3)];
      if (hub) {
        pincodeResult.style.color = "#166534";
        pincodeResult.textContent = "✓ Serviceable! " + hub + " — Order before 9:00 PM for tomorrow.";
        const checkoutPin = document.getElementById("custPincode");
        if (checkoutPin && !checkoutPin.value) checkoutPin.value = pin;
      } else {
        pincodeResult.style.color = "#9a3412";
        pincodeResult.textContent = "Chilled courier drops in " + pin + " run Wed & Sat mornings (pre-book at checkout).";
      }
    });
  }

  if ("serviceWorker" in navigator && (window.location.protocol === "http:" || window.location.protocol === "https:")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {
        // Ignore registration errors in restricted contexts
      });
    });
  }

  updateOrderSummary();
  renderBasket();
  renderOrdersList();
})();
