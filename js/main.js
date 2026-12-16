/* =========================================================
   Invitación Mis XV · Tiffany Mariana
   ========================================================= */
(() => {
  "use strict";

  /* Al refrescar, empezar siempre desde arriba (el navegador no
     restaura la posición anterior) */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const toTop = () => window.scrollTo(0, 0);
  toTop();
  window.addEventListener("load", toTop);
  window.addEventListener("pageshow", (e) => { if (e.persisted) toTop(); });

  const EVENT_DATE = new Date(2027, 2, 21, 17, 0, 0); // 21 marzo 2027, 5:00 PM (hora local)
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Reproductor ---------------- */
  const audio  = document.getElementById("audio");
  const player = document.getElementById("player");
  const playBtn = document.getElementById("playBtn");
  const seek   = document.getElementById("seek");
  const tCur   = document.getElementById("tCur");
  const tLeft  = document.getElementById("tLeft");
  const intro  = document.getElementById("intro");
  const introBtn = document.getElementById("introBtn");
  let seeking = false;

  audio.volume = 0.8;

  const fmt = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60);
    const ss = Math.floor(s % 60);
    return String(m).padStart(2, "0") + ":" + String(ss).padStart(2, "0");
  };

  function renderTime() {
    const d = audio.duration || 0;
    const c = audio.currentTime || 0;
    if (!seeking) seek.value = d ? Math.round((c / d) * 1000) : 0;
    seek.style.setProperty("--p", (seek.value / 10) + "%");
    tCur.textContent = fmt(c);
    tLeft.textContent = "-" + fmt(d - c);
  }

  function setPlayingUI(on) {
    player.classList.toggle("is-playing", on);
    playBtn.setAttribute("aria-label", on ? "Pausar" : "Reproducir");
  }

  audio.addEventListener("play", () => setPlayingUI(true));
  audio.addEventListener("pause", () => setPlayingUI(false));
  audio.addEventListener("timeupdate", renderTime);
  audio.addEventListener("loadedmetadata", renderTime);

  playBtn.addEventListener("click", () => {
    userStarted = true;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });

  seek.addEventListener("input", () => {
    seeking = true;
    const d = audio.duration || 0;
    seek.style.setProperty("--p", (seek.value / 10) + "%");
    tCur.textContent = fmt((seek.value / 1000) * d);
    tLeft.textContent = "-" + fmt(d - (seek.value / 1000) * d);
  });
  seek.addEventListener("change", () => {
    const d = audio.duration || 0;
    if (d) audio.currentTime = (seek.value / 1000) * d;
    seeking = false;
  });

  /* Autoplay: se intenta al cargar. Si el navegador lo bloquea (lo normal en
     celulares), aparece la pantalla de entrada y la música empieza con el
     primer toque en cualquier parte. */
  let userStarted = false;

  /* Entrada: la portada se abre como un portal de luz dorada desde el
     botón; la invitación aparece detrás con un leve acercamiento */
  function openInvitation() {
    if (intro.hidden) { startReveals(); return; }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const b = introBtn.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const W = innerWidth, H = innerHeight;
    const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 40;

    intro.style.setProperty("--cx", cx + "px");
    intro.style.setProperty("--cy", cy + "px");
    intro.classList.add("is-opening");
    document.body.classList.add("is-entering");

    // Anillo de luz que se expande
    const ring = document.createElement("div");
    ring.className = "portal-ring";
    ring.style.left = cx + "px";
    ring.style.top = cy + "px";
    ring.style.setProperty("--size", maxR * 2 + "px");
    document.body.appendChild(ring);
    // Destello central
    const flash = document.createElement("div");
    flash.className = "portal-flash";
    flash.style.left = cx + "px";
    flash.style.top = cy + "px";
    document.body.appendChild(flash);

    sparkleBurst(cx, cy, 70);
    setTimeout(() => sparkleBurst(cx, cy, 40), 300);

    const dur = reduce ? 10 : 1300, delay = reduce ? 0 : 250;
    const t0 = performance.now() + delay;
    const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    (function step(now) {
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      intro.style.setProperty("--r", (ease(t) * maxR).toFixed(1) + "px");
      if (t < 1) requestAnimationFrame(step);
      else {
        intro.hidden = true;
        intro.classList.remove("is-opening");
        ring.remove();
        flash.remove();
        document.body.classList.remove("is-entering");
      }
    })(performance.now());

    setTimeout(startReveals, reduce ? 0 : 900);
  }

  function tryPlay() {
    return audio.play().then(() => true).catch(() => false);
  }

  function firstGesture(e) {
    if (e && e.target && player.contains(e.target)) { removeGestureListeners(); openInvitation(); return; }
    removeGestureListeners();
    if (!userStarted && audio.paused) tryPlay();
    openInvitation();
  }
  const gestureEvents = ["pointerdown", "touchend", "keydown", "click"];
  function removeGestureListeners() {
    gestureEvents.forEach((ev) => document.removeEventListener(ev, firstGesture, true));
  }

  tryPlay().then((ok) => {
    if (ok) {
      openInvitation();
    } else {
      intro.hidden = false;
      gestureEvents.forEach((ev) => document.addEventListener(ev, firstGesture, { capture: true, once: false }));
    }
  });
  introBtn.addEventListener("click", firstGesture);

  // Pausar si la pestaña queda oculta y reanudar al volver
  let wasPlaying = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { wasPlaying = !audio.paused; audio.pause(); }
    else if (wasPlaying) audio.play().catch(() => {});
  });

  /* ---------------- Agendar (Google Calendar / .ics) ---------------- */
  let sparkleBurst = () => {};
  const EVENT = {
    title: "Mis XV · Tiffany Mariana",
    details: "¡Te esperamos para celebrar a Tiffany Mariana! " + location.href.split("#")[0],
    location: "Arepas y Parrilla, La Calera, Vía Sopó Km 3,5",
    start: "20270321T170000",
  };
  const gcalUrl = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + "&text=" + encodeURIComponent(EVENT.title)
    + "&dates=" + EVENT.start + "/" + EVENT.start
    + "&details=" + encodeURIComponent(EVENT.details)
    + (EVENT.location ? "&location=" + encodeURIComponent(EVENT.location) : "");
  document.getElementById("gcalLink").href = gcalUrl;

  document.getElementById("icsBtn").addEventListener("click", () => {
    const esc = (t) => t.replace(/([,;\\])/g, "\\$1");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitacion//Tiffany Mariana//ES",
      "BEGIN:VEVENT",
      "UID:tiffany-mariana-20270321@invitacion",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART:" + EVENT.start,
      "SUMMARY:" + esc(EVENT.title),
      "DESCRIPTION:" + esc(EVENT.details),
      EVENT.location ? "LOCATION:" + esc(EVENT.location) : "",
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Mañana es la fiesta de Tiffany", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].filter(Boolean).join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "Tiffany-Mariana-XV.ics" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  const modal = document.getElementById("eventModal");
  let lastFocus = null;
  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    modal.querySelector(".modal__close").focus();
  }
  function closeModal() {
    modal.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  modal.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  document.querySelectorAll("[data-open-event]").forEach((b) => b.addEventListener("click", openModal));

  /* ---------------- Silueta mágica ---------------- */
  const sil = document.getElementById("silhouette");
  const silPath = sil.querySelector(".spark-base");
  sil.addEventListener("click", (e) => {
    const halo = document.getElementById("halo");
    [sil, halo].forEach((el) => { el.classList.remove("is-magic"); void el.offsetWidth; el.classList.add("is-magic"); });
    clearTimeout(sil._t); sil._t = setTimeout(() => { sil.classList.remove("is-magic"); halo.classList.remove("is-magic"); }, 1700);
    // destellos desde todo el contorno
    const svg = sil.querySelector("svg");
    const r = svg.getBoundingClientRect();
    const sx = r.width / 1057, sy = r.height / 2000;
    const len = silPath.getTotalLength();
    for (let i = 0; i < 26; i++) {
      const pt = silPath.getPointAtLength((len * i) / 26 + Math.random() * 20);
      setTimeout(() => sparkleBurst(r.left + pt.x * sx, r.top + pt.y * sy, 5), i * 25);
    }
    document.getElementById("tapHint").classList.add("is-hidden");
  });

  /* ---------------- Colores reservados ---------------- */
  const tip = document.getElementById("swatchTip");
  document.querySelectorAll(".swatch").forEach((sw) => sw.addEventListener("click", () => {
    document.querySelectorAll(".swatch").forEach((o) => o.classList.toggle("is-active", o === sw));
    tip.textContent = sw.dataset.name + ": color reservado para la quinceañera 💖";
  }));

  /* ---------------- Galería giratoria ---------------- */
  (() => {
    const gal = document.getElementById("gallery");
    const slides = [...gal.querySelectorAll(".gallery__slide")];
    const dotsBox = document.getElementById("galleryDots");
    const n = slides.length;
    let cur = 0, timer = null;
    const dots = slides.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Foto " + (i + 1));
      b.addEventListener("click", () => { go(i); restart(); });
      dotsBox.appendChild(b);
      return b;
    });
    function render() {
      slides.forEach((sl, i) => {
        let d = (i - cur + n) % n;
        if (d > n / 2) d -= n;               // -1, 0, 1, 2
        sl.dataset.pos = String(d);
        sl.classList.toggle("is-active", d === 0);
        sl.setAttribute("aria-hidden", d === 0 ? "false" : "true");
      });
      dots.forEach((b, i) => b.setAttribute("aria-selected", i === cur ? "true" : "false"));
    }
    function go(i) { cur = (i + n) % n; render(); }
    function restart() { clearInterval(timer); timer = setInterval(() => go(cur + 1), 3800); }
    gal.querySelector(".gallery__nav--prev").addEventListener("click", () => { go(cur - 1); restart(); });
    gal.querySelector(".gallery__nav--next").addEventListener("click", () => { go(cur + 1); restart(); });

    // deslizar con el dedo
    let x0 = null, moved = false;
    gal.addEventListener("pointerdown", (e) => { x0 = e.clientX; moved = false; });
    gal.addEventListener("pointermove", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 10) moved = true; });
    gal.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
    });

    // tocar una foto: si es la del centro se amplía, si es lateral gira hacia ella
    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightboxImg");
    slides.forEach((sl, i) => sl.addEventListener("click", () => {
      if (moved) return;
      if (sl.dataset.pos === "0") {
        lbImg.src = sl.querySelector("img").src;
        lbImg.alt = sl.querySelector("img").alt;
        lb.hidden = false;
        clearInterval(timer);
      } else { go(i); restart(); }
    }));
    const closeLb = () => { lb.hidden = true; restart(); };
    lb.addEventListener("click", closeLb);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

    // solo gira cuando está en pantalla
    render();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { if (e.isIntersecting) restart(); else clearInterval(timer); })
        .observe(gal);
    } else restart();
  })();

  /* ---------------- Ubicación de la recepción ---------------- */
  // Si tienes el enlace exacto de Google Maps o las coordenadas, ponlas aquí:
  const VENUE = {
    query: "Arepas y Parrilla, La Calera, Cundinamarca, Colombia",
    cid: "6307297844416730443",   // lugar exacto en Google Maps (del enlace compartido)
    lat: null,   // ej. 4.7412
    lng: null,   // ej. -73.9601
  };
  const q = encodeURIComponent(VENUE.query);
  const hasLL = VENUE.lat != null && VENUE.lng != null;
  const ll = hasLL ? VENUE.lat + "," + VENUE.lng : "";
  const MAPS = {
    google: VENUE.cid
      ? "https://www.google.com/maps?cid=" + VENUE.cid
      : "https://www.google.com/maps/search/?api=1&query=" + (hasLL ? ll : q),
    waze:   "https://waze.com/ul?" + (hasLL ? "ll=" + ll : "q=" + q) + "&navigate=yes",
    apple:  "https://maps.apple.com/?" + (hasLL ? "daddr=" + ll : "daddr=" + q),
  };
  document.getElementById("mapFrame").src =
    "https://maps.google.com/maps?q=" + (hasLL ? ll : q) + "&z=15&output=embed";
  document.getElementById("gmapsBtn").href = MAPS.google;
  document.getElementById("wazeBtn").href = MAPS.waze;
  document.querySelectorAll("[data-maps]").forEach((a) => { a.href = MAPS[a.dataset.maps]; });

  const mapsModal = document.getElementById("mapsModal");
  document.querySelectorAll("[data-open-maps]").forEach((b) => b.addEventListener("click", () => {
    mapsModal.hidden = false;
    mapsModal.querySelector(".modal__close").focus();
  }));
  mapsModal.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => { mapsModal.hidden = true; }));
  mapsModal.querySelectorAll("[data-maps]").forEach((a) => a.addEventListener("click", () => { mapsModal.hidden = true; }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") mapsModal.hidden = true; });

  /* ---------------- Calendario ---------------- */
  const grid = document.getElementById("calGrid");
  ["L", "M", "M", "J", "V", "S", "D"].forEach((d) => {
    const el = document.createElement("span");
    el.className = "dow";
    el.textContent = d;
    grid.appendChild(el);
  });
  const year = EVENT_DATE.getFullYear(), month = EVENT_DATE.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // lunes = 0
  const days = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < offset; i++) grid.appendChild(document.createElement("span"));
  for (let d = 1; d <= days; d++) {
    const el = document.createElement("span");
    const isEvent = d === EVENT_DATE.getDate();
    el.className = "day" + (isEvent ? " is-event" : "");
    el.textContent = d;
    el.setAttribute("role", "button");
    el.tabIndex = isEvent ? 0 : -1;
    if (isEvent) el.setAttribute("aria-label", "21 de marzo: ver evento y agendar");
    el.addEventListener("click", (ev) => {
      el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
      const r = el.getBoundingClientRect();
      sparkleBurst(r.left + r.width / 2, r.top + r.height / 2, isEvent ? 40 : 10);
      if (isEvent) setTimeout(openModal, 350);
    });
    if (isEvent) el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(); } });
    grid.appendChild(el);
  }

  /* ---------------- Cuenta regresiva ---------------- */
  const cd = {
    d: document.getElementById("cdD"),
    h: document.getElementById("cdH"),
    m: document.getElementById("cdM"),
    s: document.getElementById("cdS"),
  };
  function setNum(el, v) {
    const s = String(v).padStart(2, "0");
    if (el.textContent !== s) el.textContent = s;
  }
  function updateCountdown() {
    let diff = Math.max(0, EVENT_DATE - new Date());
    const D = Math.floor(diff / 86400000); diff -= D * 86400000;
    const H = Math.floor(diff / 3600000);  diff -= H * 3600000;
    const M = Math.floor(diff / 60000);    diff -= M * 60000;
    const S = Math.floor(diff / 1000);
    setNum(cd.d, D); setNum(cd.h, H); setNum(cd.m, M); setNum(cd.s, S);
    const mc = document.getElementById("modalCount");
    if (mc) mc.textContent = (D + H + M + S) > 0
      ? `Faltan ${D} días, ${H} h, ${M} min y ${S} s`
      : "¡Hoy es el gran día!";
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------- Aparición al hacer scroll ---------------- */
  let revealsStarted = false;
  /* Señal de "desliza hacia abajo": aparece tras la entrada del logo
     y se va en cuanto la persona baja un poco */
  function showScrollHint() {
    const sh = document.getElementById("scrollHint");
    if (!sh || window.scrollY > 60) return;
    const hide = () => {
      if (window.scrollY > 60) {
        sh.classList.remove("is-on");
        window.removeEventListener("scroll", hide);
      }
    };
    setTimeout(() => {
      if (window.scrollY > 60) return;
      sh.classList.add("is-on");
      window.addEventListener("scroll", hide, { passive: true });
    }, 1800);
  }

  function startReveals() {
    if (revealsStarted) return;
    revealsStarted = true;
    showScrollHint();
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          if (e.target.classList.contains("title")) {
            // lluvia de destellos alrededor del logo al aparecer
            const r = e.target.getBoundingClientRect();
            setTimeout(() => sparkleBurst(r.left + r.width / 2, r.top + r.height * .45, 36), 250);
          }
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
    items.forEach((el) => io.observe(el));
  }

  /* ---------------- Rendimiento: pausar animaciones fuera de pantalla ---------------- */
  if ("IntersectionObserver" in window) {
    const pauseIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("anim-paused", !e.isIntersecting));
    }, { rootMargin: "150px 0px" });
    document.querySelectorAll(
      ".shine, .gold-png, .mist, .rays, .calendar, .gcal-btn, .silhouette, .silhouette-halo, .tap-hint, .map, .divider, .envelopes, .gallery__slide"
    ).forEach((el) => pauseIO.observe(el));
  }

  /* ---------------- Magia: luciérnagas, destellos y polvo dorado ---------------- */
  const canvas = document.getElementById("magic");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  const flies = [], stars = [], dust = [], bursts = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  let rzT;
  window.addEventListener("resize", () => { clearTimeout(rzT); rzT = setTimeout(resize, 150); });

  const rand = (a, b) => a + Math.random() * (b - a);

  // Sprite de brillo pre-renderizado (más eficiente que gradientes por cuadro)
  function glowSprite(color, size) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grd.addColorStop(0, "rgba(255,255,240,1)");
    grd.addColorStop(0.12, color.replace("A", "0.95"));
    grd.addColorStop(0.35, color.replace("A", "0.35"));
    grd.addColorStop(1, color.replace("A", "0"));
    g.fillStyle = grd;
    g.fillRect(0, 0, size, size);
    return c;
  }
  const spriteFly  = glowSprite("rgba(214,255,120,A)", 64);
  const spriteGold = glowSprite("rgba(255,214,120,A)", 64);
  const spriteBlue = glowSprite("rgba(160,230,255,A)", 64);

  const area = () => W * H;
  const nFlies = Math.round(Math.min(34, Math.max(16, area() / 16000)));
  for (let i = 0; i < nFlies; i++) {
    flies.push({
      x: rand(0, W), y: rand(0, H),
      vx: rand(-.2, .2), vy: rand(-.2, .2),
      a: rand(0, Math.PI * 2),          // dirección de vuelo
      size: rand(10, 22),
      phase: rand(0, Math.PI * 2),
      speed: rand(.4, 1.1),             // velocidad de parpadeo
      off: 0,                           // tiempo apagada
      sprite: Math.random() < .78 ? spriteFly : spriteGold,
    });
  }
  for (let i = 0; i < 28; i++) {
    stars.push({ x: rand(0, W), y: rand(0, H), r: rand(.6, 1.8), phase: rand(0, 6.28), sp: rand(1, 3) });
  }
  for (let i = 0; i < 18; i++) {
    dust.push({ x: rand(0, W), y: rand(-H, H), vy: rand(.15, .45), sway: rand(0, 6.28), size: rand(3, 7) });
  }

  // Ráfaga de destellos al tocar la pantalla
  sparkleBurst = (x, y, n = 16) => {
    for (let i = 0; i < n; i++) {
      const ang = rand(0, Math.PI * 2), sp = rand(.6, n > 20 ? 4.5 : 3);
      bursts.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - .6,
        life: 1, size: rand(6, 16), sprite: Math.random() < .5 ? spriteGold : spriteBlue,
      });
    }
  };
  window.addEventListener("pointerdown", (e) => sparkleBurst(e.clientX, e.clientY), { passive: true });

  function drawStar(x, y, r, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#fffbe6";
    ctx.beginPath();
    ctx.moveTo(x, y - r * 4); ctx.lineTo(x + r * .6, y - r * .6);
    ctx.lineTo(x + r * 4, y); ctx.lineTo(x + r * .6, y + r * .6);
    ctx.lineTo(x, y + r * 4); ctx.lineTo(x - r * .6, y + r * .6);
    ctx.lineTo(x - r * 4, y); ctx.lineTo(x - r * .6, y - r * .6);
    ctx.closePath(); ctx.fill();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(50, now - last) / 16.67;
    last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";

    // Luciérnagas: vuelo errante + se prenden y se apagan
    for (const f of flies) {
      f.a += rand(-.12, .12) * dt;
      f.vx += Math.cos(f.a) * .02 * dt;
      f.vy += Math.sin(f.a) * .02 * dt - .002 * dt;
      f.vx *= .985; f.vy *= .985;
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.x < -30) f.x = W + 30; if (f.x > W + 30) f.x = -30;
      if (f.y < -30) f.y = H + 30; if (f.y > H + 30) f.y = -30;

      let b;
      if (f.off > 0) { f.off -= dt / 60; b = 0; }
      else {
        f.phase += .03 * f.speed * dt;
        b = Math.max(0, Math.sin(f.phase));
        b = b * b * b;                         // pulso suave y luego apagado
        if (f.phase > Math.PI * 2) {           // terminó un ciclo
          f.phase -= Math.PI * 2;
          if (Math.random() < .35) f.off = rand(.5, 3); // a veces se queda apagada un rato
        }
      }
      if (b < .02) continue;
      const s = f.size * (.7 + b * .6);
      ctx.globalAlpha = b;
      ctx.drawImage(f.sprite, f.x - s / 2, f.y - s / 2, s, s);
    }

    // Destellos de estrella que titilan
    for (const s of stars) {
      const a = Math.max(0, Math.sin(t * s.sp + s.phase));
      if (a > .55) drawStar(s.x, s.y, s.r, (a - .55) * 1.8);
      if (a < .02 && Math.random() < .02) { s.x = rand(0, W); s.y = rand(0, H); }
    }

    // Polvo dorado que cae lentamente
    for (const d of dust) {
      d.y += d.vy * dt;
      d.sway += .02 * dt;
      const x = d.x + Math.sin(d.sway) * 12;
      if (d.y > H + 20) { d.y = -20; d.x = rand(0, W); }
      ctx.globalAlpha = .35 + Math.sin(d.sway * 2) * .25;
      ctx.drawImage(spriteGold, x - d.size / 2, d.y - d.size / 2, d.size, d.size);
    }

    // Ráfagas al tocar
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .03 * dt; p.vx *= .98;
      p.life -= .018 * dt;
      if (p.life <= 0) { bursts.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      const s = p.size * p.life;
      ctx.drawImage(p.sprite, p.x - s / 2, p.y - s / 2, s, s);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    requestAnimationFrame(frame);
  }
  if (!reduceMotion) requestAnimationFrame(frame);
})();
