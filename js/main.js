(function () {
  const C = window.CONTENT;
  const $ = id => document.getElementById(id);
  const KEY = "chika_";

  /* ---------- Text from content.js ---------- */
  $("top-name").textContent = `${C.name}'s Day`;
  $("top-date").textContent = C.dateText;
  $("foot-date").textContent = C.dateText;
  $("hero-name").textContent = C.name;
  $("hero-nick").textContent = C.nickname;
  $("vt-left").textContent = C.nickname;
  $("vt-right").textContent = `Happy Birthday · ${C.name}`;
  $("hero-thanks").textContent = `“ ${C.thankYou} ”`;
  $("gate-question").textContent = C.passwordQuestion;
  $("party-title").textContent = `Make a wish, ${C.name}…`;
  $("after-title").textContent = `Happy Birthday, ${C.name}!`;
  $("gb-sub").textContent = `Leave a few loving words for ${C.name}`;

  /* ---------- Password gate ---------- */
  const gate = $("gate");
  function unlock() {
    gate.classList.add("open");
    document.body.classList.remove("locked");
    try { sessionStorage.setItem(KEY + "ok", "1"); } catch (e) {}
  }
  let ok = false;
  try { ok = sessionStorage.getItem(KEY + "ok") === "1"; } catch (e) {}
  if (ok) { gate.style.display = "none"; document.body.classList.remove("locked"); }
  let tries = 0;
  $("gate-form").addEventListener("submit", e => {
    e.preventDefault();
    const val = $("gate-input").value.trim();
    if (val === String(C.password).trim()) {
      $("gate-msg").style.color = "#8e5f34";
      $("gate-msg").textContent = "Welcome, birthday girl 🐾";
      setTimeout(unlock, 700);
    } else {
      tries++;
      const card = gate.querySelector(".gate-card");
      card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
      $("gate-msg").textContent = tries < 3
        ? "Hmm, not quite… try again 🙂"
        : "Think back to the first time we all met here 🇳🇱";
      $("gate-input").select();
    }
  });

  /* ---------- Falling ginkgo leaves ---------- */
  function leaves(box, count, minS, maxS) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "leaf";
      const s = minS + Math.random() * (maxS - minS);
      const dur = 9 + Math.random() * 8;
      el.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s * 1.15}px;` +
        `animation-duration:${dur}s;animation-delay:${-Math.random() * dur}s;` +
        `--sway:${(Math.random() * 60 - 30).toFixed(0)}px;--spin:${(Math.random() > .5 ? 1 : -1) * (200 + Math.random() * 300)}deg;` +
        `color:${["#f2b705", "#f6c945", "#e9a92a", "#f7d56b"][i % 4]}`;
      el.innerHTML = '<svg viewBox="0 0 24 28"><use href="#ginkgo"/></svg>';
      box.appendChild(el);
    }
  }
  leaves($("leaves"), 14, 14, 26);
  leaves($("win-leaves"), 7, 9, 15);

  /* ---------- Cat face of photos ---------- */
  const mask = [
    ".X.......X.",
    ".XX.....XX.",
    ".XXXXXXXXX.",
    "XXXXXXXXXXX",
    "XXXXXXXXXXX",
    "XXXXXXXXXXX",
    "XXXXXXXXXXX",
    ".XXXXXXXXX.",
    "..XXXXXXX.."
  ];
  const bigs = [[2, 3], [7, 3], [3, 5], [6, 5]]; // 2 eyes + 2 cheeks (col,row of top-left)
  const NOSE = "5,5";
  const shapes = { // little touches so it reads as a cat head
    "1,0": "ear-l", "2,1": "ear-l", "9,0": "ear-r", "8,1": "ear-r",
    "1,2": "rtl", "9,2": "rtr", "0,3": "rtl", "10,3": "rtr",
    "0,6": "rbl", "10,6": "rbr", "1,7": "rbl", "9,7": "rbr", "2,8": "rbl", "8,8": "rbr"
  };
  const used = new Set([NOSE]);
  const tiles = [];
  bigs.forEach(([c, r]) => {
    tiles.push({ c, r, s: 2 });
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([dc, dr]) => used.add(`${c + dc},${r + dr}`));
  });
  mask.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === "X" && !used.has(`${c},${r}`)) tiles.push({ c, r, s: 1 });
  }));
  const heart = $("heart");
  tiles.forEach(t => {
    const el = document.createElement("div");
    el.className = "tile " + (shapes[`${t.c},${t.r}`] || "");
    el.style.gridColumn = `${t.c + 1} / span ${t.s}`;
    el.style.gridRow = `${t.r + 1} / span ${t.s}`;
    el.style.transitionDelay = `${(t.r * 11 + t.c) * 14}ms`;
    t.el = el;
    heart.appendChild(el);
  });
  const nose = document.createElement("div");
  nose.className = "tile nose";
  nose.style.gridColumn = "6"; nose.style.gridRow = "6";
  nose.style.transitionDelay = "800ms";
  nose.innerHTML = '<svg viewBox="0 0 40 40"><path d="M12 13 H28 L20 22 Z" fill="#e07a6f" stroke="#2b241d" stroke-width="2" stroke-linejoin="round"/><path d="M20 22 V25 Q15 31 10 26 M20 25 Q25 31 30 26" fill="none" stroke="#2b241d" stroke-width="2.2" stroke-linecap="round"/></svg>';
  heart.appendChild(nose);

  async function listPhotos() {
    try {
      const res = await fetch(`https://api.github.com/repos/${C.repo}/contents/photos`);
      if (!res.ok) throw new Error(res.status);
      const files = await res.json();
      const imgs = files.filter(f => f.type === "file" && /\.(jpe?g|png|webp|gif|avif)$/i.test(f.name)).map(f => "photos/" + f.name);
      if (imgs.length) return imgs;
    } catch (e) { /* fall back to the list in content.js */ }
    return C.photos || [];
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function setPhoto(tile, src) {
    let img = tile.el.querySelector("img");
    if (!img) { img = document.createElement("img"); img.loading = "lazy"; img.alt = ""; tile.el.appendChild(img); }
    img.style.opacity = 0;
    img.onload = () => { img.style.opacity = 1; };
    img.src = src;
    tile.el.classList.add("has");
    tile.src = src;
  }
  let allPhotos = [];
  listPhotos().then(photos => {
    const featured = (C.featuredPhotos || []).filter(Boolean);
    allPhotos = featured.concat(photos.filter(p => !featured.includes(p)));
    const bigTiles = tiles.filter(t => t.s === 2);
    const smallTiles = shuffle(tiles.filter(t => t.s === 1));
    bigTiles.forEach((t, i) => { if (featured[i]) setPhoto(t, featured[i]); });
    const freeBig = bigTiles.filter(t => !t.src);
    // Few photos? Let the featured ones also fill the small tiles, so it isn't the same 4 pictures repeated
    const rest = photos.filter(p => !featured.includes(p));
    const pool = shuffle(rest.length >= 12 ? rest : photos.slice());
    const order = freeBig.concat(smallTiles);
    order.forEach((t, i) => { if (pool.length) setPhoto(t, pool[i % pool.length]); });
    const extra = pool.slice(order.length);
    if (extra.length) {
      setInterval(() => {
        const t = order[Math.floor(Math.random() * order.length)];
        const next = extra.shift(); extra.push(t.src); setPhoto(t, next);
      }, 3500);
    }
  });
  new IntersectionObserver((en, ob) => {
    if (en[0].isIntersecting) { heart.classList.add("show"); ob.disconnect(); }
  }, { threshold: .2 }).observe(heart);

  /* ---------- Photo viewer (prev / next / close) ---------- */
  const lb = $("lightbox"), lbImg = $("lb-img");
  let lbIndex = 0;
  function showPhoto(i) {
    const n = allPhotos.length;
    if (!n) return;
    lbIndex = (i + n) % n;
    lbImg.src = allPhotos[lbIndex];
    $("lb-count").textContent = `${lbIndex + 1} / ${n}`;
  }
  function openViewer(src) {
    const i = allPhotos.findIndex(p => src.endsWith(p));
    showPhoto(i < 0 ? 0 : i);
    lb.classList.add("on");
    document.body.style.overflow = "hidden";
  }
  function closeViewer() {
    lb.classList.remove("on");
    document.body.style.overflow = "";
  }
  heart.addEventListener("click", e => {
    if (e.target.tagName === "IMG") openViewer(e.target.src);
  });
  $("lb-prev").addEventListener("click", e => { e.stopPropagation(); showPhoto(lbIndex - 1); });
  $("lb-next").addEventListener("click", e => { e.stopPropagation(); showPhoto(lbIndex + 1); });
  $("lb-close").addEventListener("click", e => { e.stopPropagation(); closeViewer(); });
  lbImg.addEventListener("click", e => e.stopPropagation());
  lb.addEventListener("click", closeViewer);
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "ArrowLeft") showPhoto(lbIndex - 1);
    if (e.key === "ArrowRight") showPhoto(lbIndex + 1);
    if (e.key === "Escape") closeViewer();
  });
  let touchX = null;
  lb.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Cake & cat candles ---------- */
  const party = $("party");
  const cats = [
    { x: 70, fill: "#fffbf1", eye: "#2b241d", stroke: "#2b241d" },
    { x: 100, fill: "#f6c945", eye: "#2b241d", stroke: "#2b241d" },
    { x: 130, fill: "#3a302a", eye: "#f6c945", stroke: "#000" }
  ];
  const BASE = 86, SC = 1.15, TOP = BASE - 39 * SC; // wick tip
  const catBody = "M-11 0 C-13 -9 -11 -17 -7 -21 C-9 -24 -10 -27 -9 -30 L-9 -38 L-3 -33 C-1 -33.6 1 -33.6 3 -33 L9 -38 L9 -30 C10 -27 9 -24 7 -21 C11 -17 13 -9 11 0 Z";
  $("candles").innerHTML = cats.map(c => `
    <g>
      <g transform="translate(${c.x} ${BASE}) scale(${SC})">
        <path d="M10 -3 C17 -3 18 -11 14 -15" fill="none" stroke="${c.stroke}" stroke-width="5" stroke-linecap="round"/>
        <path d="M10 -3 C17 -3 18 -11 14 -15" fill="none" stroke="${c.fill}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="${catBody}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M-7 -35 L-7 -31 L-4 -32.5 Z M7 -35 L7 -31 L4 -32.5 Z" fill="#f4a3a0" opacity=".85"/>
        <ellipse cx="-3.6" cy="-27" rx="1.4" ry="1.8" fill="${c.eye}"/><ellipse cx="3.6" cy="-27" rx="1.4" ry="1.8" fill="${c.eye}"/>
        <path d="M-1.2 -24.6 H1.2 L0 -23.2 Z" fill="#e07a6f"/>
        <path d="M-5 -16 Q0 -13 5 -16" fill="none" stroke="#c9412f" stroke-width="1.6"/>
        <line x1="0" y1="-33.4" x2="0" y2="-39" stroke="#333" stroke-width="1.2"/>
      </g>
      <circle class="halo" cx="${c.x}" cy="${TOP - 14}" r="17" fill="url(#halo)" opacity="0"/>
      <g class="fwrap" data-x="${c.x}" data-y="${TOP}" transform="translate(${c.x} ${TOP})"><path class="flame unlit" d="M0 0 C7 -6 8 -16 0 -28 C-8 -16 -7 -6 0 0 Z" fill="url(#fl)"/></g>
      <circle class="smoke" cx="${c.x}" cy="${TOP - 8}" r="5" fill="#9a8f80" style="transform-box:fill-box;transform-origin:center"/>
    </g>`).join("");
  const flames = [...document.querySelectorAll(".flame")];
  const halos = [...document.querySelectorAll(".halo")];
  const smokes = [...document.querySelectorAll(".smoke")];
  let lit = flames.length;
  let finished = false, candlesOn = false;

  function lightCandles() {
    if (candlesOn) return;
    candlesOn = true;
    flames.forEach((f, i) => setTimeout(() => {
      f.classList.remove("unlit");
      halos[i].setAttribute("opacity", "1");
    }, 900 + i * 300));
  }
  function blowOut(i) {
    const f = flames[i];
    if (!f || f.classList.contains("out") || f.classList.contains("unlit")) return;
    if (!document.body.classList.contains("night")) return; // only while the lights are off
    f.classList.add("out");
    halos[i].setAttribute("opacity", "0");
    smokes[i].classList.add("go");
    if (navigator.vibrate) navigator.vibrate(30);
    lit--;
    if (lit <= 0) finish();
  }
  function blowNext() {
    const i = flames.findIndex(f => !f.classList.contains("out") && !f.classList.contains("unlit"));
    if (i >= 0) blowOut(i);
  }
  flames.forEach((f, i) => f.addEventListener("click", () => blowOut(i)));
  $("tap-btn").addEventListener("click", blowNext);

  // Lights go off when the cake reaches the middle of the screen
  function enterNight() {
    if (finished) return;
    document.body.classList.add("night");
    lightCandles();
    musicIn();
    startMic();
  }
  function exitNight() {
    document.body.classList.remove("night");
    if (!finished) musicOut(1.2);
  }
  new IntersectionObserver(en => {
    if (finished) return;
    en[0].isIntersecting ? enterNight() : exitNight();
  }, { rootMargin: "-40% 0px -40% 0px" }).observe($("cake"));

  // Microphone: blowing = loud, noisy sound for a short moment
  let stream = null, audioCtx = null, rafId, micAsked = false;
  function ensureAudio() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      hookMusic();
    } catch (e) {}
  }

  /* ---------- Birthday music: fades in with the candles, fades out after blowing ---------- */
  const bgm = $("bgm");
  const MUSIC_VOL = 0.4;   // music volume while the lights are off
  const DUCK_VOL = 0.12;   // music gets quieter while Chika is blowing, so the mic hears her better
  let musicGain = null, musicUnlocked = false, fadeTimer = null, musicTarget = 0, ducked = false;
  function hookMusic() {
    if (musicGain || !audioCtx) return;
    try {
      const srcNode = audioCtx.createMediaElementSource(bgm);
      musicGain = audioCtx.createGain();
      musicGain.gain.value = 0;
      srcNode.connect(musicGain).connect(audioCtx.destination);
    } catch (e) { musicGain = null; }
  }
  function unlockMusic() {
    // Phones only allow sound after a tap: play silently once on the first tap
    if (musicUnlocked) return;
    musicUnlocked = true;
    ensureAudio();
    if (!musicGain) bgm.volume = 0;
    const p = bgm.play();
    if (p && p.then) p.then(() => { if (!document.body.classList.contains("night")) bgm.pause(); }).catch(() => { musicUnlocked = false; });
  }
  ["touchend", "click"].forEach(ev => document.addEventListener(ev, unlockMusic, { passive: true }));

  function fadeTo(target, seconds, done) {
    clearInterval(fadeTimer); clearTimeout(fadeTimer);
    if (musicGain && audioCtx) {
      const g = musicGain.gain, t = audioCtx.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      // ease out: quick at first, then slowly to silence — sounds natural
      if (target === 0) g.setTargetAtTime(0.0001, t, seconds / 4);
      else g.linearRampToValueAtTime(target, t + seconds);
      if (done) fadeTimer = setTimeout(done, seconds * 1000 + 50);
    } else {
      // Fallback without Web Audio: step the element volume
      const start = bgm.volume, steps = Math.max(1, Math.round(seconds * 20));
      let k = 0;
      fadeTimer = setInterval(() => {
        k++;
        const x = k / steps, e = target === 0 ? 1 - Math.pow(1 - x, 2) : x;
        bgm.volume = Math.max(0, Math.min(1, start + (target - start) * e));
        if (k >= steps) { clearInterval(fadeTimer); if (done) done(); }
      }, 50);
    }
  }
  function musicIn() {
    ensureAudio();
    if (!musicGain) bgm.volume = 0;
    const p = bgm.play();
    if (p && p.catch) p.catch(() => {});
    musicTarget = MUSIC_VOL; ducked = false;
    fadeTo(MUSIC_VOL, 2.5);
  }
  function musicOut(seconds) {
    musicTarget = 0; ducked = false;
    fadeTo(0, seconds, () => bgm.pause());
  }
  function duck(on) {
    if (on === ducked || musicTarget === 0 || !musicGain) return;
    ducked = on;
    const g = musicGain.gain, t = audioCtx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(on ? DUCK_VOL : MUSIC_VOL, t + (on ? .15 : 1.2));
  }
  ["touchend", "click"].forEach(ev => document.addEventListener(ev, ensureAudio, { passive: true }));

  async function startMic() {
    if (micAsked) return;
    micAsked = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      $("mic-text").textContent = "No microphone? Tap the button below 👇";
      return;
    }
    ensureAudio();
    $("mic-dot").classList.add("on");
    $("mic-text").textContent = "Close your eyes and make a wish… 🤫";
    const src = audioCtx.createMediaStreamSource(stream);
    const an = audioCtx.createAnalyser();
    an.fftSize = 1024;
    an.smoothingTimeConstant = 0.3;
    src.connect(an);
    const spec = new Float32Array(an.frequencyBinCount);
    // Blowing on a mic = strong low "wind" rumble (below ~400 Hz). Phone speakers play
    // almost no bass, so the music barely reaches this band — we mainly listen there.
    const binHz = audioCtx.sampleRate / an.fftSize;
    const lo = Math.max(1, Math.floor(30 / binHz)), hi = Math.max(lo + 1, Math.ceil(400 / binHz));
    const mLo = Math.ceil(600 / binHz), mHi = Math.ceil(2500 / binHz); // "music" band to compare with
    let base = 0, midBase = 0, n = 0, blowMs = 0, quietMs = 0, last = performance.now();
    const micStart = performance.now();
    const loop = now => {
      const dt = now - last; last = now;
      if (audioCtx.state !== "running") { $("mic-text").textContent = "Tap anywhere once, then blow 🌬️"; rafId = requestAnimationFrame(loop); return; }
      if (n === 30) $("mic-text").textContent = "Now blow towards your phone's microphone 🌬️";
      an.getFloatFrequencyData(spec);
      let sum = 0; for (let i = lo; i < hi; i++) sum += Math.max(-120, spec[i]);
      const low = sum / (hi - lo); // average loudness of the low band, in dB
      let msum = 0; for (let i = mLo; i < mHi; i++) msum += Math.max(-120, spec[i]);
      const mid = msum / (mHi - mLo);
      // Learn the background (room + music) for ~0.5 s once the music has faded in
      if (performance.now() - micStart < 2600) { rafId = requestAnimationFrame(loop); return; }
      if (n < 30) { base += low / 30; midBase += mid / 30; n++; rafId = requestAnimationFrame(loop); return; }
      const rise = low - base, midRise = mid - midBase;
      // Blowing raises the bass much more than the mids (music raises mostly the mids).
      // A very strong bass rumble always counts, so a real blow is never ignored.
      const windy = rise - midRise > 6 || low - mid > 8 || rise > 20;
      const thr = Math.max(base + 10, -64);
      const level = Math.max(0, Math.min(1, rise / 22));
      $("meter").firstElementChild.style.width = (level * 100) + "%";
      document.querySelectorAll(".fwrap").forEach(g => { g.style.transform = `translate(${g.dataset.x}px, ${g.dataset.y}px) skewX(${-level * 28}deg) scale(${1 - level * .2}, ${1 - level * .3})`; });
      if (low > thr && windy && candlesOn) {
        blowMs += dt; quietMs = 0;
        duck(true); // make the music softer while blowing
        if (blowMs > 150) { blowNext(); blowMs = 0; }
      } else {
        blowMs = Math.max(0, blowMs - dt);
        quietMs += dt;
        if (quietMs > 700) duck(false);
        if (!ducked) { // follow slow room-noise changes only (not while the music is lowered)
          base = base * 0.99 + Math.min(low, base + 6) * 0.01;
          midBase = midBase * 0.99 + Math.min(mid, midBase + 6) * 0.01;
        }
      }
      if (!finished) rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }
  function stopMic() {
    cancelAnimationFrame(rafId);
    if (stream) stream.getTracks().forEach(t => t.stop());
    $("mic-dot").classList.remove("on");
  }

  /* ---------- The window: friends peek in, empty panes get cats ---------- */
  const people = C.people || [];
  const COLS = 3;
  const total = Math.max(6, COLS * Math.ceil((people.length + 1) / COLS));
  const nCats = total - people.length;
  const catSlots = new Set();
  for (let j = 0; j < nCats; j++) {
    let s = Math.min(total - 1, Math.floor((j + .5) * total / nCats));
    while (catSlots.has(s)) s = (s + 1) % total;
    catSlots.add(s);
  }
  const panes = $("panes");
  panes.style.gridTemplateRows = `repeat(${total / COLS}, 1fr)`;
  const catColors = [["#f6c945", "#2b241d"], ["#fffbf1", "#2b241d"], ["#3a302a", "#f6c945"], ["#f4a259", "#2b241d"]];
  function catSVG(fill, eye) {
    return `<svg class="pcat" viewBox="0 0 100 92">
      <path d="M16 44 L20 8 L44 28 Z M84 44 L80 8 L56 28 Z" fill="${fill}" stroke="#2b241d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M23 34 L25 18 L36 28 Z M77 34 L75 18 L64 28 Z" fill="#f4a3a0"/>
      <ellipse cx="50" cy="60" rx="37" ry="32" fill="${fill}" stroke="#2b241d" stroke-width="2.5"/>
      <ellipse cx="36" cy="55" rx="4.6" ry="6" fill="${eye}"/><ellipse cx="64" cy="55" rx="4.6" ry="6" fill="${eye}"/>
      <rect x="35" y="50.5" width="2" height="9" rx="1" fill="#2b241d" opacity="${eye === "#2b241d" ? 0 : 1}"/><rect x="63" y="50.5" width="2" height="9" rx="1" fill="#2b241d" opacity="${eye === "#2b241d" ? 0 : 1}"/>
      <circle cx="37.6" cy="52.6" r="1.5" fill="#fff"/><circle cx="65.6" cy="52.6" r="1.5" fill="#fff"/>
      <path d="M47 65 h6 l-3 3.5 Z" fill="#e07a6f"/>
      <path d="M50 68.5 q-4 5 -8 1 M50 68.5 q4 5 8 1" stroke="#2b241d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M22 64 L6 61 M22 69 L7 72 M78 64 L94 61 M78 69 L93 72" stroke="#2b241d" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="27" cy="68" rx="5" ry="3" fill="#f4a3a0" opacity=".6"/><ellipse cx="73" cy="68" rx="5" ry="3" fill="#f4a3a0" opacity=".6"/>
    </svg>`;
  }
  // Friends appear one after another, in a playful (not left-to-right) order
  const appearOrder = shuffle([...Array(total).keys()]);
  let pi = 0, ci = 0;
  for (let slot = 0; slot < total; slot++) {
    const delay = (.5 + appearOrder.indexOf(slot) * .28).toFixed(2) + "s";
    if (catSlots.has(slot)) {
      const [fill, eye] = catColors[ci++ % catColors.length];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pane cat";
      b.style.setProperty("--d", delay);
      b.setAttribute("aria-label", "A little cat");
      b.innerHTML = `<span class="peek"><span class="bob">${catSVG(fill, eye)}</span></span><span class="meow">meow!</span>`;
      b.addEventListener("click", () => { b.classList.remove("talk"); void b.offsetWidth; b.classList.add("talk"); });
      panes.appendChild(b);
    } else {
      const p = people[pi++];
      const a = document.createElement("a");
      a.className = "pane friend";
      a.href = `person.html?p=${encodeURIComponent(p.id)}`;
      a.style.setProperty("--d", delay);
      a.innerHTML = `<span class="peek"><span class="bob"><img src="${GB.escapeHtml(p.sticker)}" alt="${GB.escapeHtml(p.name)}"></span></span><span class="tag">${GB.escapeHtml(p.label || p.name)}</span>`;
      panes.appendChild(a);
    }
  }

  function finish() {
    if (finished) return;
    finished = true;
    stopMic();
    musicOut(4);
    setTimeout(() => {
      exitNight();
      party.classList.add("lit");
      setTimeout(confetti, 700);
      try { sessionStorage.setItem(KEY + "blown", "1"); } catch (e) {}
    }, 1200);
  }
  // Coming back from a friend's page: keep the party lit
  try {
    if (sessionStorage.getItem(KEY + "blown") === "1") {
      finished = true;
      flames.forEach(f => f.classList.add("out"));
      party.classList.add("lit", "instant");
    }
  } catch (e) {}

  /* ---------- Confetti ---------- */
  function confetti() {
    const cv = $("confetti"), ctx = cv.getContext("2d");
    const W = cv.width = innerWidth, H = cv.height = innerHeight;
    const cols = ["#f6c945", "#e9a92a", "#fff4d4", "#c9412f", "#2b241d", "#f4a259"];
    const ps = Array.from({ length: 180 }, () => ({
      x: W / 2 + (Math.random() - .5) * W * .3, y: H * .55,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 16 - 6,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 6,
      r: Math.random() * 6, vr: (Math.random() - .5) * .3,
      round: Math.random() < .3,
      c: cols[Math.floor(Math.random() * cols.length)]
    }));
    let t = 0;
    (function frame() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => {
        p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2.4, 0, 7); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (++t < 260) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    })();
  }

  /* ---------- Guestbook ---------- */
  mountThread({ page: "main", form: $("gb-form"), list: $("gb-list") });
})();
