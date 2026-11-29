/* The System — interface.
   Loads the history, renders the game state that engine.js derives from it, and shows
   notifications by comparing the derived state before and after each action. */
(function () {
"use strict";
const Y = window.SYS, H = Y.H;
const $ = id => document.getElementById(id);
const KEY = "streaks.v1", ZK = "streaks.zoom";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const td = () => Y.today();
const fmt = n => Math.round(n).toLocaleString("en-US");
const pct = (a, b) => (b ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
const fdate = (d, o) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", o || { day: "numeric", month: "short" });
const bar = (a, b, cls) => `<div class="bar ${cls || ""}"><i style="width:${pct(a, b)}%"></i></div>`;

/* ---------- storage: additive upgrade, never a silent reset ---------- */
let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) {}
let S = {};
if (raw) { try { S = JSON.parse(raw) || {}; } catch (e) { try { localStorage.setItem(KEY + ".unreadable", raw); } catch (_) {} S = {}; } }
try { if (raw && !localStorage.getItem(KEY + ".before-system")) localStorage.setItem(KEY + ".before-system", raw); } catch (e) {}
Y.norm(S, td());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
save();
/* ---------- Training (the fitness tracker in training/) ----------
   It saves under its own key on this same site. The System only reads it: finished workouts
   complete the Fitness quest, weigh-ins join the weight history, PR workouts give a bonus. */
const FKEY = "fitness-tracker-v1", FIT = 2;
let V = S, FT = { sd: new Set(), sessions: [], last: null };
function readFit() {
  let F = null; try { F = JSON.parse(localStorage.getItem(FKEY) || "null"); } catch (e) {}
  const ok = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && (!S.fitFrom || d >= S.fitFrom);
  const sessions = F && Array.isArray(F.sessions) ? F.sessions.filter(x => x && ok(x.date)) : [];
  const weights = {};
  if (F && F.body && typeof F.body === "object") Object.keys(F.body).forEach(d => {
    const w = parseFloat(String((F.body[d] || {}).w).replace(",", "."));
    if (ok(d) && w > 20 && w < 400) weights[d] = Math.round(w * 10) / 10;
  });
  return { sessions, weights, sd: new Set(sessions.map(x => x.date)), last: sessions[sessions.length - 1] || null };
}
function derive() {
  FT = readFit();
  V = Object.assign({}, S, { logs: Object.assign({}, S.logs), weights: Object.assign({}, FT.weights, S.weights) });
  if (FT.sd.size && Y.typeOf(S, FIT) !== "q") V.logs[FIT] = [...new Set([...(S.logs[FIT] || []), ...FT.sd])].sort();
  const prs = FT.sessions.filter(x => Array.isArray(x.pr) && x.pr.length).map(x => ({ d: x.date, n: x.pr.map(String) }));
  return Y.derive(V, Y.today(), { prs });
}
let D = derive();

/* ---------- UI state ---------- */
const U = { tab: "sys", qseg: "weekly", sseg: "streaks", rweek: 0, open: null, sheet: null, month: td().slice(0, 7), wr: 30 };
let Z = 1; try { Z = parseFloat(localStorage.getItem(ZK)) || 1; } catch (e) {}
function applyZoom() { Z = Math.min(2, Math.max(0.6, Math.round(Z * 10) / 10)); document.documentElement.style.zoom = Z; }

/* ---------- small pieces ---------- */
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICONS = {
  sys: '<svg viewBox="0 0 24 24"><path d="M12 2.8l7.8 4.6v9.2L12 21.2l-7.8-4.6V7.4z"/><path d="M12 8v4l2.5 1.6"/></svg>',
  quests: '<svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>',
  player: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.2-4 4.1-6 7.5-6s6.3 2 7.5 6"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/></svg>',
  profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 010-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 014 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 010 4h-.1a1.6 1.6 0 00-1.5 1z"/></svg>'
};
const TABS = [["sys", "SYSTEM"], ["quests", "QUESTS"], ["player", "PLAYER"], ["stats", "STATS"], ["profile", "PROFILE"]];
const nowGroup = () => { const h = new Date().getHours(); return h >= 5 && h < 11 ? 0 : h >= 11 && h < 17 ? 1 : h >= 17 && h < 21 ? 2 : 3; };
const unit = (r, n) => (r.t === "w" ? (n === 1 ? "week" : "weeks") : r.t === "q" ? "clean" : n === 1 ? "day" : "days");
const rankLetter = R => (R.r === "N" ? "NL" : R.r);
function sigil(R, sub) {
  return `<div class="sig r${R.r}"><svg viewBox="0 0 100 110"><path class="hx" d="M50 4l42 24v54L50 106 8 82V28z" fill="rgba(10,18,44,.85)" stroke-width="2.5"/>
    <path d="M50 16l32 18v42L50 94 18 76V34z" fill="none" stroke="rgba(140,180,255,.18)" stroke-width="1"/></svg><b>${rankLetter(R)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
}
const titles = () => D.ach.filter(a => a.date).map(a => a.t);
const curTitle = () => (S.title && titles().includes(S.title) ? S.title : null);
const chips = i => Y.attrsOf(i).map(a => `<em class="at a-${a}">${a}</em>`).join("");
const appsWeek = i => { const m = S.counts[i] || {}, w = Y.wk(td()); let n = 0; for (let k = 0; k < 7; k++) n += m[Y.add(w, k)] || 0; return n; };
const segc = (key, opts, cls) => `<div class="seg ${cls || ""}">${opts.map(o => `<button class="${U[key] === o[0] ? "on" : ""}" onclick="A.seg('${key}','${o[0]}')">${o[1]}</button>`).join("")}</div>`;

/* ---------- sound (optional) ---------- */
let AC = null;
function tone(kind) {
  if (!S.settings.sound) return;
  const SEQ = {
    quest: [[880, 0, 0.12], [1318, 0.07, 0.2]],
    undo: [[392, 0, 0.12, 0.03]],
    bonus: [[784, 0, 0.14], [1046, 0.09, 0.14], [1568, 0.18, 0.28]],
    level: [[523, 0, 0.3], [659, 0.12, 0.3], [784, 0.24, 0.3], [1046, 0.38, 0.7]],
    rank: [[392, 0, 0.4], [587, 0.16, 0.4], [784, 0.32, 0.4], [1174, 0.5, 0.9]]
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
function toast(title, text, cls) {
  const box = $("toasts"); if (!box) return;
  while (box.children.length >= 3) box.removeChild(box.firstChild);
  const el = document.createElement("div");
  el.className = "toast " + (cls || ""); el.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`;
  el.onclick = () => el.remove();
  box.appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 320); }, 2900);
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

function notify(B, N, el) {
  const bk = new Set(B.ev.map(e => e.key)), nk = new Set(N.ev.map(e => e.key));
  const gained = N.ev.filter(e => !bk.has(e.key)), lost = B.ev.filter(e => !nk.has(e.key));
  const g = gained.reduce((s, e) => s + e.xp, 0), l = lost.reduce((s, e) => s + e.xp, 0);
  if (g - l) floatXP(el, g - l);
  const quests = gained.filter(e => e.src === "habit");
  if (quests.length === 1) toast("QUEST COMPLETED", `${quests[0].label}  +${quests[0].xp} XP`, "q");
  else if (quests.length > 1) toast("QUESTS COMPLETED", `${quests.length} quests  +${quests.reduce((s, e) => s + e.xp, 0)} XP`, "q");
  let bonus = false;
  gained.forEach(e => {
    if (e.src === "streak") { toast("STREAK MILESTONE ACHIEVED", `${e.label}  +${e.xp} XP`, "s"); bonus = true; }
    if (e.src === "pr") { toast("NEW PERSONAL RECORD", `${e.label}  +${e.xp} XP`, "s"); bonus = true; }
    if (e.src === "weekly") { toast("WEEKLY QUEST CLEARED", `${e.label}  +${e.xp} XP`, "s"); bonus = true; }
    if (e.src === "special") { toast("SPECIAL QUEST CLEARED", `${e.label}  +${e.xp} XP`, "s"); bonus = true; }
    if (e.src === "hidden") { toast("HIDDEN QUEST DISCOVERED", `${e.label}  +${e.xp} XP`, "h"); bonus = true; }
    if (e.src === "boss") {
      bonus = true;
      overlay(`<div class="ow win rank"><div class="lbl"><i>!</i>BOSS DEFEATED</div><h2>${esc(e.label)}</h2><p>The trial is over. You endured.</p>
        <ul><li>Reward <b>+${fmt(e.xp)} XP</b></li></ul><button class="btn" data-close onclick="A.closeOv()">Claim</button></div>`);
    }
  });
  Y.ATTR_KEYS.forEach(k => { if (N.attrs[k].lv > B.attrs[k].lv) toast(`YOUR ${N.attrs[k].n.toUpperCase()} HAS INCREASED`, `${k}  ${B.attrs[k].lv} → ${N.attrs[k].lv}`, "a"); });
  const had = new Set(B.ach.filter(a => a.date).map(a => a.k));
  const newAch = N.ach.filter(a => a.date && !had.has(a.k));
  newAch.forEach(a => toast("NEW ACHIEVEMENT UNLOCKED", `${a.n} · Title: ${a.t}`, "ac"));
  const lvUp = N.level.lv > B.level.lv, rkUp = N.rank > B.rank;
  if (lvUp) {
    const rewards = newAch.map(a => `<li>Title unlocked <b>${esc(a.t)}</b></li>`).join("") + (rkUp ? `<li>You qualify for <b>${N.rankInfo.n}</b></li>` : "");
    overlay(`<div class="ow win"><div class="lbl"><i>!</i>NOTIFICATION</div><h2>LEVEL UP!</h2><p>Your efforts have made you stronger.</p>
      <div class="lvc"><span>${B.level.lv}</span><em>→</em><span>${N.level.lv}</span></div>
      <ul><li>XP earned <b>+${fmt(g)}</b></li>${rewards}<li>Next level in <b>${fmt(N.level.toNext)} XP</b></li></ul>
      <button class="btn" data-close onclick="A.closeOv()">Continue</button></div>`);
  }
  if (rkUp) {
    overlay(`<div class="ow win rank"><div class="lbl"><i>!</i>RANK PROMOTION</div>${sigil(N.rankInfo)}<h2>${N.rankInfo.n.toUpperCase()}</h2>
      <p>You have qualified for a new rank. The System recognises your growth.</p>
      <ul><li>Previous rank <b>${B.rankInfo.n}</b></li>${N.nextRank ? `<li>Next: <b>${N.nextRank.n}</b></li>` : ""}</ul>
      <button class="btn" data-close onclick="A.closeOv()">Accept</button></div>`);
  }
  tone(rkUp ? "rank" : lvUp ? "level" : bonus ? "bonus" : g > l ? "quest" : l > g ? "undo" : "");
}

/* ---------- actions ---------- */
function act(fn, el) { const B = D; fn(); save(); D = derive(); render(); notify(B, D, el); }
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
const A = window.A = {
  tab(t) { U.tab = t; U.open = null; U.sheet = null; render(); const m = $("main"); if (m) m.scrollTop = 0; },
  seg(k, v) { U[k] = v; render(); },
  tog(i, el) { if (i === FIT && FT.sd.has(td())) { toast("TRAINING", "Today's workout is saved in Training, so this quest is already complete."); return; } act(() => toggleLog(i, td()), el); },
  training() {
    try { sessionStorage.setItem("sys.snap", JSON.stringify({ ev: D.ev.map(e => ({ key: e.key, xp: e.xp })), level: { lv: D.level.lv }, rank: D.rank, rankInfo: { n: D.rankInfo.n },
      attrs: Object.fromEntries(Y.ATTR_KEYS.map(k => [k, { lv: D.attrs[k].lv }])), ach: D.ach.map(a => ({ k: a.k, date: a.date })) })); } catch (e) {}
    location.href = "training/";
  },
  slip(i) {
    Y.ensureQuit(S, i, td()); const R = S.quit[i].r;
    if (R[R.length - 1] === td()) { toast("SYSTEM", "Already restarted today."); return; }
    if (!confirm(`Log a slip for ${H[i].n}? The current streak restarts. Your best streak and all XP you earned stay.`)) return;
    act(() => { R.push(td()); R.sort(); });
  },
  since(i, v) { const t = td(); if (!v || v > t) return; act(() => { const R = S.quit[i].r; R[R.length - 1] = v; S.quit[i].r = [...new Set(R)].sort(); }); },
  rest(i, el) { act(() => { const t = td(), sk = new Set(S.skips[i] || []), st = new Set(S.logs[i] || []); if (sk.has(t)) sk.delete(t); else { sk.add(t); st.delete(t); } S.logs[i] = [...st].sort(); S.skips[i] = [...sk].sort(); }, el); },
  bump(i, n, el) { act(() => { const m = (S.counts[i] = S.counts[i] || {}), t = td(); m[t] = Math.max(0, (m[t] || 0) + n); if (!m[t]) delete m[t]; if (n > 0 && !(S.logs[i] || []).includes(t)) toggleLog(i, t); }, el); },
  target(i, d) { act(() => { S.targets[i] = Math.min(7, Math.max(1, Y.targetOf(S, i) + d)); }); },
  openH(i) { U.open = i; U.month = td().slice(0, 7); render(); },
  closeSheet() { U.open = null; U.sheet = null; $("sheet").hidden = true; render(); },
  month(n) { const [y, m] = U.month.split("-").map(Number), d = new Date(y, m - 1 + n, 1); U.month = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); render(); },
  day(i, ds, el) { if (i === FIT && FT.sd.has(ds)) { toast("TRAINING", "A workout is saved in Training on this day. Edit it there."); return; } act(() => (Y.typeOf(S, i) === "d" ? cycleDay(i, ds) : toggleLog(i, ds)), el); },
  pause(i) {
    const t = td(), P = (S.pauses[i] = S.pauses[i] || []), open = P.find(p => !p.e);
    act(() => {
      if (!open) P.push({ s: t });
      else if (open.s >= t) P.splice(P.indexOf(open), 1);
      else open.e = Y.add(t, -1);
    });
  },
  sheet(name) { U.sheet = name; render(); },
  setG(i, g) { act(() => (S.groups[i] = g)); },
  setType(i, t) { act(() => { S.types[i] = t; if (t === "q") Y.ensureQuit(S, i, td()); }); },
  setTier(i, t) { act(() => (S.tiers[i] = t)); },
  setDay(i, k) { act(() => { const cur = S.days[i] && S.days[i].length ? S.days[i].slice() : [0, 1, 2, 3, 4, 5, 6]; const j = cur.indexOf(k); if (j >= 0) cur.splice(j, 1); else cur.push(k); S.days[i] = cur.length === 7 || !cur.length ? [] : cur.sort(); }); },
  hide(i) { act(() => { if (S.hidden[i]) delete S.hidden[i]; else S.hidden[i] = 1; }); },
  resetSetup() { if (confirm("Reset sections, habit types, XP tiers, weekly targets and schedules to the defaults? Your history stays.")) act(() => { S.groups = {}; S.types = {}; S.targets = {}; S.tiers = {}; S.days = {}; Y.norm(S, td()); }); },
  title(t) { S.title = t; save(); U.sheet = null; render(); toast("TITLE EQUIPPED", t || "No title"); },
  name(v) { S.name = String(v || "").slice(0, 32); save(); render(); },
  setting(k) { S.settings[k] = !S.settings[k]; save(); render(); },
  zoom(d) { Z += d; applyZoom(); try { localStorage.setItem(ZK, String(Z)); } catch (e) {} render(); },
  closeOv() { closeOverlay(); },
  startBoss(k) { act(() => S.bosses.push({ id: "b" + Date.now().toString(36), k, s: td() })); toast("BOSS BATTLE STARTED", Y.BOSS.find(b => b.k === k).n); },
  abandon(id) { const b = S.bosses.find(x => x.id === id); if (b && confirm("Abandon this boss battle? It ends without a reward. Nothing else is lost.")) act(() => (b.ab = td())); },
  cbPreview() {
    const i = +$("cb-h").value, need = Math.max(1, +$("cb-n").value || 1), days = +$("cb-d").value, lim = Y.customLimit(S, i, days);
    const q = Y.typeOf(S, i) === "q";
    $("cb-p").innerHTML = need > lim ? `<span class="bad">Too high for ${days} days. Max ${lim}${i === 2 ? " (rest days matter: at most 6 sessions a week)" : ""}.</span>`
      : `Reward <b class="xp">+${Y.customReward(S, i, need)} XP</b> · ${need} ${q ? "clean days" : "completions"} in ${days} days`;
  },
  createBoss() {
    const i = +$("cb-h").value, need = Math.max(1, Math.round(+$("cb-n").value || 0)), days = +$("cb-d").value;
    const name = ($("cb-name").value || "").trim().slice(0, 40) || `Trial of ${H[i].n}`;
    if (need > Y.customLimit(S, i, days)) { A.cbPreview(); return; }
    const q = Y.typeOf(S, i) === "q";
    act(() => S.bosses.push({ id: "c" + Date.now().toString(36), s: td(), c: {
      n: name, d: `${need} ${q ? "clean days" : "completions"} of ${H[i].n} in ${days} days.`, days, xp: Y.customReward(S, i, need), a: Y.attrsOf(i),
      obj: [Object.assign({ n: H[i].n + (q ? " clean days" : ""), h: [i], need }, q ? { kind: "clean" } : {})] } }));
    toast("BOSS BATTLE CREATED", name);
  },
  weight() {
    const v = parseFloat(String($("wv").value).replace(",", ".")), d = $("wd").value || td();
    if (!(v > 20 && v < 400)) { $("wv").focus(); return; }
    S.weights[d] = Math.round(v * 10) / 10; save(); D = derive(); render();
  },
  delW(d) { delete S.weights[d]; save(); D = derive(); render(); },
  goal() { const v = parseFloat(String(prompt("Target weight in kg", S.goal || 75) || "").replace(",", ".")); if (v > 20 && v < 400) { S.goal = Math.round(v * 10) / 10; save(); render(); } },
  wr(n) { U.wr = n; render(); },
  copyBackup() {
    const j = JSON.stringify(S), ok = () => { S.lastBackup = td(); save(); render(); };
    (navigator.clipboard ? navigator.clipboard.writeText(j) : Promise.reject()).then(
      () => { ok(); toast("BACKUP COPIED", "Paste it into Notes to keep it safe."); },
      () => { prompt("Copy this backup:", j); ok(); });
  },
  fileBackup() {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `system-backup-${td()}.json`; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    S.lastBackup = td(); save(); render();
  },
  pasteRestore() { const j = prompt("Paste your backup here. It replaces the data on this device."); if (j) restore(j); },
  fileRestore(inp) { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => restore(String(r.result)); r.readAsText(f); inp.value = ""; },
  startOver() {
    const v = prompt("Start over from Level 1?\n\nThis erases all check-ins, streaks, XP, quit dates, applications, weight entries, bosses and titles on this device. Your habit setup, name and settings stay. Workouts already saved in Training stay in Training but stop counting here.\n\nType RESET to confirm.");
    if (v === null) return;
    if (String(v).trim().toUpperCase() !== "RESET") { toast("SYSTEM", "Nothing was reset."); return; }
    try { localStorage.setItem(KEY + ".before-reset", JSON.stringify(S)); } catch (e) {}
    ["logs", "skips", "counts", "quit", "pauses", "weights"].forEach(k => (S[k] = {}));
    S.bosses = []; ["title", "lastBackup", "lastBrief", "sysInit"].forEach(k => delete S[k]); S.fitFrom = td();
    Y.norm(S, td()); save(); D = derive(); U.tab = "sys"; render(); briefing(true);
  },
  undoReset() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY + ".before-reset")); } catch (e) {}
    if (!o || !confirm("Bring back the progress from before the reset? Anything logged since the reset is replaced.")) return;
    S = Y.norm(o, td()); save(); try { localStorage.removeItem(KEY + ".before-reset"); } catch (e) {}
    D = derive(); render(); toast("PROGRESS RESTORED", `Level ${D.level.lv} · ${fmt(D.total)} XP`);
  },
  briefOk() { S.lastBrief = td(); if (!S.sysInit) S.sysInit = td(); save(); closeOverlay(); },
  showBrief() { briefing(true); }
};
function restore(j) {
  let o; try { o = JSON.parse(j); } catch (e) { alert("That backup could not be read."); return; }
  if (!o || typeof o !== "object" || !o.logs || !o.weights) { alert("That doesn't look like a backup from this app."); return; }
  if (!confirm("Replace the data on this device with this backup? A copy of the current data is kept on this device.")) return;
  try { localStorage.setItem(KEY + ".before-restore", JSON.stringify(S)); } catch (e) {}
  S = Y.norm(o, td()); save(); D = derive(); render(); toast("BACKUP RESTORED", `${fmt(D.total)} XP · Level ${D.level.lv}`);
}

/* ---------- SYSTEM tab ---------- */
function statusCard() {
  const L = D.level, R = D.rankInfo;
  return `<section class="status win">${sigil(R, R.n)}<div class="st-main">
    <div class="st-name">${esc(S.name || "Player")}</div>
    <div class="st-title">${esc(curTitle() || "No title equipped")}</div>
    <div class="st-row"><span class="lv">LV<b>${L.lv}</b></span></div>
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
function qrow(i) {
  const r = D.hab[i], h = H[i], t = td(), paused = Y.pausedOn(S, i, t), off = r.t === "d" && !Y.scheduled(S, i, t);
  let meta, right = "";
  if (r.t === "q") {
    meta = `${chips(i)}<span>+${r.xp} XP per clean day</span>${r.slips ? `<span>best ${r.best}</span>` : ""}`;
    right = `<button class="chk slip" onclick="A.slip(${i})" aria-label="Log a slip for ${esc(h.n)}">Slip</button>`;
  } else {
    meta = r.t === "w" ? `${chips(i)}<span>${r.week >= r.target ? r.week + " this week · target met" : r.week + "/" + r.target + " this week"}</span><span>+${r.xp} XP</span>` : `${chips(i)}<span>+${r.xp} XP</span>${r.best > r.cur ? `<span>best ${r.best}</span>` : ""}`;
    if (h.c) meta += `<span>${appsWeek(i)} sent this week</span>`;
    if (paused) meta = `<span>Paused · streak frozen</span>`;
    else if (off && !r.done) meta = `${chips(i)}<span>Not scheduled today</span>`;
    if (r.rest) meta = `${chips(i)}<span>Rest day · streak kept</span>`;
    right = paused ? "" : `<button class="chk ${r.done ? "on" : ""} ${r.rest ? "rest" : ""}" onclick="A.tog(${i},this)" aria-label="${r.done ? "Undo" : "Complete"} ${esc(h.n)}" aria-pressed="${r.done}">${CHECK}</button>`;
  }
  return `<div class="q ${r.done && r.t !== "q" ? "done" : ""} ${paused || (off && !r.done) ? "dim" : ""}">
    <button class="q-nm" onclick="A.openH(${i})"><b>${esc(h.n)}</b><small>${meta}</small></button>
    <button class="q-st ${r.cur ? "on" : ""}" onclick="A.openH(${i})" aria-label="Streak ${r.cur} ${unit(r, r.cur)}"><b>${r.cur}</b><i>${unit(r, r.cur)}</i></button>${right}</div>`;
}
function trainingCard() {
  const r = D.hab[FIT], l = FT.last, t = td();
  const info = l ? (l.date === t ? `Today: ${esc(l.n || "Workout")}${l.pr && l.pr.length ? " · new PR" : ""}` : `Last: ${esc(l.n || "Workout")} · ${fdate(l.date)}`) : "Log your workouts here. Each one completes the Fitness quest.";
  return `<div class="card win" style="display:flex;align-items:center;gap:12px;margin-top:14px;padding:14px 16px"><div style="flex:1;min-width:0"><b class="f" style="font-size:16px">Training</b>
    <p style="margin:2px 0 0">${info}${r.t === "w" ? ` · ${r.week}/${r.target} this week` : ""}</p></div><button class="btn sm" onclick="A.training()">Open</button></div>`;
}
function viewSystem() {
  const t = td(), vis = H.map((_, i) => i).filter(i => !Y.hidden(S, i)), now = nowGroup();
  const open = vis.filter(i => D.hab[i].t !== "q" && !Y.pausedOn(S, i, t) && (D.hab[i].t !== "d" || Y.scheduled(S, i, t)));
  const done = open.filter(i => D.hab[i].done).length;
  const score = r => (r.t === "w" ? r.cur * 7 : r.cur);
  const top = vis.map(i => D.hab[i]).filter(r => r.cur > 0).sort((a, b) => score(b) - score(a)).slice(0, 8);
  const dt = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const secs = Y.GROUPS.map((g, gi) => {
    const ids = vis.filter(i => Y.groupOf(S, i) === gi); if (!ids.length) return "";
    const tr = ids.filter(i => D.hab[i].t !== "q" && !Y.pausedOn(S, i, t)), n = tr.filter(i => D.hab[i].done).length;
    return `<div class="sec"><div class="gh ${gi === now ? "now" : ""} ${tr.length && n === tr.length ? "full" : ""}"><b>${g.k}</b><small>${g.sub}</small><span>${tr.length ? n + "/" + tr.length : ""}</span></div>${ids.map(qrow).join("")}</div>`;
  }).join("");
  const nh = H.length - vis.length;
  return `<div class="wrap" style="max-width:1400px"><p class="sub" style="margin:2px 2px 8px">${dt}</p>${statusCard()}${backupBanner()}
    ${top.length ? `<div class="h2" style="margin-top:4px">Active streaks</div><div class="spot">${top.map(r => `<button class="sp" onclick="A.openH(${r.i})"><b>${r.cur}</b><i>${unit(r, r.cur)}</i><span>${esc(H[r.i].n)}</span></button>`).join("")}</div>` : ""}
    ${trainingCard()}
    <div class="qhead"><div class="h2" style="margin:0">Daily quests</div><span>${done}/${open.length} cleared · +${fmt(D.xpToday)} XP today</span></div>
    <div class="cols">${secs}</div>
    <p class="hint">Tap a quest for its full progression. Missing a day only resets that one habit. XP, bests and achievements stay.${nh ? " " + nh + " hidden." : ""}</p></div>`;
}

/* ---------- QUESTS tab ---------- */
function viewQuests() {
  const seg = segc("qseg", [["weekly", "Weekly"], ["special", "Special"], ["hidden", "Hidden"], ["boss", "Bosses"]]);
  let body = "";
  if (U.qseg === "weekly") {
    const left = 7 - Y.dow(td());
    const list = D.weekly.filter(q => q.active);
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
  } else body = viewBosses();
  return `<div class="wrap"><h1>Quests</h1><p class="sub">Every reward comes from something you did in real life.</p>${seg}${body}</div>`;
}
function bossCard(x) {
  const obj = x.objs.map(o => `<div class="obj"><div><span>${esc(o.n)}</span><span class="f">${o.prog}/${o.need}</span></div>${bar(o.prog, o.need, x.status === "won" ? "ok" : "")}</div>`).join("");
  const info = x.status === "active" ? `Day ${x.day} of ${x.def.days} · ${x.daysLeft} ${x.daysLeft === 1 ? "day" : "days"} left`
    : x.status === "won" ? `Defeated ${fdate(x.won)}` : x.status === "failed" ? `Ended ${fdate(x.end)}` : `Abandoned ${fdate(x.b.ab)}`;
  return `<div class="qc boss"><div class="qc-h"><b>${esc(x.def.n)}</b><span class="tag ${x.status}">${x.status === "active" ? "In battle" : x.status === "won" ? "Defeated" : x.status === "failed" ? "Not cleared" : "Abandoned"}</span></div>
    <p>${esc(x.def.d)}</p>${obj}<div class="qc-f"><span>${info}</span><span class="xp">+${x.def.xp} XP</span></div>
    ${x.status === "active" ? `<div style="margin-top:10px;text-align:right"><button class="btn danger sm" onclick="A.abandon('${x.b.id}')">Abandon</button></div>` : ""}</div>`;
}
function viewBosses() {
  const active = D.bosses.filter(x => x.status === "active"), done = D.bosses.filter(x => x.status !== "active").reverse();
  const busy = new Set(active.filter(x => x.b.k).map(x => x.b.k));
  const opts = H.map((h, i) => (Y.hidden(S, i) ? "" : `<option value="${i}">${esc(h.n)}${Y.typeOf(S, i) === "q" ? " (clean days)" : ""}</option>`)).join("");
  return `<p class="sub">Long trials with real goals. Training goals never ask for more than 6 sessions a week.</p>
    ${active.length ? `<div class="h2">In battle</div>${active.map(bossCard).join("")}` : ""}
    <div class="h2">Available bosses</div>
    ${Y.BOSS.map(b => `<div class="qc"><div class="qc-h"><b>${b.n}</b><span class="xp">+${b.xp} XP</span></div><p>${b.d}</p>
      <div class="qc-f"><span>${b.days} days · ${b.obj.map(o => o.need + " " + o.n.toLowerCase()).join(" · ")}</span></div>
      <div style="margin-top:10px">${busy.has(b.k) ? `<span class="tag active">In battle</span>` : `<button class="btn sm" onclick="A.startBoss('${b.k}')">Start today</button>`}</div></div>`).join("")}
    <div class="h2">Create your own boss</div>
    <div class="card"><label class="lb" for="cb-name">Name</label><input class="in" id="cb-name" style="width:100%" maxlength="40" placeholder="e.g. The Early Riser">
      <label class="lb" for="cb-h">Habit</label><select class="in" id="cb-h" style="width:100%" onchange="A.cbPreview()">${opts}</select>
      <div class="row" style="margin-top:2px"><div class="grow"><label class="lb" for="cb-n">Target</label><input class="in" id="cb-n" type="number" inputmode="numeric" min="1" value="10" style="width:100%" oninput="A.cbPreview()"></div>
      <div class="grow"><label class="lb" for="cb-d">Duration</label><select class="in" id="cb-d" style="width:100%" onchange="A.cbPreview()">${[7, 14, 21, 30, 60, 90].map(d => `<option value="${d}" ${d === 14 ? "selected" : ""}>${d} days</option>`).join("")}</select></div></div>
      <p id="cb-p" style="margin:12px 0"></p><button class="btn" onclick="A.createBoss()">Create and start</button></div>
    ${done.length ? `<div class="h2">History</div>${done.map(bossCard).join("")}` : ""}`;
}

/* ---------- PLAYER tab ---------- */
function viewPlayer() {
  const L = D.level, R = D.rankInfo, got = D.achCount;
  const hist = D.levelHist.map(x => ({ d: x.d, t: "Reached level " + x.lv })).concat(D.rankHist.slice(1).map(x => ({ d: x.d, t: "Promoted to " + Y.RANKS[x.r].n, rk: 1 })))
    .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.rk || 0) - (a.rk || 0))).slice(0, 24);
  const feeds = k => H.map((h, i) => (Y.attrsOf(i).includes(k) && !Y.hidden(S, i) ? h.n : null)).filter(Boolean);
  const nr = D.nextRank;
  const tiers = Object.keys(Y.TIER).map(k => { const names = H.map((h, i) => (Y.typeOf(S, i) !== "q" && Y.tierOf(S, i) === k ? h.n : null)).filter(Boolean); return names.length ? `<tr><td><b>${Y.TIER[k].n}</b><br><small>${names.map(esc).join(", ")}</small></td><td>${Y.TIER[k].xp} XP</td></tr>` : ""; }).join("");
  const quitN = H.map((h, i) => (Y.typeOf(S, i) === "q" ? h.n : null)).filter(Boolean);
  return `<div class="wrap"><h1>Player</h1><p class="sub">Your status window.</p>
    <section class="win pwin"><div class="top">${sigil(R)}<div class="st-main"><div class="st-name">${esc(S.name || "Player")}</div>
      <button class="st-title" style="padding:0" onclick="A.sheet('titles')">${esc(curTitle() || "Equip a title")} ›</button>
      <div class="st-row"><span class="lv">LV<b>${L.lv}</b></span><span class="lv">${R.n}</span></div>${bar(L.into, L.need)}
      <div class="st-xp"><span>${fmt(L.into)} / ${fmt(L.need)} XP</span><span>${fmt(L.toNext)} to Lv ${L.lv + 1}</span></div></div></div>
      <div class="kv"><div><span>Total XP</span><b>${fmt(D.total)}</b></div><div><span>Quests completed</span><b>${fmt(D.questsDone)}</b></div>
      <div><span>Longest active streak</span><b>${D.curMax} days</b></div><div><span>Personal best streak</span><b>${D.bestMax} days</b></div>
      <div><span>Achievements</span><b>${got}/${Y.ACH.length}</b></div><div><span>Journey</span><b>Day ${D.daysJourney}</b></div></div></section>
    <div class="h2">Attributes</div><div class="card">${Y.ATTR_KEYS.map(k => { const a = D.attrs[k]; return `<div class="attr"><div class="ah"><b class="a-${k}" style="background:none">${k}</b><span>${a.n}</span><em>${a.lv}</em></div>
      ${bar(a.into, a.need, "thin")}<p>${fmt(a.xp)} XP · ${fmt(a.need - a.into)} to level ${a.lv + 1}. ${a.d}${feeds(k).length ? " Trained by: " + feeds(k).map(esc).join(", ") + "." : ""}</p></div>`; }).join("")}
      <p class="hint" style="text-align:left">Attributes are a game picture of your consistency, not a medical measurement.</p></div>
    <div class="h2">${nr ? "Next rank: " + nr.n : "Highest rank reached"}</div><div class="card">${nr ? nr.reqs.map(x => `<div class="req ${x.met ? "met" : ""}"><i>${x.met ? "✓" : ""}</i><span>${x.n}</span><small>${fmt(Math.min(x.cur, x.need))}/${fmt(x.need)}</small></div>`).join("") : "<p>You stand at the top. The System has nothing left to grade.</p>"}</div>
    <div class="h2">Progression history</div><div class="card">${hist.length ? `<div class="tl">${hist.map(x => `<div class="${x.rk ? "rk" : ""}"><b>${x.t}</b><span>${fdate(x.d, { day: "numeric", month: "short", year: "numeric" })}</span></div>`).join("")}</div>` : "<p>Complete your first quests to start your history.</p>"}</div>
    <div class="h2">How XP works</div><div class="card"><table class="xt">${tiers}
      <tr><td><b>Quit habits</b><br><small>${quitN.map(esc).join(", ")}: each clean day. A slip resets only the streak.</small></td><td>${Y.QUIT_XP} XP</td></tr>
      <tr><td><b>Streak bonuses</b><br><small>3, 7, 14, 30, 60, 100 days (weekly habits: 2, 4, 8, 12, 26, 52 weeks), once per habit</small></td><td>${Y.MS_XP.join(" / ")}</td></tr>
      <tr><td><b>Weekly quests</b><br><small>Every week they're cleared</small></td><td>${Y.WEEKLY_XP} XP</td></tr>
      <tr><td><b>Special and hidden quests</b><br><small>One time each</small></td><td>50–300 XP</td></tr>
      <tr><td><b>Training PRs</b><br><small>A workout in Training that sets a personal record (STR)</small></td><td>${Y.PR_XP} XP</td></tr>
      <tr><td><b>Boss battles</b></td><td>100–500 XP</td></tr></table>
      <p class="hint" style="text-align:left">XP is recalculated from your history every time, so undoing a check removes its XP and nothing can be farmed. Weekly habits earn XP for at most target + 2 sessions a week. Opening the app and weight changes never give XP.</p></div></div>`;
}

/* ---------- STATS tab ---------- */
function rateWindow(i, days) {
  const t = td(); let num = 0, den = 0;
  for (let k = 0; k < days; k++) {
    const s = Y.dayStatus(V, i, Y.add(t, -k), t);
    if (s === "done" || s === "clean") { num++; den++; } else if (s === "miss" || s === "slip") den++;
  }
  if (D.hab[i].t === "w") return pct(num, Math.max(1, Math.round((Y.targetOf(S, i) * days) / 7)));
  return den ? pct(num, den) : null;
}
function viewStats() {
  const seg = segc("sseg", [["streaks", "Streaks"], ["week", "Week"], ["review", "Review"], ["ach", "Achievements"]]);
  let body = "";
  if (U.sseg === "streaks") {
    const list = H.map((_, i) => D.hab[i]).filter(r => !Y.hidden(S, r.i)).sort((a, b) => (b.t === "w" ? b.cur * 7 : b.cur) - (a.t === "w" ? a.cur * 7 : a.cur) || b.best - a.best);
    body = list.map(r => { const m = rateWindow(r.i, 30); return `<button class="sl" onclick="A.openH(${r.i})"><span class="n"><b>${esc(H[r.i].n)}</b><small>best ${r.best} · ${m === null ? "no data yet" : m + "% last 30 days"}</small></span><span class="c ${r.cur ? "" : "z"}">${r.cur}<small style="font-size:11px;color:var(--mu);margin-left:3px">${r.t === "w" ? "w" : "d"}</small></span></button>`; }).join("");
  } else if (U.sseg === "week") body = weekGrid();
  else if (U.sseg === "review") body = review();
  else {
    const got = D.ach.filter(a => a.date);
    body = `<p class="sub">${got.length} of ${D.ach.length} unlocked. Each one unlocks a title you can equip.</p><div class="achs">${D.ach.map(a => a.date
      ? `<div class="ach got"><b>${a.n}</b><p>${a.d}</p><small>Title: ${a.t} · ${fdate(a.date)}</small></div>`
      : a.hid ? `<div class="ach hid"><b>???</b><p>Hidden achievement</p></div>` : `<div class="ach"><b>${a.n}</b><p>${a.d}</p><small>Title: ${a.t}</small></div>`).join("")}</div>`;
  }
  return `<div class="wrap"><h1>Stats</h1><p class="sub">Your streaks, consistency and records.</p>${seg}${body}</div>`;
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
  return `<div class="h2">Today</div><div class="card">${line("Quests completed", todayEv.filter(e => e.src === "habit").length)}${line("XP earned", "+" + fmt(D.xpToday))}
      ${line("Streaks alive", kept)}${line("Attributes trained", Object.keys(attrsToday).map(k => `${k} +${attrsToday[k]}`).join(" · ") || "–")}
      ${line("Achievements unlocked", achToday.map(a => a.n).join(", ") || "–")}</div>
    <div class="row" style="justify-content:space-between;margin:20px 2px 9px"><div class="h2" style="margin:0">Week of ${fdate(ws)}</div>
      ${segc("rweek", [[0, "This week"], [1, "Last week"]], "sm").replace('class="seg sm"', 'class="seg sm" style="margin:0;min-width:200px"').replace(/A\.seg\('rweek','(\d)'\)/g, "A.seg('rweek',$1)")}</div>
    <div class="card">${line("XP earned", "+" + fmt(xpW))}${line("Weekly quests cleared", `${wq}/${D.weekly.filter(q => q.active).length}`)}
      ${line("Strongest", strong.map(x => `${H[x.i].n} ${x.n}/${x.den}`).join(", ") || "–")}
      ${line("Needs attention", weak.map(x => `${H[x.i].n} ${x.n}/${x.den}`).join(", ") || "–")}
      ${line("New personal records", pbs.join(", ") || "–")}
      ${line("Top streaks now", topNow.map(r => `${H[r.i].n} ${r.cur}`).join(", ") || "–")}</div>
    <div class="card win" style="padding:16px"><b class="f" style="color:var(--cyan)">System evaluation</b><p style="color:var(--tx);margin:6px 0 0">${
      !rates.length ? "Not enough data for this week yet. Complete a few quests and the System will evaluate your progress."
      : focus ? `Suggested focus: <b>${esc(H[focus.i].n)}</b>. ${focus.n}/${focus.den} days so far. Doing it 3 times next week rebuilds the habit. ${strong[0] ? `Keep ${esc(H[strong[0].i].n)} going; it's your strongest quest.` : ""}`
      : "Every daily quest is on track this week. Hold the line."}</p></div>`;
}

/* ---------- PROFILE tab ---------- */
function hasResetCopy() { try { return !!localStorage.getItem(KEY + ".before-reset"); } catch (e) { return false; } }
function viewProfile() {
  const sw = k => `<button class="sw ${S.settings[k] ? "on" : ""}" role="switch" aria-checked="${!!S.settings[k]}" onclick="A.setting('${k}')"></button>`;
  const nb = S.lastBackup ? fdate(S.lastBackup, { day: "numeric", month: "short", year: "numeric" }) : "never";
  return `<div class="wrap"><h1>Profile</h1><p class="sub">Weight, settings and your data.</p>
    <div class="card"><label class="lb" for="pn" style="margin-top:0">Player name</label><input class="in" id="pn" style="width:100%" maxlength="32" value="${esc(S.name)}" onchange="A.name(this.value)">
      <div class="tg" style="margin-top:6px"><span>Title</span><button class="btn ghost sm" onclick="A.sheet('titles')">${esc(curTitle() || "Choose")}</button></div></div>
    ${weightView()}
    <div class="h2">Settings</div><div class="card" style="padding:4px 14px">
      <div class="tg"><span>Sound effects</span>${sw("sound")}</div>
      <div class="tg"><span>Morning briefing<br><small class="muted">A status report the first time you open the app each day</small></span>${sw("brief")}</div>
      <div class="tg"><span>Text size</span><span class="zoom"><button onclick="A.zoom(-.1)" aria-label="Smaller">A−</button><span>${Math.round(Z * 100)}%</span><button onclick="A.zoom(.1)" aria-label="Larger">A+</button></span></div>
      <div class="tg"><span>Habits<br><small class="muted">Sections, type, XP tier, schedule, pause, hide</small></span><button class="btn ghost sm" onclick="A.sheet('edit')">Edit</button></div>
      <div class="tg"><span>Show today's briefing</span><button class="btn ghost sm" onclick="A.showBrief()">Open</button></div></div>
    <div class="h2">Backup</div><div class="card"><p style="margin-top:0">Last backup: ${nb}. Your progress lives only on this device. XP is rebuilt from the backup's history, so nothing is lost.</p>
      <div class="row"><button class="btn sm" onclick="A.copyBackup()">Copy backup</button><button class="btn ghost sm" onclick="A.fileBackup()">Download file</button>
      <button class="btn ghost sm" onclick="A.pasteRestore()">Restore from text</button><label class="btn ghost sm" style="cursor:pointer">Restore from file<input type="file" accept="application/json,.json,.txt" hidden onchange="A.fileRestore(this)"></label></div></div>
    <div class="h2">Start over</div><div class="card"><p style="margin-top:0">Reset to Level 1 and E-Rank with an empty history. Your habit setup, name and settings stay. Make a backup first if you might want this history later.</p>
      <div class="row"><button class="btn danger sm" onclick="A.startOver()">Reset everything</button>${hasResetCopy() ? `<button class="btn ghost sm" onclick="A.undoReset()">Undo last reset</button>` : ""}</div></div></div>`;
}
function weightView() {
  const all = Object.entries(V.weights).sort(), t = td(), goal = S.goal || 75;
  const cutoff = U.wr ? Y.add(t, -U.wr + 1) : "0000";
  const ws = all.filter(e => e[0] >= cutoff);
  const cur = all.length ? all[all.length - 1][1] : null, start = all.length ? all[0][1] : null;
  const f = v => (v > 0 ? "+" : "") + v.toFixed(1);
  const need = cur !== null ? goal - cur : null;
  const prog = start !== null && start !== goal ? pct(start - cur, start - goal) : 0;
  const lastN = n => { const old = [...all].reverse().find(e => e[0] <= Y.add(t, -n)); return cur !== null && old ? cur - old[1] : null; };
  const w7 = lastN(7), m30 = lastN(30);
  return `<div class="h2">Weight</div><div class="card"><div class="wi"><input class="in big" id="wv" type="number" inputmode="decimal" step="0.1" placeholder="${cur !== null ? cur.toFixed(1) : "kg"}">
      <input class="in" id="wd" type="date" value="${t}" max="${t}"><button class="btn" onclick="A.weight()">Save</button></div>
      <p class="hint" style="text-align:left;margin-top:8px">Weigh-ins from Training show up here too. Weight is tracked for you only. It never gives or takes XP.</p></div>
    <div class="g3"><div class="tile"><b>${cur !== null ? cur.toFixed(1) : "–"}</b><span>latest kg</span></div><div class="tile"><b>${start !== null ? start.toFixed(1) : "–"}</b><span>starting kg</span></div>
      <div class="tile"><b>${cur !== null && all.length > 1 ? f(cur - start) : "–"}</b><span>since start</span></div></div>
    <div class="g3"><button class="tile" onclick="A.goal()"><b>${goal.toFixed(1)}</b><span>target · edit</span></button><div class="tile"><b>${need === null ? "–" : Math.abs(need).toFixed(1)}</b><span>kg to ${need > 0 ? "gain" : "go"}</span></div>
      <div class="tile"><b>${all.length > 1 ? prog + "%" : "–"}</b><span>toward target</span></div></div>
    <div class="g2"><div class="tile"><b>${w7 !== null ? f(w7) : "–"}</b><span>last 7 days</span></div><div class="tile"><b>${m30 !== null ? f(m30) : "–"}</b><span>last 30 days</span></div></div>
    ${all.length > 1 ? `<div class="card">${segc("wr", [[7, "Week"], [30, "Month"], [90, "3 months"], [0, "All"]], "sm").replace(/A\.seg\('wr','(\d+)'\)/g, "A.wr($1)")}${ws.length > 1 ? chart(ws, goal) : '<p class="hint">Not enough entries in this range yet.</p>'}</div>` : ""}
    <div class="card" style="padding:4px 14px">${all.length ? [...all].reverse().slice(0, 30).map(([d, v], k, a) => { const q = a[k + 1], df = q ? v - q[1] : null;
      return `<div class="wl"><div><b class="f">${v.toFixed(1)} kg</b> ${df ? `<small>${f(df)}</small>` : ""}<br><small>${fdate(d, { weekday: "short", day: "numeric", month: "short" })}${S.weights[d] === undefined ? " · from Training" : ""}</small></div>${S.weights[d] !== undefined ? `<button onclick="A.delW('${d}')" aria-label="Delete entry">✕</button>` : ""}</div>`; }).join("") : '<p class="hint">No entries yet.</p>'}</div>`;
}
function chart(ws, goal) {
  const W = 340, HH = 160, p = 14, v = ws.map(e => e[1]);
  const lo = Math.min(...v, goal) - 0.5, hi = Math.max(...v, goal) + 0.5;
  const x = i => p + (i * (W - 2 * p)) / (ws.length - 1), y = a => HH - p - ((a - lo) / (hi - lo)) * (HH - 2 * p);
  const pts = ws.map((e, i) => `${x(i).toFixed(1)},${y(e[1]).toFixed(1)}`), li = ws.length - 1, gy = y(goal).toFixed(1);
  return `<svg class="ch" viewBox="0 0 ${W} ${HH}" role="img" aria-label="Weight trend"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4cb3ff" stop-opacity=".3"/><stop offset="1" stop-color="#4cb3ff" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${p},${HH - p} ${pts.join(" ")} ${x(li)},${HH - p}" fill="url(#wg)"/>
    <line x1="${p}" x2="${W - p}" y1="${gy}" y2="${gy}" stroke="#f2c46d" stroke-width="1.3" stroke-dasharray="5 4"/>
    <text x="${W - p}" y="${gy - 5}" text-anchor="end" fill="#f2c46d" font-size="11">target ${goal}</text>
    <polyline points="${pts.join(" ")}" fill="none" stroke="#4cb3ff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(li)}" cy="${y(v[li])}" r="4.5" fill="#8fe0ff"/>
    <text x="${p}" y="12" fill="#8793bb" font-size="11">${hi.toFixed(1)}</text><text x="${p}" y="${HH - 2}" fill="#8793bb" font-size="11">${lo.toFixed(1)}</text></svg>`;
}

/* ---------- sheets ---------- */
function detail() {
  const i = U.open, r = D.hab[i], h = H[i], t = td(), T = r.t;
  const [y, m] = U.month.split("-").map(Number), first = new Date(y, m - 1, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m, 0).getDate();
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
  const paused = Y.pausedOn(S, i, t);
  let big, acts = "";
  if (T === "q") {
    big = `<div class="n">${r.cur}</div><p>${r.cur === 1 ? "day" : "days"} clean · best ${r.best} · ${r.slips} ${r.slips === 1 ? "slip" : "slips"}</p>`;
    acts = `<div class="card"><div class="row"><span class="grow muted">Last slip or quit date</span><input class="in" type="date" value="${r.since}" max="${t}" onchange="A.since(${i},this.value)"></div>
      <button class="btn danger" style="width:100%;margin-top:12px" onclick="A.slip(${i})">I slipped</button>
      <p class="hint" style="text-align:left">A slip restarts this streak only. Every clean day you earned keeps its XP.</p></div>`;
  } else if (T === "w") {
    big = `<div class="n">${r.cur}</div><p>${r.cur === 1 ? "week" : "weeks"} in a row · ${r.week}/${r.target} this week</p>`;
    acts = `<div class="card stp"><div><b class="f">Weekly target</b><p style="margin:2px 0 0;font-size:13px">XP for up to ${Math.min(7, r.target + 2)} sessions a week</p></div><div class="tgt"><button onclick="A.target(${i},-1)" aria-label="Lower target">−</button><span>${r.target} / week</span><button onclick="A.target(${i},1)" aria-label="Raise target">+</button></div></div>`;
  } else {
    big = `<div class="n">${r.cur}</div><p>${r.cur === 1 ? "day" : "days"} in a row${r.done || r.rest ? "" : r.cur ? " · complete today to extend it" : ""}</p>`;
    acts = `<div class="card"><div class="row"><span class="grow muted">A rest day keeps the streak alive without counting as done.</span><button class="btn ghost sm" onclick="A.rest(${i},this)">${r.rest ? "Undo rest day" : "Rest day today"}</button></div></div>`;
  }
  if (h.c) { const c = (S.counts[i] || {})[t] || 0, tot = Object.values(S.counts[i] || {}).reduce((a, b) => a + b, 0);
    acts += `<div class="card stp"><div><b class="f">Applications sent today</b><p style="margin:2px 0 0;font-size:13px">This week ${appsWeek(i)} · total ${tot}</p></div><div class="c"><button onclick="A.bump(${i},-1,this)" aria-label="One less">−</button><b>${c}</b><button onclick="A.bump(${i},1,this)" aria-label="One more">+</button></div></div>`; }
  if (i === FIT) acts = `<div class="card"><div class="row"><span class="grow muted">Workouts saved in Training complete this quest automatically. ${FT.sessions.length} logged.</span><button class="btn sm" onclick="A.training()">Open Training</button></div></div>` + acts;
  if (T !== "q") acts += `<div class="card"><div class="row"><span class="grow muted">${paused ? "Paused. The streak is frozen and nothing is counted as missed." : "Pause when life gets in the way: illness, travel, injury."}</span><button class="btn ghost sm" onclick="A.pause(${i})">${paused ? "Resume" : "Pause habit"}</button></div></div>`;
  const msl = T === "w" ? Y.MS_W : Y.MS_D;
  const next = r.next ? `Next milestone: <b>${r.next.m} ${T === "w" ? "weeks" : "days"}</b>${r.next.xp ? ` · +${r.next.xp} XP` : " · bonus already earned"}` : "Every streak milestone reached.";
  const legend = T === "q" ? `<span><i style="background:linear-gradient(135deg,#4cb3ff,#9b7bff)"></i>clean</span><span><i style="background:rgba(255,112,136,.4)"></i>slip</span>`
    : `<span><i style="background:linear-gradient(135deg,#4cb3ff,#9b7bff)"></i>done</span>${T === "d" ? `<span><i style="box-shadow:inset 0 0 0 2px #8793bb"></i>rest</span><span><i style="background:rgba(255,112,136,.4)"></i>missed</span>` : ""}<span><i style="background:repeating-linear-gradient(135deg,rgba(120,160,255,.3) 0 3px,transparent 3px 6px)"></i>paused</span>`;
  return `<div><button class="back" onclick="A.closeSheet()">‹ Back</button>
    <h1 style="text-align:center;font-size:22px">${esc(h.n)}</h1><p class="sub" style="text-align:center;margin:4px 0 0">${chips(i)} <span class="xp" style="margin-left:6px">+${r.xp} XP${T === "q" ? " per clean day" : ""}</span></p>
    <div class="big">${big}</div>
    <div class="g3"><div class="tile"><b>${r.best}</b><span>personal best</span></div><div class="tile"><b>${r.total}</b><span>${T === "q" ? "clean days" : "completions"}</span></div><div class="tile"><b>${comp}%</b><span>completion</span></div></div>
    <div class="g3"><div class="tile"><b>${w7 === null ? "–" : w7 + "%"}</b><span>last 7 days</span></div><div class="tile"><b>${m30 === null ? "–" : m30 + "%"}</b><span>last 30 days</span></div><div class="tile"><b>${fmt(xpH)}</b><span>XP earned</span></div></div>
    <div class="card"><p style="margin:0 0 8px;color:var(--tx)">${next}</p><div class="badges">${msl.map((v, k) => `<span class="${r.best >= v ? "on" : ""}">${v}${T === "w" ? "w" : "d"} · ${Y.MS_XP[k]}</span>`).join("")}</div>
      <p style="margin:10px 0 0">Attribute gains: ${Object.keys(at).map(k => `<em class="at a-${k}">${k}</em> +${fmt(at[k])}`).join("  ") || "none yet"}</p></div>
    ${acts}
    <div class="cal"><header><button onclick="A.month(-1)" aria-label="Previous month">‹</button>${mn}<button onclick="A.month(1)" aria-label="Next month">›</button></header>
      <div class="days">${["M", "T", "W", "T", "F", "S", "S"].map(x => `<span>${x}</span>`).join("")}${cells}</div><div class="legend">${legend}</div></div>
    <p class="hint">${T === "q" ? "Clean days count automatically. Log a slip when it happens." : T === "d" ? "Tap a day to cycle: done, rest day, empty. XP is recalculated instantly." : "Tap any day to add or remove a session."}</p></div>`;
}
function editor() {
  const TY = [["d", "Daily"], ["w", "Weekly"], ["q", "Quit"]], DN = ["M", "T", "W", "T", "F", "S", "S"];
  return `<div><button class="back" onclick="A.closeSheet()">Done</button><h1>Edit habits</h1>
    <p class="sub">Daily: streak in days, rest days allowed, optional weekdays. Weekly: a number of sessions per week. Quit: counts clean days. Changing a setting recalculates XP from your history.</p>
    ${H.map((h, i) => { const t = Y.typeOf(S, i), dd = S.days[i] && S.days[i].length ? S.days[i] : null, paused = Y.pausedOn(S, i, td());
      return `<div class="card ed" style="${Y.hidden(S, i) ? "opacity:.55" : ""}"><b class="f">${esc(h.n)}</b> ${chips(i)}
      <div class="seg sm">${Y.GROUPS.map((g, gi) => `<button class="${Y.groupOf(S, i) === gi ? "on" : ""}" onclick="A.setG(${i},${gi})">${g.k}</button>`).join("")}</div>
      <div class="seg sm">${TY.map(x => `<button class="${t === x[0] ? "on" : ""}" onclick="A.setType(${i},'${x[0]}')">${x[1]}</button>`).join("")}</div>
      ${t !== "q" ? `<div class="seg sm">${Object.keys(Y.TIER).map(k => `<button class="${Y.tierOf(S, i) === k ? "on" : ""}" onclick="A.setTier(${i},'${k}')">${Y.TIER[k].n} ${Y.TIER[k].xp}</button>`).join("")}</div>` : ""}
      ${t === "w" ? `<div class="row"><span class="grow muted">Sessions per week</span><span class="tgt"><button onclick="A.target(${i},-1)">−</button><span>${Y.targetOf(S, i)}</span><button onclick="A.target(${i},1)">+</button></span></div>` : ""}
      ${t === "d" ? `<div class="dw">${DN.map((x, k) => `<button class="${!dd || dd.includes(k) ? "on" : ""}" onclick="A.setDay(${i},${k})" aria-label="Weekday ${k + 1}">${x}</button>`).join("")}</div>` : ""}
      <div class="row">${t !== "q" ? `<button class="btn ghost sm" onclick="A.pause(${i})">${paused ? "Resume" : "Pause"}</button>` : ""}<button class="btn ghost sm" onclick="A.hide(${i})">${Y.hidden(S, i) ? "Show again" : "Hide"}</button></div></div>`; }).join("")}
    <div style="text-align:center;margin-top:8px"><button class="btn ghost" onclick="A.resetSetup()">Reset to defaults</button></div></div>`;
}
function titleSheet() {
  const list = D.ach.filter(a => a.date);
  return `<div><button class="back" onclick="A.closeSheet()">‹ Back</button><h1>Titles</h1><p class="sub">Earned through achievements. Equip one to show it on your status.</p>
    <button class="sl" onclick="A.title(null)"><span class="n"><b>No title</b></span>${!curTitle() ? '<span class="xp">Equipped</span>' : ""}</button>
    ${list.map(a => `<button class="sl" onclick='A.title(${JSON.stringify(a.t).replace(/'/g, "&#39;")})'><span class="n"><b>${esc(a.t)}</b><small>${esc(a.n)} · ${fdate(a.date)}</small></span>${curTitle() === a.t ? '<span class="xp">Equipped</span>' : ""}</button>`).join("") || '<p class="hint">Unlock your first achievement to earn a title.</p>'}</div>`;
}

/* ---------- morning briefing ---------- */
function briefing(force) {
  const t = td();
  if (!force && (!S.settings.brief || S.lastBrief === t)) { if (!S.sysInit) { S.sysInit = t; save(); } return; }
  const vis = H.map((_, i) => i).filter(i => !Y.hidden(S, i));
  const avail = vis.filter(i => D.hab[i].t !== "q" && !D.hab[i].done && !Y.pausedOn(S, i, t) && (D.hab[i].t !== "d" || Y.scheduled(S, i, t))).length;
  const risk = vis.map(i => D.hab[i]).filter(r => r.t === "d" && r.cur > 0 && !r.done && !r.rest).sort((a, b) => b.cur - a.cur).slice(0, 3);
  const near = vis.map(i => D.hab[i]).filter(r => r.next && r.next.xp).sort((a, b) => a.next.m - a.cur - (b.next.m - b.cur))[0];
  const boss = D.bosses.filter(x => x.status === "active");
  const h = new Date().getHours(), greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const init = !S.sysInit && D.total ? `<div class="line"><span>History imported</span><b>${fmt(D.questsDone)} quests · ${fmt(D.total)} XP</b></div>` : "";
  overlay(`<div class="ow win brief"><div class="lbl"><i>!</i>${S.sysInit ? "PLAYER DETECTED" : "SYSTEM INITIALIZED"}</div>
    <h2>${greet}, ${esc(S.name || "Player")}.</h2><p>Your daily quests are available.</p>
    ${init}<div class="line"><span>Status</span><b>Lv ${D.level.lv} · ${D.rankInfo.n}</b></div>
    <div class="line"><span>Next level</span><b>${fmt(D.level.toNext)} XP</b></div>
    <div class="line"><span>Quests available</span><b>${avail}</b></div>
    <div class="line"><span>Weekly quests</span><b>${D.weekly.filter(q => q.active && q.done).length}/${D.weekly.filter(q => q.active).length} cleared</b></div>
    ${risk.length ? `<div class="line"><span>Streaks to protect</span><b>${risk.map(r => `${esc(H[r.i].n)} ${r.cur}`).join("<br>")}</b></div>` : ""}
    ${near ? `<div class="line"><span>Closest milestone</span><b>${esc(H[near.i].n)}: ${near.next.m - near.cur} ${near.t === "w" ? (near.next.m - near.cur === 1 ? "week" : "weeks") : (near.next.m - near.cur === 1 ? "day" : "days")} to go · +${near.next.xp} XP</b></div>` : ""}
    ${boss.map(x => `<div class="line"><span>Boss</span><b>${esc(x.def.n)} · ${x.daysLeft}d left</b></div>`).join("")}
    <button class="btn" style="margin-top:16px" data-close onclick="A.briefOk()">Accept</button></div>`);
}

/* ---------- render ---------- */
function render() {
  $("nav").innerHTML = TABS.map(([k, l]) => `<button class="${U.tab === k ? "on" : ""}" onclick="A.tab('${k}')" aria-label="${l}">${ICONS[k]}<span>${l}</span></button>`).join("");
  const v = { sys: viewSystem, quests: viewQuests, player: viewPlayer, stats: viewStats, profile: viewProfile }[U.tab];
  $("main").innerHTML = v();
  if (U.tab === "quests" && U.qseg === "boss" && $("cb-h")) A.cbPreview();
  const sh = $("sheet");
  if (U.open !== null || U.sheet) {
    const y = sh.hidden ? 0 : sh.scrollTop; sh.hidden = false;
    sh.innerHTML = U.open !== null ? detail() : U.sheet === "edit" ? editor() : titleSheet();
    sh.scrollTop = y;
  } else { sh.hidden = true; sh.innerHTML = ""; }
}
let lastDay = td();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  if (td() !== lastDay) { lastDay = td(); U.month = td().slice(0, 7); }
  D = derive(); render(); briefing(false);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("ovl").hidden) closeOverlay(); else if (U.open !== null || U.sheet) A.closeSheet(); } });
applyZoom();
render();
(function backFromTraining() {
  let snap = null; try { snap = JSON.parse(sessionStorage.getItem("sys.snap") || "null"); sessionStorage.removeItem("sys.snap"); } catch (e) {}
  if (snap && snap.ev) notify(snap, D, null); else briefing(false);
})();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
})();
