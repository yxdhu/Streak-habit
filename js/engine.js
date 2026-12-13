/* The System — game engine (the data layer).
   Pure logic. Every number (XP, levels, ranks, streaks, monsters, drops, dungeons, items)
   is derived from the recorded history, so undoing a check, editing a past day or
   re-importing workouts always recalculates exactly and XP can never be farmed.
   Only the player's own choices are stored (crafts, gear, attribute points, names). */
(function (G) {
"use strict";
const W = G.WORLD || (typeof require !== "undefined" ? require("./world.js") : null);

/* ---------- dates (local calendar days as YYYY-MM-DD) ---------- */
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => iso(new Date());
const add = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const dow = ds => (new Date(ds + "T12:00:00").getDay() + 6) % 7; // 0 = Monday
const wk = ds => add(ds, -dow(ds));
const nth = (arr, n) => (n > 0 && arr.length >= n ? arr[n - 1] : null);
const maxDate = list => list.some(x => !x) ? null : list.reduce((a, b) => (a > b ? a : b), "0000");
const isDate = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d);
/* Decimal numbers typed by hand: accepts 78.80, 78,80, "78,8 kg", 1.078,5 and 1,078.5.
   The last separator is the decimal one; anything else that isn't a plain number is rejected. */
function parseDecimal(x) {
  if (typeof x === "number") return isFinite(x) ? x : NaN;
  let s = String(x == null ? "" : x).trim().replace(/kg|\s| | /gi, "").replace(/٫/g, ",");
  if (!s) return NaN;
  const c = s.lastIndexOf(","), p = s.lastIndexOf(".");
  if (c > -1 && p > -1) {
    const dec = c > p ? "," : ".", th = dec === "," ? "." : ",";
    s = s.split(th).join("");
    if (s.indexOf(dec) !== s.lastIndexOf(dec)) return NaN;
    s = s.replace(dec, ".");
  } else if (c > -1) {
    if (s.indexOf(",") !== c) return NaN;
    s = s.replace(",", ".");
  } else if (p > -1 && s.indexOf(".") !== p) return NaN;
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return parseFloat(s);
}
const num = parseDecimal;
const kg2 = v => Math.round(v * 100) / 100;

/* ---------- constants ---------- */
const ATTR = W.ATTR, ATTR_KEYS = Object.keys(ATTR), RANK = W.RANK;
const LEGACY_TIER = { s: "E", n: "D", h: "C", f: "B" };
const MS_D = [3, 7, 14, 30, 60, 100];      // day streak milestones
const MS_W = [2, 4, 8, 12, 26, 52];        // week streak milestones (weekly habits)
const MS_XP = [10, 30, 60, 150, 300, 600]; // bonus for each, earned once per habit
const WEEKLY_XP = 100, FLOOR_XP = 60, PR_XP = W.PR_XP, CAL_XP = W.CAL_XP;
const FIT = 2, STEP = 3;

/* ---------- habits (order = storage position; add new ones at the END) ----------
   t: "d" daily (default) · "w" weekly target (w sessions) · "q" quit (counts clean days)
   a: attributes it trains · c: has an applications counter. XP comes from the monster rank. */
const H = [
  { n: "Brush – Morning", a: ["VIT"] },
  { n: "Rauchen aufhören", t: "q", a: ["VIT", "DIS"] },
  { n: "Fitness", t: "w", w: 4, a: ["STR", "VIT", "END"] },
  { n: "10K Steps or 45 Cardio", a: ["AGI", "END"] },
  { n: "Breakfast + Omega 3 + Vitamin D", a: ["VIT"] },
  { n: "Protein 1", a: ["STR", "VIT"] },
  { n: "Room Clean", a: ["DIS"] },
  { n: "Ausbildung suchen", c: 1, a: ["INT", "DIS"] },
  { n: "Arbeit suchen", c: 1, a: ["INT", "DIS"] },
  { n: "Protein 2", a: ["STR", "VIT"] },
  { n: "Brush – Night", a: ["VIT"] },
  { n: "Magnesium + Ashwagandha", a: ["VIT"] },
  { n: "Hair Care", t: "w", w: 3, a: ["CHA"] },
  { n: "LoMo Exercise", a: ["CHA"] },
  { n: "FoMo", t: "q", a: ["DIS", "MAG"] },
  { n: "K aufhören", t: "q", a: ["DIS", "VIT"] },
  { n: "10 Pages Reading", a: ["INT", "MAG"] },
  { n: "YA aufhören", t: "q", a: ["DIS", "MAG"] },
  { n: "Skin Care – Morning", a: ["CHA"] },
  { n: "Skin Care – Night", a: ["CHA"] },
  { n: "TT Smo", a: ["DIS", "MAG"] },
  { n: "TT Bod", t: "w", w: 1, a: ["DIS", "STR"] },
  { n: "TT LoMo", a: ["CHA", "DIS"] },
  { n: "Store – 30 min", a: ["INT", "DIS"] },
  { n: "No unnecessary spending", a: ["DIS"] },
  { n: "No Snacking", a: ["DIS", "VIT"] },
  /* calisthenics, moved here from Training's Daily tab. u: what you log, as: assist kg, cal: Training's name */
  { n: "Push-ups", a: ["STR", "END"], u: "reps", cal: "Push-ups" },
  { n: "Pull-ups", a: ["STR", "AGI"], u: "reps", as: 1, cal: "Pull-ups" },
  { n: "Plank", a: ["END", "DIS"], u: "min", cal: "Plank" },
  { n: "Sit-ups", a: ["END", "VIT"], u: "reps", cal: "Sit-ups" },
  { n: "Dips", a: ["STR", "END"], u: "reps", as: 1, cal: "Dips" },
  { n: "Nails", t: "w", w: 1, a: ["CHA", "DIS"] },
  { n: "Work", a: ["DIS", "END"] }
];
const GROUPS = [
  { k: "Morning", sub: "", ids: [0, 18, 4, 5] },
  { k: "Day", sub: "", ids: [3, 7, 8, 13, 20, 21, 22, 23, 32] },
  { k: "Evening", sub: "", ids: [2, 9, 6, 12, 24, 26, 27, 28, 29, 30, 31] },
  { k: "Night", sub: "before bed", ids: [10, 19, 11, 16, 1, 15, 17, 14, 25] }
];

/* ---------- accessors ---------- */
const typeOf = (S, i) => S.types[i] || H[i].t || "d";
const targetOf = (S, i) => S.targets[i] || H[i].w || 3;
const rankOf = (S, i) => (RANK[S.mrank[i]] ? S.mrank[i] : S.tiers && LEGACY_TIER[S.tiers[i]]) || W.M[i].r;
const xpOf = (S, i) => RANK[rankOf(S, i)];
const attrsOf = i => H[i].a;
const hidden = (S, i) => !!S.hidden[i];
const pausedOn = (S, i, d) => (S.pauses[i] || []).some(p => p.s <= d && (!p.e || d <= p.e));
const scheduled = (S, i, d) => !S.days[i] || !S.days[i].length || S.days[i].includes(dow(d));
const DEF_GROUP = {}; GROUPS.forEach((g, gi) => g.ids.forEach(i => (DEF_GROUP[i] = gi)));
const groupOf = (S, i) => (S.groups[i] !== undefined ? S.groups[i] : DEF_GROUP[i] !== undefined ? DEF_GROUP[i] : 1);
const evoOf = (S, i) => (typeOf(S, i) === "w" ? W.EVO_W : W.EVO_D);
function monsterNames(S, i) {
  const c = S.mname && S.mname[i];
  if (c) return [c, c + " (Evolved)", c + " (Lord)", c + " (Ancient)"];
  return W.M[i].ev;
}
const monsterName = (S, i) => (S.mname && S.mname[i]) || W.M[i].n;
const monsterLore = (S, i) => (S.mlore && S.mlore[i]) || W.M[i].lore;

/* ---------- levels ---------- */
const lvTotal = L => (L <= 1 ? 0 : Math.round(160 * Math.pow(L - 1, 1.77)));
const atTotal = L => (L <= 1 ? 0 : Math.round(40 * Math.pow(L - 1, 1.6)));
const levelFrom = (xp, fn) => { let L = 1; while (fn(L + 1) <= xp && L < 999) L++; return L; };
function levelInfo(xp, fn) {
  const L = levelFrom(xp, fn), base = fn(L), next = fn(L + 1);
  return { lv: L, xp, into: xp - base, need: next - base, toNext: next - xp };
}

/* ---------- state upgrade (additive only, never deletes) ---------- */
function ensureQuit(S, i, td) {
  if (S.quit[i] && S.quit[i].r && S.quit[i].r.length) { if (S.quit[i].c === undefined) S.quit[i].c = td; return; } /* c = clean days confirmed through; set once so nothing already earned is lost */
  const st = new Set(S.logs[i] || []); let d = td; if (!st.has(d)) d = add(d, -1);
  let n = 0; while (st.has(d)) { n++; d = add(d, -1); }
  S.quit[i] = { r: [n ? d : td], c: td };
}
function norm(S, td) {
  td = td || today();
  S.logs = S.logs || {}; S.weights = S.weights || {};
  ["groups", "skips", "counts", "quit", "types", "targets", "hidden", "tiers", "days", "pauses",
   "mrank", "mname", "mlore", "steps", "alloc", "gear", "reps", "sore", "bodyT"].forEach(k => (S[k] = S[k] && typeof S[k] === "object" ? S[k] : {}));
  ["bosses", "dungeons", "crafts", "drunk"].forEach(k => (S[k] = Array.isArray(S[k]) ? S[k] : []));
  S.settings = Object.assign({ sound: true, brief: true, toasts: "all" }, S.settings || {});
  if (typeof S.name !== "string") S.name = "Yadhu";
  if (!(S.stepGoal > 0)) S.stepGoal = 10000;
  /* weights typed as text in older versions ("78,8") become numbers; unreadable ones are left untouched */
  Object.keys(S.weights).forEach(d => { const v = S.weights[d]; if (typeof v !== "number") { const n = parseDecimal(v); if (n > 20 && n < 400) S.weights[d] = kg2(n); } });
  H.forEach((_, i) => { if (typeOf(S, i) === "q") ensureQuit(S, i, td); });
  return S;
}

/* ---------- connecting outside data (Training + steps) ----------
   Training's data (F) is only read. Workout dates complete the Fitness quest, steps at or above
   the goal complete the steps quest, Training weigh-ins join the weight history. Everything is
   keyed by date, so importing or syncing the same workout twice can never add rewards. */
function merge(S, F, td) {
  td = td || today();
  const ok = d => isDate(d) && d <= td && (!S.fitFrom || d >= S.fitFrom);
  const ses = F && Array.isArray(F.sessions) ? F.sessions.filter(x => x && ok(x.date)) : [];
  const sd = new Set(ses.map(x => x.date));
  const fw = {};
  if (F && F.body && typeof F.body === "object") Object.keys(F.body).forEach(d => {
    const w = num((F.body[d] || {}).w); if (ok(d) && w > 20 && w < 400) fw[d] = kg2(w);
  });
  const V = Object.assign({}, S, { logs: Object.assign({}, S.logs), weights: Object.assign({}, fw, S.weights) });
  if (sd.size && typeOf(S, FIT) !== "q") V.logs[FIT] = [...new Set([...(S.logs[FIT] || []), ...sd])].sort();
  const stepDays = {};
  Object.keys(S.steps || {}).forEach(d => { const e = S.steps[d]; if (isDate(d) && d <= td && e && e.v >= S.stepGoal) stepDays[d] = e.src === "health" ? "Apple Health" : "steps entered"; });
  if (Object.keys(stepDays).length && typeOf(S, STEP) !== "q") V.logs[STEP] = [...new Set([...(S.logs[STEP] || []), ...Object.keys(stepDays)])].sort();
  const prMap = {};
  ses.forEach(x => { if (Array.isArray(x.pr)) x.pr.forEach(n => ((prMap[x.date] = prMap[x.date] || new Set()).add(String(n)))); });
  const prs = Object.keys(prMap).sort().map(d => ({ d, n: [...prMap[d]] }));
  /* calisthenics logged in Training's (old) Daily tab complete the matching Evening habit; your own entries win */
  const calDays = {}; V.reps = Object.assign({}, S.reps);
  H.forEach((h, i) => { if (!h.cal) return; V.reps[i] = Object.assign({}, S.reps[i] || {}); });
  if (F && F.daily && typeof F.daily === "object") Object.keys(F.daily).forEach(d => {
    if (!ok(d)) return; const day = F.daily[d] || {};
    H.forEach((h, i) => { const e = h.cal && day[h.cal]; if (!e || !(num(e.v) > 0)) return;
      (calDays[i] = calDays[i] || {})[d] = 1;
      if (!V.reps[i][d]) V.reps[i][d] = { v: num(e.v), a: num(e.a) > 0 ? num(e.a) : undefined, src: "training" }; });
  });
  Object.keys(calDays).forEach(i => { if (typeOf(S, +i) !== "q") V.logs[i] = [...new Set([...(S.logs[i] || []), ...Object.keys(calDays[i])])].sort(); });
  const cal = [];
  return { V, X: { sd, stepDays, calDays, prs, cal, sessions: ses } };
}

/* ---------- per-habit walkers ---------- */
function dWalk(S, i, td) {
  const st = new Set(S.logs[i] || []), sk = new Set(S.skips[i] || []);
  const dates = [...new Set((S.logs[i] || []).filter(d => d <= td))].sort();
  const r = { t: "d", cur: 0, best: 0, total: dates.length, dates, ms: [], done: st.has(td), rest: sk.has(td),
    first: null, eligible: 0, comeback7: null, comeback30: null };
  const f = [dates[0], (S.skips[i] || []).filter(d => d <= td).sort()[0]].filter(Boolean).sort()[0];
  if (!f) return r;
  r.first = f;
  let run = 0, best = 0, broke = false;
  for (let d = f; d <= td; d = add(d, 1)) {
    if (st.has(d)) {
      r.eligible++; run++;
      if (run > best) { best = run; const k = MS_D.indexOf(run); if (k >= 0) r.ms.push({ m: run, k, d }); }
      if (broke) { if (run === 7 && !r.comeback7) r.comeback7 = d; if (run === 30 && !r.comeback30) r.comeback30 = d; }
    } else if (sk.has(d) || pausedOn(S, i, d) || !scheduled(S, i, d) || d === td) {
      /* rest, paused, not scheduled or today still open: streak is kept */
    } else { r.eligible++; if (run >= 3) broke = true; run = 0; }
  }
  r.cur = run; r.best = best; return r;
}
function wWalk(S, i, td) {
  const T = targetOf(S, i), dates = [...new Set((S.logs[i] || []).filter(d => d <= td))].sort();
  const r = { t: "w", cur: 0, best: 0, total: dates.length, dates, xpDates: [], ms: [], week: 0, target: T,
    done: dates.includes(td), first: dates[0] || null, weeksMet: 0, weeksAll: 0 };
  const cw = wk(td), byW = {};
  dates.forEach(d => (byW[wk(d)] = byW[wk(d)] || []).push(d));
  const cap = Math.min(7, T + 2); // sessions beyond target + 2 earn no XP: no reward for overtraining
  Object.keys(byW).forEach(w => byW[w].slice(0, cap).forEach(d => r.xpDates.push(d)));
  r.xpDates.sort();
  r.week = (byW[cw] || []).length;
  if (!dates.length) return r;
  let run = 0, best = 0;
  for (let w = wk(dates[0]); w <= cw; w = add(w, 7)) {
    const a = byW[w] || [], met = a.length >= T;
    let paused = false; for (let k = 0; k < 7; k++) if (pausedOn(S, i, add(w, k))) paused = true;
    if (met) {
      run++; r.weeksMet++; r.weeksAll++;
      if (run > best) { best = run; const k = MS_W.indexOf(run); if (k >= 0) r.ms.push({ m: run, k, d: a[T - 1] }); }
    } else if (w === cw || paused) { /* week in progress or paused */ } else { run = 0; r.weeksAll++; }
  }
  r.cur = run; r.best = best; return r;
}
function qWalk(S, i, td) {
  const R = ((S.quit[i] && S.quit[i].r) || []).filter(d => d <= td).slice().sort();
  if (!R.length) R.push(td);
  const C = S.quit[i] && S.quit[i].c, lim = C && C < td ? C : td; /* clean days only count up to the day you last confirmed */
  const r = { t: "q", conf: lim, pend: Math.max(0, diff(lim, td)), cur: 0, best: 0, total: 0, clean: [], ms: [], slips: R.length - 1, since: R[R.length - 1],
    first: R[0], runs: [], R, done: false, comeback7: null, comeback30: null };
  let best = 0, broke = false;
  R.forEach((a, k) => {
    const end = k < R.length - 1 ? (add(R[k + 1], -1) < lim ? add(R[k + 1], -1) : lim) : lim;
    let len = 0;
    for (let d = add(a, 1); d <= end; d = add(d, 1)) {
      len++; r.clean.push(d);
      if (len > best) { best = len; const j = MS_D.indexOf(len); if (j >= 0) r.ms.push({ m: len, k: j, d }); }
      if (broke) { if (len === 7 && !r.comeback7) r.comeback7 = d; if (len === 30 && !r.comeback30) r.comeback30 = d; }
    }
    r.runs.push({ a, len });
    if (k < R.length - 1 && len >= 3) broke = true;
  });
  r.cur = r.runs[r.runs.length - 1].len; r.best = best; r.total = r.clean.length; r.done = r.cur > 0;
  return r;
}
function walk(S, i, td) { const t = typeOf(S, i); return t === "q" ? qWalk(S, i, td) : t === "w" ? wWalk(S, i, td) : dWalk(S, i, td); }

/* What happened on one day for one habit (calendar + week grid). */
function dayStatus(S, i, d, td) {
  if (d > td) return "future";
  const t = typeOf(S, i);
  if (t === "q") {
    const R = ((S.quit[i] && S.quit[i].r) || []).slice().sort();
    if (!R.length || d < R[0]) return "none";
    if (R.indexOf(d) > 0) return "slip";
    if (R[0] === d) return "none";
    const C = S.quit[i] && S.quit[i].c; if (C && d > C) return "none";
    return "clean";
  }
  const logs = S.logs[i] || [];
  if (logs.includes(d)) return "done";
  if (pausedOn(S, i, d)) return "paused";
  if (t === "w") return "none";
  if ((S.skips[i] || []).includes(d)) return "rest";
  if (!scheduled(S, i, d)) return "off";
  if (d === td) return "open";
  const first = [logs.slice().sort()[0], (S.skips[i] || []).slice().sort()[0]].filter(Boolean).sort()[0];
  if (!first || d < first) return "none";
  return "miss";
}

/* ---------- quests ---------- */
const WQ = [
  { k: "iron", n: "Iron Week", d: "Reach your weekly Fitness target. Defeats the Iron Warden.", h: [2], need: S => targetOf(S, 2), a: ["STR", "END"] },
  { k: "wander", n: "Wanderer's Week", d: "10K steps or 45 min cardio on 5 days", h: [3], need: () => 5, a: ["AGI", "END"] },
  { k: "scholar", n: "Scholar's Week", d: "Read 10 pages on 5 days (50 pages)", h: [16], need: () => 5, a: ["INT", "MAG"] },
  { k: "dawn", n: "Dawn Ritual", d: "Brush and do morning skin care on 5 days", h: [0, 18], all: 1, need: () => 5, a: ["CHA", "VIT"] },
  { k: "night", n: "Night Ritual", d: "Brush and do night skin care on 5 days", h: [10, 19], all: 1, need: () => 5, a: ["CHA", "VIT"] },
  { k: "fuel", n: "Fuel the Vessel", d: "Hit Protein 1 and Protein 2 on 5 days", h: [5, 9], all: 1, need: () => 5, a: ["STR"] },
  { k: "doors", n: "Open Doors", d: "Search for an Ausbildung or a job on 4 days", h: [7, 8], need: () => 4, a: ["DIS", "INT"] },
  { k: "sanctuary", n: "Clean Sanctuary", d: "Clean your room on 5 days", h: [6], need: () => 5, a: ["DIS"] }
];
const SQ = [
  { k: "first50", n: "First Steps", d: "Complete 50 quests", xp: 150, a: ["DIS"], need: 50, src: C => C.allDone },
  { k: "ironInit", n: "Iron Initiation", d: "Complete 12 Fitness sessions", xp: 200, a: ["STR"], need: 12, src: C => C.logs(2) },
  { k: "workouts20", n: "Twenty Battles", d: "Complete 20 Fitness sessions", xp: 300, a: ["STR", "END"], need: 20, src: C => C.logs(2) },
  { k: "pages", n: "Page Turner", d: "Read 10 pages on 30 days (300 pages, about a book)", xp: 200, a: ["INT"], need: 30, src: C => C.logs(16) },
  { k: "hunter", n: "Job Hunter", d: "Log 20 applications", xp: 250, a: ["DIS", "INT"], need: 20, src: C => C.apps },
  { k: "store", n: "Store Builder", d: "Work on your store on 20 days", xp: 250, a: ["INT", "DIS"], need: 20, src: C => C.logs(23) },
  { k: "smoke7", n: "First Week Free", d: "7 days without smoking", xp: 150, a: ["VIT"], need: 7, reach: 1 },
  { k: "air", n: "Clean Air", d: "Stay smoke-free for 30 days in a row", xp: 300, a: ["VIT"], need: 30, reach: 1 },
  { k: "groom", n: "Grooming Ritual", d: "Morning and night skin care on 21 days", xp: 200, a: ["CHA"], need: 21, src: C => C.both(18, 19) },
  { k: "archive", n: "Body Archive", d: "Record 8 TT Bod videos", xp: 200, a: ["DIS"], need: 8, src: C => C.logs(21) }
];
const HQ = [
  { k: "momentum", n: "Momentum", d: "Complete 10 quests in a single day", xp: 50, a: ["DIS"] },
  { k: "perfect", n: "Perfect Day", d: "Complete every daily quest in one day", xp: 150, a: ["DIS"] },
  { k: "comeback", n: "Comeback", d: "Rebuild a broken streak to 7 days", xp: 100, a: ["DIS"] },
  { k: "fullweek", n: "Full Week", d: "Do 5 daily habits on all 7 days of one week", xp: 200, a: ["DIS"] },
  { k: "steadfast", n: "Steadfast", d: "Stay clean on every quit habit for 7 days together", xp: 200, a: ["DIS", "VIT"] },
  { k: "centurion", n: "Hundred Slain", d: "Defeat 100 monsters", xp: 150, a: ["STR", "DIS"] }
];
const BOSS = [
  { k: "discipline", n: "The Discipline Trial", d: "Complete 140 quests in 14 days. Every habit counts.", days: 14, xp: 400, a: ["DIS"],
    obj: [{ n: "Quests completed", kind: "all", need: 140 }] },
  { k: "body", n: "The Body Reforging Trial", d: "Train 4 times a week and move every day for 30 days.", days: 30, xp: 500, a: ["STR", "END"],
    obj: [{ n: "Fitness sessions", h: [2], need: 16 }, { n: "10K steps or 45 min cardio", h: [3], need: 20 }] },
  { k: "mind", n: "The Mind Awakening", d: "Read 200 pages in 4 weeks.", days: 28, xp: 400, a: ["INT", "MAG"],
    obj: [{ n: "Reading sessions (10 pages)", h: [16], need: 20 }] },
  { k: "future", n: "The Future Builder", d: "Search steadily for an Ausbildung or a job for 30 days.", days: 30, xp: 500, a: ["DIS", "INT"],
    obj: [{ n: "Days searching", h: [7, 8], need: 20 }, { n: "Applications sent", kind: "apps", need: 10 }] }
];
const bossDef = b => (b.k ? BOSS.find(x => x.k === b.k) : b.c);
function customReward(S, i, need) { return Math.max(100, Math.min(500, Math.round(need * xpOf(S, i) * 0.5) + 100)); }
function customLimit(S, i, days) { return i === 2 ? Math.floor((days * 6) / 7) : days; } // never ask for daily training

/* ---------- achievements & ranks (titles, no XP: avoids circular rewards) ---------- */
const ACH = [
  { k: "first", n: "First Blood", d: "Defeat your first monster", t: "Initiate", f: C => C.nthAll(1) },
  { k: "lv5", n: "Awakening", d: "Reach level 5", t: "The Awakened", f: C => C.lvDate(5) },
  { k: "s7", n: "Disciplined", d: "Keep any habit going for 7 days in a row", t: "The Disciplined", f: C => C.msFirst(7) },
  { k: "lv10", n: "Licensed", d: "Reach level 10", t: "Licensed Hunter", f: C => C.lvDate(10) },
  { k: "s30", n: "Unbreakable Will", d: "Keep any habit going for 30 days in a row", t: "Unbreakable", f: C => C.msFirst(30) },
  { k: "lungs", n: "Clean Lungs", d: "Stay smoke-free for 30 days", t: "Smoke Breaker", f: C => C.reach(1, 30) },
  { k: "order", n: "Clean Environment", d: "Clean your room 30 times", t: "Keeper of Order", f: C => nth(C.logs(6), 30) },
  { k: "architect", n: "Future Architect", d: "Complete 30 Ausbildung or Arbeit quests", t: "Future Architect", f: C => nth(C.career, 30) },
  { k: "relentless", n: "Relentless", d: "Log 25 applications", t: "Relentless", f: C => nth(C.apps, 25) },
  { k: "radiant", n: "Presence", d: "Morning and night skin care on 30 days", t: "Radiant", f: C => nth(C.both(18, 19), 30) },
  { k: "merchant", n: "Merchant", d: "Work on your store on 20 days", t: "Merchant", f: C => nth(C.logs(23), 20) },
  { k: "weekly", n: "Weekly Warrior", d: "Complete 10 weekly quests", t: "Weekly Warrior", f: C => nth(C.weeklyDates, 10) },
  { k: "boss1", n: "Boss Slayer", d: "Defeat a trial boss or clear a dungeon", t: "Boss Slayer", f: C => nth(C.bossAll, 1) },
  { k: "delver", n: "Dungeon Delver", d: "Clear a dungeon", t: "Dungeon Delver", f: C => nth(C.dunClears, 1) },
  { k: "alchemist", n: "Alchemist", d: "Brew your first potion", t: "Alchemist", f: C => nth(C.craftDates, 1) },
  { k: "hunter100", n: "Monster Hunter", d: "Defeat 100 monsters", t: "Monster Hunter", f: C => nth(C.defeatDates, 100) },
  { k: "chron", n: "Chronicler", d: "Log your weight on 30 days", t: "Chronicler", f: C => nth(C.weighDates, 30) },
  { k: "iron", n: "Iron Body", d: "Complete 50 Fitness sessions", t: "Iron Body", f: C => nth(C.logs(2), 50) },
  { k: "scholar", n: "Scholar", d: "Complete 100 reading sessions", t: "Scholar", f: C => nth(C.logs(16), 100) },
  { k: "arcanist", n: "Arcanist", d: "Learn 4 spells at Duskhaven", t: "Arcanist", f: C => nth(C.spellDates, 4) },
  { k: "s100", n: "Centurion", d: "Keep any habit going for 100 days in a row", t: "Centurion", f: C => C.msFirst(100) },
  { k: "will", n: "Iron Will", d: "Reach 100 clean days on any quit habit", t: "Iron Will", f: C => C.quitReach(100) },
  { k: "boss5", n: "Dungeon Breaker", d: "Defeat 5 bosses (trials or dungeons)", t: "Dungeon Breaker", f: C => nth(C.bossAll, 5) },
  { k: "lv30", n: "Reborn", d: "Reach level 30", t: "The Reborn", f: C => C.lvDate(30) },
  { k: "veteran", n: "Veteran", d: "Defeat 1,000 monsters", t: "Veteran", f: C => nth(C.defeatDates, 1000) },
  { k: "flawless", n: "Flawless", d: "Have 7 Perfect Days", t: "Flawless", hid: 1, f: C => nth(C.perfectDays, 7) },
  { k: "phoenix", n: "Phoenix", d: "Rebuild a broken streak to 30 days", t: "Phoenix", hid: 1, f: C => C.comeback30 },
  { k: "balanced", n: "Balanced", d: "Raise every attribute to level 10", t: "The Balanced", hid: 1, f: C => C.balanced },
  { k: "rC", n: "Rising Hunter", d: "Reach C-Rank", t: "C-Rank Hunter", rank: 2 },
  { k: "rA", n: "Elite", d: "Reach A-Rank", t: "A-Rank Hunter", rank: 4 },
  { k: "rS", n: "S-Rank Hunter", d: "Reach S-Rank", t: "S-Rank Hunter", rank: 5 },
  { k: "rN", n: "National Level", d: "Reach National Level", t: "National Level Hunter", rank: 6 }
];
const RANKS = [
  { r: "E", n: "E-Rank" },
  { r: "D", n: "D-Rank", lv: 5 },
  { r: "C", n: "C-Rank", lv: 12, ach: 4, streak: 14 },
  { r: "B", n: "B-Rank", lv: 22, ach: 8, streak: 30 },
  { r: "A", n: "A-Rank", lv: 35, ach: 12, streak: 60, boss: 1 },
  { r: "S", n: "S-Rank", lv: 50, ach: 16, streak: 100, boss: 3 },
  { r: "N", n: "National Level", lv: 70, ach: 20, streak: 100, three: 1, boss: 6 }
];

/* ---------- the whole derived game state ---------- */
function derive(S, td, X) {
  td = td || today(); X = X || {};
  const ev = [];
  const push = (d, xp, attrs, src, key, label, i, tag) => {
    if (!d || d > td || !xp) return;
    const a = {}, per = Math.floor(xp / attrs.length);
    attrs.forEach((x, k) => (a[x] = (a[x] || 0) + per + (k === 0 ? xp - per * attrs.length : 0)));
    ev.push({ d, xp, a, src, key, label, i, tag });
  };
  const sd = X.sd || new Set(), stepDays = X.stepDays || {}, calDays = X.calDays || {};

  /* habits = monsters. Each completion (or clean day) defeats the habit's monster once. */
  const hab = H.map((h, i) => {
    const r = walk(S, i, td), A = attrsOf(i), x = xpOf(S, i), man = new Set(S.logs[i] || []);
    r.i = i; r.xp = x; r.rank = rankOf(S, i);
    const days = r.t === "q" ? r.clean : r.t === "w" ? r.xpDates : r.dates;
    const mon = monsterName(S, i);
    days.forEach(d => {
      let tag = r.t === "q" ? "clean day" : "manual";
      if (i === FIT && sd.has(d)) tag = "synced from Training";
      if (i === STEP && stepDays[d]) tag = "synced from " + stepDays[d];
      if (calDays[i] && calDays[i][d]) tag = "synced from Training";
      push(d, x, A, "habit", "h" + i + ":" + d, r.t === "q" ? `${mon} held back · ${h.n}` : W.M[i].kind === "vice" ? `${mon} defeated · ${h.n}` : `${mon} strengthened · ${h.n}`, i, tag);
    });
    r.ms.forEach(m => push(m.d, MS_XP[m.k], A, "streak", "ms" + i + ":" + m.m,
      `${h.n}: ${m.m}-${r.t === "w" ? "week" : "day"} streak`, i));
    const next = (r.t === "w" ? MS_W : MS_D).find(m => m > r.cur);
    r.next = next ? { m: next, xp: next > r.best ? MS_XP[(r.t === "w" ? MS_W : MS_D).indexOf(next)] : 0 } : null;
    return r;
  });

  /* Training: personal records (one per day) */
  (X.prs || []).forEach(p => push(p.d, PR_XP, ["STR"], "pr", "pr:" + p.d,
    "Critical hit · new PR: " + p.n.slice(0, 2).join(", ") + (p.n.length > 2 ? " +" + (p.n.length - 2) : ""), undefined, "synced from Training"));
  /* (calisthenics are habits now, so they no longer give separate +5 rewards) */

  /* shared date lists */
  const logs = i => (typeOf(S, i) === "q" ? [] : hab[i].dates);
  const sortedMulti = arrs => [].concat(...arrs).sort();
  const allDone = sortedMulti(H.map((_, i) => logs(i)));
  const perDay = {}; allDone.forEach(d => (perDay[d] = (perDay[d] || 0) + 1));
  const both = (a, b) => { const s = new Set(logs(b)); return logs(a).filter(d => s.has(d)); };
  const anyOf = list => [...new Set([].concat(...list.map(logs)))].sort();
  const apps = [];
  H.forEach((h, i) => { if (!h.c) return; const m = S.counts[i] || {}; Object.keys(m).forEach(d => { if (d <= td) for (let k = 0; k < m[d]; k++) apps.push(d); }); });
  apps.sort();
  const career = sortedMulti([logs(7), logs(8)]);
  const weighDates = Object.keys(S.weights).filter(d => d <= td).sort();
  const quits = H.map((_, i) => i).filter(i => typeOf(S, i) === "q" && !hidden(S, i));
  const cleanAll = (() => {
    if (!quits.length) return [];
    const sets = quits.map(i => new Set(hab[i].clean)), start = quits.map(i => hab[i].first).sort()[0], out = [];
    for (let d = add(start, 1); d <= td; d = add(d, 1)) if (sets.every(s => s.has(d))) out.push(d);
    return out;
  })();
  const prDates = (X.prs || []).map(p => p.d).sort();

  /* weekly quests */
  const firstAll = allDone[0] || td;
  const activeWQ = q => (q.all ? q.h.every(i => !hidden(S, i)) : q.h.some(i => !hidden(S, i)));
  const wqDates = q => (q.all ? both(q.h[0], q.h[1]) : anyOf(q.h));
  const weeklyDates = [], weeklyBy = {};
  const weekly = WQ.map(q => {
    const list = wqDates(q), need = q.need(S), byW = {};
    weeklyBy[q.k] = [];
    list.forEach(d => (byW[wk(d)] = byW[wk(d)] || []).push(d));
    Object.keys(byW).sort().forEach(w => {
      const a = byW[w]; if (a.length >= need) {
        push(a[need - 1], WEEKLY_XP, q.a, "weekly", "wq:" + q.k + ":" + w, q.n);
        weeklyDates.push(a[need - 1]); weeklyBy[q.k].push(a[need - 1]);
      }
    });
    const cur = (byW[wk(td)] || []).length;
    return Object.assign({}, q, { need, count: Math.min(cur, need), raw: cur, done: cur >= need, active: activeWQ(q), xp: WEEKLY_XP });
  });
  weeklyDates.sort();

  /* special quests */
  const reach = (i, m) => { const r = hab[i]; if (r.t === "w") return null; const x = r.ms.find(z => z.m === m); return x ? x.d : null; };
  const C0 = { allDone, apps, logs, both };
  const special = SQ.map(q => {
    let date, prog;
    if (q.reach !== undefined) { date = reach(q.reach, q.need); prog = Math.min(q.need, hab[q.reach].best); }
    else { const l = q.src(C0); date = nth(l, q.need); prog = Math.min(q.need, l.length); }
    if (date) push(date, q.xp, q.a, "special", "sq:" + q.k, q.n);
    return Object.assign({}, q, { prog, done: !!date, date });
  });

  /* hidden quests */
  const dailies = H.map((_, i) => i).filter(i => typeOf(S, i) === "d" && !hidden(S, i));
  const dSets = {}; dailies.forEach(i => (dSets[i] = { l: new Set(S.logs[i] || []), s: new Set(S.skips[i] || []) }));
  const perfectDays = Object.keys(perDay).sort().filter(d => {
    if (perDay[d] < 8) return false;
    let done = 0;
    for (const i of dailies) {
      const z = dSets[i];
      if (z.l.has(d)) done++;
      else if (!(z.s.has(d) || pausedOn(S, i, d) || !scheduled(S, i, d))) return false;
    }
    return done >= 8;
  });
  let steadfast = null;
  if (quits.length >= 2) { let run = 0, prev = null; for (const d of cleanAll) { run = prev && add(prev, 1) === d ? run + 1 : 1; prev = d; if (run >= 7) { steadfast = d; break; } } }
  let fullweek = null;
  for (let w = wk(firstAll); add(w, 6) <= td; w = add(w, 7)) {
    let n = 0;
    dailies.forEach(i => { let all = true; for (let k = 0; k < 7; k++) if (!dSets[i].l.has(add(w, k))) all = false; if (all) n++; });
    if (n >= 5) { fullweek = add(w, 6); break; }
  }
  const defeatDates = sortedMulti(hab.map(r => (r.t === "q" ? r.clean : r.dates)));
  const comebacks = hab.map(r => r.comeback7).filter(Boolean).sort();
  const hq = {
    momentum: Object.keys(perDay).sort().find(d => perDay[d] >= 10) || null,
    perfect: perfectDays[0] || null, comeback: comebacks[0] || null, fullweek, steadfast,
    centurion: nth(defeatDates, 100)
  };
  const hiddenQ = HQ.map(q => { const date = hq[q.k]; if (date) push(date, q.xp, q.a, "hidden", "hq:" + q.k, q.n); return Object.assign({}, q, { done: !!date, date }); });

  /* trial bosses */
  const bossDates = [];
  const objDates = o => {
    if (o.kind === "all") return allDone;
    if (o.kind === "apps" || o.k === "apps") return apps;
    if (o.k === "pr") return prDates;
    if (o.k === "busy") return Object.keys(perDay).filter(d => perDay[d] >= o.min).sort();
    if (o.k === "cleanAll") return cleanAll;
    if (o.kind === "clean" || o.k === "clean") return hab[o.h[0]].t === "q" ? hab[o.h[0]].clean : [];
    if (o.all) return both(o.h[0], o.h[1]);
    return o.h.length > 1 ? anyOf(o.h) : logs(o.h[0]);
  };
  const bosses = S.bosses.map(b => {
    const def = bossDef(b); if (!def) return null;
    const end = add(b.s, def.days - 1), lim = end < td ? end : td;
    const objs = def.obj.map(o => {
      const list = objDates(o).filter(d => d >= b.s && d <= lim);
      return { n: o.n, need: o.need, prog: Math.min(o.need, list.length), date: nth(list, o.need) };
    });
    const won = maxDate(objs.map(o => o.date));
    const valid = won && (!b.ab || won <= b.ab);
    if (valid) { push(won, def.xp, def.a, "boss", "b:" + b.id, def.n + " defeated"); bossDates.push(won); }
    const status = valid ? "won" : b.ab ? "abandoned" : td > end ? "failed" : "active";
    return { b, def, objs, end, status, won: valid ? won : null, daysLeft: Math.max(0, diff(td, end) + 1), day: Math.min(def.days, diff(b.s, td) + 1) };
  }).filter(Boolean);

  /* dungeons: floors in order, each counting real completions from the day after the last floor fell */
  const dunClears = [], dunFirst = {};
  const dungeons = S.dungeons.map(run => {
    const def = W.DUN.find(x => x.k === run.k); if (!def) return null;
    const lim = run.ab && run.ab < td ? run.ab : td;
    let start = run.s, blocked = false, cleared = null;
    const floors = def.floors.map((fl, fi) => {
      if (blocked) return { fl, state: "locked", objs: fl.obj.map(o => ({ n: o.n, need: o.need, prog: 0 })) };
      const objs = fl.obj.map(o => { const l = objDates(o).filter(d => d >= start && d <= lim); return { n: o.n, need: o.need, prog: Math.min(o.need, l.length), date: nth(l, o.need) }; });
      const done = maxDate(objs.map(o => o.date));
      const out = { fl, state: done ? "cleared" : "active", objs, start, date: done };
      if (done) {
        if (!fl.boss) push(done, FLOOR_XP, def.a, "floor", "fl:" + run.id + ":" + fi, `${def.n} · ${fl.n} cleared`);
        else cleared = done;
        start = add(done, 1);
      } else blocked = true;
      return out;
    });
    if (cleared) {
      push(cleared, def.xp, def.a, "dungeon", "dn:" + run.id, `${def.n} cleared · ${def.boss} defeated`);
      dunClears.push(cleared); if (!dunFirst[def.k] || cleared < dunFirst[def.k]) dunFirst[def.k] = cleared;
    }
    const bossFl = floors[floors.length - 1], hp = bossFl.objs.reduce((s, o) => s + o.need, 0), dmg = bossFl.objs.reduce((s, o) => s + o.prog, 0);
    return { run, def, floors, cleared, status: cleared ? "cleared" : run.ab ? "abandoned" : "active", hp, dmg, floor: floors.findIndex(f => f.state === "active") };
  }).filter(Boolean);
  dunClears.sort();
  const bossAll = bossDates.concat(dunClears).sort();

  /* XP → levels and attributes, walked in date order to know when each level was reached */
  ev.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  const xpByDate = {}, at = {}, atLv = {}, atDates = {}; ATTR_KEYS.forEach(k => { at[k] = 0; atLv[k] = 1; atDates[k] = {}; });
  const levelHist = []; let total = 0, L = 1, balanced = null;
  for (let k = 0; k < ev.length; k++) {
    const e = ev[k]; total += e.xp; xpByDate[e.d] = (xpByDate[e.d] || 0) + e.xp;
    Object.keys(e.a).forEach(x => (at[x] += e.a[x]));
    if (k === ev.length - 1 || ev[k + 1].d !== e.d) {
      const nl = levelFrom(total, lvTotal);
      while (L < nl) { L++; levelHist.push({ lv: L, d: e.d }); }
      ATTR_KEYS.forEach(x => { const al = levelFrom(at[x], atTotal); while (atLv[x] < al) { atLv[x]++; atDates[x][atLv[x]] = e.d; } });
      if (!balanced && ATTR_KEYS.every(x => atLv[x] >= 10)) balanced = e.d;
    }
  }
  const level = levelInfo(total, lvTotal);
  const lvDate = n => (n <= 1 ? "0000" : (levelHist.find(z => z.lv === n) || {}).d || null);
  const attrLv = (k, n) => (n <= 1 ? "0000" : atDates[k][n] || null);

  /* context for achievements, spells, potions and gear */
  const dayHabs = hab.filter(r => r.t !== "w");
  const msFirst = m => dayHabs.map(r => (r.ms.find(z => z.m === m) || {}).d).filter(Boolean).sort()[0] || null;
  const habitMs = (i, m) => (hab[i].t === "w" ? null : (hab[i].ms.find(z => z.m === m) || {}).d || null);
  const quitReach = m => hab.filter(r => r.t === "q").map(r => (r.ms.find(z => z.m === m) || {}).d).filter(Boolean).sort()[0] || null;
  const hardDefeats = sortedMulti(hab.filter(r => "CBAS".includes(r.rank)).map(r => (r.t === "q" ? r.clean : r.dates)));
  const craftDates = S.crafts.map(c => c.d).filter(isDate).sort();
  const C = {
    nthAll: n => nth(allDone, n), lvDate, attrLv, msFirst, habitMs, quitReach, reach, logs, both, career, apps,
    weeklyDates, weekly: k => weeklyBy[k] || [], bossAll, dunClears, dunFirst: ks => ks.map(k => dunFirst[k]).filter(Boolean).sort()[0] || null,
    weighDates, perfectDays, allDone, defeatDates, hardDefeats, craftDates, hq: k => hq[k] || null,
    comeback30: hab.map(r => r.comeback30).filter(Boolean).sort()[0] || null, balanced, rankDate: () => null, spellDates: []
  };
  const spells = W.SPELL.map(s => Object.assign({}, s, { date: s.f(C) || null }));
  C.spellDates = spells.map(s => s.date).filter(Boolean).sort();

  /* achievements */
  const achBase = ACH.filter(a => !a.rank).map(a => Object.assign({}, a, { date: a.f(C) || null }));
  const achDates = achBase.map(a => a.date).filter(Boolean).sort();

  /* ranks */
  const third100 = dayHabs.map(r => (r.ms.find(z => z.m === 100) || {}).d).filter(Boolean).sort()[2] || null;
  const reqs = R => {
    const out = [];
    if (R.lv) out.push({ n: "Level " + R.lv, cur: level.lv, need: R.lv, d: lvDate(R.lv) });
    if (R.ach) out.push({ n: R.ach + " achievements", cur: achDates.length, need: R.ach, d: nth(achDates, R.ach) });
    if (R.streak) out.push({ n: R.streak + "-day streak on any habit", cur: Math.max(0, ...dayHabs.map(r => r.best)), need: R.streak, d: msFirst(R.streak) });
    if (R.three) out.push({ n: "3 habits with a 100-day streak", cur: dayHabs.filter(r => r.best >= 100).length, need: 3, d: third100 });
    if (R.boss) out.push({ n: R.boss + " bosses defeated", cur: bossAll.length, need: R.boss, d: nth(bossAll, R.boss) });
    return out.map(x => Object.assign(x, { met: !!x.d }));
  };
  const rankHist = [{ r: 0, d: allDone[0] || td }]; let rank = 0, prev = "0000";
  for (let k = 1; k < RANKS.length; k++) {
    const d = maxDate(reqs(RANKS[k]).map(x => x.d));
    if (!d) break;
    prev = d > prev ? d : prev; rank = k; rankHist.push({ r: k, d: prev });
  }
  C.rankDate = r => (rank >= r ? rankHist[r].d : null);
  const achRank = ACH.filter(a => a.rank).map(a => Object.assign({}, a, { date: rank >= a.rank ? rankHist[a.rank].d : null }));
  const ach = achBase.concat(achRank);

  /* monsters: evolution follows the current streak; peak form is the best ever reached */
  const evoEvents = [];
  const monsters = H.map((h, i) => {
    const r = hab[i], evo = evoOf(S, i), names = monsterNames(S, i);
    const stage = evo.filter(m => r.cur >= m).length, peak = evo.filter(m => r.best >= m).length;
    const evoDates = evo.map(m => (r.ms.find(z => z.m === m) || {}).d || null);
    evoDates.forEach((d, k) => { if (d) evoEvents.push({ i, k: k + 1, d, name: names[k + 1] }); });
    const defeats = r.t === "q" ? r.clean : r.dates;
    return { i, name: monsterName(S, i), lore: monsterLore(S, i), names, stage, peak, stageName: names[stage], evo, evoDates,
      defeats: defeats.length, last: defeats[defeats.length - 1] || null, rank: r.rank, form: W.M[i].f, hue: W.M[i].h,
      mat: H[i].a[0], drops: Math.floor(defeats.length / W.DROP_EVERY) };
  });
  evoEvents.sort((a, b) => (a.d < b.d ? -1 : 1));
  const titles = ach.filter(a => a.date).map(a => ({ t: a.t, d: a.date, from: a.n }))
    .concat(evoEvents.filter(e => e.k === 3).map(e => W.M[e.i].kind === "vice"
      ? { t: "Sealer of " + monsters[e.i].name, d: e.d, from: monsters[e.i].name + " sealed" }
      : { t: "Bonded to " + monsters[e.i].name, d: e.d, from: "Ancient form of " + monsters[e.i].name }));

  /* materials, potions and gear */
  const earned = {}; ATTR_KEYS.forEach(k => (earned[k] = 0)); earned.core = 0; earned.ancient = 0; earned.sigil = 0;
  monsters.forEach(m => (earned[m.mat] += m.drops));
  evoEvents.forEach(e => (e.k === 3 ? earned.ancient++ : earned.core++));
  earned.sigil = bossAll.length;
  const spent = {}; Object.keys(earned).forEach(k => (spent[k] = 0));
  const potions = {}; W.POT.forEach(p => (potions[p.k] = { brewed: 0, drunk: 0 }));
  S.crafts.forEach(c => { const p = W.POT.find(x => x.k === c.p); if (!p) return; potions[p.k].brewed++; Object.keys(p.need).forEach(m => (spent[m] += p.need[m])); });
  S.drunk.forEach(x => { if (potions[x.p]) potions[x.p].drunk++; });
  const mats = {}; Object.keys(earned).forEach(k => (mats[k] = { earned: earned[k], spent: spent[k], have: Math.max(0, earned[k] - spent[k]) }));
  const potionList = W.POT.map(p => {
    const date = p.f(C) || null, have = potions[p.k].brewed - potions[p.k].drunk;
    const can = !!date && Object.keys(p.need).every(m => mats[m].have >= p.need[m]);
    return Object.assign({}, p, { date, brewed: potions[p.k].brewed, drunk: potions[p.k].drunk, have: Math.max(0, have), can });
  });
  const items = W.ITEM.map(it => Object.assign({}, it, { date: it.f(C) || null, power: W.RARITY[it.r].p }));
  const gear = {}; Object.keys(W.SLOTS).forEach(s => { const k = S.gear[s], it = items.find(x => x.k === k && x.s === s && x.date); gear[s] = it || null; });

  /* attribute values, points and combat power (display only; never affects XP) */
  const points = (level.lv - 1) * 3;
  let left = points; const alloc = {};
  ATTR_KEYS.forEach(k => { const v = Math.max(0, Math.floor(+S.alloc[k] || 0)); alloc[k] = Math.min(v, left); left -= alloc[k]; });
  const attrs = {};
  ATTR_KEYS.forEach(x => (attrs[x] = Object.assign({ k: x, alloc: alloc[x] }, ATTR[x], levelInfo(at[x], atTotal), { value: 5 + levelFrom(at[x], atTotal) * 2 + alloc[x] })));
  const gearPower = Object.values(gear).reduce((s, it) => s + (it ? it.power : 0), 0);
  const power = ATTR_KEYS.reduce((s, k) => s + attrs[k].value * 10, 0) + gearPower + C.spellDates.length * 15;

  /* summaries */
  const cw = wk(td);
  const xpToday = xpByDate[td] || 0;
  let xpWeek = 0; Object.keys(xpByDate).forEach(d => { if (d >= cw) xpWeek += xpByDate[d]; });
  const questsDone = ev.filter(e => e.src !== "streak" && e.src !== "pr" && e.src !== "cal" && e.src !== "floor").length;
  const startDates = [allDone[0], weighDates[0], ...hab.filter(r => r.t === "q" && (r.slips || r.cur)).map(r => r.first)].filter(Boolean).sort();
  const start = startDates[0] || td;

  return {
    td, ev, xpByDate, total, level, levelHist, attrs, points, pointsLeft: left, power, hab, weekly, special, hidden: hiddenQ, bosses, dungeons, ach,
    rank, rankInfo: RANKS[rank], nextRank: RANKS[rank + 1] ? Object.assign({}, RANKS[rank + 1], { reqs: reqs(RANKS[rank + 1]) }) : null,
    rankHist, achCount: ach.filter(a => a.date).length, xpToday, xpWeek, questsDone, perDay, perfectDays,
    monsters, evoEvents, titles, mats, potions: potionList, items, gear, spells, defeats: defeatDates.length,
    curMax: Math.max(0, ...dayHabs.filter(r => !hidden(S, r.i)).map(r => r.cur)),
    bestMax: Math.max(0, ...dayHabs.map(r => r.best)), start, daysJourney: diff(start, td) + 1
  };
}

const E = {
  iso, today, add, diff, dow, wk, H, GROUPS, ATTR, ATTR_KEYS, RANK, MS_D, MS_W, MS_XP, WEEKLY_XP, PR_XP, CAL_XP, FLOOR_XP, FIT, STEP,
  WQ, SQ, HQ, BOSS, ACH, RANKS, W, typeOf, targetOf, rankOf, xpOf, attrsOf, hidden, pausedOn, scheduled, groupOf, evoOf,
  parseDecimal, kg2, monsterName, monsterNames, monsterLore, lvTotal, atTotal, levelInfo, norm, ensureQuit, merge, walk, dayStatus, derive,
  bossDef, customReward, customLimit
};
G.SYS = E;
if (typeof module !== "undefined" && module.exports) module.exports = E;
})(typeof window !== "undefined" ? window : globalThis);
