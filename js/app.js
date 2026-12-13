/* The System — interface.
   Loads the history, renders the game state that engine.js derives from it, and shows
   notifications by comparing the derived state before and after each action. */
(function () {
"use strict";
const Y = window.SYS, H = Y.H, W = Y.W, ART = window.ART;
const $ = id => document.getElementById(id);
const KEY = "streaks.v1", ZK = "streaks.zoom", FKEY = "fitness-tracker-v1";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const td = () => Y.today();
function vd() { return U.vd || td(); }   /* the day being viewed/logged: today, or an earlier day picked in the date strip */
const fmt = n => Math.round(n).toLocaleString("en-US");
const pct = (a, b) => (b ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
const fdate = (d, o) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", o || { day: "numeric", month: "short" });
const bar = (a, b, cls) => `<div class="bar ${cls || ""}"><i style="width:${pct(a, b)}%"></i></div>`;
const FIT = Y.FIT, STEP = Y.STEP;

/* ---------- storage: additive upgrade, never a silent reset ---------- */
let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) {}
let S = {};
if (raw) { try { S = JSON.parse(raw) || {}; } catch (e) { try { localStorage.setItem(KEY + ".unreadable", raw); } catch (_) {} S = {}; } }
try { if (raw && !localStorage.getItem(KEY + ".before-system")) localStorage.setItem(KEY + ".before-system", raw); } catch (e) {}
try { if (raw && !localStorage.getItem(KEY + ".before-varenthal")) localStorage.setItem(KEY + ".before-varenthal", raw); } catch (e) {}
Y.norm(S, td());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
save();

/* ---------- Training is read, never written ---------- */
let V = S, X = {}, FT = { sessions: [], sd: new Set(), last: null, raw: null };
function readFit() { try { return JSON.parse(localStorage.getItem(FKEY) || "null"); } catch (e) { return null; } }
function derive() {
  const F = readFit(), m = Y.merge(S, F, td());
  V = m.V; X = m.X;
  FT = { raw: F, sessions: m.X.sessions, sd: m.X.sd, last: m.X.sessions[m.X.sessions.length - 1] || null };
  return Y.derive(V, td(), X);
}
let D = derive();

/* ---------- UI state ---------- */
const U = { vd: "", b3d: (() => { try { return localStorage.getItem("body.3d") !== "0"; } catch (e) { return true; } })(), b3dFail: 0, bmode: "rec", bview: "both", bsel: null, bdate: "", brange: 7, tab: "sys", qseg: "dungeons", hseg: "status", mseg: "fitness", lseg: "log", rweek: 0, open: null, sheet: null, month: td().slice(0, 7), wr: 30, logDays: 14, hit: null };
let Z = 1; try { Z = parseFloat(localStorage.getItem(ZK)) || 1; } catch (e) {}
function applyZoom() { Z = Math.min(2, Math.max(0.6, Math.round(Z * 10) / 10)); document.documentElement.style.zoom = Z; }

/* ---------- small pieces ---------- */
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICONS = {
  sys: '<svg viewBox="0 0 24 24"><path d="M12 2.8l7.8 4.6v9.2L12 21.2l-7.8-4.6V7.4z"/><path d="M12 8v4l2.5 1.6"/></svg>',
  quests: '<svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>',
  hunt: '<svg viewBox="0 0 24 24"><path d="M4 20L14 10M14 10l2-6 4 4-6 2M7 13l4 4"/></svg>',
  hunter: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.2-4 4.1-6 7.5-6s6.3 2 7.5 6"/></svg>',
  body: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.2" r="2"/><path d="M7 8.5c3 1.2 7 1.2 10 0M12 9.5v5.5M9.5 21l1.2-6h2.6l1.2 6M8.8 15c-1-2-1.2-4-.8-6M15.2 15c1-2 1.2-4 .8-6"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'
};
const TABS = [["sys", "SYSTEM"], ["quests", "QUESTS"], ["hunt", "HUNT"], ["hunter", "HUNTER"], ["body", "BODY"], ["more", "MORE"]];
const nowGroup = () => { const h = new Date().getHours(); return h >= 5 && h < 11 ? 0 : h >= 11 && h < 17 ? 1 : h >= 17 && h < 21 ? 2 : 3; };
const unit = (r, n) => (r.t === "w" ? (n === 1 ? "week" : "weeks") : r.t === "q" ? "clean" : n === 1 ? "day" : "days");
const rankLetter = R => (R.r === "N" ? "NL" : R.r);
function sigil(R, sub) {
  return `<div class="sig r${R.r}"><svg viewBox="0 0 100 110"><path class="hx" d="M50 4l42 24v54L50 106 8 82V28z" fill="rgba(10,18,44,.85)" stroke-width="2.5"/>
    <path d="M50 16l32 18v42L50 94 18 76V34z" fill="none" stroke="rgba(140,180,255,.18)" stroke-width="1"/></svg><b>${rankLetter(R)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
}
const titleList = () => D.titles.map(x => x.t);
const curTitle = () => (S.title && titleList().includes(S.title) ? S.title : null);
const chips = i => Y.attrsOf(i).map(a => `<em class="at a-${a}">${a}</em>`).join("");
const rchip = r => `<em class="rk r-${r}">${r}</em>`;
const appsWeek = i => { const m = S.counts[i] || {}, w = Y.wk(td()); let n = 0; for (let k = 0; k < 7; k++) n += m[Y.add(w, k)] || 0; return n; };
const segc = (key, opts, cls) => `<div class="seg ${cls || ""}">${opts.map(o => `<button class="${String(U[key]) === String(o[0]) ? "on" : ""}" onclick="A.seg('${key}','${o[0]}')">${o[1]}</button>`).join("")}</div>`;
/* weights: one formatter for the whole app, in the phone's own number format (78,8 in Germany) */
const KGF = (() => { try { return new Intl.NumberFormat(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 }); } catch (e) { return null; } })();
const kgf = v => (KGF ? KGF.format(v) : (Math.round(v * 100) / 100).toFixed(1));
const kgd = v => (v > 0 ? "+" : v < 0 ? "−" : "±") + kgf(Math.abs(v));
const mon = i => D.monsters[i];
const emb = (i, size, extra) => { const m = mon(i), L = W.M[i]; return ART.emblem(Object.assign({ form: m.form, sig: L.sig, kind: L.kind, slug: L.slug, hue: m.hue, eye: L.e, env: L.env, mod: L.mod, stage: m.stage, rank: m.rank, size }, extra || {})); };
const isVice = i => W.M[i].kind === "vice";
const auraToday = () => { const x = S.drunk.filter(z => z.d === td()).pop(); const p = x && W.POT.find(q => q.k === x.p); return p ? p.c : null; };

/* ---------- sound (optional) ---------- */
let AC = null;
function tone(kind) {
  if (!S.settings.sound) return;
  const SEQ = {
    quest: [[660, 0, 0.08, 0.05], [990, 0.05, 0.1], [1480, 0.11, 0.18, 0.04]],
    undo: [[392, 0, 0.12, 0.03]],
    bonus: [[784, 0, 0.14], [1046, 0.09, 0.14], [1568, 0.18, 0.28]],
    level: [[523, 0, 0.3], [659, 0.12, 0.3], [784, 0.24, 0.3], [1046, 0.38, 0.7]],
    rank: [[392, 0, 0.4], [587, 0.16, 0.4], [784, 0.32, 0.4], [1174, 0.5, 0.9]],
    brew: [[523, 0, 0.12, 0.04], [659, 0.08, 0.12, 0.04], [880, 0.16, 0.2, 0.04], [1318, 0.26, 0.3, 0.03]]
  }[kind];
  if (!SEQ) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime;
    SEQ.forEach(([f, dt, dur, v]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + dt); g.gain.linearRampToValueAtTime(v || 0.06, t0 + dt + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + dur);
      o.connect(g).connect(AC.destination); o.start(t0 + dt); o.stop(t0 + dt + dur + 0.05);
    });
  } catch (e) {}
}

/* ---------- notifications ---------- */
function toast(title, text, cls, important) {
  const lvl = S.settings.toasts;
  if (lvl === "off" || (lvl === "important" && !important)) return;
  const box = $("toasts"); if (!box) return;
  if (window.NATIVE && NATIVE.on) NATIVE.haptic(cls === "warn" ? "warn" : important ? "success" : "light");
  while (box.children.length >= 3) box.removeChild(box.firstChild);
  const el = document.createElement("div");
  el.className = "toast " + (cls || ""); el.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`;
  el.onclick = () => el.remove();
  box.appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 320); }, 3000);
}
function floatXP(el, n) {
  if (!el || !el.getBoundingClientRect || !n) return;
  const r = el.getBoundingClientRect(), f = document.createElement("div");
  f.className = "fxp" + (n < 0 ? " neg" : ""); f.textContent = (n > 0 ? "+" : "−") + Math.abs(n) + " XP";
  f.style.left = (r.left + r.width / 2) / Z + "px"; f.style.top = r.top / Z + "px";
  document.body.appendChild(f); setTimeout(() => f.remove(), 1050);
}
const OQ = [];
function overlay(html, onClose) { OQ.push({ html, onClose }); if (OQ.length === 1) showOverlay(); }
function showOverlay() {
  const o = $("ovl"), x = OQ[0]; if (!x) { o.hidden = true; o.innerHTML = ""; return; }
  o.hidden = false; o.innerHTML = x.html;
  const b = o.querySelector("[data-close]"); if (b) setTimeout(() => b.focus(), 50);
}
function closeOverlay() { const x = OQ.shift(); if (x && x.onClose) x.onClose(); showOverlay(); }

/* compact snapshot used to compare before/after (also kept across a trip to Training) */
function snap(d) {
  return {
    ev: d.ev.map(e => ({ key: e.key, xp: e.xp, src: e.src, label: e.label, i: e.i })), level: { lv: d.level.lv }, rank: d.rank, rankInfo: { n: d.rankInfo.n },
    attrs: Object.fromEntries(Y.ATTR_KEYS.map(k => [k, { lv: d.attrs[k].lv, n: d.attrs[k].n }])),
    ach: d.ach.map(a => ({ k: a.k, date: a.date })), evo: d.evoEvents.map(e => e.i + ":" + e.k),
    items: d.items.filter(x => x.date).map(x => x.k), spells: d.spells.filter(x => x.date).map(x => x.k),
    pots: d.potions.filter(x => x.date).map(x => x.k), mats: Object.fromEntries(Object.keys(d.mats).map(k => [k, d.mats[k].earned]))
  };
}
function notify(B, N, el) {
  const bk = new Set(B.ev.map(e => e.key)), nk = new Set(N.ev.map(e => e.key));
  const gained = N.ev.filter(e => !bk.has(e.key)), lost = B.ev.filter(e => !nk.has(e.key));
  const g = gained.reduce((s, e) => s + e.xp, 0), l = lost.reduce((s, e) => s + e.xp, 0);
  if (g - l) floatXP(el, g - l);
  const quests = gained.filter(e => e.src === "habit");
  if (quests.length === 1) { const e = quests[0], m = mon(e.i); toast("QUEST COMPLETED", isVice(e.i) ? `${m.stageName} has been ${D.hab[e.i].t === "q" ? "held back" : "defeated"}.  +${e.xp} XP` : `${m.stageName} grows stronger.  +${e.xp} XP`, "q"); }
  else if (quests.length > 1) toast("QUESTS COMPLETED", `${quests.length} monsters defeated  +${quests.reduce((s, e) => s + e.xp, 0)} XP`, "q");
  let bonus = false;
  gained.forEach(e => {
    const T = { streak: ["STREAK MILESTONE ACHIEVED", "s"], weekly: ["WEEKLY QUEST CLEARED", "s"], special: ["SPECIAL QUEST CLEARED", "s"], hidden: ["HIDDEN QUEST UNLOCKED", "h"],
      pr: ["CRITICAL HIT", "s"], floor: ["FLOOR CLEARED", "s"] }[e.src];
    if (T) { toast(T[0], `${e.label}  +${e.xp} XP`, T[1], true); bonus = true; }
    if (e.src === "boss" || e.src === "dungeon") {
      bonus = true;
      overlay(`<div class="ow win rank"><div class="lbl"><i>!</i>${e.src === "dungeon" ? "DUNGEON CLEARED" : "BOSS DEFEATED"}</div><h2>${esc(e.label)}</h2><p>The gate closes behind you. You endured.</p>
        <ul><li>Reward <b>+${fmt(e.xp)} XP</b></li><li>Dungeon Sigil <b>×1</b></li></ul><button class="btn" data-close onclick="A.closeOv()">Claim</button></div>`);
    }
  });
  const be = new Set(B.evo);
  D.evoEvents.filter(e => !be.has(e.i + ":" + e.k)).forEach(e => isVice(e.i)
    ? toast(e.k === 3 ? "VICE SEALED" : "VICE WEAKENED", `${mon(e.i).name} is now ${e.name}. ${e.k === 3 ? "Ancient Core" : "Rift Core"} acquired.`, "evo", true)
    : toast("VIRTUE ASCENDED", `${mon(e.i).names[e.k - 1]} has become ${e.name}. ${e.k === 3 ? "Ancient Core" : "Rift Core"} acquired.`, "evo", true));
  Y.ATTR_KEYS.forEach(k => { if (N.attrs[k].lv > B.attrs[k].lv) toast(`YOUR ${N.attrs[k].n.toUpperCase()} HAS INCREASED`, `${k}  ${B.attrs[k].lv} → ${N.attrs[k].lv}`, "a"); });
  Object.keys(N.mats).forEach(k => { const d = N.mats[k] - (B.mats[k] || 0); if (d > 0 && k !== "core" && k !== "ancient" && k !== "sigil") toast("MATERIAL ACQUIRED", `${W.MAT[k].n} ×${d}`, "a"); });
  const bi = new Set(B.items); D.items.filter(x => x.date && !bi.has(x.k)).forEach(x => toast(`${x.r.toUpperCase()} ITEM ACQUIRED`, `${x.n}`, "rare", true));
  const bs = new Set(B.spells); D.spells.filter(x => x.date && !bs.has(x.k)).forEach(x => toast("NEW SPELL LEARNED", `${x.n}`, "rare", true));
  const bp = new Set(B.pots); D.potions.filter(x => x.date && !bp.has(x.k)).forEach(x => toast("NEW RECIPE", `${x.n} can now be brewed`, "rare", true));
  const had = new Set(B.ach.filter(a => a.date).map(a => a.k));
  const newAch = D.ach.filter(a => a.date && !had.has(a.k));
  newAch.forEach(a => toast("NEW ACHIEVEMENT UNLOCKED", `${a.n} · Title: ${a.t}`, "ac", true));
  const lvUp = N.level.lv > B.level.lv, rkUp = N.rank > B.rank;
  if (lvUp) {
    const msg = ["Your efforts have made you stronger.", "The System acknowledges your growth.", "Another gate opens before you.", "Duskhaven records your rise."][N.level.lv % 4];
    const rewards = `<li>Attribute points <b>+${(N.level.lv - B.level.lv) * 3}</b></li>` + newAch.map(a => `<li>Title unlocked <b>${esc(a.t)}</b></li>`).join("") + (rkUp ? `<li>You qualify for <b>${D.rankInfo.n}</b></li>` : "");
    overlay(`<div class="ow win"><div class="lbl"><i>!</i>NOTIFICATION</div><h2>LEVEL UP!</h2><p>${msg}</p>
      <div class="lvc"><span>${B.level.lv}</span><em>→</em><span>${N.level.lv}</span></div>
      <ul><li>XP earned <b>+${fmt(g)}</b></li>${rewards}<li>Next level in <b>${fmt(D.level.toNext)} XP</b></li></ul>
      <button class="btn" data-close onclick="A.closeOv()">Continue</button></div>`);
  }
  if (rkUp) {
    overlay(`<div class="ow win rank"><div class="lbl"><i>!</i>SYSTEM UPDATE</div>${sigil(D.rankInfo)}<h2>${D.rankInfo.n.toUpperCase()}</h2>
      <p>Your Hunter Rank has increased. Duskhaven recognises your growth.</p>
      <ul><li>Previous rank <b>${B.rankInfo.n}</b></li>${D.nextRank ? `<li>Next: <b>${D.nextRank.n}</b></li>` : ""}</ul>
      <button class="btn" data-close onclick="A.closeOv()">Accept</button></div>`);
  }
  tone(rkUp ? "rank" : lvUp ? "level" : bonus ? "bonus" : g > l ? "quest" : l > g ? "undo" : "");
}

/* ---------- actions ---------- */
function act(fn, el, hit) { const B = snap(D); fn(); save(); D = derive(); if (hit !== undefined) U.hit = hit; render(); notify(B, snap(D), el); }
function toggleLog(i, day) {
  const st = new Set(S.logs[i] || []);
  if (st.has(day)) st.delete(day);
  else { st.add(day); const sk = new Set(S.skips[i] || []); if (sk.delete(day)) S.skips[i] = [...sk].sort(); }
  S.logs[i] = [...st].sort();
}
function cycleDay(i, day) {
  const st = new Set(S.logs[i] || []), sk = new Set(S.skips[i] || []);
  if (st.has(day)) { st.delete(day); sk.add(day); } else if (sk.has(day)) sk.delete(day); else st.add(day);
  S.logs[i] = [...st].sort(); S.skips[i] = [...sk].sort();
}
const synced = (i, d) => (i === FIT && FT.sd.has(d)) || (i === STEP && !!(X.stepDays && X.stepDays[d])) || !!(H[i].cal && X.calDays && X.calDays[i] && X.calDays[i][d] && !(S.logs[i] || []).includes(d));
/* calisthenics sets: what you logged (reps or minutes, plus assist) */
const repsOf = i => (V.reps && V.reps[i]) || {};
const setTxt = (i, e) => !e ? "" : (H[i].u === "min" ? kgf(Y.parseDecimal(e.v)) + " min" : e.v + " reps") + (e.a > 0 ? ` · ${kgf(e.a)} kg assist` : "");
const lastSet = (i, before) => { const R = repsOf(i), ds = Object.keys(R).filter(d => (!before || d < before) && R[d] && R[d].v > 0).sort(); return ds.length ? [ds[ds.length - 1], R[ds[ds.length - 1]]] : null; };
const A = window.A = {
  tab(t) { U.tab = t; U.open = null; U.sheet = null; render(); const m = $("main"); if (m) m.scrollTop = 0; },
  bSel(id) { if (!id) { if (U.bsel) { U.bsel = null; render(); } return; } U.bsel = U.bsel === id ? null : id; render(); if (U.bsel && B3D && BODY.UBY[U.bsel] && U.tab === "body") B3D.focus(U.bsel); if (U.bsel) setTimeout(() => { const c = document.querySelector(".bmc"); if (c && innerWidth < 900) c.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 30); },
  bTap(e) { const g = e.target.closest && e.target.closest(".bm"); if (g) A.bSel(g.dataset.m); },
  bView(v) { U.bview = v; render(); },
  b3d(on) { U.b3d = !!on; if (on) U.b3dFail = 0; try { localStorage.setItem("body.3d", on ? "1" : "0"); } catch (e) {} render(); },
  b3dView(v) { if (B3D) B3D.view(v); },
  b3dZoom(f) { if (B3D) B3D.zoom(f); },
  bDate(v) { U.bdate = v && v < td() ? v : ""; render(); },
  bDay(n) { const cur = U.bdate || td(), d = Y.add(cur, n); A.bDate(d >= td() ? "" : d); },
  bSore(id, lv) { act(() => { const a = (S.sore[id] = S.sore[id] || []); a.push({ t: Date.now(), lv }); if (a.length > 60) a.splice(0, a.length - 60); }); },
  seg(k, v) { U[k] = /^\d+$/.test(String(v)) ? +v : v; render(); },
  vday(d) { U.vd = !d || d >= td() ? "" : d; render(); const e = document.querySelector(".dchip.on"); if (e) e.scrollIntoView({ inline: "center", block: "nearest" }); },
  tog(i, el) {
    if (synced(i, vd())) { toast("SYSTEM", i === FIT ? "That day's workout is saved in Training, so this quest is already complete." : i === STEP ? "That day's steps already reached your goal." : "That day's set is saved in Training, so this quest is already complete.", "", true); return; }
    const day = vd(), was = doneOn(i, day); act(() => toggleLog(i, day), el, was || day !== td() ? null : i);
  },
  reps(i) {
    const h = H[i], raw = $("rv").value.trim(), d = $("rdd").value || td(), aEl = $("ra");
    const v = h.u === "min" ? Y.parseDecimal(raw) : parseInt(raw, 10), a = aEl && aEl.value.trim() ? Y.parseDecimal(aEl.value) : 0;
    if (!(v > 0 && v < (h.u === "min" ? 60 : 1000))) { toast("SYSTEM", raw ? `Couldn't read "${esc(raw)}". Type the ${h.u === "min" ? "minutes, like 1,5" : "number of reps"}.` : `Type your ${h.u === "min" ? "minutes" : "reps"} first.`, "warn", true); $("rv").focus(); return; }
    if (aEl && aEl.value.trim() && !(a >= 0 && a < 200)) { toast("SYSTEM", "Couldn't read the assist weight.", "warn", true); return; }
    const was = (V.logs[i] || []).includes(d);
    act(() => { (S.reps[i] = S.reps[i] || {})[d] = a > 0 ? { v: h.u === "min" ? Y.kg2(v) : v, a: Y.kg2(a) } : { v: h.u === "min" ? Y.kg2(v) : v };
      if (!(S.logs[i] || []).includes(d) && !(X.calDays && X.calDays[i] && X.calDays[i][d])) toggleLog(i, d); }, null, was || d !== td() ? null : i);
  },
  delReps(i, d) { act(() => { if (S.reps[i]) delete S.reps[i][d]; }); },
  training() { try { sessionStorage.setItem("sys.snap", JSON.stringify(snap(D))); } catch (e) {} location.href = "training/index.html"; },
  slip(i) {
    Y.ensureQuit(S, i, td()); const R = S.quit[i].r;
    if (R[R.length - 1] === td()) { toast("SYSTEM", "Already restarted today.", "", true); return; }
    if (!confirm(`Log a slip for ${H[i].n}? The current streak restarts. Your best streak, past victories and all XP you earned stay.`)) return;
    act(() => { R.push(td()); R.sort(); });
    toast("THE FIGHT CONTINUES", `${mon(i).name} returns. Every clean day from here is a new victory.`, "warn", true);
  },
  confirmQ(i) { act(() => { Y.ensureQuit(S, i, td()); S.quit[i].c = td(); }); toast("CLEAN DAYS CONFIRMED", `${H[i].n}: counted through today.`, "", true); },
  confirmAllQ() { const qs = quitIds(); act(() => qs.forEach(i => { Y.ensureQuit(S, i, td()); S.quit[i].c = td(); })); toast("CLEAN DAYS CONFIRMED", "Every quit habit is counted through today.", "", true); },
  resetQ(i) {
    const xp = D.ev.filter(e => e.i === i).reduce((s, e) => s + (e.xp || 0), 0), n = D.hab[i].total;
    if (!confirm(`Reset ${H[i].n}?\n\nThis erases its ${n} clean ${n === 1 ? "day" : "days"}, streak, best streak and slips, and takes about ${fmt(xp)} XP out of your total. The streak starts again from today.\n\nA backup is saved first.`)) return;
    try { localStorage.setItem(KEY + ".before-quit-reset", JSON.stringify(S)); } catch (e) {}
    act(() => { S.quit[i] = { r: [td()], c: td() }; });
    toast("RESET", `${H[i].n} starts again from today. -${fmt(xp)} XP.`, "warn", true);
  },
  resetAllQ() {
    const qs = quitIds(), xp = D.ev.filter(e => qs.includes(e.i)).reduce((s, e) => s + (e.xp || 0), 0), n = qs.reduce((s, i) => s + D.hab[i].total, 0);
    if (!confirm(`Reset ALL quit habits (${qs.map(i => H[i].n).join(", ")})?\n\nThis erases ${n} clean days, every streak and slip, and takes about ${fmt(xp)} XP out of your total. All of them start again from today.\n\nA backup is saved first.`)) return;
    try { localStorage.setItem(KEY + ".before-quit-reset", JSON.stringify(S)); } catch (e) {}
    act(() => qs.forEach(i => { S.quit[i] = { r: [td()], c: td() }; }));
    toast("RESET", `All quit habits start again from today. -${fmt(xp)} XP.`, "warn", true);
  },
  undoQuitReset() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY + ".before-quit-reset")); } catch (e) {}
    if (!o || !confirm("Bring back the quit habits from before the reset? Anything else you logged since then is replaced too.")) return;
    S = Y.norm(o, td()); save(); try { localStorage.removeItem(KEY + ".before-quit-reset"); } catch (e) {}
    D = derive(); render(); toast("RESTORED", `Level ${D.level.lv} · ${fmt(D.total)} XP`, "", true);
  },
  since(i, v) { const t = td(); if (!v || v > t) return; act(() => { const R = S.quit[i].r; R[R.length - 1] = v; S.quit[i].r = [...new Set(R)].sort(); }); },
  rest(i, el) { act(() => { const t = td(), sk = new Set(S.skips[i] || []), st = new Set(S.logs[i] || []); if (sk.has(t)) sk.delete(t); else { sk.add(t); st.delete(t); } S.logs[i] = [...st].sort(); S.skips[i] = [...sk].sort(); }, el); },
  bump(i, n, el) { act(() => { const m = (S.counts[i] = S.counts[i] || {}), t = td(); m[t] = Math.max(0, (m[t] || 0) + n); if (!m[t]) delete m[t]; if (n > 0 && !(S.logs[i] || []).includes(t)) toggleLog(i, t); }, el); },
  target(i, d) { act(() => { S.targets[i] = Math.min(7, Math.max(1, Y.targetOf(S, i) + d)); }); },
  openH(i) { U.open = i; U.sheet = null; U.month = td().slice(0, 7); render(); },
  openM(i) { U.open = null; U.sheet = "m" + i; render(); },
  openB(k) {
    if (k === "abyss") { const i = W.M.findIndex(x => x.slug === "kapnomora"); if (i >= 0) return A.openM(i); }
    if (!(window.BOSSLORE && BOSSLORE[k])) return;
    U.open = null; U.sheet = "g:" + k; render();
  },
  /* artwork studio: copy a prompt, add or remove a painting for one stage */
  studio(i, open) { U.studio = open ? i : null; },
  artCopy(i, k, mode) {
    const L = W.M[i], txt = window.ART_DIRECTION ? ART_DIRECTION.buildPrompt(L, k, mode) : "";
    const how = mode === "edit" ? "Attach your stage " + (k - 1) + " painting, then paste this in Gemini or ChatGPT." : "Paste it into Gemini or ChatGPT and ask for the image.";
    const fallback = () => overlay(`<div class="ow"><h2>${esc(L.n)} · stage ${k}</h2><p class="muted">Select all and copy. ${how}</p><textarea class="in st-txt" readonly rows="12" onfocus="this.select()">${esc(txt)}</textarea><button class="btn" data-close onclick="A.closeOv()">Done</button></div>`);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast("PROMPT COPIED", how, "", true), fallback); else fallback();
  },
  artAdd(i, k, input) {
    const f = input.files && input.files[0], L = W.M[i]; if (!f || !window.PAINT) return;
    U.studio = i;
    PAINT.add(L.slug, k, f).then(() => { render(); toast("PAINTING ADDED", `${L.ev[k]} now has its painting.`, "", true); })
      .catch(e => toast("COULDN'T ADD IT", (e && e.message) || "Try saving the image to Photos first.", "", true));
  },
  artDel(i, k) {
    const L = W.M[i]; if (!window.PAINT || !confirm(`Remove the stage ${k} painting of ${L.n}?`)) return;
    U.studio = i; PAINT.remove(L.slug, k).then(render);
  },
  closeSheet() {
    const sh = $("sheet"), done = () => { U.open = null; U.sheet = null; sh.hidden = true; render(); };
    if (sh.classList.contains("beast") && !sh.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (sh.classList.contains("out")) return; sh.classList.add("out"); setTimeout(done, 190);
    } else done();
  },
  month(n) { const [y, m] = U.month.split("-").map(Number), d = new Date(y, m - 1 + n, 1); U.month = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); render(); },
  day(i, ds, el) {
    if (synced(i, ds)) { toast("SYSTEM", i === FIT ? "A workout is saved in Training on this day. Edit it there." : "Steps reached the goal on this day.", "", true); return; }
    act(() => (Y.typeOf(S, i) === "d" ? cycleDay(i, ds) : toggleLog(i, ds)), el);
  },
  pause(i) {
    const t = td(), P = (S.pauses[i] = S.pauses[i] || []), open = P.find(p => !p.e);
    act(() => { if (!open) P.push({ s: t }); else if (open.s >= t) P.splice(P.indexOf(open), 1); else open.e = Y.add(t, -1); });
  },
  sheet(name) { U.sheet = name; U.open = null; render(); },
  setG(i, g) { act(() => (S.groups[i] = g)); },
  setType(i, t) { act(() => { S.types[i] = t; if (t === "q") Y.ensureQuit(S, i, td()); }); },
  setRank(i, r) { act(() => { S.mrank[i] = r; delete S.tiers[i]; }); },
  setDay(i, k) { act(() => { const cur = S.days[i] && S.days[i].length ? S.days[i].slice() : [0, 1, 2, 3, 4, 5, 6]; const j = cur.indexOf(k); if (j >= 0) cur.splice(j, 1); else cur.push(k); S.days[i] = cur.length === 7 || !cur.length ? [] : cur.sort(); }); },
  hide(i) { act(() => { if (S.hidden[i]) delete S.hidden[i]; else S.hidden[i] = 1; }); },
  mname(i, v) { v = String(v || "").trim().slice(0, 40); if (v) S.mname[i] = v; else delete S.mname[i]; save(); D = derive(); render(); },
  mlore(i, v) { v = String(v || "").trim().slice(0, 240); if (v) S.mlore[i] = v; else delete S.mlore[i]; save(); D = derive(); render(); },
  mreset(i) { delete S.mname[i]; delete S.mlore[i]; delete S.mrank[i]; delete S.tiers[i]; save(); D = derive(); render(); },
  resetSetup() { if (confirm("Reset sections, habit types, monster ranks, weekly targets and schedules to the defaults? Your history stays.")) act(() => { S.groups = {}; S.types = {}; S.targets = {}; S.tiers = {}; S.mrank = {}; S.days = {}; Y.norm(S, td()); }); },
  title(t) { S.title = t; save(); U.sheet = null; render(); toast("TITLE EQUIPPED", t || "No title", "", true); },
  name(v) { S.name = String(v || "").slice(0, 32); save(); render(); },
  setting(k) { S.settings[k] = !S.settings[k]; save(); render(); },
  toasts(v) { S.settings.toasts = v; save(); render(); },
  zoom(d) { Z += d; applyZoom(); try { localStorage.setItem(ZK, String(Z)); } catch (e) {} render(); },
  closeOv() { closeOverlay(); },
  alloc(k, n) { const cur = Math.floor(+S.alloc[k] || 0); if (n > 0 && D.pointsLeft <= 0) return; if (n < 0 && cur <= 0) return; S.alloc[k] = cur + n; save(); D = derive(); render(); },
  allocReset() { if (confirm("Take back all attribute points so you can assign them again?")) { S.alloc = {}; save(); D = derive(); render(); } },
  equip(slot, k) { if (S.gear[slot] === k) delete S.gear[slot]; else S.gear[slot] = k; save(); D = derive(); render(); },
  spell(k) { S.spell = S.spell === k ? null : k; save(); render(); toast("SIGNATURE SPELL", S.spell ? W.SPELL.find(s => s.k === k).n + " will play when you slay a monster." : "No signature spell.", "", true); },
  craft(k) {
    const p = D.potions.find(x => x.k === k); if (!p || !p.can) return;
    act(() => S.crafts.push({ p: k, d: td() }));
    tone("brew"); toast("POTION BREWED", p.n, "rare", true);
  },
  drink(k) {
    const p = D.potions.find(x => x.k === k); if (!p || p.have < 1) return;
    S.drunk.push({ p: k, d: td() }); save(); D = derive(); render();
    toast("POTION CONSUMED", `${p.n}. Its aura surrounds you for the rest of the day.`, "rare", true);
  },
  startDungeon(k) { const d = W.DUN.find(x => x.k === k); act(() => S.dungeons.push({ id: "d" + Date.now().toString(36), k, s: td() })); toast("WARNING: A DUNGEON ENTRANCE HAS APPEARED", d.n, "warn", true); },
  leaveDungeon(id) { const r = S.dungeons.find(x => x.id === id); if (r && confirm("Leave this dungeon? Floors you cleared keep their XP. You can enter again later from Floor 1.")) act(() => (r.ab = td())); },
  startBoss(k) { act(() => S.bosses.push({ id: "b" + Date.now().toString(36), k, s: td() })); toast("TRIAL STARTED", Y.BOSS.find(b => b.k === k).n, "warn", true); },
  abandon(id) { const b = S.bosses.find(x => x.id === id); if (b && confirm("Abandon this trial? It ends without a reward. Nothing else is lost.")) act(() => (b.ab = td())); },
  cbPreview() {
    const i = +$("cb-h").value, need = Math.max(1, +$("cb-n").value || 1), days = +$("cb-d").value, lim = Y.customLimit(S, i, days);
    const q = Y.typeOf(S, i) === "q";
    $("cb-p").innerHTML = need > lim ? `<span class="bad">Too high for ${days} days. Max ${lim}${i === 2 ? " (rest days matter: at most 6 sessions a week)" : ""}.</span>`
      : `Reward <b class="xp">+${Y.customReward(S, i, need)} XP</b> · ${need} ${q ? "clean days" : "completions"} in ${days} days`;
  },
  createBoss() {
    const i = +$("cb-h").value, need = Math.max(1, Math.round(+$("cb-n").value || 0)), days = +$("cb-d").value;
    const name = ($("cb-name").value || "").trim().slice(0, 40) || `Trial of ${mon(i).name}`;
    if (need > Y.customLimit(S, i, days)) { A.cbPreview(); return; }
    const q = Y.typeOf(S, i) === "q";
    act(() => S.bosses.push({ id: "c" + Date.now().toString(36), s: td(), c: {
      n: name, d: `${need} ${q ? "clean days" : "completions"} of ${H[i].n} in ${days} days.`, days, xp: Y.customReward(S, i, need), a: Y.attrsOf(i),
      obj: [Object.assign({ n: H[i].n + (q ? " clean days" : ""), h: [i], need }, q ? { kind: "clean" } : {})] } }));
    toast("TRIAL CREATED", name, "", true);
  },
  steps(src) {
    const v = Math.round(+String($("sv").value).replace(/[^\d]/g, "")), d = $("sd").value || td();
    if (!(v >= 0) || v > 200000 || d > td() || $("sv").value === "") { $("sv").focus(); return; }
    act(() => { if (v === 0) delete S.steps[d]; else S.steps[d] = { v, src: src || "manual" }; });
  },
  async pasteHealth() {
    let t = ""; try { t = await navigator.clipboard.readText(); } catch (e) { toast("SYSTEM", "Couldn't read the clipboard. Run the Shortcut first, then tap Paste and allow it.", "warn", true); return; }
    const m = String(t).replace(/[.,'\s](?=\d{3}\b)/g, "").match(/\d+/);
    if (!m || +m[0] > 200000) { toast("SYSTEM", "No step count found on the clipboard.", "warn", true); return; }
    act(() => (S.steps[td()] = { v: +m[0], src: "health" }));
    toast("STEPS SYNCED", `${fmt(+m[0])} steps from Apple Health`, "", true);
  },
  stepGoal() { const v = Math.round(+String(prompt("Daily step goal", S.stepGoal) || "").replace(/[^\d]/g, "")); if (v >= 1000 && v <= 50000) act(() => (S.stepGoal = v)); },
  weight() {
    const raw = $("wv").value, v = Y.parseDecimal(raw), d = $("wd").value || td();
    if (!(v > 20 && v < 400)) { toast("SYSTEM", raw.trim() ? `Couldn't read "${esc(raw.trim())}" as a weight. Type it like ${kgf(78.8)} or 78.8.` : "Type your weight first.", "warn", true); $("wv").focus(); return; }
    S.weights[d] = Y.kg2(v); save(); D = derive(); render();
  },
  wkey(e) { if (e.key === "Enter") { e.preventDefault(); A.weight(); } },
  delW(d) { delete S.weights[d]; save(); D = derive(); render(); },
  goal() { const a = prompt("Target weight in kg", kgf(S.goal || 75)); if (a === null) return; const v = Y.parseDecimal(a); if (v > 20 && v < 400) { S.goal = Y.kg2(v); save(); render(); } else toast("SYSTEM", "Couldn't read that target. Type it like " + kgf(75.5) + " or 75.5.", "warn", true); },
  wr(n) { U.wr = n; render(); },
  more() { U.logDays += 30; render(); },
  copyBackup() {
    const j = JSON.stringify(S), ok = () => { S.lastBackup = td(); save(); render(); };
    (navigator.clipboard ? navigator.clipboard.writeText(j) : Promise.reject()).then(
      () => { ok(); toast("BACKUP COPIED", "Paste it into Notes to keep it safe.", "", true); },
      () => { prompt("Copy this backup:", j); ok(); });
  },
  async fileBackup() {
    if (window.NATIVE && NATIVE.on) {
      const r = await NATIVE.saveFile(`system-backup-${td()}.json`, JSON.stringify(S, null, 1));
      if (r === true) { S.lastBackup = td(); save(); render(); } else if (r !== "cancelled") toast("SYSTEM", "Couldn't open the share sheet. Use Copy backup instead.", "warn", true);
      return;
    }
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `system-backup-${td()}.json`; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    S.lastBackup = td(); save(); render();
  },
  async transferOut() {
    const o = { app: "system-transfer", v: 1, at: new Date().toISOString(), data: {} };
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(streaks\.|fitness-tracker|body\.)/.test(k)) o.data[k] = localStorage.getItem(k); }
    const j = JSON.stringify(o), name = `system-transfer-${td()}.json`;
    if (window.NATIVE && NATIVE.on) { const r = await NATIVE.saveFile(name, j); if (r === false) toast("SYSTEM", "Couldn't open the share sheet.", "warn", true); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([j], { type: "application/json" })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast("TRANSFER FILE SAVED", "Open it in the iPhone app: Settings → Restore from file.", "", true);
  },
  /* Merge workouts from the Fitness web app (its "Copy data" text or backup file) into this app's fitness data.
     Nothing is replaced: only sessions, notes, steps, daily and body entries this device doesn't have yet are added. */
  mergeFit(txt) {
    let o; try { o = JSON.parse(txt); } catch (e) { alert("That isn't valid fitness data. Use Copy data (JSON) or Save backup file in the Fitness app."); return; }
    if (!o || !Array.isArray(o.sessions)) { alert("That isn't Fitness Tracker data."); return; }
    const F = readFit() || { sessions: [], draft: {}, day: 0, notes: {}, daily: {}, steps: {}, exo: {}, body: {} };
    F.sessions = Array.isArray(F.sessions) ? F.sessions : []; ["notes", "daily", "steps", "exo", "body"].forEach(k => { F[k] = F[k] || {}; });
    const sig = s => [s.date, s.day, s.n, JSON.stringify(s.e || {})].join("|"), have = new Set(F.sessions.map(sig));
    const add = o.sessions.filter(s => s && s.date && s.e && !have.has(sig(s)));
    let extra = 0;
    ["notes", "steps"].forEach(k => Object.keys(o[k] || {}).forEach(x => { if (F[k][x] === undefined) { F[k][x] = o[k][x]; extra++; } }));
    ["daily", "body"].forEach(k => Object.keys(o[k] || {}).forEach(d => { if (!F[k][d]) { F[k][d] = o[k][d]; extra++; } else if (typeof F[k][d] === "object" && typeof o[k][d] === "object") Object.keys(o[k][d]).forEach(f => { if (F[k][d][f] === undefined) { F[k][d][f] = o[k][d][f]; extra++; } }); }));
    if (o.exo && typeof o.exo === "object") Object.keys(o.exo).forEach(x => { if (!F.exo[x]) F.exo[x] = o.exo[x]; });
    if (!F.plan && o.plan) F.plan = o.plan;
    if (!add.length && !extra) { toast("NOTHING NEW", "Those workouts are already in this app.", "", true); return; }
    try { localStorage.setItem(FKEY + "-prev", JSON.stringify(readFit() || {})); } catch (e) {}
    F.sessions = F.sessions.concat(add).map((s, i) => [s, i]).sort((a, b) => (a[0].date < b[0].date ? -1 : a[0].date > b[0].date ? 1 : a[1] - b[1])).map(x => x[0]);
    try { localStorage.setItem(FKEY, JSON.stringify(F)); } catch (e) { alert("Couldn't save: the device is out of storage."); return; }
    D = derive(); render();
    toast("WORKOUTS ADDED", add.length + (add.length === 1 ? " workout" : " workouts") + " merged. Nothing was replaced.", "", true);
  },
  async pasteFit() {
    let txt = ""; try { txt = await navigator.clipboard.readText(); } catch (e) {}
    if (!txt) { txt = prompt("Paste the text you copied from the Fitness app:") || ""; }
    if (txt) A.mergeFit(txt);
  },
  fileFit(inp) { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => A.mergeFit(String(r.result)); r.readAsText(f); inp.value = ""; },
  pasteRestore() { const j = prompt("Paste your backup here. It replaces the data on this device."); if (j) restore(j); },
  fileRestore(inp) { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => restore(String(r.result)); r.readAsText(f); inp.value = ""; },
  startOver() {
    const v = prompt("Start over from Level 1?\n\nThis erases all check-ins, streaks, XP, quit dates, applications, steps, weight entries, dungeons, trials, potions, gear choices and titles on this device. Habit setup, monster names, name and settings stay. Workouts already saved in Training stay there but stop counting here.\n\nType RESET to confirm.");
    if (v === null) return;
    if (String(v).trim().toUpperCase() !== "RESET") { toast("SYSTEM", "Nothing was reset.", "", true); return; }
    try { localStorage.setItem(KEY + ".before-reset", JSON.stringify(S)); } catch (e) {}
    ["logs", "skips", "counts", "quit", "pauses", "weights", "steps", "alloc", "gear"].forEach(k => (S[k] = {}));
    S.bosses = []; S.dungeons = []; S.crafts = []; S.drunk = [];
    ["title", "spell", "lastBackup", "lastBrief", "sysInit"].forEach(k => delete S[k]); S.fitFrom = td();
    Y.norm(S, td()); save(); D = derive(); U.tab = "sys"; render(); briefing(true);
  },
  undoReset() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY + ".before-reset")); } catch (e) {}
    if (!o || !confirm("Bring back the progress from before the reset? Anything logged since the reset is replaced.")) return;
    S = Y.norm(o, td()); save(); try { localStorage.removeItem(KEY + ".before-reset"); } catch (e) {}
    D = derive(); render(); toast("PROGRESS RESTORED", `Level ${D.level.lv} · ${fmt(D.total)} XP`, "", true);
  },
  briefOk() { S.lastBrief = td(); if (!S.sysInit) S.sysInit = td(); save(); closeOverlay(); },
  showBrief() { briefing(true); }
};
function restore(j) {
  let o; try { o = JSON.parse(j); } catch (e) { alert("That backup could not be read."); return; }
  if (o && o.app === "system-transfer" && o.data && typeof o.data === "object") {
    const ks = Object.keys(o.data).filter(k => /^(streaks\.|fitness-tracker|body\.)/.test(k));
    if (!ks.length || !confirm(`Replace ALL data on this device (habits and workouts) with this transfer file? ${ks.length} data sets.`)) return;
    try { localStorage.setItem(KEY + ".before-restore", localStorage.getItem(KEY) || ""); } catch (e) {}
    ks.forEach(k => { try { localStorage.setItem(k, String(o.data[k])); } catch (e) {} });
    setTimeout(() => location.reload(), 600); toast("TRANSFER IMPORTED", "Reloading…", "", true); return;
  }
  if (!o || typeof o !== "object" || !o.logs || !o.weights) { alert("That doesn't look like a backup from this app."); return; }
  if (!confirm("Replace the data on this device with this backup? A copy of the current data is kept on this device.")) return;
  try { localStorage.setItem(KEY + ".before-restore", JSON.stringify(S)); } catch (e) {}
  S = Y.norm(o, td()); save(); D = derive(); render(); toast("BACKUP RESTORED", `${fmt(D.total)} XP · Level ${D.level.lv}`, "", true);
}

/* ---------- SYSTEM tab ---------- */
function statusCard() {
  const L = D.level, R = D.rankInfo, au = auraToday();
  return `<section class="status win" ${au ? `style="box-shadow:0 0 0 1px ${au}66,0 0 34px ${au}44"` : ""}>${sigil(R, R.n)}<div class="st-main">
    <div class="st-name">${esc(S.name || "Player")}</div>
    <div class="st-title">${esc(curTitle() || "No title equipped")}</div>
    <div class="st-row"><span class="lv">LV<b>${L.lv}</b></span><span class="cp">⚔ ${fmt(D.power)}</span></div>
    ${bar(L.into, L.need)}
    <div class="st-xp"><span>${fmt(L.into)} / ${fmt(L.need)} XP</span><span class="gain">+${fmt(D.xpToday)} today</span></div></div></section>`;
}
function backupBanner() {
  if (!Object.keys(S.logs).length && !Object.keys(S.weights).length) return "";
  const n = S.lastBackup ? Y.diff(S.lastBackup, td()) : null;
  if (n !== null && n < 7) return "";
  return `<div class="card" style="border-color:rgba(242,196,109,.35)"><b class="f">Back up your progress</b><p>Last backup: ${n === null ? "never" : n + " days ago"}. Your history only lives on this device.</p>
    <button class="btn sm" onclick="A.copyBackup()">Copy backup</button></div>`;
}
function whisper() { const t = td(), n = parseInt(t.replace(/-/g, ""), 10); return W.WHISPERS[n % W.WHISPERS.length]; }
const doneOn = (i, d) => { const r = D.hab[i]; if (!r || r.t === "q") return false; return d === td() ? !!r.done : (r.dates || []).includes(d); };
const restOn = (i, d) => d === td() ? !!D.hab[i].rest : (S.skips[i] || []).includes(d);
function dayStrip() {
  const t = td(), sel = vd(), chips = [];
  for (let k = 13; k >= 0; k--) {
    const d = Y.add(t, -k), [y, m, dd] = d.split("-").map(Number), w = new Date(y, m - 1, dd).toLocaleDateString("en-GB", { weekday: "short" });
    chips.push(`<button class="dchip ${d === sel ? "on" : ""} ${k === 0 ? "today" : ""}" onclick="A.vday('${d}')" role="tab" aria-selected="${d === sel}" aria-label="${fdate(d, { weekday: "long", day: "numeric", month: "long" })}${k === 0 ? ", today" : ""}"><small>${k === 0 ? "Today" : k === 1 ? "Yest." : w}</small><b>${dd}</b></button>`);
  }
  const late = !U.vd && new Date().getHours() < 5;
  return `<div class="dstrip" role="tablist" aria-label="Choose a day">${chips.join("")}</div>${late ? `<p class="dhint">It's after midnight. Tap yesterday to log last night's habits.</p>` : ""}`;
}
const quitIds = () => H.map((_, i) => i).filter(i => Y.typeOf(S, i) === "q");
function quitCard() {
  const qs = quitIds().filter(i => !Y.hidden(S, i)); if (!qs.length) return "";
  const pend = qs.reduce((s, i) => s + (D.hab[i].pend || 0), 0);
  let undo = false; try { undo = !!localStorage.getItem(KEY + ".before-quit-reset"); } catch (e) {}
  return `<div class="card ${pend ? "win" : ""}" style="margin:12px 0"><b class="f">Quit habits</b>
    <p style="margin:2px 0 8px;font-size:13px">${pend ? `${pend} clean ${pend === 1 ? "day is" : "days are"} waiting. They only count after you confirm them.` : "Everything is confirmed through today."}</p>
    ${qs.map(i => { const r = D.hab[i]; return `<div class="tg"><button class="lk" onclick="A.openH(${i})">${esc(H[i].n)}</button><span>${r.cur} clean${r.pend ? ` · <span class="bad">${r.pend} to confirm</span>` : ""}</span></div>`; }).join("")}
    <div class="row" style="margin-top:10px;gap:8px"><button class="btn grow" ${pend ? "" : "disabled"} onclick="A.confirmAllQ()">Confirm all clean</button><button class="btn ghost sm" onclick="A.resetAllQ()">Reset all</button></div>
    ${undo ? `<button class="lk" style="margin-top:8px" onclick="A.undoQuitReset()">Undo last quit reset</button>` : ""}</div>`;
}
function qrow(i) {
  const r0 = D.hab[i], h = H[i], m = mon(i), t = vd(), isT = t === td(), r = isT ? r0 : Object.assign({}, r0, { done: doneOn(i, t), rest: restOn(i, t) }), paused = Y.pausedOn(V, i, t), off = r.t === "d" && !Y.scheduled(S, i, t);
  let meta, right = "";
  if (r.t === "q") {
    meta = `<span class="mn">${esc(m.stageName)}</span>${rchip(r.rank)}<span>+${r.xp} XP / clean day</span>${r0.pend ? `<span class="bad">${r0.pend} to confirm</span>` : ""}`;
    right = isT ? `<button class="chk slip" onclick="A.slip(${i})" aria-label="Log a slip for ${esc(h.n)}">Slip</button>` : "";
  } else {
    meta = `<span class="mn">${esc(m.stageName)}</span>${rchip(r.rank)}<span>${r.t === "w" && isT ? (r.week >= r.target ? r.week + " this week · target met" : r.week + "/" + r.target + " this week") : r.t === "w" ? "weekly · +" + r.xp + " XP" : "+" + r.xp + " XP"}</span>`;
    if (h.c) meta += `<span>${appsWeek(i)} sent</span>`;
    if (h.u) { const e = repsOf(i)[t], l = !e && lastSet(i, t); if (e) meta += `<span>${setTxt(i, e)}</span>`; else if (l) meta += `<span>last ${setTxt(i, l[1])}</span>`; }
    if (synced(i, t)) meta += `<span class="sync">synced</span>`;
    if (paused) meta = `<span>Paused · streak frozen</span>`;
    else if (off && !r.done) meta = `<span class="mn">${esc(m.stageName)}</span><span>Not scheduled ${isT ? "today" : "that day"}</span>`;
    if (r.rest) meta = `<span class="mn">${esc(m.stageName)}</span><span>Rest day · streak kept</span>`;
    right = paused ? "" : `<button class="chk ${r.done ? "on" : ""} ${r.rest ? "rest" : ""}" onclick="A.tog(${i},this)" aria-label="${r.done ? "Undo" : "Complete"} ${esc(h.n)}" aria-pressed="${r.done}">${CHECK}</button>`;
  }
  const slain = r.t !== "q" && r.done, sp = S.spell && D.spells.find(x => x.k === S.spell && x.date);
  return `<div class="q ${slain ? "done" : ""} ${paused || (off && !r.done) ? "dim" : ""} ${U.hit === i ? "hit" : ""}" ${sp ? `style="--sp:${sp.c}"` : ""}>
    <button class="q-em" onclick="A.openM(${i})" aria-label="Monster: ${esc(m.name)}">${emb(i, 42, { slain })}</button>
    <button class="q-nm" onclick="A.openH(${i})"><b>${esc(h.n)}</b><small>${meta}</small></button>
    <button class="q-st ${r.cur ? "on" : ""}" onclick="A.openH(${i})" aria-label="Streak ${r.cur} ${unit(r, r.cur)}"><b>${r.cur}</b><i>${unit(r, r.cur)}</i></button>${right}</div>`;
}
function fitnessCard() {
  const r = D.hab[FIT], l = FT.last, t = td(), st = S.steps[t], goal = S.stepGoal;
  const info = l ? (l.date === t ? `Today: ${esc(l.n || "Workout")}${l.pr && l.pr.length ? " · critical hit" : ""}` : `Last battle: ${esc(l.n || "Workout")} · ${fdate(l.date)}`) : `Log workouts in Training. Each one is a battle with ${esc(mon(FIT).name)}.`;
  return `<div class="card win fitc"><div class="row"><div class="grow"><b class="f">Training grounds</b><p style="margin:2px 0 0">${info}</p></div><button class="btn sm" onclick="A.training()">Open</button></div>
    <div class="fitrow"><span>Iron Warden</span>${bar(Math.min(r.week, r.target), r.target, "boss")}<b class="f">${Math.min(r.week, r.target)}/${r.target}</b></div>
    <div class="fitrow"><span>${esc(mon(STEP).name)}</span>${bar(st ? st.v : 0, goal, "agi")}<b class="f">${st ? fmt(st.v) : 0}</b></div></div>`;
}
function viewSystem() {
  const t = vd(), isT = t === td(), vis = H.map((_, i) => i).filter(i => !Y.hidden(S, i)), now = nowGroup();
  const open = vis.filter(i => D.hab[i].t !== "q" && !Y.pausedOn(V, i, t) && (D.hab[i].t !== "d" || Y.scheduled(S, i, t)));
  const done = open.filter(i => doneOn(i, t)).length, xpDay = isT ? D.xpToday : D.ev.filter(e => e.d === t).reduce((a, e) => a + (e.xp || 0), 0);
  const score = r => (r.t === "w" ? r.cur * 7 : r.cur);
  const top = vis.map(i => D.hab[i]).filter(r => r.cur > 0).sort((a, b) => score(b) - score(a)).slice(0, 8);
  const recent = D.ev.filter(e => e.src !== "habit" && e.src !== "cal").slice(-4).reverse();
  const dt = fdate(t, { weekday: "long", day: "numeric", month: "long" });
  const secs = Y.GROUPS.map((g, gi) => {
    const ids = vis.filter(i => Y.groupOf(S, i) === gi); if (!ids.length) return "";
    const tr = ids.filter(i => D.hab[i].t !== "q" && !Y.pausedOn(V, i, t)), n = tr.filter(i => doneOn(i, t)).length;
    return `<div class="sec"><div class="gh ${gi === now ? "now" : ""} ${tr.length && n === tr.length ? "full" : ""}"><b>${g.k}</b><small>${g.sub}</small><span>${tr.length ? n + "/" + tr.length : ""}</span></div>${ids.map(qrow).join("")}</div>`;
  }).join("");
  const nh = H.length - vis.length;
  return `<div class="wrap" style="max-width:1400px">${dayStrip()}<p class="sub" style="margin:2px 2px 8px">${dt} · ${W.name}${isT ? "" : ` · <a href="#" class="dback" onclick="A.vday('');return false">back to today</a>`}</p>
    <div class="dash">${statusCard()}<div class="whisper win"><b>SYSTEM NOTIFICATION</b><span>${esc(whisper())}</span></div></div>${backupBanner()}
    <div class="dash2">${fitnessCard()}<div>${top.length ? `<div class="h2" style="margin-top:12px">Active streaks</div><div class="spot">${top.map(r => `<button class="sp" onclick="A.openH(${r.i})"><b>${r.cur}</b><i>${unit(r, r.cur)}</i><span>${esc(H[r.i].n)}</span></button>`).join("")}</div>` : ""}
      ${recent.length ? `<div class="recent">${recent.map(e => `<div><span>${esc(e.label)}</span><b class="xp">+${e.xp}</b></div>`).join("")}</div>` : ""}</div></div>
    <div class="qhead"><div class="h2" style="margin:0">${isT ? "Today's hunt" : "Hunt · " + fdate(t, { weekday: "short", day: "numeric", month: "short" })}</div><span>${done}/${open.length} slain · +${fmt(xpDay)} XP ${isT ? "today" : "that day"}</span></div>
    ${isT ? quitCard() : ""}
    <div class="cols">${secs}</div>
    <p class="hint">Tap a monster to see its lore and evolution, or a quest for its full history. Missing a day only lets that one monster return. XP, bests and achievements stay.${nh ? " " + nh + " hidden." : ""}</p></div>`;
}

/* ---------- QUESTS tab ---------- */
function viewQuests() {
  const seg = segc("qseg", [["dungeons", "Dungeons"], ["weekly", "Weekly"], ["special", "Special"], ["hidden", "Hidden"]]);
  let body = "";
  if (U.qseg === "weekly") {
    const left = 7 - Y.dow(td()), list = D.weekly.filter(q => q.active);
    body = `<p class="sub">${list.filter(q => q.done).length} of ${list.length} cleared · resets in ${left} ${left === 1 ? "day" : "days"} · ${Y.WEEKLY_XP} XP each</p>` +
      list.map(q => `<div class="qc ${q.done ? "clear" : ""}"><div class="qc-h"><b>${q.n}</b><span class="xp">+${q.xp} XP</span></div><p>${q.d}</p>${bar(q.count, q.need, q.done ? "ok" : "")}
        <div class="qc-f"><span>${q.count}/${q.need}</span>${q.done ? `<span class="cl">Cleared</span>` : ""}</div></div>`).join("");
  } else if (U.qseg === "special") {
    body = `<p class="sub">One-time challenges. Each pays out once.</p>` + D.special.map(q => `<div class="qc ${q.done ? "clear" : ""}"><div class="qc-h"><b>${q.n}</b><span class="xp">+${q.xp} XP</span></div><p>${q.d}</p>
      ${bar(q.prog, q.need, q.done ? "ok" : "")}<div class="qc-f"><span>${q.prog}/${q.need}</span>${q.done ? `<span class="cl">Cleared ${fdate(q.date)}</span>` : ""}</div></div>`).join("");
  } else if (U.qseg === "hidden") {
    const got = D.hidden.filter(q => q.done), n = D.hidden.length - got.length;
    body = `<p class="sub">${got.length} discovered · ${n} still hidden. They reveal themselves when you earn them.</p>` +
      got.map(q => `<div class="qc clear"><div class="qc-h"><b>${q.n}</b><span class="xp">+${q.xp} XP</span></div><p>${q.d}</p><div class="qc-f"><span class="cl">Discovered ${fdate(q.date)}</span></div></div>`).join("") +
      Array.from({ length: n }, () => `<div class="qc lock"><div class="qc-h"><b>???</b><span class="xp">??? XP</span></div><p>Conditions unknown.</p></div>`).join("");
  } else body = viewDungeons();
  return `<div class="wrap"><h1>Quest Journal</h1><p class="sub">Every reward comes from something you did in real life.</p>${seg}${body}</div>`;
}
const TRIALSLUG = { discipline: "charybdis", body: "polyphemos", mind: "proteus", future: "lotophagos" };
const BOSSSLUG = { discipline: "mellonax", forest: "asthenos", library: "agnoon", abyss: "kapnomora", fortress: "sideros", labyrinth: "skiaklon" };
function hpBar(dmg, hp) { const left = Math.max(0, hp - dmg); return `<div class="hp"><i style="width:${pct(left, hp)}%"></i><span>${left}/${hp} HP</span></div>`; }
function viewDungeons() {
  const r = D.hab[FIT], ironDone = r.week >= r.target;
  const iron = `<div class="qc boss"><div class="dg-h"><button class="q-em" onclick="A.openB('iron')" aria-label="Open the Iron Warden's card">${ART.emblem({ form: "golem", hue: 220, stage: 0, rank: "B", size: 64, slain: ironDone, slug: "phylax" })}</button><div class="grow"><div class="qc-h"><b>Weekly boss · The Iron Warden</b><span class="xp">+${Y.WEEKLY_XP} XP</span></div>
    <p>Each Training workout or Fitness quest this week deals one blow. Rest days never hurt you.</p></div></div>${hpBar(Math.min(r.week, r.target), r.target)}
    <div class="qc-f"><span>${ironDone ? "Defeated this week" : `${r.target - r.week} more ${r.target - r.week === 1 ? "workout" : "workouts"} this week`}</span><span>resets Monday</span></div></div>`;
  const active = D.dungeons.filter(x => x.status === "active"), busy = new Set(active.map(x => x.run.k));
  const hist = D.dungeons.filter(x => x.status !== "active").reverse();
  const dCard = x => {
    const fl = x.floors.map(f => `<div class="fl ${f.state}"><div class="fl-h"><i>${f.state === "cleared" ? "✓" : f.state === "active" ? "▸" : "·"}</i><b>${esc(f.fl.n)}</b>${f.state === "cleared" ? `<small>${fdate(f.date)}</small>` : ""}</div>
      ${f.state === "active" ? (f.fl.boss ? hpBar(f.objs.reduce((s, o) => s + o.prog, 0), f.objs.reduce((s, o) => s + o.need, 0)) : "") + f.objs.map(o => `<div class="obj"><div><span>${esc(o.n)}</span><span class="f">${o.prog}/${o.need}</span></div>${bar(o.prog, o.need, "thin")}</div>`).join("") : ""}</div>`).join("");
    return `<div class="qc dun"><div class="dg-h"><button class="q-em" onclick="A.openB('${x.def.k}')" aria-label="Open the boss card: ${esc(x.def.boss)}">${ART.emblem({ form: x.def.f, hue: x.def.h, stage: BOSSSLUG[x.def.k] === "kapnomora" ? 3 : 0, rank: "Boss", size: 64, slain: x.status === "cleared", slug: BOSSSLUG[x.def.k] })}</button><div class="grow"><div class="qc-h"><b>${esc(x.def.n)}</b><span class="xp">+${x.def.xp} XP</span></div><p>${esc(x.def.d)}</p></div></div>
      ${fl}<div class="qc-f"><span>${x.status === "cleared" ? `Cleared ${fdate(x.cleared)} · ${esc(x.def.boss)} defeated` : x.status === "abandoned" ? `Left ${fdate(x.run.ab)}` : `Entered ${fdate(x.run.s)} · no time limit`}</span>
      ${x.status === "active" ? `<button class="btn danger sm" onclick="A.leaveDungeon('${x.run.id}')">Leave</button>` : ""}</div></div>`;
  };
  return `${iron}
    ${active.length ? `<div class="h2">Inside the gates</div>${active.map(dCard).join("")}` : ""}
    <div class="h2">Dungeon entrances</div>
    <div class="gridc">${W.DUN.map(d => `<div class="qc"><div class="dg-h"><button class="q-em" onclick="A.openB('${d.k}')" aria-label="Open the boss card: ${esc(d.boss)}">${ART.emblem({ form: d.f, hue: d.h, stage: BOSSSLUG[d.k] === "kapnomora" ? 3 : 0, rank: "Boss", size: 64, slug: BOSSSLUG[d.k] })}</button><div class="grow"><div class="qc-h"><b>${d.n}</b></div><p>${d.d}</p></div></div>
      <div class="qc-f"><span>${d.floors.length} floors · boss: ${d.boss} · +${d.xp} XP</span></div>
      <div style="margin-top:10px">${busy.has(d.k) ? `<span class="tag active">Inside</span>` : `<button class="btn sm" onclick="A.startDungeon('${d.k}')">Enter</button>`}</div></div>`).join("")}</div>
    <div class="h2">Timed trials</div>${viewBosses()}
    ${hist.length ? `<div class="h2">Dungeon history</div>${hist.map(dCard).join("")}` : ""}`;
}
function bossCard(x) {
  const obj = x.objs.map(o => `<div class="obj"><div><span>${esc(o.n)}</span><span class="f">${o.prog}/${o.need}</span></div>${bar(o.prog, o.need, x.status === "won" ? "ok" : "")}</div>`).join("");
  const info = x.status === "active" ? `Day ${x.day} of ${x.def.days} · ${x.daysLeft} ${x.daysLeft === 1 ? "day" : "days"} left`
    : x.status === "won" ? `Defeated ${fdate(x.won)}` : x.status === "failed" ? `Ended ${fdate(x.end)}` : `Abandoned ${fdate(x.b.ab)}`;
  return `<div class="qc boss"><div class="dg-h"><button class="q-em" onclick="A.openB('t-${x.def.k}')" aria-label="Open the beast card for ${esc(x.def.n)}">${ART.emblem({ slug: TRIALSLUG[x.def.k], stage: 0, size: 64, form: "golem" })}</button><div class="grow"><div class="qc-h"><b>${esc(x.def.n)}</b><span class="tag ${x.status}">${x.status === "active" ? "In battle" : x.status === "won" ? "Defeated" : x.status === "failed" ? "Not cleared" : "Abandoned"}</span></div>
    <p>${esc(x.def.d)}</p></div></div>${obj}<div class="qc-f"><span>${info}</span><span class="xp">+${x.def.xp} XP</span></div>
    ${x.status === "active" ? `<div style="margin-top:10px;text-align:right"><button class="btn danger sm" onclick="A.abandon('${x.b.id}')">Abandon</button></div>` : ""}</div>`;
}
function viewBosses() {
  const active = D.bosses.filter(x => x.status === "active"), done = D.bosses.filter(x => x.status !== "active").reverse();
  const busy = new Set(active.filter(x => x.b.k).map(x => x.b.k));
  const opts = H.map((h, i) => (Y.hidden(S, i) ? "" : `<option value="${i}">${esc(h.n)}${Y.typeOf(S, i) === "q" ? " (clean days)" : ""}</option>`)).join("");
  return `<p class="sub">Trials run on a deadline. Training goals never ask for more than 6 sessions a week.</p>
    ${active.map(bossCard).join("")}
    ${Y.BOSS.filter(b => !busy.has(b.k)).map(b => `<div class="qc"><div class="dg-h"><button class="q-em" onclick="A.openB('t-${b.k}')" aria-label="Open the beast card for ${esc(b.n)}">${ART.emblem({ slug: TRIALSLUG[b.k], stage: 0, size: 64, form: "golem" })}</button><div class="grow"><div class="qc-h"><b>${b.n}</b><span class="xp">+${b.xp} XP</span></div><p>${b.d}</p></div></div>
      <div class="qc-f"><span>${b.days} days · ${b.obj.map(o => o.need + " " + o.n.toLowerCase()).join(" · ")}</span></div>
      <div style="margin-top:10px"><button class="btn sm" onclick="A.startBoss('${b.k}')">Start today</button></div></div>`).join("")}
    <details class="card"><summary class="f">Create your own trial</summary><label class="lb" for="cb-name">Name</label><input class="in" id="cb-name" style="width:100%" maxlength="40" placeholder="e.g. The Early Riser">
      <label class="lb" for="cb-h">Habit</label><select class="in" id="cb-h" style="width:100%" onchange="A.cbPreview()">${opts}</select>
      <div class="row" style="margin-top:2px"><div class="grow"><label class="lb" for="cb-n">Target</label><input class="in" id="cb-n" type="number" inputmode="numeric" min="1" value="10" style="width:100%" oninput="A.cbPreview()"></div>
      <div class="grow"><label class="lb" for="cb-d">Duration</label><select class="in" id="cb-d" style="width:100%" onchange="A.cbPreview()">${[7, 14, 21, 30, 60, 90].map(d => `<option value="${d}" ${d === 14 ? "selected" : ""}>${d} days</option>`).join("")}</select></div></div>
      <p id="cb-p" style="margin:12px 0"></p><button class="btn" onclick="A.createBoss()">Create and start</button></details>
    ${done.length ? `<details class="card"><summary class="f">Trial history (${done.length})</summary>${done.map(bossCard).join("")}</details>` : ""}`;
}

/* ---------- HUNT tab (bestiary) ---------- */
function viewHunt() {
  const list = H.map((_, i) => i).filter(i => !Y.hidden(S, i)), MY = window.MYTHOS;
  const known = list.filter(i => mon(i).defeats > 0).length;
  const card = i => {
    const m = mon(i), unk = !m.defeats, L = W.M[i], v = L.kind === "vice";
    const pips = [0, 1, 2, 3].map(k => `<i class="${m.peak >= k ? "on" : ""} ${m.stage === k ? "cur" : ""}"></i>`).join("");
    return `<button class="mc ${unk ? "unk" : ""} ${L.kind}" onclick="A.openM(${i})">${unk ? ART.emblem({ form: m.form, sig: L.sig, kind: L.kind, mod: L.mod, unknown: 1, size: 84 }) : emb(i, 84)}
      <b>${unk ? "???" : esc(m.stageName)}</b><small class="mc-t">${unk ? "Undiscovered · tap to study" : esc(L.t)}</small><small>${esc(H[i].n)}</small>
      <span class="mc-f">${rchip(m.rank)}<span>${unk ? "Undiscovered" : v ? fmt(m.defeats) + (D.hab[i].t === "q" ? " clean days" : " defeats") : fmt(m.defeats) + " days kept"}</span></span><span class="pips">${pips}</span></button>`;
  };
  const vices = list.filter(isVice), virt = list.filter(i => !isVice(i));
  const bossesSeen = W.DUN.map(d => { const runs = D.dungeons.filter(x => x.run.k === d.k), won = runs.filter(x => x.cleared).length;
    return `<div class="mc ${runs.length ? "" : "unk"}">${ART.emblem({ form: d.f, hue: d.h, stage: 3, rank: "Boss", size: 64, unknown: !runs.length, slain: won > 0 })}<b>${runs.length ? esc(d.boss) : "???"}</b><small>${esc(d.n)}</small>
      <span class="mc-f">${rchip("Boss")}<span>${won ? won + "× defeated" : runs.length ? "Encountered" : "Hidden"}</span></span></div>`; }).join("");
  const recent = D.evoEvents.slice(-6).reverse();
  return `<div class="wrap" style="max-width:1100px"><h1>The Bestiary</h1><p class="sub">${esc(MY.cycle)} · ${known} of ${list.length} creatures met.</p>
    ${(() => { const n = list.reduce((a, i) => a + [0, 1, 2, 3].filter(k => { const sl = W.M[i].slug; return (window.CREATURE_LOCAL && CREATURE_LOCAL[sl + "-" + k]) || (window.CREATURE_ART && (CREATURE_ART[sl] || []).includes(k)); }).length, 0);
      return `<p class="art-note">${n ? `${n} of ${list.length * 4} paintings added.` : "These are sketches."} Open a creature and tap <b>Artwork</b> to make ${n ? "the rest" : "its painting"}.</p>`; })()}
    <details class="myth card"><summary><span class="myth-k">The mythology of ${esc(MY.world)}</span><span class="myth-t">${esc(MY.tagline)}</span></summary>
      <p>${esc(MY.creation)}</p><p>${esc(MY.balance)}</p><p>${esc(MY.nostos)}</p><p class="muted">${esc(MY.naming)}</p></details>
    <div class="ord vice"><div class="ord-h"><b>The Hungering</b><span>Vices · ${vices.length} · they grow stronger as your streak runs, until the Final Boss is slain</span></div><div class="best">${vices.map(card).join("")}</div></div>
    <div class="ord virtue"><div class="ord-h"><b>The Kindled</b><span>Virtues · ${virt.length} · consistency makes them rise, from Fledgling to Ancient</span></div><div class="best">${virt.map(card).join("")}</div></div>
    <div class="h2">Dungeon bosses</div><div class="best">${bossesSeen}</div>
    ${recent.length ? `<div class="h2">Chronicle</div><div class="card">${recent.map(e => `<div class="tg"><span>${esc(e.name)}</span><small class="muted">${isVice(e.i) ? "weakened" : "ascended"} · ${fdate(e.d)}</small></div>`).join("")}</div>` : ""}
    <p class="bx-credit" style="margin:18px 0 0">Creature silhouettes from game-icons.net by Lorc, Delapouite, Caro Asercion, Cathelineau and Skoll, CC BY 3.0.</p></div>`;
}
/* A monster's strength, for display only: it grows with every miss or slip and weakens with every
   day you hold the line (last 14 days; weekly habits: sessions in the last 4 weeks against the target). */
function grip(i) {
  const r = D.hab[i], t = td();
  if (r.t === "w") {
    const from = Y.add(t, -27), n = (r.dates || []).filter(d => d >= from && d <= t).length, need = r.target * 4;
    if (!(r.dates || []).length) return { v: 100, none: 1, win: 0, loss: 0 };
    return { v: Math.max(0, Math.round(100 - (100 * n) / need)), win: n, loss: Math.max(0, need - n), weeks: 1 };
  }
  let win = 0, loss = 0, n = 0;
  for (let k = 0; k < 14; k++) {
    const d = Y.add(t, -k), x = Y.dayStatus(V, i, d, t);
    if (x === "rest" || x === "off" || x === "paused" || x === "future" || x === "open") continue;
    n++; if (x === "done" || x === "clean") win++; else if (x === "miss" || x === "slip") loss++;
  }
  if (!win && !loss) return { v: 100, none: 1, win, loss, n };
  return { v: n ? Math.round((100 * (n - win)) / n) : 100, win, loss, n };
}
const gripName = g => (g.none ? "Unchallenged" : g.v >= 75 ? "Ascendant" : g.v >= 50 ? "Strong" : g.v >= 25 ? "Wounded" : g.v > 0 ? "Broken" : "Fading");
const ORN = `<svg class="bx-orn" viewBox="0 0 240 14" aria-hidden="true"><path d="M0 7H96M144 7H240" stroke="currentColor" stroke-width=".8"/><path d="M120 1L128 7L120 13L112 7Z" fill="none" stroke="currentColor"/><circle cx="120" cy="7" r="1.6" fill="currentColor"/><path d="M100 7L106 4V10ZM140 7L134 4V10Z" fill="currentColor"/></svg>`;
/* where you make the creature's paintings: a prompt per stage, and the image you add from Photos */
function studio(i) {
  const L = W.M[i], m = mon(i), lab = window.ART_DIRECTION ? ART_DIRECTION.LABEL[L.kind] : ["0", "1", "2", "3"];
  const own = k => !!(window.CREATURE_LOCAL && CREATURE_LOCAL[L.slug + "-" + k]), repo = k => !!(window.CREATURE_ART && (CREATURE_ART[L.slug] || []).includes(k));
  const done = [0, 1, 2, 3].filter(k => own(k) || repo(k)).length;
  const row = k => {
    const has = own(k) || repo(k);
    const th = ART.emblem({ form: m.form, sig: L.sig, kind: L.kind, slug: L.slug, hue: m.hue, eye: L.e, env: L.env, mod: L.mod, stage: k, rank: m.rank, size: 72, noArt: !has });
    return `<div class="st-row ${has ? "has" : ""}"><div class="st-th">${th}</div><div class="st-i"><b>Stage ${k} · ${esc(lab[k])}</b><small>${esc(L.ev[k])} · ${has ? (own(k) ? "painted on this phone" : "painted") : "sketch only"}</small>
      <div class="st-b"><button class="btn ghost sm" onclick="A.artCopy(${i},${k},'new')">${k ? "Full prompt" : "Copy prompt"}</button>${k ? `<button class="btn ghost sm" onclick="A.artCopy(${i},${k},'edit')">Evolve prompt</button>` : ""}
      <label class="btn sm st-add">${has ? "Replace" : "Add painting"}<input type="file" accept="image/*" onchange="A.artAdd(${i},${k},this)"></label>${own(k) ? `<button class="btn ghost sm" onclick="A.artDel(${i},${k})">Remove</button>` : ""}</div></div></div>`;
  };
  return `<details class="bx-studio" ${U.studio === i ? "open" : ""} ontoggle="A.studio(${i},this.open)"><summary>Artwork · ${done} of 4 stages painted</summary>
    <div class="st-help"><p><b>1.</b> Tap <b>Copy prompt</b> for stage 0 and paste it into a free image generator such as Gemini or ChatGPT.</p>
    <p><b>2.</b> Save the image to Photos, then tap <b>Add painting</b>.</p>
    <p><b>3.</b> For stages 1 to 3, attach your previous stage's painting in the generator and use <b>Evolve prompt</b>, so it stays the same creature as it grows stronger.</p>
    <p class="muted">Paintings are cropped to a square and kept on this device, apart from your habit history.</p></div>
    ${[0, 1, 2, 3].map(row).join("")}</details>`;
}
function bossSheet(k) {
  const B = BOSSLORE[k], tr = B.trial ? Y.BOSS.find(b => b.k === B.trial) : null, def = k === "iron" || tr ? null : W.DUN.find(d => d.k === k);
  const sec = (h, body, cls) => `<section class="bx-s ${cls || ""}"><h3>${h}</h3>${body}</section>`, P = x => `<p>${esc(x)}</p>`;
  let meter = "", stats = "";
  if (k === "iron") {
    const r = D.hab[FIT], done = r.week >= r.target, left = Math.max(0, r.target - r.week);
    meter = `<section class="bx-power"><div class="bx-ph"><span>Its strength</span><b>${done ? "Defeated this week" : left + " blows to go"}</b></div>
      <div class="bx-meter"><i style="width:${Math.max(3, 100 - pct(Math.min(r.week, r.target), r.target))}%"></i></div>
      <p>Each Training workout or Fitness quest this week deals one blow. Rest days never hurt you. He stands up again every Monday.</p>
      <div class="bx-stats"><div><b>${Math.min(r.week, r.target)}</b><span>blows this week</span></div><div><b>${r.target}</b><span>weekly target</span></div><div><b>+${Y.WEEKLY_XP}</b><span>XP when it falls</span></div></div></section>`;
  } else if (tr) {
    const runs = D.bosses.filter(x => x.b.k === tr.k), act = runs.find(x => x.status === "active"), won = runs.filter(x => x.status === "won").length;
    const tot = act ? act.objs.reduce((s, o) => s + o.need, 0) : 0, got = act ? act.objs.reduce((s, o) => s + Math.min(o.prog, o.need), 0) : 0;
    meter = `<section class="bx-power"><div class="bx-ph"><span>Its trial</span><b>${act ? "Day " + act.day + " of " + tr.days : won ? "Defeated " + won + (won === 1 ? " time" : " times") : "Not yet begun"}</b></div>
      <div class="bx-meter"><i style="width:${act ? Math.max(3, 100 - pct(got, tot)) : 100}%"></i></div>
      <p>${esc(tr.d)}</p>
      <div class="bx-stats"><div><b>${tr.days}</b><span>days to answer it</span></div><div><b>${won}</b><span>times defeated</span></div><div><b>+${tr.xp}</b><span>XP when it falls</span></div></div>
      ${act ? "" : `<p class="bx-today"><button class="btn sm" onclick="A.closeSheet();A.startBoss('${tr.k}')">Start today</button></p>`}</section>`;
  } else {
    const runs = D.dungeons.filter(x => x.def.k === k), act = runs.find(x => x.status === "active"), won = runs.filter(x => x.status === "cleared").length;
    const cur = act || runs[runs.length - 1], cleared = cur ? cur.floors.filter(f => f.state === "cleared").length : 0, n = def.floors.length;
    meter = `<section class="bx-power"><div class="bx-ph"><span>Its dungeon</span><b>${act ? "You are inside" : won ? "Defeated " + won + (won === 1 ? " time" : " times") : "Not yet entered"}</b></div>
      <div class="bx-meter"><i style="width:${act ? Math.max(3, 100 - Math.round(cleared / n * 100)) : 100}%"></i></div>
      <p>${esc(def.d)}</p>
      <div class="bx-stats"><div><b>${act ? cleared : won ? n : 0}/${n}</b><span>floors cleared</span></div><div><b>${won}</b><span>times defeated</span></div><div><b>+${def.xp}</b><span>XP when it falls</span></div></div>
      ${act ? "" : `<p class="bx-today"><button class="btn sm" onclick="A.closeSheet();A.startDungeon('${k}')">Enter ${esc(def.n.replace(/^The /, "The "))}</button></p>`}</section>`;
  }
  const floors = tr ? sec("How to Face It", `<div class="bx-log" style="display:block">${tr.obj.map(o => `<div style="display:block;margin:6px 0"><b>${esc(o.n)} × ${o.need}</b></div>`).join("")}<small class="muted">${tr.days} days, starting the day you begin.</small></div>`) : def ? sec("How to Reach It", `<div class="bx-log" style="display:block">${def.floors.map(f => `<div style="display:block;margin:6px 0"><b>${esc(f.n)}</b><br><small class="muted">${f.obj.map(o => esc(o.n) + " × " + o.need).join(" · ")}</small></div>`).join("")}</div>`) : "";
  return `<article class="bx vice boss" role="dialog" aria-modal="true" aria-label="${esc(B.n)}" style="--mh:${B.h};--me:${B.e}">
    <button class="bx-x" onclick="A.closeSheet()" aria-label="Close the bestiary">✕</button><div class="bx-scroll">
    <header class="bx-hero"><div class="bx-art painted">${ART.emblem({ slug: B.slug, stage: 0, size: 520, hero: 1, rank: B.r, form: "golem", hue: B.h })}</div>
      <div class="bx-plate"><div class="bx-kick">${tr ? "Beast of the Odyssey" : "Guardian of the Gates"} · ${esc(B.cls.split(" · ").pop())} · ${B.r}-Rank</div>
        <h1 class="bx-name">${esc(B.n)}</h1><div class="bx-title">${esc(B.t)} · Final Boss</div>
        <div class="bx-vice"><span>Known as</span><b>${esc(B.boss)}</b></div></div></header>
    ${meter}${ORN}
    ${sec("The Legend", `<p class="bx-drop">${esc(B.look)}</p>${P(B.anatomy)}`)}
    ${sec("Its Meaning", P(B.sym))}${sec("Origin", P(B.origin))}${sec("Nature", P(B.nature))}
    ${sec("The Tale", B.story.map(P).join(""))}
    ${sec("Its Hold on You", P(B.hold))}${floors}
    ${sec("Counter-Spell", P(B.rite), "bx-rite")}${sec("When It Falls", P(B.fall), "bx-win")}
    <button class="btn ghost bx-close" onclick="A.closeSheet()">Close the bestiary</button></div></article>`;
}
function monsterSheet(i) {
  const m = mon(i), r = D.hab[i], L = W.M[i], evo = m.evo, q = r.t === "q", v = L.kind === "vice", MY = window.MYTHOS;
  const un = n => (r.t === "w" ? (n === 1 ? "week" : "weeks") : n === 1 ? "day" : "days"), g = grip(i), nextEvo = evo.find(x => x > r.cur), slain = !q && r.done;
  /* vices: their strength falls as you win. virtues: their power is how consistently you keep the rite */
  const pw = g.none ? 0 : 100 - g.v, pa = ART.artFile(L.slug, m.stage);
  const meter = v ? { k: "Its strength", lab: gripName(g), pct: g.none ? 100 : Math.max(3, g.v), cls: "g-" + gripName(g).toLowerCase() }
    : { k: "Its power", lab: g.none ? "Dormant" : pw >= 75 ? "Radiant" : pw >= 50 ? "Growing" : pw >= 25 ? "Stirring" : pw > 0 ? "Faint" : "Dormant", pct: Math.max(3, pw), cls: "p-" + (g.none ? "dormant" : pw >= 75 ? "radiant" : pw >= 50 ? "growing" : pw >= 25 ? "stirring" : "faint") };
  const custom = (S.mlore[i] || "").trim(), cname = (S.mname[i] || "").trim(), twin = L.twin != null && W.M[L.twin] ? L.twin : null;
  const ladder = m.names.map((n, k) => `<div class="ev ${m.peak >= k ? "on" : ""} ${m.stage === k ? "cur" : ""}">${ART.emblem({ form: m.form, sig: L.sig, kind: L.kind, slug: L.slug, hue: m.hue, eye: L.e, env: L.env, mod: L.mod, stage: k, rank: m.rank, size: 64, unknown: m.peak < k })}
    <b>${m.peak >= k ? esc(n) : "???"}</b><small>${k ? evo[k - 1] + " " + (r.t === "w" ? "weeks" : "days") : v ? "full power" : "first form"}${m.evoDates[k - 1] ? " · " + fdate(m.evoDates[k - 1]) : ""}</small></div>`).join("");
  const last = (q ? r.clean : r.dates).slice(-10).reverse();
  const cost = v ? [["body", "Body"], ["mind", "Mind"], ["will", "Discipline"], ["future", "Future"]].map(([k, n]) => `<div class="bx-c"><dt>${n}</dt><dd>${esc(L.cost[k])}</dd></div>`).join("") : "";
  const sub = g.none ? (v ? "No battles recorded yet. Its full strength is waiting for you." : "Not yet awakened. Keep the rite and it will stir.")
    : g.weeks ? `${g.win} of ${g.win + g.loss} sessions in the last four weeks.`
    : `${g.win} of the last ${g.n} days kept${g.loss ? `, ${g.loss} ${g.loss === 1 ? (q ? "slip" : "missed") : q ? "slips" : "missed"}` : ""}. ${v ? `Every ${q ? "slip" : "miss"} feeds it; every day of discipline weakens it.` : "Every kept day strengthens it; a missed day lets it dim."}`;
  const sec = (h, body, cls) => `<section class="bx-s ${cls || ""}"><h3>${h}</h3>${body}</section>`, P = t => `<p>${esc(t)}</p>`;
  const story = v
    ? sec("The Legend", `<p class="bx-drop">${esc(L.look)}</p>${P(L.anatomy)}`) + sec("Its Meaning", P(L.sym) + (custom ? `<blockquote class="bx-own"><span>In your own words</span>${esc(custom)}</blockquote>` : ""))
      + sec("Origin", P(L.origin)) + sec("Nature", P(L.nature) + `<p class="bx-mind"><b>Its hold on the mind.</b> ${esc(L.mind)}</p>`)
      + sec("Its Temptation", P(L.lure) + `<p class="bx-mind"><b>Why it's hard to resist.</b> ${esc(L.hard)}</p>`)
      + sec("What It Takes From You", `<dl class="bx-cost">${cost}</dl>`) + sec("If It Grows Stronger", P(L.grows) + `<p class="muted bx-sm">${esc(L.rise)}</p>`)
      + sec("Why It Must Fall", `<p class="bx-why">${esc(L.why)}</p>`) + (L.rite ? sec("Counter-Spell", P(L.rite), "bx-rite") : "") + sec("When It Is Sealed", P(L.fall), "bx-win")
    : sec("The Legend", `<p class="bx-drop">${esc(L.look)}</p>${P(L.anatomy)}`) + sec("Its Meaning", P(L.sym) + (custom ? `<blockquote class="bx-own"><span>In your own words</span>${esc(custom)}</blockquote>` : ""))
      + sec("Origin", P(L.origin)) + sec("Nature", P(L.nature) + `<p class="bx-mind"><b>Its bond with the mind.</b> ${esc(L.mind)}</p>`)
      + sec("The Gift", `<p class="bx-gift">${esc(L.gift)}</p>${P(L.why)}`) + sec("Each Day You Keep the Rite", P(L.daily) + `<p class="muted bx-sm">${esc(L.grows)} ${esc(L.rise)}</p>`)
      + sec("If Neglected", P(L.fall), "bx-shadow") + sec("The Transformation", `<p>${esc(L.becomes)}</p>`, "bx-win");
  return `<article class="bx ${L.kind}" role="dialog" aria-modal="true" aria-label="${esc(m.stageName)}" style="--mh:${L.h};--me:${L.e == null ? L.h : L.e}">
    <button class="bx-x" onclick="A.closeSheet()" aria-label="Close the bestiary">✕</button><div class="bx-scroll">
    <header class="bx-hero"><div class="bx-art ${pa ? "painted" : "sketch"}">${emb(i, 520, { hero: 1 })}${slain ? `<div class="bx-stamp">${v ? "Defeated today" : "Kept today"}</div>` : ""}${pa ? (pa.exact ? "" : `<div class="bx-tag">Painting of an earlier stage</div>`) : `<button class="bx-tag" onclick="A.studio(${i},1);document.querySelector('.bx-studio').open=true;document.querySelector('.bx-studio').scrollIntoView({behavior:'smooth'})">Sketch · add the painting ›</button>`}</div>
      <div class="bx-plate"><div class="bx-kick">${v ? "The Hungering" : "The Kindled"} · ${esc(L.cls.split(" · ").pop())} · ${m.rank}-Rank</div>
        <h1 class="bx-name">${esc(m.stageName)}</h1>
        <div class="bx-title">${esc(cname ? "Your name for this " + (v ? "foe" : "ally") : L.t)} · ${v ? ["Stirring", "Risen", "Armoured", "Final Boss"][m.stage] : ["Fledgling", "Awakened", "Exalted", "Ancient"][m.stage]}</div>
        <div class="bx-vice"><span>${v ? "Embodies" : "Grants"}</span><b>${esc(L.embodies)}</b></div>
        <div class="bx-habit">${v ? "Defeated by" : "Strengthened by"} <button onclick="A.openH(${i})">${esc(H[i].n)} ›</button> ${chips(i)}</div></div></header>

    <section class="bx-power"><div class="bx-ph"><span>${meter.k}</span><b class="${meter.cls}">${meter.lab}${g.none ? "" : " · " + (v ? g.v : pw) + "%"}</b></div>
      <div class="bx-meter"><i style="width:${meter.pct}%"></i></div><p>${sub}</p>
      <div class="bx-stats"><div><b>${r.cur}</b><span>current ${un(r.cur)}</span></div><div><b>${r.best}</b><span>best ${un(r.best)}</span></div><div><b>${fmt(m.defeats)}</b><span>${v ? (q ? "clean days" : "defeats") : "days kept"}</span></div>
        <div><b>${nextEvo ? nextEvo - r.cur : "✦"}</b><span>${nextEvo ? un(nextEvo - r.cur) + (v ? " until it weakens" : " to its next form") : v ? "sealed" : "ancient form"}</span></div></div>
      <p class="bx-today">${slain ? `Today: <b>${v ? "defeated" : "kept"}</b>. +${r.xp} XP` : q ? `Each clean day holds it back. +${r.xp} XP per day` : `${v ? "Defeat it" : "Keep the rite"} today: +${r.xp} XP`}</p></section>
    ${ORN}
    ${story}
    ${twin != null ? `<section class="bx-s bx-twin"><h3>Its Twin</h3><button class="bx-twinb" onclick="A.openM(${twin})">${emb(twin, 56)}<span><b>${esc(mon(twin).stageName)}</b><small>${esc(W.M[twin].t)} · ${esc(H[twin].n)}</small></span></button><p class="muted bx-sm">${v ? "Born from the same need. Every day you starve this vice, the need it feeds on returns to its Kindled twin." : "Born from the same need as one of the Hungering. Cultivating this virtue gives that need a better shore."}</p></section>` : ""}
    ${ORN}
    <section class="bx-s"><h3>${v ? "Its Decline" : "Its Ascension"}</h3><div class="evl bx-evl">${ladder}</div>
      <p class="bx-stage"><b>Now · ${esc(m.names[m.stage])}.</b> ${esc(L.stages[m.stage])}</p>${m.stage < 3 ? `<p class="bx-stage nx"><b>Next · ${m.peak > m.stage ? esc(m.names[m.stage + 1]) : "???"}.</b> ${esc(L.stages[m.stage + 1])}</p>` : ""}
      <p class="bx-note">${v ? "As your streak grows, it grows stronger: risen at" : "As your streak grows, it ascends: awakened at"} ${evo[0]}, ${v ? "armoured" : "exalted"} at ${evo[1]} and ${v ? "final boss" : "ancient"} at ${evo[2]} ${r.t === "w" ? "weeks" : "days"}. Each stage drops a Rift Core; the last drops an Ancient Core and the title “${v ? "Sealer of " : "Bonded to "}${esc(m.name)}”. ${v ? "A broken streak shrinks it back toward its first form" : "A broken streak returns it to its first form"}, but every victory stays in your history.</p></section>
    ${last.length ? `<section class="bx-s"><h3>Recent Days</h3><div class="bx-log">${last.map(d => `<div><span>${fdate(d, { weekday: "short", day: "numeric", month: "short" })}</span><small>${synced(i, d) ? "synced" : q ? "clean day" : "manual"}</small></div>`).join("")}</div></section>` : ""}
    ${studio(i)}
    <details class="bx-cust"><summary>Customise this creature</summary><div class="card"><label class="lb" style="margin-top:0">Name</label><input class="in" style="width:100%" maxlength="40" value="${esc(S.mname[i] || "")}" placeholder="${esc(L.n)}" onchange="A.mname(${i},this.value)">
      <label class="lb">Your own words about it (shown under its meaning)</label><textarea class="in" rows="3" style="width:100%" maxlength="240" placeholder="${esc(L.lore)}" onchange="A.mlore(${i},this.value)">${esc(S.mlore[i] || "")}</textarea>
      <label class="lb">Rank (sets the XP per day)</label><div class="seg sm" style="margin:4px 0 0">${Object.keys(W.RANK).map(k => `<button class="${m.rank === k ? "on" : ""}" onclick="A.setRank(${i},'${k}')">${k} ${W.RANK[k]}</button>`).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="btn ghost sm" onclick="A.openH(${i})">Quest history</button><button class="btn ghost sm" onclick="A.mreset(${i})">Reset to default</button></div></div></details>
    ${L.sig != null && window.SIGILS && SIGILS[L.sig] && !(window.CREATURE_ART && CREATURE_ART[L.slug]) ? `<p class="bx-credit">Silhouette: ${esc(SIGILS[L.sig].by)}, game-icons.net, CC BY 3.0</p>` : ""}
    <button class="btn ghost bx-close" onclick="A.closeSheet()">Close the bestiary</button></div></article>`;
}

/* ---------- HUNTER tab ---------- */
function viewHunter() {
  const seg = segc("hseg", [["status", "Status"], ["magic", "Magic"], ["gear", "Inventory"], ["titles", "Titles"]]);
  const body = U.hseg === "magic" ? viewMagic() : U.hseg === "gear" ? viewGear() : U.hseg === "titles" ? viewTitles() : viewStatus();
  return `<div class="wrap"><h1>Hunter</h1><p class="sub">${esc(S.name || "Player")} of ${W.academy}.</p>${seg}${body}</div>`;
}
function viewStatus() {
  const L = D.level, R = D.rankInfo, nr = D.nextRank;
  const hist = D.levelHist.map(x => ({ d: x.d, t: "Reached level " + x.lv })).concat(D.rankHist.slice(1).map(x => ({ d: x.d, t: "Promoted to " + Y.RANKS[x.r].n, rk: 1 })))
    .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.rk || 0) - (a.rk || 0))).slice(0, 24);
  const feeds = k => H.map((h, i) => (Y.attrsOf(i).includes(k) && !Y.hidden(S, i) ? h.n : null)).filter(Boolean);
  const extra = { AGI: " Also: steps and Training's pull-ups.", END: " Also: Training's core exercises.", STR: " Also: Training PRs and push-ups, pull-ups, dips." };
  return `<section class="win pwin"><div class="top">${sigil(R)}<div class="st-main"><div class="st-name">${esc(S.name || "Player")}</div>
      <button class="st-title" style="padding:0" onclick="A.sheet('titles')">${esc(curTitle() || "Equip a title")} ›</button>
      <div class="st-row"><span class="lv">LV<b>${L.lv}</b></span><span class="lv">${R.n}</span><span class="cp">⚔ ${fmt(D.power)}</span></div>${bar(L.into, L.need)}
      <div class="st-xp"><span>${fmt(L.into)} / ${fmt(L.need)} XP</span><span>${fmt(L.toNext)} to Lv ${L.lv + 1}</span></div></div></div>
      <div class="kv"><div><span>Total XP</span><b>${fmt(D.total)}</b></div><div><span>Monsters defeated</span><b>${fmt(D.defeats)}</b></div><div><span>Quests completed</span><b>${fmt(D.questsDone)}</b></div>
      <div><span>Longest active streak</span><b>${D.curMax} days</b></div><div><span>Personal best streak</span><b>${D.bestMax} days</b></div>
      <div><span>Achievements</span><b>${D.achCount}/${Y.ACH.length}</b></div><div><span>Journey</span><b>Day ${D.daysJourney}</b></div><div><span>Combat Power</span><b>${fmt(D.power)}</b></div></div></section>
    <div class="row" style="justify-content:space-between;margin:20px 2px 9px"><div class="h2" style="margin:0">Attributes</div><span class="f muted">${D.pointsLeft} of ${D.points} points free${D.points - D.pointsLeft ? ` · <button class="lnk" onclick="A.allocReset()">reassign</button>` : ""}</span></div>
    <div class="card">${Y.ATTR_KEYS.map(k => { const a = D.attrs[k]; return `<div class="attr"><div class="ah"><b class="a-${k}" style="background:none">${k}</b><span>${a.n} <small class="muted">Lv ${a.lv}</small></span>
      ${a.alloc || D.pointsLeft ? `<span class="pt"><button onclick="A.alloc('${k}',-1)" aria-label="Remove a point" ${a.alloc ? "" : "disabled"}>−</button><button onclick="A.alloc('${k}',1)" aria-label="Add a point" ${D.pointsLeft ? "" : "disabled"}>+</button></span>` : ""}<em>${a.value}</em></div>
      ${bar(a.into, a.need, "thin")}<p>${fmt(a.xp)} XP · ${fmt(a.need - a.into)} to level ${a.lv + 1}${a.alloc ? ` · +${a.alloc} from points` : ""}. ${a.d}${feeds(k).length ? " Trained by: " + feeds(k).map(esc).join(", ") + "." : ""}${extra[k] || ""}</p></div>`; }).join("")}
      <p class="hint" style="text-align:left">Attribute values and Combat Power are a game picture of your consistency, not medical measurements. Points you assign change these values only, never XP.</p></div>
    <div class="h2">${nr ? "Next rank: " + nr.n : "Highest rank reached"}</div><div class="card">${nr ? nr.reqs.map(x => `<div class="req ${x.met ? "met" : ""}"><i>${x.met ? "✓" : ""}</i><span>${x.n}</span><small>${fmt(Math.min(x.cur, x.need))}/${fmt(x.need)}</small></div>`).join("") : "<p>You stand at the top. The System has nothing left to grade.</p>"}</div>
    <div class="h2">Progression history</div><div class="card">${hist.length ? `<div class="tl">${hist.map(x => `<div class="${x.rk ? "rk" : ""}"><b>${x.t}</b><span>${fdate(x.d, { day: "numeric", month: "short", year: "numeric" })}</span></div>`).join("")}</div>` : "<p>Defeat your first monsters to start your history.</p>"}</div>
    ${xpRules()}`;
}
function xpRules() {
  const byRank = Object.keys(W.RANK).map(k => { const names = H.map((h, i) => (Y.rankOf(S, i) === k ? h.n : null)).filter(Boolean); return names.length ? `<tr><td><b>${k}-Rank monsters</b><br><small>${names.map(esc).join(", ")}</small></td><td>${W.RANK[k]} XP</td></tr>` : ""; }).join("");
  return `<div class="h2">How XP works</div><div class="card"><table class="xt">${byRank}
      <tr><td><b>Quit monsters</b><br><small>XP for every clean day at the monster's rank. A slip resets only the streak.</small></td><td>rank XP</td></tr>
      <tr><td><b>Streak bonuses</b><br><small>3, 7, 14, 30, 60, 100 days (weekly habits: 2, 4, 8, 12, 26, 52 weeks), once per habit</small></td><td>${Y.MS_XP.join(" / ")}</td></tr>
      <tr><td><b>Training</b><br><small>A workout completes the Fitness quest. A day with a personal record is a critical hit. Push-ups, pull-ups, plank, sit-ups and dips are Evening quests with their own monsters.</small></td><td>+${Y.PR_XP}</td></tr>
      <tr><td><b>Weekly quests</b></td><td>${Y.WEEKLY_XP} XP</td></tr>
      <tr><td><b>Dungeon floors and clears</b></td><td>${Y.FLOOR_XP} / 450–600</td></tr>
      <tr><td><b>Special and hidden quests, trials</b><br><small>One time each (trials each time you win)</small></td><td>50–500 XP</td></tr></table>
      <p class="hint" style="text-align:left">XP is recalculated from your history every time, so undoing a check removes its XP and nothing can be farmed. Re-syncing Training or steps never pays twice: rewards are tied to the day. Weekly habits earn XP for at most target + 2 sessions a week. Opening the app, weight changes, items and potions never give XP.</p></div>`;
}
function viewMagic() {
  const learned = D.spells.filter(s => s.date).length;
  const sp = D.spells.map(s => `<div class="spell ${s.date ? "on" : ""} ${S.spell === s.k ? "sig" : ""}" style="--c:${s.c}"><div class="rune"></div><div class="grow"><b>${s.date ? s.n : "Sealed spell"}</b>
    <p>${s.date ? esc(s.d) : "Unlock: " + esc(s.req)}</p>${s.date ? `<small>Learned ${fdate(s.date)}</small>` : ""}</div>${s.date ? `<button class="btn ${S.spell === s.k ? "" : "ghost"} sm" onclick="A.spell('${s.k}')">${S.spell === s.k ? "Signature" : "Use"}</button>` : ""}</div>`).join("");
  const matName = k => W.MAT[k].n;
  const pots = D.potions.map(p => `<div class="pot ${p.date ? "" : "locked"}"><div class="btl">${ART.bottle(p.date ? p.c : "#2a3456", 38)}</div><div class="grow">
    <div class="qc-h"><b>${p.date ? p.n : "Unknown recipe"}</b><span class="rar" style="color:${(W.RARITY[p.r] || {}).c}">${p.r}</span></div>
    <p>${p.date ? esc(p.d) : "Unlock: " + esc(p.req)}</p>
    ${p.date ? `<div class="ing">${Object.keys(p.need).map(m => `<span class="${D.mats[m].have >= p.need[m] ? "ok" : ""}">${matName(m)} ${Math.min(D.mats[m].have, p.need[m])}/${p.need[m]}</span>`).join("")}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm" onclick="A.craft('${p.k}')" ${p.can ? "" : "disabled"}>Brew</button>${p.have ? `<button class="btn ghost sm" onclick="A.drink('${p.k}')">Drink (${p.have})</button>` : ""}<small class="muted">${p.brewed ? p.brewed + " brewed" : ""}</small></div>` : ""}</div></div>`).join("");
  return `<p class="sub">Spells are learned at Duskhaven through real milestones. Your signature spell plays when you slay a monster.</p>
    <div class="h2">Spellbook <small class="muted">${learned}/${D.spells.length}</small></div><div class="card">${sp}</div>
    <div class="h2">Alchemy</div><p class="sub">Monsters drop materials as you defeat them. Potions are collectibles: drinking one wraps your status in its aura for the day. They're fictional rewards, not real supplements, and never change XP.</p>
    <div class="card">${pots}</div>${materials()}`;
}
function materials() {
  return `<div class="h2">Materials</div><div class="mats">${Object.keys(W.MAT).map(k => { const m = D.mats[k]; return `<div class="mat"><i style="background:${W.MAT[k].c}"></i><b>${m.have}</b><span>${W.MAT[k].n}</span></div>`; }).join("")}</div>
    <p class="hint" style="text-align:left">Each monster drops its essence every ${W.DROP_EVERY} defeats. Rift Cores drop when a monster evolves, Ancient Cores at its ancient form, Dungeon Sigils from cleared dungeons and trials.</p>`;
}
function viewGear() {
  const slots = Object.keys(W.SLOTS).map(s => { const it = D.gear[s], col = it ? W.RARITY[it.r].c : "#3a4570";
    return `<div class="slot" style="--rc:${col}">${ART.itemIcon(s, col, 30)}<small>${W.SLOTS[s]}</small><b>${it ? esc(it.n) : "Empty"}</b></div>`; }).join("");
  const order = Object.keys(W.RARITY);
  const items = D.items.slice().sort((a, b) => (!!b.date - !!a.date) || order.indexOf(a.r) - order.indexOf(b.r)).map(it => { const col = W.RARITY[it.r].c, on = S.gear[it.s] === it.k && it.date;
    return `<div class="item ${it.date ? "" : "locked"} ${on ? "eq" : ""}" style="--rc:${col}">${ART.itemIcon(it.s, it.date ? col : "#3a4570", 30)}<div class="grow"><b>${it.date ? esc(it.n) : "Sealed " + W.SLOTS[it.s].toLowerCase()}</b>
      <small><span style="color:${col}">${it.r}</span> · ${W.SLOTS[it.s]} · +${it.power} power</small><p>${it.date ? "Earned " + fdate(it.date) + " · " + esc(it.req) : "Unlock: " + esc(it.req)}</p></div>
      ${it.date ? `<button class="btn ${on ? "" : "ghost"} sm" onclick="A.equip('${it.s}','${it.k}')">${on ? "Equipped" : "Equip"}</button>` : ""}</div>`; }).join("");
  return `<p class="sub">Gear is earned from milestones, never random. It adds Combat Power and changes nothing about XP or your quests.</p>
    <div class="slots">${slots}</div><div class="h2">Items <small class="muted">${D.items.filter(x => x.date).length}/${D.items.length}</small></div><div class="card">${items}</div>
    <div class="h2">Potions in your bag</div><div class="card">${D.potions.filter(p => p.have).map(p => `<div class="tg"><span>${p.n}</span><b class="f">×${p.have}</b></div>`).join("") || "<p>None yet. Brew potions under Magic.</p>"}</div>${materials()}`;
}
function viewTitles() {
  return `<p class="sub">${D.achCount} of ${D.ach.length} achievements. Each unlocks a title; evolving a monster to its ancient form adds a slayer title.</p>
    <button class="btn ghost" style="margin-bottom:12px" onclick="A.sheet('titles')">Equip a title</button>
    <div class="achs">${D.ach.map(a => a.date
      ? `<div class="ach got"><b>${a.n}</b><p>${a.d}</p><small>Title: ${a.t} · ${fdate(a.date)}</small></div>`
      : a.hid ? `<div class="ach hid"><b>???</b><p>Hidden achievement</p></div>` : `<div class="ach"><b>${a.n}</b><p>${a.d}</p><small>Title: ${a.t}</small></div>`).join("")}</div>`;
}

/* ---------- MORE tab ---------- */
function viewMore() {
  const seg = segc("mseg", [["fitness", "Fitness"], ["history", "History"], ["settings", "Settings"]]);
  const body = U.mseg === "history" ? viewHistory() : U.mseg === "settings" ? viewSettings() : viewFitness();
  return `<div class="wrap"><h1>${U.mseg === "history" ? "History" : U.mseg === "settings" ? "Settings" : "Fitness"}</h1><p class="sub">${U.mseg === "fitness" ? "Your real-world battles: workouts, steps and weight." : U.mseg === "history" ? "Every reward, streak and day on record." : "Your profile, notifications and data."}</p>${seg}${body}</div>`;
}
function viewFitness() {
  const t = td(), r = D.hab[FIT], ses = FT.sessions.slice().reverse();
  const month = t.slice(0, 7), mCount = new Set(FT.sessions.filter(x => x.date.startsWith(month)).map(x => x.date)).size;
  const prDays = (X.prs || []).length, calH = H.map((h, i) => i).filter(i => H[i].u && !S.hidden[i]);
  const days = []; for (let k = 13; k >= 0; k--) days.push(Y.add(t, -k));
  const maxS = Math.max(S.stepGoal, ...days.map(d => (S.steps[d] || {}).v || 0));
  const st = S.steps[t];
  return `<div class="card win fitc"><div class="row"><div class="grow"><b class="f">Training</b><p style="margin:2px 0 0">Log workouts there. Each workout day defeats ${esc(mon(FIT).name)} and strikes the weekly Iron Warden.</p></div><button class="btn sm" onclick="A.training()">Open Training</button></div></div>
    <div class="g3"><div class="tile"><b>${r.week}/${r.target}</b><span>this week</span></div><div class="tile"><b>${mCount}</b><span>this month</span></div><div class="tile"><b>${prDays}</b><span>PR days</span></div></div>
    <div class="h2">Recent battles</div><div class="card">${ses.length ? ses.slice(0, 10).map(x => `<div class="tg"><span><b class="f">${esc(x.n || "Workout")}</b><br><small class="muted">${fdate(x.date, { weekday: "short", day: "numeric", month: "short" })}${x.pr && x.pr.length ? " · critical hit: " + x.pr.map(esc).join(", ") : ""}</small></span><span class="sync">synced</span></div>`).join("")
      : "<p>No workouts in Training yet. Moved your history from the old Fitness app? Import it in Training under ⚙.</p>"}</div>
    ${calH.length ? `<div class="h2">Calisthenics · Evening quests</div><div class="card">${calH.map(i => { const e = repsOf(i)[t], l = lastSet(i); return `<button class="tg" style="width:100%;text-align:left" onclick="A.openH(${i})"><span><b class="f">${esc(H[i].n)}</b><br><small class="muted">${D.hab[i].cur} ${unit(D.hab[i], D.hab[i].cur)} · ${e ? "today " + setTxt(i, e) : l ? "last " + setTxt(i, l[1]) : "no sets yet"}</small></span><span>${D.hab[i].done ? "✓" : "›"}</span></button>`; }).join("")}</div>` : ""}
    <div class="h2">Steps · ${esc(mon(STEP).name)}</div>
    <div class="card"><div class="wi"><input class="in big" id="sv" type="number" inputmode="numeric" placeholder="${st ? st.v : "steps"}"><input class="in" id="sd" type="date" value="${t}" max="${t}"><button class="btn" onclick="A.steps()">Save</button></div>
      <div class="row" style="margin-top:10px"><button class="btn ghost sm" onclick="A.pasteHealth()">Paste from Apple Health</button><button class="btn ghost sm" onclick="A.stepGoal()">Goal: ${fmt(S.stepGoal)}</button></div>
      <p class="hint" style="text-align:left">Reaching your goal defeats ${esc(mon(STEP).name)} and completes "10K Steps or 45 Cardio" for that day. Cardio without steps: just tick the quest. Steps you type are marked as entered; pasted ones as from Apple Health. Each day counts once, however often you sync.</p>
      <div class="stepbars">${days.map(d => { const v = (S.steps[d] || {}).v || 0; return `<div title="${fdate(d)}: ${v}"><i style="height:${pct(v, maxS)}%" class="${v >= S.stepGoal ? "ok" : ""}"></i><span>${new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "narrow" })}</span></div>`; }).join("")}<em style="bottom:calc(${pct(S.stepGoal, maxS)}% * .78 + 18px)"></em></div>
      <details style="margin-top:10px"><summary class="f">Set up the Apple Health shortcut</summary><ol class="steps-help">
        <li>Open the Shortcuts app and create a new shortcut called "System Steps".</li>
        <li>Add "Find Health Samples": type Steps, start date is today.</li>
        <li>Add "Calculate Statistics": Sum of the Health Samples.</li>
        <li>Add "Round Number" (Normal), then "Copy to Clipboard".</li>
        <li>Run it, open The System, go here and tap "Paste from Apple Health". iPhone asks once to allow pasting.</li></ol>
        <p class="hint" style="text-align:left">Web apps can't read Apple Health directly, so this copy-and-paste is the bridge. Untested on your phone yet; tell me if a step doesn't match your iOS version.</p></details></div>
    ${weightView()}`;
}
function rateWindow(i, days) {
  const t = td(); let num = 0, den = 0;
  for (let k = 0; k < days; k++) {
    const s = Y.dayStatus(V, i, Y.add(t, -k), t);
    if (s === "done" || s === "clean") { num++; den++; } else if (s === "miss" || s === "slip") den++;
  }
  if (D.hab[i].t === "w") return pct(num, Math.max(1, Math.round((Y.targetOf(S, i) * days) / 7)));
  return den ? pct(num, den) : null;
}
function viewHistory() {
  const seg = segc("lseg", [["log", "XP log"], ["streaks", "Streaks"], ["week", "Week"], ["review", "Review"]], "sm");
  let body = "";
  if (U.lseg === "streaks") {
    const list = H.map((_, i) => D.hab[i]).filter(r => !Y.hidden(S, r.i)).sort((a, b) => (b.t === "w" ? b.cur * 7 : b.cur) - (a.t === "w" ? a.cur * 7 : a.cur) || b.best - a.best);
    body = list.map(r => { const m = rateWindow(r.i, 30); return `<button class="sl" onclick="A.openH(${r.i})">${emb(r.i, 34)}<span class="n"><b>${esc(H[r.i].n)}</b><small>best ${r.best} · ${m === null ? "no data yet" : m + "% last 30 days"}</small></span><span class="c ${r.cur ? "" : "z"}">${r.cur}<small style="font-size:11px;color:var(--mu);margin-left:3px">${r.t === "w" ? "w" : "d"}</small></span></button>`; }).join("");
  } else if (U.lseg === "week") body = weekGrid();
  else if (U.lseg === "review") body = review();
  else {
    const from = Y.add(td(), -U.logDays + 1), evs = D.ev.filter(e => e.d >= from).slice().reverse(), byD = {};
    evs.forEach(e => (byD[e.d] = byD[e.d] || []).push(e));
    body = `<p class="sub">Every XP reward, rebuilt from your history. Total ${fmt(D.total)} XP.</p>` + (Object.keys(byD).length ? Object.keys(byD).map(d => `<div class="logd"><div class="logh"><b>${fdate(d, { weekday: "long", day: "numeric", month: "short" })}</b><span class="xp">+${fmt(D.xpByDate[d] || 0)} XP</span></div>
      ${byD[d].map(e => `<div class="loge"><span>${esc(e.label)}${e.tag ? ` <small class="${/synced/.test(e.tag) ? "sync" : "muted"}">${esc(e.tag)}</small>` : ""}</span><span class="f">+${e.xp} <small class="muted">${Object.keys(e.a).join(" ")}</small></span></div>`).join("")}</div>`).join("") : '<p class="hint">Nothing in this period.</p>') +
      `<div style="text-align:center;margin-top:10px"><button class="btn ghost sm" onclick="A.more()">Show 30 more days</button></div>`;
  }
  return seg + body;
}
function weekGrid() {
  const t = td(), days = []; for (let k = 6; k >= 0; k--) days.push(Y.add(t, -k));
  const vis = H.map((_, i) => i).filter(i => !Y.hidden(S, i));
  const lbl = days.map(d => `<i class="l">${new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "narrow" })}</i>`).join("");
  const body = Y.GROUPS.map((g, gi) => {
    const ids = vis.filter(i => Y.groupOf(S, i) === gi); if (!ids.length) return "";
    return `<div class="gh"><b>${g.k}</b></div>` + ids.map(i => {
      const r = D.hab[i];
      const cells = days.map(d => { const s = Y.dayStatus(V, i, d, t); return `<i class="${s === "done" || s === "clean" ? "on" : s === "rest" || s === "paused" ? "rest" : s === "miss" || s === "slip" ? "miss" : ""}"></i>`; }).join("");
      return `<button class="wk" onclick="A.openH(${i})"><span class="wn">${esc(H[i].n)}</span><span class="dots">${cells}</span><b class="wc ${r.cur ? "on" : ""}">${r.cur}${r.t === "w" ? "w" : ""}</b></button>`;
    }).join("");
  }).join("");
  return `<div class="wk wkh"><span class="wn"></span><span class="dots">${lbl}</span><b class="wc"></b></div>${body}
    <p class="hint">Filled: done or clean · ring: rest or paused · red: missed or slip. Right: current streak (w = weeks).</p>`;
}
function review() {
  const t = td(), todayEv = D.ev.filter(e => e.d === t);
  const attrsToday = {}; todayEv.forEach(e => Object.keys(e.a).forEach(k => (attrsToday[k] = (attrsToday[k] || 0) + e.a[k])));
  const kept = D.hab.filter(r => !Y.hidden(S, r.i) && r.cur > 0 && (r.t === "q" || r.done || r.rest)).length;
  const achToday = D.ach.filter(a => a.date === t);
  const ws = Y.add(Y.wk(t), -7 * U.rweek), we = Y.add(ws, 6), end = we < t ? we : t;
  let xpW = 0; Object.keys(D.xpByDate).forEach(d => { if (d >= ws && d <= end) xpW += D.xpByDate[d]; });
  const rates = H.map((_, i) => i).filter(i => !Y.hidden(S, i) && D.hab[i].t === "d" && D.hab[i].first && D.hab[i].first < t).map(i => {
    let n = 0, den = 0;
    for (let d = ws; d <= end; d = Y.add(d, 1)) { const s = Y.dayStatus(V, i, d, t); if (s === "done") { n++; den++; } else if (s === "miss" || (s === "open" && d === t)) den++; }
    return { i, n, den, r: den ? n / den : null };
  }).filter(x => x.r !== null);
  const strong = rates.slice().sort((a, b) => b.r - a.r || b.n - a.n).filter(x => x.n).slice(0, 3);
  const weak = rates.slice().sort((a, b) => a.r - b.r || a.n - b.n).filter(x => x.r < 1).slice(0, 3);
  const wq = D.ev.filter(e => e.src === "weekly" && e.key.endsWith(":" + ws)).length;
  const pbs = D.hab.filter(r => r.ms.some(m => m.d >= ws && m.d <= end)).map(r => `${H[r.i].n} (${r.best} ${r.t === "w" ? "weeks" : "days"})`);
  const topNow = D.hab.filter(r => !Y.hidden(S, r.i) && r.t !== "w" && r.cur > 0).sort((a, b) => b.cur - a.cur).slice(0, 3);
  const focus = weak[0];
  const line = (a, b) => `<div class="rv"><span>${a}</span><b>${b}</b></div>`;
  return `<div class="h2">Today</div><div class="card">${line("Monsters defeated", todayEv.filter(e => e.src === "habit").length)}${line("XP earned", "+" + fmt(D.xpToday))}
      ${line("Streaks alive", kept)}${line("Attributes trained", Object.keys(attrsToday).map(k => `${k} +${attrsToday[k]}`).join(" · ") || "–")}
      ${line("Achievements unlocked", achToday.map(a => a.n).join(", ") || "–")}</div>
    <div class="row" style="justify-content:space-between;margin:20px 2px 9px"><div class="h2" style="margin:0">Week of ${fdate(ws)}</div>
      <div style="min-width:200px">${segc("rweek", [[0, "This week"], [1, "Last week"]], "sm")}</div></div>
    <div class="card">${line("XP earned", "+" + fmt(xpW))}${line("Weekly quests cleared", `${wq}/${D.weekly.filter(q => q.active).length}`)}
      ${line("Strongest", strong.map(x => `${H[x.i].n} ${x.n}/${x.den}`).join(", ") || "–")}
      ${line("Needs attention", weak.map(x => `${H[x.i].n} ${x.n}/${x.den}`).join(", ") || "–")}
      ${line("New personal records", pbs.join(", ") || "–")}
      ${line("Top streaks now", topNow.map(r => `${H[r.i].n} ${r.cur}`).join(", ") || "–")}</div>
    <div class="card win" style="padding:16px"><b class="f" style="color:var(--cyan)">System evaluation</b><p style="color:var(--tx);margin:6px 0 0">${
      !rates.length ? "Not enough data for this week yet. Complete a few quests and the System will evaluate your progress."
      : focus ? `Suggested focus: <b>${esc(H[focus.i].n)}</b>. ${esc(mon(focus.i).name)} has slipped past you ${focus.den - focus.n} ${focus.den - focus.n === 1 ? "time" : "times"}. Three victories next week turn it around. ${strong[0] ? `Keep ${esc(H[strong[0].i].n)} going; it's your strongest quest.` : ""}`
      : "Every daily quest is on track this week. Hold the line."}</p></div>`;
}
function viewSettings() {
  const sw = k => `<button class="sw ${S.settings[k] ? "on" : ""}" role="switch" aria-checked="${!!S.settings[k]}" onclick="A.setting('${k}')"></button>`;
  const nb = S.lastBackup ? fdate(S.lastBackup, { day: "numeric", month: "short", year: "numeric" }) : "never";
  const hasReset = (() => { try { return !!localStorage.getItem(KEY + ".before-reset"); } catch (e) { return false; } })();
  return `<div class="card"><label class="lb" for="pn" style="margin-top:0">Player name</label><input class="in" id="pn" style="width:100%" maxlength="32" value="${esc(S.name)}" onchange="A.name(this.value)">
      <div class="tg" style="margin-top:6px"><span>Title</span><button class="btn ghost sm" onclick="A.sheet('titles')">${esc(curTitle() || "Choose")}</button></div></div>
    <div class="h2">Notifications and sound</div><div class="card" style="padding:4px 14px">
      <div class="tg"><span>System notifications<br><small class="muted">Level-ups and rank-ups always show</small></span><span>${["all", "important", "off"].map(v => `<button class="btn ${S.settings.toasts === v ? "" : "ghost"} sm" style="margin:2px" onclick="A.toasts('${v}')">${v === "all" ? "All" : v === "important" ? "Rewards only" : "Off"}</button>`).join("")}</span></div>
      <div class="tg"><span>Sound effects</span>${sw("sound")}</div>
      <div class="tg"><span>Awakening screen<br><small class="muted">A status report the first time you open the app each day</small></span>${sw("brief")}</div>
      <div class="tg"><span>Text size</span><span class="zoom"><button onclick="A.zoom(-.1)" aria-label="Smaller">A−</button><span>${Math.round(Z * 100)}%</span><button onclick="A.zoom(.1)" aria-label="Larger">A+</button></span></div>
      <div class="tg"><span>Show today's awakening screen</span><button class="btn ghost sm" onclick="A.showBrief()">Open</button></div></div>
    <div class="h2">Habits and monsters</div><div class="card" style="padding:4px 14px">
      <div class="tg"><span>Habits<br><small class="muted">Sections, type, monster rank, schedule, pause, hide</small></span><button class="btn ghost sm" onclick="A.sheet('edit')">Edit</button></div>
      <div class="tg"><span>Monster names and descriptions<br><small class="muted">Open any monster in Hunt</small></span><button class="btn ghost sm" onclick="A.tab('hunt')">Hunt</button></div></div>
    <div class="h2">Workouts from the Fitness web app</div><div class="card"><p style="margin-top:0">Train in the Fitness web app, then add the workouts here afterwards. In the Fitness app tap <b>Copy data (JSON)</b> (or Save backup file), then come back and tap Paste. Your habits and existing workouts are kept; only new workouts are added, so you can repeat this as often as you like.</p>
      <div class="row"><button class="btn sm" onclick="A.pasteFit()">Paste copied workouts</button><label class="btn ghost sm" style="cursor:pointer">Import a backup file<input type="file" accept="application/json,.json,.txt" hidden onchange="A.fileFit(this)"></label></div></div>
    <div class="h2">Backup</div><div class="card"><p style="margin-top:0">Last backup: ${nb}. Your progress lives only on this device. XP, monsters, drops and items are rebuilt from the backup's history; your crafts, gear and names are saved in it too. Training has its own backup under its ⚙. “Transfer everything” saves habits and workouts together, to move them into the iPhone app.</p>
      <div class="row"><button class="btn sm" onclick="A.copyBackup()">Copy backup</button><button class="btn ghost sm" onclick="A.fileBackup()">${window.NATIVE && NATIVE.on ? "Save / share file" : "Download file"}</button>
      <button class="btn ghost sm" onclick="A.transferOut()">Transfer everything</button>
      <button class="btn ghost sm" onclick="A.pasteRestore()">Restore from text</button><label class="btn ghost sm" style="cursor:pointer">Restore from file<input type="file" accept="application/json,.json,.txt" hidden onchange="A.fileRestore(this)"></label></div></div>
    <div class="h2">Start over</div><div class="card"><p style="margin-top:0">Reset to Level 1 and E-Rank with an empty history. Habit setup, monster names, your name and settings stay. Make a backup first if you might want this history later.</p>
      <div class="row"><button class="btn danger sm" onclick="A.startOver()">Reset everything</button>${hasReset ? `<button class="btn ghost sm" onclick="A.undoReset()">Undo last reset</button>` : ""}</div></div>`;
}
function weightView() {
  const all = Object.entries(V.weights).filter(e => typeof e[1] === "number" && isFinite(e[1])).sort(), t = td(), goal = S.goal || 75;
  const cutoff = U.wr ? Y.add(t, -U.wr + 1) : "0000";
  const ws = all.filter(e => e[0] >= cutoff);
  const cur = all.length ? all[all.length - 1][1] : null, start = all.length ? all[0][1] : null;
  const f = kgd;
  const need = cur !== null ? goal - cur : null;
  const prog = start !== null && start !== goal ? pct(start - cur, start - goal) : 0;
  const lastN = n => { const old = [...all].reverse().find(e => e[0] <= Y.add(t, -n)); return cur !== null && old ? cur - old[1] : null; };
  const w7 = lastN(7), m30 = lastN(30);
  return `<div class="h2">Weight</div><div class="card"><div class="wi"><input class="in big" id="wv" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="8" placeholder="${cur !== null ? kgf(cur) : "kg"}" aria-label="Weight in kg" onkeydown="A.wkey(event)">
      <input class="in" id="wd" type="date" value="${t}" max="${t}"><button class="btn" onclick="A.weight()">Save</button></div>
      <p class="hint" style="text-align:left;margin-top:8px">Weigh-ins from Training show up here too. Weight is tracked for you only. It never gives or takes XP.</p></div>
    <div class="g3"><div class="tile"><b>${cur !== null ? kgf(cur) : "–"}</b><span>latest kg</span></div><div class="tile"><b>${start !== null ? kgf(start) : "–"}</b><span>starting kg</span></div>
      <div class="tile"><b>${cur !== null && all.length > 1 ? f(cur - start) : "–"}</b><span>since start</span></div></div>
    <div class="g3"><button class="tile" onclick="A.goal()"><b>${kgf(goal)}</b><span>target · edit</span></button><div class="tile"><b>${need === null ? "–" : kgf(Math.abs(need))}</b><span>kg to ${need > 0 ? "gain" : "go"}</span></div>
      <div class="tile"><b>${all.length > 1 ? prog + "%" : "–"}</b><span>toward target</span></div></div>
    <div class="g2"><div class="tile"><b>${w7 !== null ? f(w7) : "–"}</b><span>last 7 days</span></div><div class="tile"><b>${m30 !== null ? f(m30) : "–"}</b><span>last 30 days</span></div></div>
    ${all.length > 1 ? `<div class="card">${segc("wr", [[7, "Week"], [30, "Month"], [90, "3 months"], [0, "All"]], "sm").replace(/A\.seg\('wr','(\d+)'\)/g, "A.wr($1)")}${ws.length > 1 ? chart(ws, goal) : '<p class="hint">Not enough entries in this range yet.</p>'}</div>` : ""}
    <div class="card" style="padding:4px 14px">${all.length ? [...all].reverse().slice(0, 30).map(([d, v], k, a) => { const q = a[k + 1], df = q ? v - q[1] : null;
      return `<div class="wl"><div><b class="f">${kgf(v)} kg</b> ${df ? `<small>${f(df)}</small>` : ""}<br><small>${fdate(d, { weekday: "short", day: "numeric", month: "short" })}${S.weights[d] === undefined ? " · from Training" : ""}</small></div>${S.weights[d] !== undefined ? `<button onclick="A.delW('${d}')" aria-label="Delete entry">✕</button>` : ""}</div>`; }).join("") : '<p class="hint">No entries yet.</p>'}</div>`;
}
function chart(ws, goal) {
  const Wd = 340, HH = 160, p = 14, v = ws.map(e => e[1]);
  const lo = Math.min(...v, goal) - 0.5, hi = Math.max(...v, goal) + 0.5;
  const x = i => p + (i * (Wd - 2 * p)) / (ws.length - 1), y = a => HH - p - ((a - lo) / (hi - lo)) * (HH - 2 * p);
  const pts = ws.map((e, i) => `${x(i).toFixed(1)},${y(e[1]).toFixed(1)}`), li = ws.length - 1, gy = y(goal).toFixed(1);
  return `<svg class="ch" viewBox="0 0 ${Wd} ${HH}" role="img" aria-label="Weight trend"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4cb3ff" stop-opacity=".3"/><stop offset="1" stop-color="#4cb3ff" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${p},${HH - p} ${pts.join(" ")} ${x(li)},${HH - p}" fill="url(#wg)"/>
    <line x1="${p}" x2="${Wd - p}" y1="${gy}" y2="${gy}" stroke="#f2c46d" stroke-width="1.3" stroke-dasharray="5 4"/>
    <text x="${Wd - p}" y="${gy - 5}" text-anchor="end" fill="#f2c46d" font-size="11">target ${kgf(goal)}</text>
    <polyline points="${pts.join(" ")}" fill="none" stroke="#4cb3ff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(li)}" cy="${y(v[li])}" r="4.5" fill="#8fe0ff"/>
    <text x="${p}" y="12" fill="#8793bb" font-size="11">${kgf(hi)}</text><text x="${p}" y="${HH - 2}" fill="#8793bb" font-size="11">${kgf(lo)}</text></svg>`;
}

/* ---------- sheets ---------- */
function detail() {
  const i = U.open, r = D.hab[i], h = H[i], t = td(), T = r.t, m = mon(i);
  const [y, mo] = U.month.split("-").map(Number), first = new Date(y, mo - 1, 1), off = (first.getDay() + 6) % 7, n = new Date(y, mo, 0).getDate();
  let cells = ""; for (let k = 0; k < off; k++) cells += "<span></span>";
  for (let d = 1; d <= n; d++) {
    const ds = `${U.month}-${String(d).padStart(2, "0")}`, st = Y.dayStatus(V, i, ds, t);
    const cls = { done: "c-done", clean: "c-done", rest: "c-rest", miss: "c-miss", slip: "c-miss", paused: "c-pause", off: "c-off" }[st] || "";
    const can = T !== "q" && ds <= t;
    cells += `<button class="cd ${cls} ${ds === t ? "c-today" : ""} ${ds > t ? "c-fut" : ""}" ${can ? `onclick="A.day(${i},'${ds}',this)"` : "disabled"} aria-label="${fdate(ds)}: ${st}">${d}</button>`;
  }
  const mn = first.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const hev = D.ev.filter(e => e.i === i), xpH = hev.reduce((s, e) => s + e.xp, 0), at = {};
  hev.forEach(e => Object.keys(e.a).forEach(k => (at[k] = (at[k] || 0) + e.a[k])));
  const comp = T === "q" ? pct(r.total, Math.max(1, Y.diff(r.first, t))) : T === "w" ? pct(r.weeksMet, r.weeksAll || 1) : pct(r.total, r.eligible || 1);
  const w7 = rateWindow(i, 7), m30 = rateWindow(i, 30);
  const paused = Y.pausedOn(V, i, t);
  let big, acts = "";
  if (T === "q") {
    big = `<div class="n">${r.cur}</div><p>${r.cur === 1 ? "day" : "days"} clean · best ${r.best} · ${r.slips} ${r.slips === 1 ? "slip" : "slips"}${r.pend ? ` · ${r.pend} to confirm` : ""}</p>`;
    acts = `<div class="card"><div class="row"><span class="grow muted">${r.pend ? `${r.pend} clean ${r.pend === 1 ? "day is" : "days are"} waiting. Confirm only if you really stayed clean.` : "Confirmed through today."}</span><button class="btn sm" ${r.pend ? "" : "disabled"} onclick="A.confirmQ(${i})">Confirm clean</button></div></div>
      <div class="card"><div class="row"><span class="grow muted">Last slip or quit date</span><input class="in" type="date" value="${r.since}" max="${t}" onchange="A.since(${i},this.value)"></div>
      <button class="btn danger" style="width:100%;margin-top:12px" onclick="A.slip(${i})">I slipped</button>
      <p class="hint" style="text-align:left">A slip lets the monster return, nothing more. Every clean day you earned keeps its XP and its place in your history.</p></div>
      <div class="card"><div class="row"><span class="grow muted">Don't trust the count? Erase all progress for this habit, and its XP, and start again from today.</span><button class="btn ghost sm" onclick="A.resetQ(${i})">Reset progress</button></div></div>`;
  } else if (T === "w") {
    big = `<div class="n">${r.cur}</div><p>${r.cur === 1 ? "week" : "weeks"} in a row · ${r.week}/${r.target} this week</p>`;
    acts = `<div class="card stp"><div><b class="f">Weekly target</b><p style="margin:2px 0 0;font-size:13px">XP for up to ${Math.min(7, r.target + 2)} sessions a week</p></div><div class="tgt"><button onclick="A.target(${i},-1)" aria-label="Lower target">−</button><span>${r.target} / week</span><button onclick="A.target(${i},1)" aria-label="Raise target">+</button></div></div>`;
  } else {
    big = `<div class="n">${r.cur}</div><p>${r.cur === 1 ? "day" : "days"} in a row${r.done || r.rest ? "" : r.cur ? " · defeat it today to extend the streak" : ""}</p>`;
    acts = `<div class="card"><div class="row"><span class="grow muted">A rest day keeps the streak alive without counting as done.</span><button class="btn ghost sm" onclick="A.rest(${i},this)">${r.rest ? "Undo rest day" : "Rest day today"}</button></div></div>`;
  }
  if (i === FIT) acts = `<div class="card"><div class="row"><span class="grow muted">Workouts saved in Training defeat this monster automatically. ${FT.sessions.length} logged.</span><button class="btn sm" onclick="A.training()">Open Training</button></div></div>` + acts;
  if (i === STEP) acts = `<div class="card"><div class="row"><span class="grow muted">Reaching ${fmt(S.stepGoal)} steps completes this quest. Cardio without steps: tick it.</span><button class="btn ghost sm" onclick="A.tab('more');A.seg('mseg','fitness')">Steps</button></div></div>` + acts;
  if (h.u) {
    const R = repsOf(i), e = R[t], l = lastSet(i, t), ds = Object.keys(R).filter(d => R[d] && R[d].v > 0).sort().reverse();
    const best = ds.reduce((b, d) => Math.max(b, +R[d].v), 0), min = h.u === "min";
    acts += `<div class="card"><b class="f">Log your set</b><p style="margin:2px 0 10px;font-size:13px">${e ? "Today: " + setTxt(i, e) : l ? `Last (${fdate(l[0])}): ${setTxt(i, l[1])}` : "No sets logged yet."}${best ? ` · best ${min ? kgf(best) + " min" : best + " reps"}` : ""}</p>
      <div class="repin ${h.as ? "as" : ""}"><input class="in big" id="rv" type="text" inputmode="${min ? "decimal" : "numeric"}" autocomplete="off" enterkeyhint="done" placeholder="${e || l ? (min ? kgf(+(e || l[1]).v) : (e || l[1]).v) : min ? "min" : "reps"}" aria-label="${min ? "Minutes" : "Reps"}" onkeydown="if(event.key==='Enter'){event.preventDefault();A.reps(${i})}">
      ${h.as ? `<input class="in" id="ra" type="text" inputmode="decimal" autocomplete="off" placeholder="${(e || (l && l[1]) || {}).a ? kgf((e || l[1]).a) + " kg" : "assist kg"}" aria-label="Assist in kg (0 = none)">` : ""}
      <input class="in" id="rdd" type="date" value="${t}" max="${t}" aria-label="Date"><button class="btn" onclick="A.reps(${i})">Save</button></div>
      <p class="hint" style="text-align:left;margin-top:8px">${min ? "Minutes held, decimals allowed (1,5 = 1 min 30 s)." : "Total reps for the day."}${h.as ? " Assist: kilos of help from the machine or band, empty or 0 = none." : ""} Saving also defeats the monster for that day. Reps don't add extra XP.</p>
      ${ds.length ? `<div class="replog">${ds.slice(0, 8).map(d => `<div class="tg"><span>${fdate(d, { weekday: "short", day: "numeric", month: "short" })}</span><span>${setTxt(i, R[d])}${R[d].src ? ' <span class="sync">Training</span>' : ` <button class="lk" onclick="A.delReps(${i},'${d}')" aria-label="Delete this set">✕</button>`}</span></div>`).join("")}</div>` : ""}</div>`;
  }
  if (h.c) { const c = (S.counts[i] || {})[t] || 0, tot = Object.values(S.counts[i] || {}).reduce((a, b) => a + b, 0);
    acts += `<div class="card stp"><div><b class="f">Applications sent today</b><p style="margin:2px 0 0;font-size:13px">This week ${appsWeek(i)} · total ${tot}</p></div><div class="c"><button onclick="A.bump(${i},-1,this)" aria-label="One less">−</button><b>${c}</b><button onclick="A.bump(${i},1,this)" aria-label="One more">+</button></div></div>`; }
  if (T !== "q") acts += `<div class="card"><div class="row"><span class="grow muted">${paused ? "Paused. The streak is frozen and nothing is counted as missed." : "Pause when life gets in the way: illness, travel, injury."}</span><button class="btn ghost sm" onclick="A.pause(${i})">${paused ? "Resume" : "Pause habit"}</button></div></div>`;
  const msl = T === "w" ? Y.MS_W : Y.MS_D;
  const next = r.next ? `Next milestone: <b>${r.next.m} ${T === "w" ? "weeks" : "days"}</b>${r.next.xp ? ` · +${r.next.xp} XP` : " · bonus already earned"}` : "Every streak milestone reached.";
  const legend = T === "q" ? `<span><i style="background:linear-gradient(135deg,#4cb3ff,#9b7bff)"></i>clean</span><span><i style="background:rgba(255,112,136,.4)"></i>slip</span>`
    : `<span><i style="background:linear-gradient(135deg,#4cb3ff,#9b7bff)"></i>done</span>${T === "d" ? `<span><i style="box-shadow:inset 0 0 0 2px #8793bb"></i>rest</span><span><i style="background:rgba(255,112,136,.4)"></i>missed</span>` : ""}<span><i style="background:repeating-linear-gradient(135deg,rgba(120,160,255,.3) 0 3px,transparent 3px 6px)"></i>paused</span>`;
  return `<div><button class="back" onclick="A.closeSheet()">‹ Back</button>
    <div class="mhead sm"><button class="q-em" onclick="A.openM(${i})">${emb(i, 64)}</button><div><h1 style="font-size:22px">${esc(h.n)}</h1><p class="sub" style="margin:2px 0 0"><span class="mn">${esc(m.stageName)}</span> ${rchip(r.rank)} ${chips(i)} <span class="xp">+${r.xp} XP${T === "q" ? " / clean day" : ""}</span></p></div></div>
    <div class="big">${big}</div>
    <div class="g3"><div class="tile"><b>${r.best}</b><span>personal best</span></div><div class="tile"><b>${r.total}</b><span>${T === "q" ? "clean days" : "completions"}</span></div><div class="tile"><b>${comp}%</b><span>completion</span></div></div>
    <div class="g3"><div class="tile"><b>${w7 === null ? "–" : w7 + "%"}</b><span>last 7 days</span></div><div class="tile"><b>${m30 === null ? "–" : m30 + "%"}</b><span>last 30 days</span></div><div class="tile"><b>${fmt(xpH)}</b><span>XP earned</span></div></div>
    <div class="card"><p style="margin:0 0 8px;color:var(--tx)">${next}</p><div class="badges">${msl.map((v, k) => `<span class="${r.best >= v ? "on" : ""}">${v}${T === "w" ? "w" : "d"} · ${Y.MS_XP[k]}</span>`).join("")}</div>
      <p style="margin:10px 0 0">Attribute gains: ${Object.keys(at).map(k => `<em class="at a-${k}">${k}</em> +${fmt(at[k])}`).join("  ") || "none yet"}</p></div>
    ${acts}
    <div class="cal"><header><button onclick="A.month(-1)" aria-label="Previous month">‹</button>${mn}<button onclick="A.month(1)" aria-label="Next month">›</button></header>
      <div class="days">${["M", "T", "W", "T", "F", "S", "S"].map(x => `<span>${x}</span>`).join("")}${cells}</div><div class="legend">${legend}</div></div>
    <p class="hint">${T === "q" ? "Clean days only count once you confirm them. Log a slip when it happens." : T === "d" ? "Tap a day to cycle: done, rest day, empty. XP is recalculated instantly." : "Tap any day to add or remove a session."}</p></div>`;
}
function editor() {
  const TY = [["d", "Daily"], ["w", "Weekly"], ["q", "Quit"]], DN = ["M", "T", "W", "T", "F", "S", "S"];
  return `<div><button class="back" onclick="A.closeSheet()">Done</button><h1>Edit habits</h1>
    <p class="sub">Daily: streak in days, rest days allowed, optional weekdays. Weekly: a number of sessions per week. Quit: counts clean days. The monster's rank sets its XP. Changing a setting recalculates XP from your history.</p>
    ${H.map((h, i) => { const t = Y.typeOf(S, i), dd = S.days[i] && S.days[i].length ? S.days[i] : null, paused = Y.pausedOn(V, i, td());
      return `<div class="card ed" style="${Y.hidden(S, i) ? "opacity:.55" : ""}"><div class="row">${emb(i, 34)}<b class="f grow">${esc(h.n)}</b>${chips(i)}</div>
      <div class="seg sm">${Y.GROUPS.map((g, gi) => `<button class="${Y.groupOf(S, i) === gi ? "on" : ""}" onclick="A.setG(${i},${gi})">${g.k}</button>`).join("")}</div>
      <div class="seg sm">${TY.map(x => `<button class="${t === x[0] ? "on" : ""}" onclick="A.setType(${i},'${x[0]}')">${x[1]}</button>`).join("")}</div>
      <div class="seg sm">${Object.keys(W.RANK).map(k => `<button class="${Y.rankOf(S, i) === k ? "on" : ""}" onclick="A.setRank(${i},'${k}')">${k} ${W.RANK[k]}</button>`).join("")}</div>
      ${t === "w" ? `<div class="row"><span class="grow muted">Sessions per week</span><span class="tgt"><button onclick="A.target(${i},-1)">−</button><span>${Y.targetOf(S, i)}</span><button onclick="A.target(${i},1)">+</button></span></div>` : ""}
      ${t === "d" ? `<div class="dw">${DN.map((x, k) => `<button class="${!dd || dd.includes(k) ? "on" : ""}" onclick="A.setDay(${i},${k})" aria-label="Weekday ${k + 1}">${x}</button>`).join("")}</div>` : ""}
      <div class="row">${t !== "q" ? `<button class="btn ghost sm" onclick="A.pause(${i})">${paused ? "Resume" : "Pause"}</button>` : ""}<button class="btn ghost sm" onclick="A.hide(${i})">${Y.hidden(S, i) ? "Show again" : "Hide"}</button><button class="btn ghost sm" onclick="A.openM(${i})">Monster</button></div></div>`; }).join("")}
    <div style="text-align:center;margin-top:8px"><button class="btn ghost" onclick="A.resetSetup()">Reset to defaults</button></div></div>`;
}
function titleSheet() {
  const list = D.titles;
  return `<div><button class="back" onclick="A.closeSheet()">‹ Back</button><h1>Titles</h1><p class="sub">Earned through achievements and ancient monster forms. Equip one to show it on your status.</p>
    <button class="sl" onclick="A.title(null)"><span class="n"><b>No title</b></span>${!curTitle() ? '<span class="xp">Equipped</span>' : ""}</button>
    ${list.map(a => `<button class="sl" onclick='A.title(${JSON.stringify(a.t).replace(/'/g, "&#39;")})'><span class="n"><b>${esc(a.t)}</b><small>${esc(a.from)} · ${fdate(a.d)}</small></span>${curTitle() === a.t ? '<span class="xp">Equipped</span>' : ""}</button>`).join("") || '<p class="hint">Unlock your first achievement to earn a title.</p>'}</div>`;
}

/* ---------- the awakening screen ---------- */
function briefing(force) {
  const t = td();
  if (!force && (!S.settings.brief || S.lastBrief === t)) { if (!S.sysInit) { S.sysInit = t; save(); } return; }
  const vis = H.map((_, i) => i).filter(i => !Y.hidden(S, i));
  const waiting = vis.filter(i => D.hab[i].t !== "q" && !D.hab[i].done && !Y.pausedOn(V, i, t) && (D.hab[i].t !== "d" || Y.scheduled(S, i, t)));
  const risk = vis.map(i => D.hab[i]).filter(r => r.t === "d" && r.cur > 0 && !r.done && !r.rest).sort((a, b) => b.cur - a.cur).slice(0, 3);
  const near = vis.map(i => D.hab[i]).filter(r => r.next && r.next.xp).sort((a, b) => a.next.m - a.cur - (b.next.m - b.cur))[0];
  const dun = D.dungeons.filter(x => x.status === "active");
  const h = new Date().getHours(), greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const init = !S.sysInit && D.total ? `<div class="line"><span>History imported</span><b>${fmt(D.defeats)} monsters · ${fmt(D.total)} XP</b></div>` : "";
  const faces = waiting.slice(0, 6).map(i => emb(i, 34)).join("");
  overlay(`<div class="ow win brief"><div class="lbl"><i>!</i>${S.sysInit ? "PLAYER DETECTED" : "SYSTEM INITIALIZED"}</div>
    <h2>${greet}, ${esc(S.name || "Player")}.</h2><p>A new day has begun in ${W.name}. ${waiting.length} ${waiting.length === 1 ? "monster waits" : "monsters wait"} to be defeated.</p>
    ${faces ? `<div class="faces">${faces}</div>` : ""}
    ${init}<div class="line"><span>Status</span><b>Lv ${D.level.lv} · ${D.rankInfo.n} · ⚔ ${fmt(D.power)}</b></div>
    <div class="line"><span>Next level</span><b>${fmt(D.level.toNext)} XP</b></div>
    <div class="line"><span>Iron Warden</span><b>${Math.min(D.hab[FIT].week, D.hab[FIT].target)}/${D.hab[FIT].target} workouts this week</b></div>
    <div class="line"><span>Weekly quests</span><b>${D.weekly.filter(q => q.active && q.done).length}/${D.weekly.filter(q => q.active).length} cleared</b></div>
    ${risk.length ? `<div class="line"><span>Streaks to protect</span><b>${risk.map(r => `${esc(H[r.i].n)} ${r.cur}`).join("<br>")}</b></div>` : ""}
    ${near ? `<div class="line"><span>Closest milestone</span><b>${esc(H[near.i].n)}: ${near.next.m - near.cur} ${near.t === "w" ? (near.next.m - near.cur === 1 ? "week" : "weeks") : (near.next.m - near.cur === 1 ? "day" : "days")} to go · +${near.next.xp} XP</b></div>` : ""}
    ${dun.map(x => `<div class="line"><span>Dungeon</span><b>${esc(x.def.n)} · ${x.floor >= 0 ? esc(x.floors[x.floor].fl.n.split("·")[0].trim()) : ""}</b></div>`).join("")}
    <button class="btn" style="margin-top:16px" data-close onclick="A.briefOk()">Accept</button></div>`);
}

/* ---------- render ---------- */
/* ---------- BODY tab: muscle recovery ---------- */
const BCOL = { red: "#ff4d5e", orange: "#ff9a3d", yellow: "#ffd84d", ready: "#3ddc84" };
const BST = { red: "Recently trained", orange: "Recovering", yellow: "Partially recovered", ready: "Recovered", none: "Not trained recently" };
const hrs = h => (h >= 48 ? Math.round(h / 24 * 10) / 10 + " d" : Math.max(1, Math.round(h)) + " h").replace(".", (1.5).toLocaleString().charAt(1));
const whenTxt = ms => new Date(ms).toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" });
const bName = id => (BODY.UBY[id] || BODY.BY[id] || { n: id }).n;
function bodyNow() { const real = Date.now(); if (!U.bdate || U.bdate >= td()) return real; const [y, m, d] = U.bdate.split("-").map(Number); return Math.min(real, new Date(y, m - 1, d, 21, 0, 0).getTime()); }
function bodyModel() {
  const F = FT.raw, now = bodyNow();
  if (!U.bdate && BODY.stamp(S, V, F, H, Date.now())) save();
  const M = BODY.model(S, V, F, H, now), day = BODY.isoOf(now);
  return { M, F, now, day, todaySes: M.ses.filter(s => s.d === day) };
}
/* colour per muscle (units) or per group, for the current mode */
function bodyColor(B, units) {
  const mode = U.bmode, st = units ? B.M.su : B.M.st, list = units ? BODY.UNITS : BODY.MUS;
  if (mode === "today") {
    const p = {}, s = {}; B.todaySes.forEach(x => { const L = units ? x.U : x.L, P = units ? x.uprim : x.prim; Object.keys(L).forEach(id => { if (P[id]) p[id] = 1; else if (L[id] >= 0.4) s[id] = 1; }); });
    return id => (p[id] ? { c: "#4cb3ff", o: 0.95 } : s[id] ? { c: "#9b7bff", o: 0.6 } : null);
  }
  if (mode === "load") {
    const H2 = BODY.history(B.M.ses, B.now, U.brange, units), mx = Math.max(1, ...list.map(m => H2[m.id].sets));
    return id => { const v = H2[id] ? H2[id].sets : 0; if (v < 0.4) return null; const t = Math.min(1, v / mx); return { c: t > 0.66 ? "#ff6f91" : t > 0.33 ? "#9b7bff" : "#4c8dff", o: 0.45 + 0.5 * t }; };
  }
  return id => { const x = st[id]; return x && x.status !== "none" ? { c: BCOL[x.status], o: x.status === "ready" ? 0.55 : 0.92 } : null; };
}
function timeline(x) {
  if (!x.last) return "";
  const prog = x.R ? Math.min(100, Math.max(0, 100 - x.frac * 100)) : 100;
  return `<div class="brtl"><div class="btl-b"><i style="width:${prog}%"></i></div><div class="btl-r"><span>${fdate(x.last.d, { weekday: "short", day: "numeric", month: "short" })}</span><span>${x.left > 0 ? `≈ ${hrs(x.left)} left · ready ${whenTxt(x.end)}` : "ready"}</span></div></div>`;
}
function muscleCard(B, id) {
  const isU = !!BODY.UBY[id], u = BODY.UBY[id], g = isU ? u.g : id, m = BODY.BY[g], x = isU ? B.M.su[id] : B.M.st[id], gx = B.M.st[g], past = !!U.bdate && U.bdate < td();
  const L = s => (isU ? s.U : s.L), P = s => (isU ? s.uprim : s.prim);
  const today = B.todaySes.filter(s => (L(s)[id] || 0) >= 0.4), prim = today.some(s => P(s)[id]);
  const H7 = BODY.history(B.M.ses, B.now, 7, isU)[id], H30 = BODY.history(B.M.ses, B.now, 30, isU)[id];
  const exs = x.last ? B.M.ses.filter(s => s.t === x.last.t).flatMap(s => s.info.filter(e => (isU ? e.p.concat(e.s) : e.gp.concat(e.gs)).includes(id)).map(e => `${esc(e.n)} <small class="muted">${e.sets} ${e.sets === 1 ? "set" : "sets"} · ${(isU ? e.p : e.gp).includes(id) ? "primary" : "secondary"}</small>`)) : [];
  const base = m.base, lo = x.R * 0.8, hi = x.R * 1.2;
  const parts = !isU ? BODY.UNITS.filter(v => v.g === id) : BODY.UNITS.filter(v => v.g === g && v.id !== id);
  const partRow = v => { const y = B.M.su[v.id]; return `<button class="bbr" style="--sc:${y.status !== "none" ? BCOL[y.status] : "#3a4266"}" onclick="A.bSel('${v.id}')"><i class="dot"></i><span class="nm">${esc(v.n)}</span><span class="bar"><b style="width:${y.status === "none" ? 0 : y.left > 0 ? Math.max(0, 100 - y.frac * 100) : 100}%"></b></span><span class="tm">${y.status === "none" ? "–" : y.left > 0 ? hrs(y.left) : "ready"}</span></button>`; };
  return `<div class="card bmc" style="--sc:${x.status !== "none" ? BCOL[x.status] : "#5a6388"}">
    <div class="row"><div class="grow"><div class="bmc-k">${isU ? "Muscle · " + esc(m.n) : m.r === "up" ? "Muscle group · upper body" : m.r === "core" ? "Muscle group · core" : "Muscle group · lower body"}</div><h3 class="bmc-n">${esc(isU ? u.n : m.n)}</h3><div class="muted bmc-l">${esc(isU ? u.lat : m.lat)}</div></div>
      <span class="bst"><i></i>${BST[x.status]}</span></div>${timeline(x)}
    <div class="bkv">
      <div><span>Trained ${past ? "that day" : "today"}</span><b>${today.length ? (prim ? "Yes · primary" : "Yes · secondary") : "No"}</b></div>
      <div><span>Last session stimulus</span><b>${x.last ? (Math.round(x.last.L * 10) / 10).toLocaleString() + " eff. sets" : "–"}</b></div>
      <div><span>Estimated recovery</span><b>${x.last ? `${hrs(lo)}–${hrs(hi)}` : `${hrs(base * 0.8)}–${hrs(base * 1.2)} typical`}</b></div>
      <div><span>Remaining</span><b>${x.last ? (x.left > 0 ? "≈ " + hrs(x.left) : "None") : "–"}</b></div>
      <div><span>Soreness likely?</span><b>${x.doms || "–"}</b></div>
      <div><span>Last 7 / 30 days</span><b>${H7.days.size} / ${H30.days.size} days</b></div>
    </div>
    ${exs.length ? `<div class="bex"><span>Last session${x.last ? " · " + esc(x.last.name) : ""}</span>${exs.map(e => `<div>${e}</div>`).join("")}</div>` : ""}
    ${parts.length ? `<div class="bex"><span>${isU ? "Other muscles in " + esc(m.n) : "Individual muscles"}</span></div><div class="bparts">${parts.map(partRow).join("")}</div>` : ""}
    ${x.early.length ? `<p class="bwarn">Trained again before it had recovered ${x.early.length}× (last ${fdate(x.early[x.early.length - 1].d)}).</p>` : ""}
    ${past ? "" : `<div class="bsore"><span>How sore is your ${esc(m.n.toLowerCase())} right now?</span><div class="seg sm">${BODY.SORE.map(o => `<button class="${gx.sore === o.k ? "on" : ""}" onclick="A.bSore('${g}',${o.k})">${o.n}</button>`).join("")}</div>
      <p class="hint">Soreness adjusts the estimate (very sore stretches it, none shortens it). Soreness and recovery aren't the same thing, and soreness alone says little about growth.</p></div>`}
  </div>`;
}
function impactCard(B) {
  const past = !!U.bdate && U.bdate < td(), title = past ? "Muscle impact · " + fdate(B.day, { weekday: "long", day: "numeric", month: "short" }) : "Today's muscle impact";
  const p = {}, s = {}; B.todaySes.forEach(x => Object.keys(x.U).forEach(id => { if (x.uprim[id]) p[id] = 1; else if (x.U[id] >= 0.4) s[id] = 1; }));
  Object.keys(p).forEach(id => delete s[id]);
  const chip = (id, st) => `<button class="bchip" style="--sc:${BCOL[st[id].status] || "#5a6388"}" onclick="A.bSel('${id}')"><i></i>${esc(bName(id))}</button>`;
  const still = BODY.MUS.filter(m => !B.todaySes.some(x => x.L[m.id] >= 0.4) && ["red", "orange", "yellow"].includes(B.M.st[m.id].status)).sort((a, b) => B.M.st[b.id].left - B.M.st[a.id].left);
  if (!B.todaySes.length) return `<div class="card bimp"><div class="h3">${title}</div><p class="muted" style="margin:4px 0 10px">${past ? "No workout that day." : "Rest day so far. Recovery from earlier sessions:"}</p>
    ${still.length ? `<div class="bchips">${still.map(m => chip(m.id, B.M.st)).join("")}</div>` : `<p style="margin:0">Every muscle has recovered. Ready for normal training.</p>`}</div>`;
  const need = Object.keys(p).concat(Object.keys(s)).map(id => B.M.su[id]).filter(x => x.last).sort((a, b) => b.left - a.left);
  return `<div class="card bimp"><div class="h3">${title}</div>
    <div class="bexl">${B.todaySes.map(x => `<div class="bses"><b>${esc(x.name)}</b> <small class="muted">${x.src}</small>${x.info.map(e => `<div class="bexr"><span>${esc(e.n)}<small class="bexm">${e.p.map(bName).map(esc).join(", ")}</small></span><small>${e.sets} ${e.sets === 1 ? "set" : "sets"}</small></div>`).join("")}</div>`).join("")}</div>
    <div class="blab">Primary muscles</div><div class="bchips">${Object.keys(p).map(id => chip(id, B.M.su)).join("") || '<span class="muted">–</span>'}</div>
    ${Object.keys(s).length ? `<div class="blab">Secondary muscles</div><div class="bchips">${Object.keys(s).map(id => chip(id, B.M.su)).join("")}</div>` : ""}
    <div class="blab">Recovery needed</div><div class="brec">${need.slice(0, 12).map(x => `<button onclick="A.bSel('${x.id}')"><span>${esc(bName(x.id))}</span><b>${x.left > 0 ? "≈ " + hrs(x.left) + " · " + whenTxt(x.end) : "ready"}</b></button>`).join("")}${need.length > 12 ? `<p class="muted" style="margin:6px 0 0;font-size:12.5px">+${need.length - 12} more lightly involved muscles</p>` : ""}</div>
    ${still.length ? `<div class="blab">Still recovering from earlier workouts</div><div class="bchips">${still.map(m => chip(m.id, B.M.st)).join("")}</div>` : ""}</div>`;
}
function planCard(B) {
  const pi = BODY.planInfo(B.F); if (!pi) return "";
  const nx = pi.P[pi.next], su = B.M.su, pu = {}, ps = {};
  (nx.ex || []).forEach(n => { const m = BODY.musclesOf(n, B.F); m.p.forEach(id => (pu[id] = 1)); m.s.forEach(id => (ps[id] = 1)); });
  Object.keys(pu).forEach(id => delete ps[id]);
  const mm = BODY.dayMuscles(nx, B.F), st = B.M.st;
  const conflicts = Object.keys(pu).concat(Object.keys(ps)).filter(id => ["red", "orange"].includes(su[id].status)).map(id => ({ id, x: su[id], prim: !!pu[id] })).sort((a, b) => b.prim - a.prim || b.x.left - a.x.left);
  const last = B.M.ses.filter(s => s.src === "Training").slice(-1)[0], overlap = last ? Object.keys(pu).filter(id => last.uprim[id]) : [];
  const after = [1, 2].map(k => pi.P[(pi.next + k) % pi.P.length]).filter(Boolean);
  return `<div class="card bplan"><div class="row"><div class="grow"><div class="bmc-k">Next in your Training plan</div><div class="h3" style="margin:2px 0 0">${esc(nx.n)}</div></div><button class="btn ghost sm" onclick="A.training()">Training ›</button></div>
    <div class="bchips" style="margin-top:10px">${mm.p.map(id => `<button class="bchip" style="--sc:${BCOL[st[id].status] || "#5a6388"}" onclick="A.bSel('${id}')"><i></i>${esc(BODY.BY[id].n)}</button>`).join("")}</div>
    ${conflicts.length ? `<div class="bconf">${conflicts.slice(0, 5).map(c => `<div><b>${esc(bName(c.id))}</b> is still ${c.x.status === "red" ? "fresh from training" : "recovering"} (≈ ${hrs(c.x.left)} left). ${esc(nx.n)} works it as a ${c.prim ? "primary" : "secondary"} muscle.</div>`).join("")}${conflicts.length > 5 ? `<p class="muted" style="margin:0;font-size:12.5px">+${conflicts.length - 5} more</p>` : ""}</div>`
      : `<p class="bok">No recovery conflicts: the muscles ${esc(nx.n)} trains are ready or nearly ready.</p>`}
    ${overlap.length ? `<p class="muted" style="margin:8px 0 0;font-size:13px">Overlap with your last workout (${esc(last.name)}): ${overlap.map(bName).map(esc).join(", ")}.</p>` : ""}
    <p class="muted" style="margin:8px 0 0;font-size:12.5px">Then: ${after.map(d => esc(d.n)).join(" → ")}. This only informs you. Your plan isn't changed.</p></div>`;
}
function boardCard(B) {
  const st = B.M.st, rows = BODY.MUS.map(m => st[m.id]).sort((a, b) => (b.left - a.left) || ((a.status === "none") - (b.status === "none")));
  return `<div class="card bboard"><div class="h3">Recovery board</div>${rows.map(x => {
    const m = BODY.BY[x.id], pr = x.last && x.R ? Math.max(0, Math.min(100, 100 - x.frac * 100)) : 0;
    return `<button class="bbr ${U.bsel === x.id ? "on" : ""}" style="--sc:${x.status !== "none" ? BCOL[x.status] : "#3a4266"}" onclick="A.bSel('${x.id}')"><i class="dot"></i><span class="nm">${esc(m.n)}${x.sore != null && x.sore > 0 ? ` <em>${BODY.SORE[x.sore].n.toLowerCase()}</em>` : ""}</span>
      <span class="bar"><b style="width:${x.status === "none" ? 0 : x.left > 0 ? pr : 100}%"></b></span><span class="tm">${x.status === "none" ? "–" : x.left > 0 ? hrs(x.left) : "ready"}</span></button>`; }).join("")}</div>`;
}
function historyCard(B) {
  const days = U.brange, Hh = BODY.history(B.M.ses, B.now, days), Hu = BODY.history(B.M.ses, B.now, days, true), M = BODY.MUS;
  const freq = M.slice().sort((a, b) => Hh[b.id].days.size - Hh[a.id].days.size || Hh[b.id].sets - Hh[a.id].sets).filter(m => Hh[m.id].days.size).slice(0, 6);
  const vol = BODY.UNITS.slice().sort((a, b) => Hu[b.id].sets - Hu[a.id].sets).filter(m => Hu[m.id].sets >= 0.4).slice(0, 8);
  const mxD = Math.max(1, ...freq.map(m => Hh[m.id].days.size)), mxS = Math.max(1, ...vol.map(m => Hu[m.id].sets));
  const neg = M.filter(m => !m.deep && !Hh[m.id].primDays.size);
  const sum = ids => ids.reduce((a, id) => a + Hh[id].sets, 0);
  const bal = (a, b, la, lb) => { const x = sum(a), y = sum(b), t = x + y, r = t ? x / t : 0.5, ok = t && x / Math.max(0.1, y) >= 0.67 && x / Math.max(0.1, y) <= 1.5;
    return `<div class="bbal"><div class="bbal-h"><span>${la} ${Math.round(x)}</span><em class="${!t ? "" : ok ? "ok" : "off"}">${!t ? "no data" : ok ? "balanced" : r > 0.5 ? la.toLowerCase() + "-heavy" : lb.toLowerCase() + "-heavy"}</em><span>${Math.round(y)} ${lb}</span></div><div class="bbal-b"><i style="width:${r * 100}%"></i></div></div>`; };
  const early = M.map(m => ({ m, n: B.M.st[m.id].early.filter(e => !days || e.t >= B.now - days * 24 * BODY.HR).length })).filter(e => e.n).sort((a, b) => b.n - a.n);
  const sessN = B.M.ses.filter(s => !days || s.t >= B.now - days * 24 * BODY.HR).length;
  return `<div class="card bhist"><div class="row"><div class="h3 grow">Training history</div><div class="seg sm">${[[7, "7 days"], [30, "30 days"], [0, "All time"]].map(([v, l]) => `<button class="${U.brange === v ? "on" : ""}" onclick="A.seg('brange',${v})">${l}</button>`).join("")}</div></div>
    <p class="muted" style="margin:4px 0 12px;font-size:13px">${sessN} ${sessN === 1 ? "session" : "sessions"} · stimulus in effective sets (primary 1, secondary ½)</p>
    <div class="bh2"><div><div class="blab">Most frequently trained</div>${freq.map(m => `<div class="bhr"><span>${esc(m.n)}</span><i><b style="width:${Hh[m.id].days.size / mxD * 100}%"></b></i><em>${Hh[m.id].days.size}d</em></div>`).join("") || '<p class="muted">No workouts in this period.</p>'}</div>
      <div><div class="blab">Most workload · individual muscles</div>${vol.map(m => `<button class="bhr" onclick="A.bSel('${m.id}')"><span>${esc(m.n)}</span><i><b style="width:${Hu[m.id].sets / mxS * 100}%;background:linear-gradient(90deg,#9b7bff,#ff6f91)"></b></i><em>${Math.round(Hu[m.id].sets)}</em></button>`).join("")}</div></div>
    <div class="blab">Balance</div>${bal(BODY.PUSH, BODY.PULL, "Push", "Pull")}${bal(BODY.UPPER, BODY.LOWER, "Upper", "Lower")}${bal(BODY.FRONTCH, BODY.BACKCH, "Front", "Back")}
    <div class="blab">Possibly neglected${days ? "" : " (never a primary muscle)"}</div>${neg.length ? `<div class="bchips">${neg.map(m => `<button class="bchip" style="--sc:#5a6388" onclick="A.bSel('${m.id}')"><i></i>${esc(m.n)}</button>`).join("")}</div>` : '<p class="bok" style="margin:0">Every major muscle was trained as a primary muscle.</p>'}
    ${early.length ? `<div class="blab">Trained again before recovered</div><p class="muted" style="margin:0;font-size:13.5px">${early.map(e => `${esc(e.m.n)} ${e.n}×`).join(" · ")}</p>` : ""}</div>`;
}
let B3D = null, B3Dp = null; /* the 3D module, loaded on first use */
const use3d = () => U.b3d && !U.b3dFail && (window.WebGLRenderingContext !== undefined);
function after3d(B) {
  const host = $("b3d");
  if (!host) { if (B3D) B3D.detach(); return; }
  const go = () => {
    B3D.attach(host, { onPick: id => A.bSel(id), onFail: () => { U.b3dFail = 1; render(); } });
    const fn = bodyColor(B, true), map = {}; BODY.UNITS.forEach(u => { const k = fn(u.id); if (k) map[u.id] = k; });
    B3D.setColors(map, U.bsel);
  };
  if (B3D) go();
  else { if (!B3Dp) B3Dp = import("./anatomy3d.js").then(m => { if (!m.supported()) throw new Error("no webgl"); B3D = m; }).catch(() => { U.b3dFail = 1; render(); }); B3Dp.then(() => { if (B3D && $("b3d")) after3d(bodyModel()); }); }
}
let lastBody = null;
function viewBody() {
  const B = bodyModel(); lastBody = B; const fn = bodyColor(B, false), sel = U.bsel, selG = sel && BODY.UBY[sel] ? BODY.UBY[sel].g : sel, both = U.bview === "both", d3 = use3d();
  const fig = v => `<div class="bfw ${v}" onclick="A.bTap(event)">${BODY.figure(v, fn, selG, v === "f" ? "Front view" : "Back view")}<span class="bfl">${v === "f" ? "Front" : "Back"}</span></div>`;
  const legend = U.bmode === "today" ? `<span><i style="background:#4cb3ff"></i>Primary</span><span><i style="background:#9b7bff;opacity:.7"></i>Secondary</span>`
    : U.bmode === "load" ? `<span><i style="background:#4c8dff"></i>Low</span><span><i style="background:#9b7bff"></i>Medium</span><span><i style="background:#ff6f91"></i>High</span><span class="muted">${U.brange ? U.brange + " days" : "all time"}</span>`
    : `<span><i style="background:${BCOL.red}"></i>Recently trained</span><span><i style="background:${BCOL.orange}"></i>Recovering</span><span><i style="background:${BCOL.yellow}"></i>Partly recovered</span><span><i style="background:${BCOL.ready}"></i>Ready</span>`;
  const isToday = !U.bdate || U.bdate >= td(), dl = isToday ? "Now" : fdate(U.bdate, { weekday: "short", day: "numeric", month: "short" });
  const stage = d3 ? `<div class="b3d" id="b3d"><div class="b3d-stage"></div><div class="b3d-status" hidden></div>
      <div class="b3d-ctl">${[["front", "Front"], ["back", "Back"], ["left", "Left"], ["right", "Right"]].map(([k, l]) => `<button onclick="A.b3dView('${k}')">${l}</button>`).join("")}<button onclick="A.b3dZoom(0.8)" aria-label="Zoom in">+</button><button onclick="A.b3dZoom(1.25)" aria-label="Zoom out">−</button></div>
      <p class="b3d-hint">Drag to rotate · pinch to zoom · tap a muscle</p></div>`
    : `<div class="bviews seg sm">${[["both", "Front & back"], ["f", "Front"], ["b", "Back"]].map(([k, l]) => `<button class="${U.bview === k ? "on" : ""}" onclick="A.bView('${k}')">${l}</button>`).join("")}</div>
      <div class="bfigs ${both ? "both" : "one"}">${both ? fig("f") + fig("b") : `<div class="bflip ${U.bview === "b" ? "back" : ""}">${fig("f")}${fig("b")}</div>`}</div>`;
  return `<div class="wrap bodyv" style="max-width:1100px"><h1>Body</h1><p class="sub">Muscle recovery from your Training workouts and Evening quests.</p>
    <div class="btop"><div class="seg">${[["rec", "Recovery"], ["today", isToday ? "Today" : "That day"], ["load", "Load"]].map(([k, l]) => `<button class="${U.bmode === k ? "on" : ""}" onclick="A.seg('bmode','${k}')">${l}</button>`).join("")}</div>
      <div class="bdate"><button onclick="A.bDay(-1)" aria-label="Previous day">‹</button><label><span>${dl}</span><input type="date" value="${isToday ? td() : U.bdate}" max="${td()}" onchange="A.bDate(this.value)" aria-label="Show a date"></label><button onclick="A.bDay(1)" ${isToday ? "disabled" : ""} aria-label="Next day">›</button>${isToday ? "" : `<button class="bnow" onclick="A.bDate('')">Now</button>`}</div></div>
    <div class="bgrid"><div class="card bstage ${d3 ? "is3d" : ""}">
      <div class="bmode3"><button class="${d3 ? "on" : ""}" onclick="A.b3d(1)">3D anatomy</button><button class="${d3 ? "" : "on"}" onclick="A.b3d(0)">2D map</button></div>
      ${stage}
      <div class="blegend">${legend}</div>${U.b3dFail ? `<p class="hint" style="margin:6px 0 0">3D isn't available on this device, so the 2D map is shown.</p>` : ""}</div>
      <div class="bside">${sel ? muscleCard(B, sel) : `<div class="card bhintc"><p class="muted" style="margin:0">Tap any muscle${d3 ? " on the model" : ""} to see its recovery, stimulus and history.</p></div>`}${impactCard(B)}</div></div>
    <div class="bgrid2">${planCard(B)}${boardCard(B)}</div>
    ${historyCard(B)}
    <p class="hint" style="text-align:left;margin:4px 2px 0">Estimates from exercises, sets, reps, muscle involvement, earlier sessions and your soreness feedback. Workouts count from when the System first sees them (earlier days: 18:00; Evening quests: 21:00). Information only, not medical advice.</p>
    ${d3 ? `<p class="hint b3d-credit">3D anatomy: BodyParts3D © DBCLS (CC BY-SA 2.1 JP) and Z-Anatomy by Gauthier Kervyn (CC BY-SA 4.0), via Kinetic Atlas, unmodified. Head scan: Lee Perry-Smith (CC BY 3.0). Rendering: three.js (MIT). <a href="anatomy/ATTRIBUTION.md" target="_blank" rel="noopener">Licences</a></p>` : ""}</div>`;
}

/* read-only handle for automated tests */
window.SYSDBG = { bodyModel: () => bodyModel(), U, b3d: () => B3D };
function render() {
  $("nav").innerHTML = TABS.map(([k, l]) => `<button class="${U.tab === k ? "on" : ""}" onclick="A.tab('${k}')" aria-label="${l}">${ICONS[k]}<span>${l}</span></button>`).join("");
  const v = { sys: viewSystem, quests: viewQuests, hunt: viewHunt, hunter: viewHunter, body: viewBody, more: viewMore }[U.tab];
  const ds0 = document.querySelector(".dstrip"), sl0 = ds0 ? ds0.scrollLeft : -1;
  $("main").innerHTML = v();
  const ds1 = document.querySelector(".dstrip"); if (ds1) ds1.scrollLeft = sl0 >= 0 ? sl0 : ds1.scrollWidth;
  if (U.tab === "body" && use3d()) after3d(lastBody); else if (B3D) B3D.detach();
  if (U.tab === "quests" && U.qseg === "dungeons" && $("cb-h")) A.cbPreview();
  const sh = $("sheet");
  if (U.open !== null || U.sheet) {
    const isG = U.open === null && U.sheet && U.sheet.slice(0, 2) === "g:", isM = U.open === null && U.sheet && U.sheet[0] === "m" || isG, kind = isM ? U.sheet : U.open !== null ? "h" + U.open : U.sheet;
    const scroller = () => (sh.classList.contains("beast") ? sh.querySelector(".bx-scroll") : sh) || sh;
    const y = sh.hidden || sh.dataset.k !== kind ? 0 : scroller().scrollTop; sh.hidden = false; sh.dataset.k = kind;
    sh.classList.remove("out"); sh.classList.toggle("beast", !!isM);
    sh.innerHTML = U.open !== null ? detail() : U.sheet === "edit" ? editor() : U.sheet === "titles" ? titleSheet() : isG ? bossSheet(U.sheet.slice(2)) : isM ? monsterSheet(+U.sheet.slice(1)) : "";
    scroller().scrollTop = y;
    document.body.classList.add("modal-open");
  } else { sh.hidden = true; sh.innerHTML = ""; sh.classList.remove("beast", "out"); sh.dataset.k = ""; document.body.classList.remove("modal-open"); }
  U.hit = null;
}
let lastDay = td();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  if (td() !== lastDay) { lastDay = td(); U.month = td().slice(0, 7); }
  D = derive(); render(); briefing(false);
});
$("sheet").addEventListener("click", e => { if (e.target === $("sheet") && $("sheet").classList.contains("beast")) A.closeSheet(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("ovl").hidden) closeOverlay(); else if (U.open !== null || U.sheet) A.closeSheet(); } });
applyZoom();
render();
if (window.PAINT) PAINT.init().then(n => { if (n) render(); });
(function backFromTraining() {
  let sn = null; try { sn = JSON.parse(sessionStorage.getItem("sys.snap") || "null"); sessionStorage.removeItem("sys.snap"); } catch (e) {}
  if (sn && sn.ev && sn.mats) notify(sn, snap(D), null); else briefing(false);
})();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
})();
