/* ==========================================================
   Florería Arco Santa Elena — «El Arco»
   Un solo bucle rAF reparte variables CSS al scroll.
   Todo es progresivo: sin JS/CDN el sitio se ve completo.
   ========================================================== */

// Número de WhatsApp del negocio (10 dígitos, sin +52). Única fuente de verdad.
const WHATSAPP_NUMBER = "5573737110";

(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const isMobileSnap = () => innerWidth < 1024;
  let vh = innerHeight, vw = innerWidth;
  let lenis = null;

  /* ---------- WhatsApp ---------- */
  const PREFIX = "¡Hola, Florería Arco Santa Elena! ";
  const waUrl = (txt) => `https://wa.me/52${WHATSAPP_NUMBER}?text=${encodeURIComponent(txt)}`;
  $$("[data-wa]").forEach((a) => {
    if (!WHATSAPP_NUMBER) { a.hidden = true; return; }
    a.href = waUrl(PREFIX + a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });
  if (!WHATSAPP_NUMBER) { const f = $("#wafab"); if (f) f.hidden = true; }

  /* ---------- Cargador + is-ready ---------- */
  const loader = $("#loader");
  let ready = false;
  const setReady = () => { if (!ready) { ready = true; root.classList.add("is-ready"); } };
  const hideLoader = () => { if (loader) loader.style.display = "none"; };
  const finishLoader = () => {
    if (!loader || loader.dataset.done) return;
    loader.dataset.done = "1";
    loader.classList.add("is-out");
    setReady();
    setTimeout(hideLoader, reduced ? 30 : 650);
  };
  (function loaderInit() {
    const num = $("#loaderNum");
    const dur = reduced ? 300 : 1300;
    const t0 = performance.now();
    if (window.anime && loader && !reduced) {
      try { window.anime({ targets: "#loader .loader__txt", opacity: [0.4, 1], duration: 900, easing: "easeInOutSine", loop: true, direction: "alternate" }); } catch (e) { /* respaldo CSS */ }
    }
    const tick = (now) => {
      const p = clamp((now - t0) / dur);
      if (num) num.textContent = String(Math.round(100 * (1 - Math.pow(1 - p, 3)))).padStart(3, "0");
      if (p < 1) requestAnimationFrame(tick); else finishLoader();
    };
    requestAnimationFrame(tick);
    setTimeout(() => { finishLoader(); setReady(); }, 2300); // seguro
    setTimeout(hideLoader, 2600);
  })();

  // palabras del H1
  $$(".hero .h1 .w").forEach((w, i) => w.style.setProperty("--wi", i));

  /* ---------- Lenis (scroll suave, opcional) ---------- */
  if (window.Lenis && fine && !reduced) {
    try { lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true }); } catch (e) { lenis = null; }
  }
  const scrollToEl = (el) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -60, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      scrollToEl(target);
      history.replaceState(null, "", id);
    });
  });

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger"), menu = $("#menu");
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  function closeMenu() { if (menu && menu.classList.contains("is-open")) setMenu(false); }
  if (burger) burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  addEventListener("resize", () => { if (innerWidth >= 1024) closeMenu(); });

  /* ---------- Reveal + respaldo por geometría ---------- */
  const footWord = $("#footWord");
  if (footWord) $$(".l", footWord).forEach((l, i) => l.style.setProperty("--li", i));
  function reveal(el) {
    if (el.classList.contains("is-in")) return;
    if (el === footWord && window.anime && !reduced) {
      try {
        const ls = $$(".l", el);
        window.anime.set(ls, { opacity: 0, translateY: "60%" });
        el.dataset.anime = "1";
        el.classList.add("is-in");
        window.anime({ targets: ls, translateY: ["60%", "0%"], opacity: [0, 1], delay: window.anime.stagger(45), duration: 1200, easing: "easeOutExpo" });
        return;
      } catch (err) { delete el.dataset.anime; }
    }
    el.classList.add("is-in");
  }
  const revealables = $$("[data-reveal]");
  if (reduced || !("IntersectionObserver" in window)) {
    revealables.forEach(reveal);
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealables.forEach((el) => io.observe(el));
  }
  let geoQueued = false;
  function geoReveal() {
    geoQueued = false;
    const h = innerHeight * 0.98;
    revealables.forEach((el) => { if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < h) reveal(el); });
  }
  const queueGeo = () => { if (!geoQueued) { geoQueued = true; requestAnimationFrame(geoReveal); } };
  addEventListener("scroll", queueGeo, { passive: true });
  addEventListener("resize", queueGeo);
  setTimeout(geoReveal, 2000);
  setTimeout(geoReveal, 4000);

  /* ---------- Referencias ---------- */
  const hdr = $("#hdr"), progress = $("#progress"), hero = $("#inicio"), arch = $("#arch"), archTilt = $("#archTilt");
  const portal = $("#arco"), occ = $("#ocasiones"), occTrack = $("#occTrack"), occView = $("#occView");
  const occBar = $("#occBar"), occCount = $("#occCount"), occCards = $$(".occ__card");
  const det = $("#detGrid"), detZoom = $("#detZoom"), detSteps = $$(".det__step"), hots = $$(".hot");
  const proc = $("#proceso"), galCols = $("#galCols"), cols = $$(".gal__col");
  const prom = $("#promesa"), pcards = $$(".pcard"), promWord = $(".prom__word span");
  const taller = $("#taller"), phonesBox = $(".taller__phones");
  const cintaRows = $$(".cinta__row"), cinta = $("#cinta");
  const toTopRing = $("#toTopRing");

  if (!reduced) { root.classList.add("portal-on"); }

  /* ---------- Ocasiones: pin horizontal ---------- */
  let occOn = false, occLen = 0;
  function measureOcc() {
    if (!occ || !occTrack) return;
    const want = !reduced && innerWidth >= 1024;
    if (want !== occOn) { occOn = want; root.classList.toggle("occ-on", want); }
    if (occOn) {
      requestAnimationFrame(() => {
        occLen = Math.max(0, occTrack.scrollWidth - innerWidth + 0);
        occ.style.setProperty("--track", String(Math.round(occLen)));
      });
    } else {
      occ.style.removeProperty("--track");
      occ.style.removeProperty("--p");
      occCards.forEach((c) => { c.style.removeProperty("--d"); c.style.removeProperty("--sc"); c.style.removeProperty("--op"); });
    }
  }
  measureOcc();
  addEventListener("load", measureOcc);
  addEventListener("resize", () => { vh = innerHeight; vw = innerWidth; measureOcc(); });
  if (occView) {
    occView.addEventListener("scroll", () => {
      if (occOn) return;
      const max = occView.scrollWidth - occView.clientWidth;
      const p = max > 0 ? occView.scrollLeft / max : 0;
      if (occBar) occBar.style.setProperty("--pp", String(Math.max(0.14, p)));
      if (occCount) occCount.textContent = `${String(Math.round(p * (occCards.length - 1)) + 1).padStart(2, "0")} / ${String(occCards.length).padStart(2, "0")}`;
    }, { passive: true });
  }

  /* ---------- Pétalos (canvas del hero) ---------- */
  const PETAL_COLORS = ["rgba(199,44,103,.85)", "#F2A7C3", "#E3C77E", "rgba(255,255,255,.9)", "#E85D8F"];
  function drawPetal(ctx, s, color, flip) {
    ctx.save();
    ctx.scale(flip, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.95, -s * 0.5, s * 0.7, s * 0.65, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.65, -s * 0.95, -s * 0.5, 0, -s);
    ctx.fill();
    ctx.restore();
  }
  const petals = { active: false, step: () => {} };
  let cursorX = 0.5;
  (function initPetals() {
    const c = $("#petals");
    if (!c || reduced || !c.getContext) return;
    const ctx = c.getContext("2d");
    let w = 0, h = 0, dpr = 1, list = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = (initial) => ({
      x: rnd(0, w), y: initial ? rnd(-20, h) : rnd(-40, -10), s: rnd(8, 18) * 0.6,
      vy: rnd(18, 46), ph: rnd(0, 6.28), fr: rnd(0.6, 1.6), amp: rnd(14, 40),
      rot: rnd(0, 6.28), vr: rnd(-1.2, 1.2), fl: rnd(0, 6.28), ff: rnd(1, 2.6),
      c: PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0], t: 0,
    });
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
      const n = innerWidth < 768 ? 16 : 38;
      list = Array.from({ length: n }, () => spawn(true));
    };
    resize();
    addEventListener("resize", resize);
    let wind = 0;
    petals.step = (dt, vel) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      wind = lerp(wind, clamp(vel * 4, -140, 140) + (cursorX - 0.5) * 50, 0.05);
      for (const p of list) {
        p.t += dt;
        p.y += (p.vy + Math.abs(vel) * 6) * dt;
        p.x += (Math.sin(p.t * p.fr + p.ph) * p.amp * 0.6 + wind) * dt;
        p.rot += p.vr * dt;
        p.fl += p.ff * dt;
        if (p.y > h + 30 || p.x < -40 || p.x > w + 40) Object.assign(p, spawn(false), { x: rnd(0, w) });
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        drawPetal(ctx, p.s * 1.6, p.c, Math.cos(p.fl) * 0.9 + (Math.cos(p.fl) < 0 ? -0.1 : 0.1));
        ctx.restore();
      }
    };
    if ("IntersectionObserver" in window && hero) {
      new IntersectionObserver((en) => { petals.active = en[0].isIntersecting && !document.hidden; }, { threshold: 0 }).observe(hero);
    } else petals.active = true;
    document.addEventListener("visibilitychange", () => { if (document.hidden) petals.active = false; });
  })();

  // Ráfaga de pétalos (formulario)
  function burst(x, y) {
    if (reduced) return;
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:1600;pointer-events:none";
    const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    const ps = Array.from({ length: 34 }, () => {
      const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 380;
      return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 180, s: 6 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, fl: Math.random() * 6, c: PETAL_COLORS[(Math.random() * 5) | 0] };
    });
    const t0 = performance.now(); let last = t0;
    (function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const life = (now - t0) / 1600;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach((p) => {
        p.vy += 420 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.fl += 6 * dt;
        ctx.save(); ctx.globalAlpha = clamp(1.2 - life); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        drawPetal(ctx, p.s, p.c, Math.cos(p.fl) * 0.9 + 0.1); ctx.restore();
      });
      if (life < 1) requestAnimationFrame(loop); else c.remove();
    })(t0);
  }

  /* ---------- Hero: inclinación, foco, magnéticos ---------- */
  const tilt = { rx: 0, ry: 0, trx: 0, try: 0, sx: 0, sy: 0, tsx: 0, tsy: 0 };
  const spot = $("#spot");
  if (hero && fine && !reduced) {
    root.classList.add("has-cursor");
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tilt.tsx = e.clientX - r.left; tilt.tsy = e.clientY - r.top;
      if (arch) {
        const a = arch.getBoundingClientRect();
        tilt.try = clamp((e.clientX - (a.left + a.width / 2)) / (vw / 2), -1, 1) * 6;
        tilt.trx = clamp(-(e.clientY - (a.top + a.height / 2)) / (vh / 2), -1, 1) * 6;
      }
      cursorX = e.clientX / vw;
    });
    hero.addEventListener("pointerleave", () => { tilt.trx = 0; tilt.try = 0; });
  }
  $$("[data-magnetic]").forEach((b) => {
    if (!fine || reduced) return;
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", clamp((e.clientX - (r.left + r.width / 2)) / r.width * 16, -8, 8) + "px");
      b.style.setProperty("--my", clamp((e.clientY - (r.top + r.height / 2)) / r.height * 16, -8, 8) + "px");
    });
    b.addEventListener("pointerleave", () => { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
  });

  /* ---------- Cursor personalizado ---------- */
  const cur = { x: -100, y: -100, rx: -100, ry: -100 };
  const curEl = $(".cursor"), dotEl = $(".cursor__dot"), ringEl = $(".cursor__ring");
  if (curEl && fine && !reduced) {
    root.classList.add("has-cursor");
    addEventListener("pointermove", (e) => { cur.x = e.clientX; cur.y = e.clientY; }, { passive: true });
    document.addEventListener("pointerover", (e) => { curEl.classList.toggle("is-view", !!e.target.closest(".tile")); });
  }

  /* ---------- Detalle (hotspots + zoom de cámara) ---------- */
  let activeStep = -1;
  function setStep(i) {
    if (i === activeStep || !detZoom) return;
    activeStep = i;
    detSteps.forEach((s, k) => s.classList.toggle("is-on", k === i));
    hots.forEach((h, k) => h.classList.toggle("is-on", k === i));
    const h = hots[i];
    if (h) {
      detZoom.style.setProperty("--ox", h.style.left);
      detZoom.style.setProperty("--oy", h.style.top);
      detZoom.classList.add("is-zoom");
    }
  }
  hots.forEach((h, i) => h.addEventListener("click", () => { setStep(i); if (innerWidth >= 960) scrollToEl(detSteps[i]); }));

  /* ---------- Galería: lightbox FLIP ---------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCount = $("#lbCount"), lbCta = $("#lbCta");
  let lbList = [], lbIdx = 0;
  function lbSet(i, animate) {
    lbIdx = (i + lbList.length) % lbList.length;
    const t = lbList[lbIdx], im = $("img", t);
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt;
    lbCount.textContent = `${String(lbIdx + 1).padStart(2, "0")} / ${String(lbList.length).padStart(2, "0")}`;
    if (lbCta && WHATSAPP_NUMBER) { lbCta.href = waUrl(`${PREFIX}Quiero uno como este (foto ${lbIdx + 1} de la galería).`); lbCta.target = "_blank"; lbCta.rel = "noopener"; }
    else if (lbCta) lbCta.hidden = true;
    if (animate && !reduced && lbImg.animate) {
      const play = () => {
        const a = t.getBoundingClientRect(), b = lbImg.getBoundingClientRect();
        if (!b.width || !a.width) return;
        const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
        lbImg.animate([{ transform: `translate(${dx}px,${dy}px) scale(${a.width / b.width})`, borderRadius: "24px", opacity: 0.6 }, { transform: "none", borderRadius: "20px", opacity: 1 }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
      };
      (lbImg.decode ? lbImg.decode().catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(play));
    } else if (lbImg.animate && !reduced) {
      lbImg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
  }
  function lbOpen(tile) {
    if (!lb || typeof lb.showModal !== "function") return;
    lbList = $$(".tile").filter((t) => t.offsetParent !== null);
    lbIdx = Math.max(0, lbList.indexOf(tile));
    lb.showModal();
    if (lenis) lenis.stop();
    root.style.overflow = "hidden";
    lbSet(lbIdx, true);
  }
  function lbClose() { if (lb && lb.open) lb.close(); }
  if (lb) {
    $$(".tile").forEach((t) => t.addEventListener("click", () => lbOpen(t)));
    $("#lbClose").addEventListener("click", lbClose);
    $("#lbPrev").addEventListener("click", () => lbSet(lbIdx - 1, false));
    $("#lbNext").addEventListener("click", () => lbSet(lbIdx + 1, false));
    lb.addEventListener("close", () => { root.style.overflow = ""; if (lenis) lenis.start(); });
    lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
    addEventListener("keydown", (e) => {
      if (!lb.open) return;
      if (e.key === "ArrowLeft") lbSet(lbIdx - 1, false);
      if (e.key === "ArrowRight") lbSet(lbIdx + 1, false);
    });
    let sx = 0;
    lb.addEventListener("touchstart", (e) => { sx = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbSet(lbIdx + (dx < 0 ? 1 : -1), false); }, { passive: true });
  }

  /* ---------- Videos del taller ---------- */
  (function initVideos() {
    const phones = $$("[data-phone]");
    if (!phones.length) return;
    const vids = phones.map((p) => $("video", p));
    if ("IntersectionObserver" in window && !reduced) {
      const io = new IntersectionObserver((en) => {
        en.forEach((e) => { const v = $("video", e.target); if (!v) return; if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); });
      }, { threshold: 0.35 });
      phones.forEach((p) => io.observe(p));
    }
    phones.forEach((p, i) => {
      const v = vids[i];
      v.addEventListener("click", () => { if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause(); });
      v.addEventListener("error", () => { p.hidden = true; check(); });
    });
    function check() { if (phones.every((p) => p.hidden) && taller) taller.hidden = true; }
    setTimeout(() => { phones.forEach((p, i) => { if (vids[i].readyState === 0) p.hidden = true; }); check(); }, 4000);
  })();

  /* ---------- FAQ animado ---------- */
  $$(".qa").forEach((d) => {
    const s = $("summary", d);
    if (reduced) { d.addEventListener("toggle", () => d.classList.toggle("is-open", d.open)); return; }
    s.addEventListener("click", (e) => {
      e.preventDefault();
      if (d.open) {
        d.classList.remove("is-open");
        setTimeout(() => { if (!d.classList.contains("is-open")) d.open = false; }, 460);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("is-open")));
      }
    });
  });

  /* ---------- Sucursales: pines ---------- */
  const suc = $("#sucursales");
  $$(".scard").forEach((c) => {
    const k = c.dataset.pin;
    ["mouseenter", "focusin"].forEach((ev) => c.addEventListener(ev, () => suc.setAttribute("data-hover", k)));
    ["mouseleave", "focusout"].forEach((ev) => c.addEventListener(ev, () => suc.setAttribute("data-hover", "")));
  });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $("#form");
  if (form) {
    const btn = $("#formBtn"), note = $("#formNote");
    if (!WHATSAPP_NUMBER) { btn.hidden = true; if (note) note.textContent = "Por ahora escríbenos o llámanos al +52 55 7373 7110."; }
    const fields = { nombre: $("#f-nombre"), ocasion: $("#f-ocasion") };
    const msgs = { nombre: "Cuéntanos tu nombre para poder ayudarte.", ocasion: "Elige la ocasión para orientarte mejor." };
    const check = (k) => {
      const f = fields[k], ok = k === "nombre" ? f.value.trim().length >= 2 : !!f.value;
      const box = f.closest(".fld"), err = $("#e-" + k);
      box.classList.toggle("is-bad", !ok);
      f.setAttribute("aria-invalid", String(!ok));
      if (err) err.textContent = ok ? "" : msgs[k];
      return ok;
    };
    Object.keys(fields).forEach((k) => {
      fields[k].addEventListener("blur", () => check(k));
      fields[k].addEventListener("input", () => { if (fields[k].closest(".fld").classList.contains("is-bad")) check(k); });
      fields[k].addEventListener("change", () => { if (fields[k].closest(".fld").classList.contains("is-bad")) check(k); });
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const okN = check("nombre"), okO = check("ocasion");
      if (!okN || !okO) { (okN ? fields.ocasion : fields.nombre).focus(); return; }
      const fecha = $("#f-fecha").value;
      const fechaTxt = fecha ? fecha.split("-").reverse().join("/") : "sin fecha definida";
      const msg = `¡Hola, Florería Arco Santa Elena! Soy ${fields.nombre.value.trim()}. Busco un arreglo para: ${fields.ocasion.value}. Lo necesito para: ${fechaTxt}. Sucursal: ${$("#f-suc").value}. Mi idea: ${$("#f-msg").value.trim() || "aún lo estoy pensando"}. ¿Me ayudan, por favor?`;
      const r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2);
      const span = $("span", btn);
      const old = span.textContent;
      span.textContent = "¡Listo, abriendo WhatsApp!";
      const url = waUrl(msg);
      setTimeout(() => {
        const w = window.open(url, "_blank", "noopener");
        if (!w) location.href = url;
        setTimeout(() => { span.textContent = old; }, 4000);
      }, 650);
    });
  }

  /* ---------- Flotante de WhatsApp: burbuja ---------- */
  const bubble = $("#waBubble");
  if (bubble && WHATSAPP_NUMBER) {
    setTimeout(() => { bubble.classList.add("is-show"); setTimeout(() => bubble.classList.remove("is-show"), 6000); }, 5000);
  }

  /* ---------- Volver arriba ---------- */
  const toTop = $("#toTop");
  if (toTop) toTop.addEventListener("click", () => { if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });

  /* ---------- Bucle principal ---------- */
  const cache = new WeakMap();
  const setVar = (el, name, val) => {
    if (!el) return;
    const key = name;
    let m = cache.get(el); if (!m) { m = {}; cache.set(el, m); }
    const v = typeof val === "number" ? Math.round(val * 1000) / 1000 : val;
    if (m[key] === v) return;
    m[key] = v; el.style.setProperty(name, v);
  };
  const near = (r) => r.bottom > -vh && r.top < vh * 2;
  let lastY = scrollY, vs = 0, lastT = performance.now(), hideDir = 0;
  let eSm = 0;
  const cintaAnims = [];
  addEventListener("load", () => { cintaRows.forEach((r) => { const t = $(".cinta__track", r); if (t && t.getAnimations) cintaAnims.push(...t.getAnimations()); }); });

  function frame(now) {
    if (lenis) lenis.raf(now);
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const sy = window.scrollY;
    const dy = sy - lastY; lastY = sy;
    vs = lerp(vs, dy, 0.12);
    const docMax = Math.max(1, root.scrollHeight - vh);
    const sp = clamp(sy / docMax);

    // header + progreso + volver arriba
    if (hdr) {
      hdr.classList.toggle("is-solid", sy > 40);
      if (!document.body.classList.contains("menu-open")) {
        if (sy > 300 && dy > 2) hideDir = 1; else if (dy < -2 || sy <= 300) hideDir = 0;
        hdr.classList.toggle("is-hide", hideDir === 1);
      }
    }
    setVar(progress, "--scroll", sp);
    if (toTopRing) toTopRing.style.strokeDashoffset = String(1 - sp);

    // hero
    if (hero) {
      const hr = hero.getBoundingClientRect();
      if (hr.bottom > 0) {
        setVar(hero, "--hp", clamp(sy / (hero.offsetHeight * 0.8)));
        tilt.rx = lerp(tilt.rx, tilt.trx, 0.08); tilt.ry = lerp(tilt.ry, tilt.try, 0.08);
        if (archTilt) { setVar(archTilt, "--rx", tilt.rx.toFixed(2) + "deg"); setVar(archTilt, "--ry", tilt.ry.toFixed(2) + "deg"); }
        tilt.sx = lerp(tilt.sx, tilt.tsx, 0.12); tilt.sy = lerp(tilt.sy, tilt.tsy, 0.12);
        if (spot && fine) { setVar(spot, "--sx", tilt.sx.toFixed(1) + "px"); setVar(spot, "--sy", tilt.sy.toFixed(1) + "px"); }
        if (petals.active) petals.step(dt, vs);
      }
    }

    // cursor
    if (curEl && fine && !reduced) {
      cur.rx = lerp(cur.rx, cur.x, 0.18); cur.ry = lerp(cur.ry, cur.y, 0.18);
      dotEl.style.transform = `translate3d(${cur.x}px,${cur.y}px,0)`;
      ringEl.style.transform = `translate3d(${cur.rx}px,${cur.ry}px,0)`;
    }

    // cinta
    if (cinta && !reduced) {
      const rate = 1 + Math.min(5, Math.abs(vs) * 0.25);
      cintaAnims.forEach((a) => { try { a.playbackRate = rate; } catch (e) { /* noop */ } });
      const sk = clamp(vs * -0.15, -6, 6);
      cintaRows.forEach((r) => setVar(r, "--sk", sk.toFixed(2) + "deg"));
    }

    // portal
    if (portal && !reduced) {
      const r = portal.getBoundingClientRect();
      if (near(r)) {
        const total = Math.max(1, r.height - vh);
        const target = easeIO(clamp(-r.top / total));
        eSm = lerp(eSm, target, 0.18);
        if (Math.abs(eSm - target) < 0.0015) eSm = target;
        setVar(portal, "--e", eSm);
      }
    }

    // ocasiones
    if (occ) {
      const r = occ.getBoundingClientRect();
      if (occOn && near(r)) {
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        setVar(occ, "--p", p);
        const move = p * occLen;
        occCards.forEach((c) => {
          const cx = c.offsetLeft + c.offsetWidth / 2 - move;
          const d = (cx - vw / 2) / vw;
          const k = clamp(Math.abs(d) / 0.35);
          setVar(c, "--d", d); setVar(c, "--sc", 1 - 0.07 * k); setVar(c, "--op", 1 - 0.3 * k);
        });
        setVar(occBar, "--pp", Math.max(0.14, p));
        if (occCount) {
          const txt = `${String(Math.round(p * (occCards.length - 1)) + 1).padStart(2, "0")} / ${String(occCards.length).padStart(2, "0")}`;
          if (occCount.textContent !== txt) occCount.textContent = txt;
        }
      }
    }

    // detalle
    if (det && detSteps.length) {
      const r = det.getBoundingClientRect();
      if (near(r) && r.top < vh * 0.8) {
        const line = vw >= 960 ? vh * 0.5 : vh * 0.66;
        let pick = -1;
        detSteps.forEach((s, i) => { const b = s.getBoundingClientRect(); if (b.top <= line && b.bottom >= line) pick = i; });
        if (pick >= 0) setStep(pick);
        else if (r.top > vh * 0.7 && activeStep >= 0 && detZoom) { activeStep = -1; detZoom.classList.remove("is-zoom"); detSteps.forEach((s) => s.classList.remove("is-on")); hots.forEach((h) => h.classList.remove("is-on")); }
      }
    }

    // proceso
    if (proc && !reduced) {
      const r = proc.getBoundingClientRect();
      if (near(r)) setVar(proc, "--b", clamp((vh * 0.6 - r.top) / Math.max(1, r.height - vh * 0.2)));
    }

    // galería
    if (galCols && !reduced) {
      const r = galCols.getBoundingClientRect();
      if (near(r)) {
        const off = r.top + r.height / 2 - vh / 2;
        cols.forEach((c) => {
          const k = c.dataset.col === "a" ? 0.09 : c.dataset.col === "b" ? -0.09 : 0.05;
          setVar(c, "--py", clamp(off * k, -150, 150).toFixed(1) + "px");
        });
      }
    }

    // promesas apiladas
    if (prom && !reduced) {
      const r = prom.getBoundingClientRect();
      if (near(r)) {
        pcards.forEach((c, i) => {
          if (i >= pcards.length - 1) return;
          const nr = pcards[i + 1].getBoundingClientRect();
          const stick = 88 + (i + 1) * 22;
          setVar(c, "--s", clamp((vh * 0.85 - nr.top) / Math.max(1, vh * 0.85 - stick)));
        });
        if (promWord) setVar(promWord, "--pw", ((vh - r.top) * -0.3).toFixed(1) + "px");
      }
    }

    // taller: inclinación 3D
    if (phonesBox && !reduced) {
      const r = phonesBox.getBoundingClientRect();
      if (near(r)) setVar(phonesBox, "--tl", clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1).toFixed(3));
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener("resize", () => { vh = innerHeight; vw = innerWidth; });
})();
