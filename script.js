(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ---------- 0. OPENING UNLIT CANDLE INTRO ----------
  const candleIntro = $("#candleIntro");
  const introCandleBtn = $("#introCandleBtn");
  let sceneRevealed = false;

  introCandleBtn?.addEventListener("click", () => {
    if (sceneRevealed) return;
    sceneRevealed = true;
    candleIntro.classList.add("is-lit");

    setTimeout(() => {
      document.body.classList.add("is-revealed");
      candleIntro.classList.add("is-hidden");
      resizeSnow();
      showToast("look carefully", "✦", 3800);
    }, 680);
  });

  // ---------- High-Contrast Readable Message Card ----------
  const toastEl = $("#eggToast");
  const toastBadge = $("#eggBadge");
  const toastText = $("#eggToastText");
  let toastTimer = null;

  function showToast(text, badge = "✦", ms = 4800) {
    if (!toastEl || !toastText) return;
    if (toastBadge) toastBadge.textContent = badge;
    toastText.textContent = text;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), ms);
  }
  toastEl?.addEventListener("click", () => toastEl.classList.remove("is-show"));

  // ---------- 1. PERSONALIZABLE TREE STICKERS ----------
  const treeWrap = $("#treeWrap");
  const placedLayer = $("#placedLayer");
  const starZone = $("#starZone");
  const clearTreeBtn = $("#clearTreeBtn");
  const STORAGE_KEY = "deepti_tree_stickers_v3";
  const BASE_W = 260;
  const BASE_H = 320;

  const STICKER_SVGS = {
    star: `<svg viewBox="0 0 36 36" width="32" height="32"><path d="M18 3l4.2 9.4L32 13.6l-7.2 6.8L26.6 30 18 25l-8.6 5 1.8-9.6L4 13.6l9.8-1.2z" fill="#f0c775" stroke="#241c10" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    bow: `<svg viewBox="0 0 36 36" width="28" height="28"><path d="M18 17C11 8 3 13 8 21c4 4 8 0 10-2 2 2 6 6 10 2 5-8-3-13-10-4z" fill="#b84a45"/><path d="M16 19l-4 11 4-3m4-8l4 11-4-3" stroke="#b84a45" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="18" cy="18" r="3" fill="#d96762"/></svg>`,
    "bauble-red": `<svg viewBox="0 0 36 36" width="25" height="25"><rect x="14" y="4" width="8" height="5" rx="1.5" fill="#e8c488"/><circle cx="18" cy="21" r="11" fill="#b84a45"/><path d="M9 21q9 5 18 0" stroke="#f5ece0" stroke-width="1.6" fill="none" opacity="0.8"/><circle cx="14" cy="16" r="1.8" fill="#fff" opacity="0.5"/></svg>`,
    "bauble-gold": `<svg viewBox="0 0 36 36" width="25" height="25"><rect x="14" y="4" width="8" height="5" rx="1.5" fill="#c99f57"/><circle cx="18" cy="21" r="11" fill="#e8c488"/><circle cx="14" cy="16" r="2" fill="#fff" opacity="0.6"/></svg>`,
    heart: `<svg viewBox="0 0 36 36" width="24" height="24"><path d="M18 31S5 22.8 5 13.8a6.8 6.8 0 0 1 13-2.6 6.8 6.8 0 0 1 13 2.6C31 22.8 18 31 18 31z" fill="#e28e95"/></svg>`,
    candy: `<svg viewBox="0 0 36 36" width="25" height="25"><path d="M23 30V13a5.5 5.5 0 0 0-11 0v2" fill="none" stroke="#f5ece0" stroke-width="5.5" stroke-linecap="round"/><path d="M23 30V13a5.5 5.5 0 0 0-11 0v2" fill="none" stroke="#b84a45" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="4.5 5"/></svg>`,
    snowflake: `<svg viewBox="0 0 36 36" width="23" height="23" stroke="#dce9ef" stroke-width="2" stroke-linecap="round"><path d="M18 5v26M5 18h26M9 9l18 18M27 9L9 27"/></svg>`
  };

  // Symmetrical, balanced positions spanning ALL three pine tiers (top -> mid -> bottom)
  const IDEAL_SPOTS = {
    bow: [
      { px: 0.50, py: 0.32 },
      { px: 0.42, py: 0.65 },
      { px: 0.58, py: 0.65 }
    ],
    snowflake: [
      { px: 0.37, py: 0.51 },
      { px: 0.50, py: 0.42 },
      { px: 0.63, py: 0.79 }
    ],
    heart: [
      { px: 0.63, py: 0.51 },
      { px: 0.50, py: 0.59 },
      { px: 0.37, py: 0.79 }
    ],
    "bauble-red": [
      { px: 0.28, py: 0.74 },
      { px: 0.56, py: 0.37 },
      { px: 0.72, py: 0.61 }
    ],
    candy: [
      { px: 0.50, py: 0.75 },
      { px: 0.28, py: 0.60 },
      { px: 0.67, py: 0.59 }
    ],
    "bauble-gold": [
      { px: 0.72, py: 0.74 },
      { px: 0.44, py: 0.37 },
      { px: 0.50, py: 0.64 }
    ]
  };
  const REQUIRED_KINDS = ["bow", "bauble-red", "bauble-gold", "heart", "candy", "snowflake"];
  const starBtn = $("#starBtn");
  let starWasUnlocked = false;

  // Store positions as percentages (0–1) so stickers stay aligned on ANY screen size!
  let items = [];
  try {
    items = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (_) {
    items = [];
  }

  function saveItems() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) {}
  }

  const PEAK_PX = 130 / BASE_W; // 0.5
  const PEAK_PY = 42 / BASE_H;  // 0.13125 — sits right on the pine tip!

  function countMissingKinds() {
    const present = new Set(items.map((it) => it.kind));
    return REQUIRED_KINDS.filter((k) => !present.has(k)).length;
  }

  function updateStarLock(announce = false) {
    const missing = countMissingKinds();
    const unlocked = missing === 0;
    const hasTopStar = items.some((it) => it.kind === "star" && Math.hypot(it.px - PEAK_PX, it.py - PEAK_PY) < 0.11);

    if (starBtn) {
      starBtn.classList.toggle("is-locked", !unlocked);
      starBtn.setAttribute("aria-disabled", String(!unlocked));
      starBtn.classList.toggle("is-unlocked-pulse", unlocked && !hasTopStar);
      starBtn.title = unlocked ? "star" : `place ${missing} more ornament${missing === 1 ? "" : "s"} first`;
    }

    if (unlocked && !starWasUnlocked && announce && !hasTopStar) {
      showToast("Now put the star on top.", "✦", 3600);
    }
    starWasUnlocked = unlocked;
  }

  function checkStarGlow(announce = false) {
    const hasTopStar = items.some((it) => it.kind === "star" && Math.hypot(it.px - PEAK_PX, it.py - PEAK_PY) < 0.11);
    treeWrap?.classList.toggle("is-lit", hasTopStar);
    if (starZone) starZone.style.opacity = hasTopStar ? "0" : (countMissingKinds() === 0 ? "0.85" : "0.35");
    updateStarLock(announce);
  }

  function createStickerEl(item) {
    const el = document.createElement("div");
    el.className = "placed-sticker";
    el.innerHTML = STICKER_SVGS[item.kind] || "";
    el.style.left = `${(item.px * 100).toFixed(2)}%`;
    el.style.top = `${(item.py * 100).toFixed(2)}%`;

    let dragging = false;

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      el.classList.add("is-dragging");
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const r = treeWrap.getBoundingClientRect();
      item.px = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width));
      item.py = Math.max(0.06, Math.min(0.88, (e.clientY - r.top) / r.height));
      el.style.left = `${(item.px * 100).toFixed(2)}%`;
      el.style.top = `${(item.py * 100).toFixed(2)}%`;
    });

    el.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-dragging");

      if (item.kind === "star" && Math.hypot(item.px - PEAK_PX, item.py - PEAK_PY) < 0.12) {
        item.px = PEAK_PX;
        item.py = PEAK_PY;
        el.style.left = `${(PEAK_PX * 100).toFixed(2)}%`;
        el.style.top = `${(PEAK_PY * 100).toFixed(2)}%`;
        showToast("The tree lit up for you.", "✦", 2800);
      }
      saveItems();
      checkStarGlow();
    });

    el.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      items = items.filter((it) => it !== item);
      el.remove();
      saveItems();
      checkStarGlow();
    });

    placedLayer?.appendChild(el);
  }

  function renderStickers() {
    if (!placedLayer) return;
    placedLayer.innerHTML = "";
    items.forEach(createStickerEl);
    checkStarGlow();
  }

  function pickIdealSpot(kind) {
    const spots = IDEAL_SPOTS[kind] || [];
    // Find first curated spot not already occupied closely by another sticker
    for (const spot of spots) {
      const taken = items.some((it) => Math.hypot(it.px - spot.px, it.py - spot.py) < 0.08);
      if (!taken) return { px: spot.px, py: spot.py };
    }
    // Gentle balanced fallback if adding duplicates beyond curated slots
    const py = 0.34 + Math.random() * 0.48;
    const spread = ((py - 0.14) / 0.72) * 0.28;
    return { px: 0.5 + (Math.random() - 0.5) * 2 * Math.max(0.08, spread), py };
  }

  $$(".sticker-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.dataset.kind;

      if (kind === "star") {
        const missing = countMissingKinds();
        if (missing > 0) {
          showToast(
            `Place the other ${missing} ornament${missing === 1 ? "" : "s"} first.`,
            "★",
            2800
          );
          return;
        }
        const alreadyTop = items.some((it) => it.kind === "star" && Math.hypot(it.px - PEAK_PX, it.py - PEAK_PY) < 0.1);
        if (alreadyTop) {
          showToast("The star is already shining on top.", "✦", 2400);
          return;
        }
        const item = { kind: "star", px: PEAK_PX, py: PEAK_PY };
        items.push(item);
        createStickerEl(item);
        saveItems();
        checkStarGlow(false);
        const tr = treeWrap.getBoundingClientRect();
        puffSnow(tr.left + tr.width * PEAK_PX, tr.top + tr.height * PEAK_PY, 18);
        showToast("Perfect. Merry Christmas, my girl.", "✦", 3600);
        return;
      }

      const { px, py } = pickIdealSpot(kind);
      const item = { kind, px, py };
      items.push(item);
      createStickerEl(item);
      saveItems();
      checkStarGlow(true);
    });
  });

  clearTreeBtn?.addEventListener("click", () => {
    items = [];
    starWasUnlocked = false;
    saveItems();
    renderStickers();
  });

  renderStickers();

  // ---------- 2. LETTER MODAL & DATE NIGHT INVITE ----------
  const openLetterBtn = $("#openLetterBtn");
  const letterDialog = $("#letterDialog");
  const closeLetterBtn = $("#closeLetterBtn");
  const toDateInviteBtn = $("#toDateInviteBtn");
  const reopenInviteBtn = $("#reopenInviteBtn");
  const inviteDialog = $("#inviteDialog");
  const closeInviteBtn = $("#closeInviteBtn");
  const inviteActions = $("#inviteActions");
  const inviteConfirmed = $("#inviteConfirmed");
  const rsvpYesBtn = $("#rsvpYesBtn");
  const rsvpNoBtn = $("#rsvpNoBtn");

  let letterOpenedOnce = false;
  let inviteShownOnce = false;
  let transitioningToInvite = false;

  const RSVP_KEY = "deepti_date_rsvp_v4";
  const PICKS_KEY = "deepti_date_picks_v4";
  const inviteTicket = $("#inviteTicket");
  const inviteWarn = $("#inviteWarn");
  const resetInviteBtn = $("#resetInviteBtn");
  const confirmedPicksEl = $("#confirmedPicks");
  const rageDialog = $("#rageDialog");
  const rageCloseBtn = $("#rageCloseBtn");

  function renderConfirmedPicks(picks) {
    if (!confirmedPicksEl) return;
    confirmedPicksEl.innerHTML = "";
    picks.forEach((p) => {
      const span = document.createElement("span");
      span.className = "confirmed-pill";
      span.textContent = p;
      confirmedPicksEl.appendChild(span);
    });
  }

  function restoreCheckboxes(picks) {
    const pickSet = new Set(picks);
    $$("#dateChecklist input").forEach((el) => {
      el.checked = pickSet.has(el.value);
    });
  }

  try {
    if (localStorage.getItem(RSVP_KEY) === "yes") {
      const savedPicks = JSON.parse(localStorage.getItem(PICKS_KEY) || "[]");
      if (savedPicks.length > 0) {
        restoreCheckboxes(savedPicks);
        if (inviteActions) inviteActions.hidden = true;
        if (inviteConfirmed) inviteConfirmed.hidden = false;
        if (reopenInviteBtn) reopenInviteBtn.hidden = false;
        renderConfirmedPicks(savedPicks);
      } else {
        localStorage.removeItem(RSVP_KEY);
      }
    }
  } catch (_) {}

  // Clear empty-confirm warning as soon as she checks something
  $$("#dateChecklist input").forEach((el) => {
    el.addEventListener("change", () => {
      if (inviteWarn) inviteWarn.hidden = true;
    });
  });

  function openInvite() {
    inviteShownOnce = true;
    if (reopenInviteBtn) reopenInviteBtn.hidden = false;
    inviteDialog?.showModal();
  }

  openLetterBtn?.addEventListener("click", () => {
    letterOpenedOnce = true;
    letterDialog?.showModal();
  });

  toDateInviteBtn?.addEventListener("click", () => {
    transitioningToInvite = true;
    letterDialog?.close();
    setTimeout(() => {
      transitioningToInvite = false;
      openInvite();
    }, 240);
  });

  closeLetterBtn?.addEventListener("click", () => letterDialog?.close());
  letterDialog?.addEventListener("click", (e) => {
    if (e.target === letterDialog) letterDialog.close();
  });
  letterDialog?.addEventListener("close", () => {
    if (letterOpenedOnce && reopenInviteBtn) reopenInviteBtn.hidden = false;
    // Automatically present the date invite once after closing the letter
    if (letterOpenedOnce && !inviteShownOnce && !transitioningToInvite) {
      setTimeout(openInvite, 420);
    }
  });

  reopenInviteBtn?.addEventListener("click", openInvite);
  closeInviteBtn?.addEventListener("click", () => inviteDialog?.close());
  inviteDialog?.addEventListener("click", (e) => {
    if (e.target === inviteDialog) inviteDialog.close();
  });

  rsvpYesBtn?.addEventListener("click", () => {
    const picked = $$("#dateChecklist input:checked").map((el) => el.value);
    if (picked.length === 0) {
      if (inviteWarn) inviteWarn.hidden = false;
      if (inviteTicket) {
        inviteTicket.classList.remove("is-shaking");
        void inviteTicket.offsetWidth;
        inviteTicket.classList.add("is-shaking");
      }
      return;
    }
    if (inviteWarn) inviteWarn.hidden = true;
    if (inviteActions) inviteActions.hidden = true;
    if (inviteConfirmed) inviteConfirmed.hidden = false;
    renderConfirmedPicks(picked);
    try {
      localStorage.setItem(RSVP_KEY, "yes");
      localStorage.setItem(PICKS_KEY, JSON.stringify(picked));
    } catch (_) {}
    puffSnow(window.innerWidth / 2, window.innerHeight / 2, 26);
    showToast("Confirmed ✓", "✦", 3600);
  });

  resetInviteBtn?.addEventListener("click", () => {
    if (inviteWarn) inviteWarn.hidden = true;
    if (inviteConfirmed) inviteConfirmed.hidden = true;
    if (inviteActions) inviteActions.hidden = false;
    $$("#dateChecklist input").forEach((el) => { el.checked = false; });
    try {
      localStorage.removeItem(RSVP_KEY);
      localStorage.removeItem(PICKS_KEY);
    } catch (_) {}
  });

  // Dramatic explosion + mock-rage modal when clicking No
  function explodeAt(x, y) {
    const colors = ["#d6362d", "#ff8d4d", "#f6c945", "#1c2420", "#fff5ea"];
    for (let i = 0; i < 34; i++) {
      const p = document.createElement("span");
      p.className = "boom-piece";
      const size = 6 + Math.random() * 9;
      p.style.width = `${size}px`;
      p.style.height = `${size * (0.6 + Math.random() * 0.8)}px`;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = colors[i % colors.length];
      document.body.appendChild(p);

      const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.5;
      const dist = 70 + Math.random() * 190;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist + 40;
      const rot = (Math.random() - 0.5) * 720;

      const anim = p.animate(
        [
          { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0.35) rotate(${rot}deg)`, opacity: 0 }
        ],
        { duration: 680 + Math.random() * 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
      );
      anim.onfinish = () => p.remove();
    }
  }

  rsvpNoBtn?.addEventListener("click", () => {
    const r = rsvpNoBtn.getBoundingClientRect();
    explodeAt(r.left + r.width / 2, r.top + r.height / 2);
    rsvpNoBtn.style.opacity = "0";
    rsvpNoBtn.style.transform = "scale(0.1)";
    document.body.classList.remove("screen-boom");
    void document.body.offsetWidth;
    document.body.classList.add("screen-boom");

    setTimeout(() => {
      rageDialog?.showModal();
    }, 260);
  });

  function closeRage() {
    rageDialog?.close();
    if (rsvpNoBtn) {
      rsvpNoBtn.style.opacity = "";
      rsvpNoBtn.style.transform = "";
    }
  }
  rageCloseBtn?.addEventListener("click", closeRage);
  rageDialog?.addEventListener("click", (e) => {
    if (e.target === rageDialog) closeRage();
  });

  // ---------- 3. SNOWMAN WITH SCARF LOOKING AROUND ----------
  const snowHead = $("#snowHead");
  const pupilL = $("#pupilL");
  const pupilR = $("#pupilR");
  const snowNose = $("#snowNose");
  const snowmanSvg = $("#snowmanSvg");
  const runningCat = $("#runningCat");

  let targetGaze = { x: 0, y: 0 };
  let currentGaze = { x: 0, y: 0 };
  let lastMoveTime = 0;

  window.addEventListener("pointermove", (e) => {
    if (!snowmanSvg || !sceneRevealed) return;
    lastMoveTime = performance.now();
    const r = snowmanSvg.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.35;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    targetGaze.x = Math.max(-1, Math.min(1, dx / 220)) * Math.min(1, dist / 60);
    targetGaze.y = Math.max(-1, Math.min(1, dy / 200)) * Math.min(1, dist / 60);
  }, { passive: true });

  function updateSnowman(now) {
    if (now - lastMoveTime > 2000 && snowmanSvg && runningCat) {
      const sr = snowmanSvg.getBoundingClientRect();
      const cr = runningCat.getBoundingClientRect();
      if (Math.sin(now / 1900) > 0.2) {
        targetGaze.x = Math.max(-1, Math.min(1, (cr.left - sr.left) / 260));
        targetGaze.y = 0.65;
      } else {
        targetGaze.x = Math.sin(now / 1400) * 0.85;
        targetGaze.y = Math.cos(now / 2100) * 0.32 - 0.1;
      }
    }

    currentGaze.x += (targetGaze.x - currentGaze.x) * 0.08;
    currentGaze.y += (targetGaze.y - currentGaze.y) * 0.08;

    const px = currentGaze.x * 2.1;
    const py = currentGaze.y * 1.85;
    pupilL?.setAttribute("cx", (81 + px).toFixed(2));
    pupilL?.setAttribute("cy", (69 + py).toFixed(2));
    pupilR?.setAttribute("cx", (99 + px).toFixed(2));
    pupilR?.setAttribute("cy", (69 + py).toFixed(2));

    if (snowHead) {
      snowHead.style.transform = `rotate(${(currentGaze.x * 5).toFixed(2)}deg)`;
    }
    if (snowNose) {
      const tipX = 90 + (currentGaze.x >= 0 ? 1 : -1) * (10 + Math.abs(currentGaze.x) * 10);
      snowNose.setAttribute("d", `M90 75 L${tipX.toFixed(1)} ${(78 + currentGaze.y * 2.5).toFixed(1)} L90 82 Z`);
    }

    requestAnimationFrame(updateSnowman);
  }
  requestAnimationFrame(updateSnowman);

  // ---------- 4. AUTONOMOUS CAT DOING RANDOM CAT THINGS ----------
  const catMeow = $("#catMeow");
  const catBodyGroup = $(".cat-body-group", runningCat || document);
  const catShadow = $(".cat-shadow", runningCat || document);

  const CAT_STATES = [
    "is-walking", "is-running", "is-sitting",
    "is-napping", "is-stretching", "is-sniffing", "is-crouching"
  ];
  let catX = Math.max(40, window.innerWidth * 0.16);
  let catY = 0; // vertical offset for real jumps/pounces
  let catVy = 0;
  let catDir = 1;
  let catSpeed = 1.15;
  let catState = "walk"; // walk | run | sit | nap | stretch | sniff | crouch | jump
  let catStateUntil = 0;
  let nextBlinkAt = performance.now() + 2600;
  let meowHideTimer = null;

  function showCatBubble(text, ms = 1200) {
    if (!catMeow) return;
    catMeow.textContent = text;
    catMeow.classList.add("is-show");
    clearTimeout(meowHideTimer);
    meowHideTimer = setTimeout(() => catMeow.classList.remove("is-show"), ms);
  }

  function setCatState(next, durationMs) {
    catState = next;
    catStateUntil = performance.now() + durationMs;
    if (!runningCat) return;
    runningCat.classList.remove(...CAT_STATES);

    if (next === "walk") {
      runningCat.classList.add("is-walking");
      catSpeed = 0.95 + Math.random() * 0.55;
    } else if (next === "run") {
      runningCat.classList.add("is-running");
      catSpeed = 3.1 + Math.random() * 1.1;
      if (Math.random() < 0.35) showCatBubble("zoom!", 900);
    } else if (next === "sit") {
      runningCat.classList.add("is-sitting");
      catSpeed = 0;
    } else if (next === "nap") {
      runningCat.classList.add("is-napping");
      catSpeed = 0;
      showCatBubble("zZz", Math.min(durationMs - 200, 2600));
    } else if (next === "stretch") {
      runningCat.classList.add("is-stretching");
      catSpeed = 0;
      if (Math.random() < 0.45) showCatBubble("biig stretch", 1300);
    } else if (next === "sniff") {
      runningCat.classList.add("is-sniffing");
      catSpeed = 0;
    } else if (next === "crouch") {
      runningCat.classList.add("is-crouching");
      catSpeed = 0;
    }
  }

  function launchCatJump(vxBoost = 0, vyPower = 6.2) {
    if (catY !== 0) return;
    catVy = -vyPower;
    if (vxBoost > 0) catSpeed = vxBoost;
    runningCat?.classList.remove(...CAT_STATES);
    runningCat?.classList.add("is-running");
    catState = "jump";
    catStateUntil = performance.now() + 900;
  }

  function pickNextCatBehavior() {
    const r = Math.random();
    if (r < 0.30) {
      // Casual stroll, sometimes flips direction
      if (Math.random() < 0.35) catDir *= -1;
      setCatState("walk", 2800 + Math.random() * 3400);
    } else if (r < 0.46) {
      // Random zoomies!
      if (Math.random() < 0.4) catDir *= -1;
      setCatState("run", 1300 + Math.random() * 1400);
    } else if (r < 0.60) {
      // Cute joyful jump
      launchCatJump(1.8 + Math.random() * 1.4, 5.8 + Math.random() * 1.6);
    } else if (r < 0.72) {
      // Crouch butt-wiggle then pounce!
      setCatState("crouch", 850 + Math.random() * 350);
    } else if (r < 0.82) {
      setCatState("sit", 2000 + Math.random() * 2400);
    } else if (r < 0.89) {
      setCatState("sniff", 1600 + Math.random() * 1400);
    } else if (r < 0.95) {
      setCatState("stretch", 1700 + Math.random() * 900);
    } else {
      setCatState("nap", 3600 + Math.random() * 2600);
    }
  }

  setCatState("walk", 3200);

  function updateCat(now) {
    if (!runningCat) return;
    const maxX = Math.max(80, window.innerWidth - 90);

    // Random occasional blinks when awake
    if (catState !== "nap" && now > nextBlinkAt) {
      runningCat.classList.add("is-blinking");
      setTimeout(() => runningCat.classList.remove("is-blinking"), 140);
      nextBlinkAt = now + 2200 + Math.random() * 3400;
    }

    // Physics for jumps / pounces
    if (catState === "jump" || catY < 0 || catVy < 0) {
      catVy += 0.34;
      catY += catVy;
      catX += catDir * catSpeed;

      if (catY >= 0) {
        catY = 0;
        catVy = 0;
        const cr = runningCat.getBoundingClientRect();
        puffSnow(cr.left + cr.width / 2, cr.bottom - 4, 8);
        setCatState(Math.random() < 0.5 ? "walk" : "sit", 1600 + Math.random() * 1800);
      }
    } else {
      // Horizontal movement while walking/running
      if (catState === "walk" || catState === "run") {
        catX += catDir * catSpeed;
      }

      // Edge bounce / turn around naturally
      if (catX >= maxX) {
        catX = maxX;
        catDir = -1;
        if (Math.random() < 0.45) setCatState("sit", 1200 + Math.random() * 1000);
      } else if (catX <= 12) {
        catX = 12;
        catDir = 1;
        if (Math.random() < 0.45) setCatState("sit", 1200 + Math.random() * 1000);
      }

      // Transition to next random cat behavior when timer ends
      if (now >= catStateUntil) {
        if (catState === "crouch") {
          showCatBubble("pounce!", 850);
          launchCatJump(3.2, 6.8);
        } else {
          pickNextCatBehavior();
        }
      }
    }

    // Keep within bounds during jumps
    catX = Math.max(12, Math.min(maxX, catX));

    // Apply position + flip; lift body upward on jump while shadow stays on snow
    runningCat.style.transform = `translateX(${catX.toFixed(1)}px) scaleX(${catDir})`;
    if (catBodyGroup) {
      catBodyGroup.style.transform = catY < 0 ? `translateY(${catY.toFixed(1)}px)` : "";
    }
    if (catShadow) {
      const sh = Math.max(0.45, 1 + catY / 65);
      catShadow.style.transform = `scale(${sh.toFixed(2)}, 1)`;
      catShadow.style.opacity = `${(0.34 * sh).toFixed(2)}`;
    }
    if (catMeow) catMeow.style.transform = `translateX(-50%) scaleX(${catDir})`;

    requestAnimationFrame(updateCat);
  }
  requestAnimationFrame(updateCat);

  const CAT_TEXTS = ["meow", "mrrp", "purr", "hi cutie", "pspsps"];
  let catTap = 0;
  runningCat?.addEventListener("click", () => {
    showCatBubble(CAT_TEXTS[catTap++ % CAT_TEXTS.length], 1300);
    if (catTap % 3 === 0) {
      catDir *= -1;
      launchCatJump(3.6, 7.2);
    } else if (catTap % 2 === 0) {
      launchCatJump(1.6, 6.2);
    } else {
      setCatState("run", 1600);
    }
  });

  // ---------- 5. BLENDED EASTER EGGS + FRENCH TYPEWRITER POPUP + GIFTS UNDER TREE ----------
  const EGG_ORDER = ["moon", "star", "gift", "heart", "mug"];
  const EGG_NOTES = {
    moon: "ma lune, mon calme",
    star: "tu illumines tout, mon étoile",
    gift: "mon plus beau cadeau, c’est toi",
    heart: "je suis fou de toi, ma chérie",
    mug: "reste près de moi, mon amour"
  };
  const EGG_TRANSLATIONS = {
    moon: "my moon, my calm",
    star: "you light up everything, my star",
    gift: "my most beautiful gift is you",
    heart: "I’m crazy about you, my babygirl",
    mug: "stay close to me, my love"
  };

  // Unique wrapped gift boxes positioned symmetrically under the tree (percentages of 260×320)
  const GIFT_STYLES = {
    moon:  { left: "17%", bottom: "6px",  w: 36, h: 32, box: "#a8403c", lid: "#c2544f", rib: "#e8c488" },
    star:  { left: "71%", bottom: "7px",  w: 34, h: 30, box: "#c79a4b", lid: "#e0b565", rib: "#1f3d32" },
    gift:  { left: "30%", bottom: "2px",  w: 32, h: 28, box: "#3e6b58", lid: "#50846d", rib: "#f3ead9" },
    heart: { left: "58%", bottom: "3px",  w: 30, h: 26, box: "#c7747c", lid: "#dd8d95", rib: "#e8c488" },
    mug:   { left: "44%", bottom: "0px",  w: 32, h: 26, box: "#efe6d5", lid: "#faf3e6", rib: "#b84a45" }
  };

  const treeGiftsEl = $("#treeGifts");
  const typewriterDialog = $("#typewriterDialog");
  const typewriterOutput = $("#typewriterOutput");
  const typewriterTextEl = $(".typewriter-text");
  const typewriterBadge = $("#typewriterBadge");
  const typewriterTranslation = $("#typewriterTranslation");
  const translateBtn = $("#translateBtn");
  const closeTypewriterBtn = $("#closeTypewriterBtn");
  const FINAL_MESSAGE = "SANTA'S LIST WAS SO FULL OF YOUR NAME BUT HE KNEW I HAVE YOU SO HE DECLINED ALL OF THEM 💋💋💋💋💋";

  let twTimer = null;
  let pendingEggKey = null;
  let pendingIsFinal = false;
  let finalShown = false;
  const placedGifts = new Set();
  const foundEggs = new Set();
  let guideOrbs = [];

  function playTypewriter(text, { badge = "", isFrench = false, translation = "", speed = 52 } = {}) {
    if (!typewriterDialog || !typewriterOutput) return;
    clearInterval(twTimer);
    typewriterOutput.textContent = "";
    if (typewriterBadge) {
      if (badge) {
        typewriterBadge.textContent = badge;
        typewriterBadge.hidden = false;
      } else {
        typewriterBadge.hidden = true;
      }
    }
    if (typewriterTranslation && translateBtn) {
      typewriterTranslation.hidden = true;
      typewriterTranslation.textContent = translation;
      translateBtn.hidden = !translation;
      translateBtn.textContent = "translate";
      translateBtn.setAttribute("aria-expanded", "false");
    }
    typewriterTextEl?.classList.toggle("is-french", isFrench);
    if (!typewriterDialog.open) typewriterDialog.showModal();

    const chars = Array.from(text);
    let idx = 0;
    twTimer = setInterval(() => {
      if (idx < chars.length) {
        typewriterOutput.textContent += chars[idx++];
      } else {
        clearInterval(twTimer);
      }
    }, speed);
  }

  translateBtn?.addEventListener("click", () => {
    if (!typewriterTranslation) return;
    const show = typewriterTranslation.hidden;
    typewriterTranslation.hidden = !show;
    translateBtn.textContent = show ? "hide translation" : "translate";
    translateBtn.setAttribute("aria-expanded", String(show));
  });

  function spawnGiftUnderTree(key) {
    if (!treeGiftsEl || placedGifts.has(key)) return;
    placedGifts.add(key);
    const g = GIFT_STYLES[key];
    if (!g) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tree-gift";
    btn.style.left = g.left;
    btn.style.bottom = g.bottom;
    btn.style.width = `${g.w}px`;
    btn.style.height = `${g.h}px`;
    btn.setAttribute("aria-label", `Open gift: ${EGG_NOTES[key]}`);
    btn.innerHTML = `
      <svg viewBox="0 0 36 32" width="100%" height="100%">
        <path d="M18 8 C13 2, 8 5, 11 9 C14 11, 17 9, 18 8 Z M18 8 C23 2, 28 5, 25 9 C22 11, 19 9, 18 8 Z" fill="${g.rib}" />
        <rect x="4" y="13" width="28" height="18" rx="2.5" fill="${g.box}" />
        <rect x="2" y="8" width="32" height="6" rx="2" fill="${g.lid}" />
        <rect x="15.5" y="8" width="5" height="23" fill="${g.rib}" />
        <rect x="4" y="19" width="28" height="3.5" fill="${g.rib}" opacity="0.85" />
      </svg>
    `;
    // Clicking any gift under the tree replays its French typewriter note!
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      pendingEggKey = null;
      pendingIsFinal = false;
      playTypewriter(EGG_NOTES[key], {
        badge: "✦",
        isFrench: true,
        translation: EGG_TRANSLATIONS[key] || "",
        speed: 52
      });
    });

    treeGiftsEl.appendChild(btn);

    // Small festive sparkle puff at the gift spot
    requestAnimationFrame(() => {
      const r = btn.getBoundingClientRect();
      puffSnow(r.left + r.width / 2, r.top + r.height / 2, 12);
    });
  }

  function handleTypewriterClose() {
    clearInterval(twTimer);
    if (pendingEggKey) {
      const key = pendingEggKey;
      const fromEl = getEggEl(key);
      pendingEggKey = null;

      // Flying golden orb from center of screen down under the tree -> turns into a gift!
      const sx = window.innerWidth / 2;
      const sy = window.innerHeight / 2;
      const tr = treeWrap.getBoundingClientRect();
      const ex = tr.left + tr.width * (parseFloat(GIFT_STYLES[key].left) / 100) + 16;
      const ey = tr.bottom - 14;
      guideOrbs.push({
        sx, sy,
        cx: (sx + ex) / 2,
        cy: Math.min(sy, ey) - 40,
        ex, ey, t: 0, trail: []
      });

      setTimeout(() => {
        spawnGiftUnderTree(key);

        if (pendingIsFinal && !finalShown) {
          pendingIsFinal = false;
          finalShown = true;
          setTimeout(() => {
            playTypewriter(FINAL_MESSAGE, { badge: "", isFrench: false, speed: 44 });
          }, 700);
        } else {
          const nextEl = updateGuidedHalo(key);
          if (nextEl && fromEl) {
            launchGuidingLight(fromEl, nextEl);
          }
        }
      }, 480);
    }
  }

  closeTypewriterBtn?.addEventListener("click", () => typewriterDialog?.close());
  typewriterDialog?.addEventListener("click", (e) => {
    if (e.target === typewriterDialog) typewriterDialog.close();
  });
  typewriterDialog?.addEventListener("close", handleTypewriterClose);

  function getEggEl(key) {
    return $(`.egg[data-egg="${key}"]`);
  }

  function updateGuidedHalo(currentKey) {
    $$(".egg").forEach((el) => el.classList.remove("is-guided"));
    if (foundEggs.size >= EGG_ORDER.length) return null;

    const startIdx = Math.max(0, EGG_ORDER.indexOf(currentKey));
    let nextKey = null;
    for (let i = 1; i <= EGG_ORDER.length; i++) {
      const candidate = EGG_ORDER[(startIdx + i) % EGG_ORDER.length];
      if (!foundEggs.has(candidate)) {
        nextKey = candidate;
        break;
      }
    }
    if (nextKey) {
      const nextEl = getEggEl(nextKey);
      nextEl?.classList.add("is-guided");
      return nextEl;
    }
    return null;
  }

  function launchGuidingLight(fromEl, toEl) {
    if (!fromEl || !toEl) return;
    const f = fromEl.getBoundingClientRect();
    const t = toEl.getBoundingClientRect();
    const sx = f.left + f.width / 2;
    const sy = f.top + f.height / 2;
    const ex = t.left + t.width / 2;
    const ey = t.top + t.height / 2;
    const cx = (sx + ex) / 2;
    const cy = Math.min(sy, ey) - 65;

    guideOrbs.push({ sx, sy, cx, cy, ex, ey, t: 0, trail: [] });
  }

  $$(".egg").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.egg;
      const isNew = !foundEggs.has(key);
      foundEggs.add(key);
      btn.classList.add("is-found");
      btn.classList.remove("is-guided");

      const r = btn.getBoundingClientRect();
      puffSnow(r.left + r.width / 2, r.top + r.height / 2, 12);

      const msg = EGG_NOTES[key] || "mon amour";
      const badge = `${foundEggs.size} / ${EGG_ORDER.length}`;

      if (isNew) {
        pendingEggKey = key;
        pendingIsFinal = foundEggs.size === EGG_ORDER.length;
      } else {
        pendingEggKey = null;
        pendingIsFinal = false;
      }

      playTypewriter(msg, {
        badge,
        isFrench: true,
        translation: EGG_TRANSLATIONS[key] || "",
        speed: 56
      });
    });
  });

  // ---------- 5B. COMPACT VINYL PLAYER (TOP RIGHT — REAL OFFICIAL PREVIEWS) ----------
  const miniVinylBtn = $("#miniVinylBtn");
  const mvLabel = $("#mvLabel");
  const vinylTrackName = $("#vinylTrackName");
  const vinylArtist = $("#vinylArtist");
  const songPills = $$(".song-pill");

  const TRACKS = {
    dropdead: {
      title: "drop dead",
      artist: "Olivia Rodrigo",
      artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1d/1b/f9/1d1bf9b1-44c6-9a6c-6ffb-c158488c06ce/26UMGIM39303.rgb.jpg/100x100bb.jpg",
      audioSrc: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/89/57/ad/8957adf6-1862-4e4e-bcb5-810d6cf79cc4/mzaf_7752581374620577831.plus.aac.p.m4a"
    },
    lastxmas: {
      title: "Last Christmas",
      artist: "Wham!",
      artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/47/55/0c/47550cd6-7ef5-bf86-c194-c7695d63c759/dj.xuditatj.jpg/100x100bb.jpg",
      audioSrc: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/88/4e/30/884e30b6-0aca-aa0a-104e-00ad6871542f/mzaf_4599357113525773661.plus.aac.p.m4a"
    },
    ume: {
      title: "u + me = <3",
      artist: "Olivia Rodrigo",
      artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/b9/92/51/b9925128-dac6-2cef-5674-d5ebbe1a4e83/26UMGIM75556.rgb.jpg/100x100bb.jpg",
      audioSrc: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/70/fc/38/70fc381b-1b14-28a3-34a4-050588d2dc46/mzaf_9301241217597877382.plus.aac.p.m4a"
    },
    robbers: {
      title: "Robbers",
      artist: "The 1975",
      artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/7f/3b/6e/7f3b6e0f-ac35-98ff-f27f-fc51db0efea4/13UAAIM67470.rgb.jpg/100x100bb.jpg",
      audioSrc: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/65/39/73/653973c2-449b-a3c8-dbd0-af97100545a7/mzaf_15794401609046687284.plus.aac.p.m4a"
    }
  };

  let activeTrackKey = "dropdead";
  let vinylPlaying = false;
  const audioPlayer = new Audio();
  audioPlayer.loop = true;
  audioPlayer.volume = 0.6;
  audioPlayer.preload = "none";

  audioPlayer.addEventListener("error", () => {
    vinylPlaying = false;
    updateVinylUI();
    showToast("Couldn't load audio preview — check your connection.", "♪", 3200);
  });

  function stopVinylAudio() {
    audioPlayer.pause();
  }

  function startVinylAudio() {
    const tr = TRACKS[activeTrackKey];
    if (!tr || !tr.audioSrc) return;
    if (audioPlayer.src !== tr.audioSrc) {
      audioPlayer.src = tr.audioSrc;
    }
    audioPlayer.play().catch(() => {
      vinylPlaying = false;
      updateVinylUI();
    });
  }

  function updateVinylUI() {
    const tr = TRACKS[activeTrackKey];
    if (vinylTrackName) vinylTrackName.textContent = tr.title;
    if (vinylArtist) vinylArtist.textContent = tr.artist;
    if (mvLabel) mvLabel.style.backgroundImage = `url("${tr.artwork}")`;
    miniVinylBtn?.classList.toggle("is-playing", vinylPlaying);
    miniVinylBtn?.setAttribute("aria-pressed", String(vinylPlaying));
    songPills.forEach((p) => p.classList.toggle("active", p.dataset.track === activeTrackKey));
  }

  miniVinylBtn?.addEventListener("click", () => {
    vinylPlaying = !vinylPlaying;
    updateVinylUI();
    if (vinylPlaying) startVinylAudio();
    else stopVinylAudio();
  });

  songPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const nextKey = pill.dataset.track;
      if (nextKey === activeTrackKey && vinylPlaying) {
        vinylPlaying = false;
        stopVinylAudio();
      } else {
        activeTrackKey = nextKey;
        vinylPlaying = true;
        startVinylAudio();
      }
      updateVinylUI();
    });
  });

  updateVinylUI();

  // ---------- 6. SNOWFALL, SURFACE ACCUMULATION & GUIDING ORB RENDERER ----------
  const snowCanvas = $("#snowCanvas");
  const ctx = snowCanvas ? snowCanvas.getContext("2d") : null;
  const hatSnow = $("#hatSnow");

  let W = 0;
  let H = 0;
  let flakes = [];
  let puffs = [];
  let surfacePiles = new Map();
  let groundPile = null;
  const COL_STEP = 6;

  function setupSurfaces() {
    surfacePiles.clear();
    $$(".snow-surface").forEach((el) => {
      const r = el.getBoundingClientRect();
      const cols = Math.max(8, Math.ceil(r.width / COL_STEP));
      surfacePiles.set(el, new Float32Array(cols));
    });
    groundPile = new Float32Array(Math.max(20, Math.ceil(W / COL_STEP)));
  }

  function resizeSnow() {
    if (!snowCanvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    snowCanvas.width = W * dpr;
    snowCanvas.height = H * dpr;
    snowCanvas.style.width = `${W}px`;
    snowCanvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    setupSurfaces();
  }

  function initFlakes() {
    const count = Math.min(115, Math.max(58, Math.floor((W * H) / 11500)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.1 + Math.random() * 2.4,
      vy: 0.45 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.36,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.5
    }));
  }

  function puffSnow(x, y, n = 14) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.4;
      puffs.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.8,
        r: 1.2 + Math.random() * 2,
        life: 1
      });
    }
  }

  $$(".snow-surface").forEach((el) => {
    el.addEventListener("pointerenter", () => {
      const pile = surfacePiles.get(el);
      if (!pile) return;
      const r = el.getBoundingClientRect();
      for (let i = 0; i < pile.length; i++) {
        if (pile[i] > 2) {
          puffSnow(r.left + i * COL_STEP, r.top, 1);
          pile[i] *= 0.25;
        }
      }
    });
  });

  function smoothDeposit(arr, idx, amount, maxH) {
    if (idx < 0 || idx >= arr.length) return;
    arr[idx] = Math.min(maxH, arr[idx] + amount);
    if (idx > 0) arr[idx - 1] = Math.min(maxH, arr[idx - 1] + amount * 0.55);
    if (idx < arr.length - 1) arr[idx + 1] = Math.min(maxH, arr[idx + 1] + amount * 0.55);
  }

  function drawPile(arr, startX, baseY, width) {
    ctx.beginPath();
    ctx.moveTo(startX, baseY + 2);
    for (let i = 0; i < arr.length; i++) {
      const x = startX + (i / (arr.length - 1)) * width;
      ctx.lineTo(x, baseY - arr[i]);
    }
    ctx.lineTo(startX + width, baseY + 2);
    ctx.closePath();
    ctx.fill();
  }

  let snowProgress = 0;

  function tickSnow() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    if (sceneRevealed) {
      if (snowProgress < 1) {
        snowProgress += 0.0007;
        const op = (0.25 + snowProgress * 0.65).toFixed(3);
        if (hatSnow) hatSnow.setAttribute("opacity", op);
      }

      const surfaceRects = [];
      for (const [el, pile] of surfacePiles.entries()) {
        surfaceRects.push({ el, pile, rect: el.getBoundingClientRect() });
      }

      for (const f of flakes) {
        f.phase += 0.015;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.34;
        if (f.x < -6) f.x = W + 6;
        if (f.x > W + 6) f.x = -6;

        let landed = false;

        for (const s of surfaceRects) {
          const { rect, pile } = s;
          if (f.x >= rect.left + 8 && f.x <= rect.right - 8 && f.y >= rect.top - 2 && f.y <= rect.top + 8) {
            const idx = Math.floor((f.x - rect.left) / COL_STEP);
            smoothDeposit(pile, idx, 0.34, 9);
            landed = true;
            break;
          }
        }

        if (!landed && f.y >= H - 10) {
          if (groundPile) {
            const idx = Math.floor(f.x / COL_STEP);
            smoothDeposit(groundPile, idx, 0.18, 12);
          }
          landed = true;
        }

        if (landed) {
          f.y = -8 - Math.random() * 20;
          f.x = Math.random() * W;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 248, 246, ${f.alpha})`;
        ctx.fill();
      }

      // Draw collected snow drifts
      ctx.fillStyle = "rgba(240, 246, 244, 0.94)";
      for (const s of surfaceRects) {
        drawPile(s.pile, s.rect.left + 10, s.rect.top + 2, Math.max(20, s.rect.width - 20));
      }
      if (groundPile) {
        drawPile(groundPile, 0, H, W);
      }
    }

    // Subtle golden guiding firefly orbs leading to the next hidden sticker
    for (let i = guideOrbs.length - 1; i >= 0; i--) {
      const o = guideOrbs[i];
      o.t += 0.011;
      const t = Math.min(1, o.t);
      const u = 1 - t;
      const x = u * u * o.sx + 2 * u * t * o.cx + t * t * o.ex;
      const y = u * u * o.sy + 2 * u * t * o.cy + t * t * o.ey;

      o.trail.push({ x, y, life: 1 });
      if (o.trail.length > 26) o.trail.shift();

      // Soft fading shimmer tail
      for (const pt of o.trail) {
        pt.life -= 0.04;
        if (pt.life <= 0) continue;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.4 + pt.life * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 212, 155, ${(pt.life * 0.42).toFixed(3)})`;
        ctx.fill();
      }

      // Gentle glowing head
      if (t < 1) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
        g.addColorStop(0, "rgba(255, 236, 186, 0.9)");
        g.addColorStop(0.45, "rgba(232, 196, 136, 0.35)");
        g.addColorStop(1, "rgba(232, 196, 136, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
      } else if (o.trail.every((pt) => pt.life <= 0)) {
        guideOrbs.splice(i, 1);
      }
    }

    // Snow puffs
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.life -= 0.025;
      if (p.life <= 0) {
        puffs.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(242, 248, 246, ${p.life})`;
      ctx.fill();
    }

    requestAnimationFrame(tickSnow);
  }

  if (snowCanvas && ctx) {
    resizeSnow();
    initFlakes();
    tickSnow();
    window.addEventListener("resize", () => {
      resizeSnow();
      initFlakes();
    });
  }
})();
