/* Native bridge for the iOS app (Capacitor). On the web this file does nothing.
   - durable storage: every app key is mirrored into native storage (UserDefaults) and restored
     before the app starts if the web view's own storage was ever cleared
   - haptics, native share sheet for backups, keyboard + status bar + splash handling
   - swipe-down to dismiss bottom sheets */
(function () {
  const C = window.Capacitor, native = !!(C && C.isNativePlatform && C.isNativePlatform());
  const NATIVE = (window.NATIVE = { on: native, ready: Promise.resolve() });
  if (!native) return;
  const P = C.Plugins || {};
  const root = document.documentElement; root.classList.add("native");
  const TRACK = k => /^(streaks\.|fitness-tracker|body\.)/.test(k);
  const PK = k => "ls:" + k;

  /* ---- durable storage ---- */
  const pref = P.Preferences;
  const pending = new Map();
  let timer = 0;
  const flush = () => {
    clearTimeout(timer); timer = 0;
    pending.forEach((v, k) => { v === null ? pref.remove({ key: PK(k) }) : pref.set({ key: PK(k), value: v }); });
    pending.clear();
  };
  if (pref) {
    const S = Storage.prototype, set = S.setItem, rem = S.removeItem;
    S.setItem = function (k, v) {
      set.call(this, k, v);
      if (this === localStorage && TRACK(String(k))) { pending.set(String(k), String(v)); if (!timer) timer = setTimeout(flush, 400); }
    };
    S.removeItem = function (k) {
      rem.call(this, k);
      if (this === localStorage && TRACK(String(k))) { pending.set(String(k), null); if (!timer) timer = setTimeout(flush, 400); }
    };
    document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
    addEventListener("pagehide", flush);
    NATIVE.ready = pref.keys().then(async r => {
      let restored = 0;
      for (const full of r.keys || []) {
        if (full.indexOf("ls:") !== 0) continue;
        const k = full.slice(3);
        if (localStorage.getItem(k) === null) {
          const v = (await pref.get({ key: full })).value;
          if (v !== null && v !== undefined) { localStorage.setItem(k, v); restored++; }
        }
      }
      /* first launch, or storage was wiped: make sure what exists is also in native storage */
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (TRACK(k)) pending.set(k, localStorage.getItem(k)); }
      if (pending.size) flush();
      NATIVE.restored = restored;
    }).catch(() => {});
  }

  /* ---- haptics ---- */
  const H = P.Haptics;
  NATIVE.haptic = kind => {
    if (!H) return;
    try {
      if (kind === "success") H.notification({ type: "SUCCESS" });
      else if (kind === "warn") H.notification({ type: "WARNING" });
      else if (kind === "select") H.selectionChanged();
      else H.impact({ style: kind === "heavy" ? "HEAVY" : kind === "medium" ? "MEDIUM" : "LIGHT" });
    } catch (e) {}
  };
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("nav button")) NATIVE.haptic("select");
  }, true);

  /* ---- files: native share sheet instead of a browser download ---- */
  NATIVE.saveFile = async (name, text, mime) => {
    const F = P.Filesystem, Sh = P.Share;
    if (!F || !Sh) return false;
    try {
      const w = await F.writeFile({ path: name, data: text, directory: "CACHE", encoding: "utf8" });
      await Sh.share({ title: name, url: w.uri, dialogTitle: "Save backup" });
      return true;
    } catch (e) { return e && /cancel/i.test(String(e.message || e)) ? "cancelled" : false; }
  };

  /* ---- keyboard and status bar ---- */
  const K = P.Keyboard;
  if (K && K.addListener) {
    K.addListener("keyboardWillShow", () => root.classList.add("kb"));
    K.addListener("keyboardWillHide", () => root.classList.remove("kb"));
  }
  document.addEventListener("focusin", e => {
    const t = e.target; if (!t || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    setTimeout(() => { try { t.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (_) {} }, 320);
  });
  NATIVE.hideSplash = () => { try { P.SplashScreen && P.SplashScreen.hide({ fadeOutDuration: 200 }); } catch (e) {} };

  addEventListener("load", () => setTimeout(NATIVE.hideSplash, 150));
  setTimeout(NATIVE.hideSplash, 4000);

  /* Training scrolls inside <body> in the app (see training/native.css), so route window.scrollTo there. */
  if (/\/training\//.test(location.pathname)) {
    const st = window.scrollTo.bind(window);
    window.scrollTo = function (x, y) { document.body.scrollTop = typeof x === "object" ? (x.top || 0) : (y || 0); try { st(0, 0); } catch (e) {} };
  }

  /* ---- swipe-down to dismiss the monster sheet ---- */
  let g = null;
  const sheet = () => document.getElementById("sheet");
  document.addEventListener("touchstart", e => {
    const sh = sheet(), bx = e.target.closest && e.target.closest(".sheet.beast .bx");
    if (!sh || sh.hidden || !bx || e.touches.length !== 1) return;
    const sc = bx.querySelector(".bx-scroll");
    g = { y: e.touches[0].clientY, t: Date.now(), bx, sc, drag: false, dy: 0, top: !sc || sc.scrollTop <= 0 };
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!g) return;
    const dy = e.touches[0].clientY - g.y;
    if (!g.drag) {
      if (dy > 8 && g.top && (!g.sc || g.sc.scrollTop <= 0)) { g.drag = true; g.bx.style.animation = "none"; g.bx.style.transition = "none"; }
      else if (dy < -4 || (g.sc && g.sc.scrollTop > 0)) { g = null; return; }
      else return;
    }
    g.dy = Math.max(0, dy); g.bx.style.transform = "translateY(" + g.dy + "px)";
    sheet().style.background = "rgba(2,3,8," + Math.max(0.1, 0.72 - g.dy / 700) + ")";
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  const end = () => {
    if (!g) return; const s = g; g = null; if (!s.drag) return;
    const v = s.dy / Math.max(1, Date.now() - s.t);
    if (s.dy > 120 || v > 0.7) { NATIVE.haptic("light"); try { A.closeSheet(); } catch (e) { s.bx.style.transform = ""; } }
    else { s.bx.style.transition = "transform .22s ease-out"; s.bx.style.transform = ""; sheet().style.background = ""; setTimeout(() => { s.bx.style.transition = ""; s.bx.style.animation = ""; }, 240); }
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
})();
