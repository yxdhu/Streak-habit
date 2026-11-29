/* The System — game engine.
   Pure logic. Every number (XP, levels, ranks, streaks, quests, achievements) is derived
   from the history in S, so undoing a check or editing a past day always recalculates
   correctly and XP can never be farmed. Nothing in here stores XP. */
(function (G) {
"use strict";

/* ---------- dates (local calendar days as YYYY-MM-DD) ---------- */
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => iso(new Date());
const add = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const dow = ds => (new Date(ds + "T12:00:00").getDay() + 6) % 7; // 0 = Monday
const wk = ds => add(ds, -dow(ds));
const nth = (arr, n) => (n > 0 && arr.length >= n ? arr[n - 1] : null);
const maxDate = list => list.some(x => !x) ? null : list.reduce((a, b) => (a > b ? a : b), "0000");

/* ---------- attributes, tiers, milestones ---------- */
const ATTR = {
  STR: { n: "Strength", d: "Training and protein. Shows how consistently you build your body." },
  VIT: { n: "Vitality", d: "Supplements, breakfast, hygiene and quitting smoking. Daily care for your health." },
  END: { n: "Endurance", d: "Steps and cardio. Your engine for the long run." },
  INT: { n: "Intelligence", d: "Reading and building your store. Growth of the mind." },
  DIS: { n: "Discipline", d: "Quit streaks, routines, job searches and spending control." },
  CHA: { n: "Charisma", d: "Skin, hair and LoMo work. How you present yourself." }
};
const ATTR_KEYS = Object.keys(ATTR);
const TIER = { s: { n: "Small", xp: 10 }, n: { n: "Normal", xp: 20 }, h: { n: "Hard", xp: 30 }, f: { n: "Training", xp: 35 } };
const QUIT_XP = 30;
const MS_D = [3, 7, 14, 30, 60, 100];      // day streak milestones
const MS_W = [2, 4, 8, 12, 26, 52];        // week streak milestones (weekly habits)
const MS_XP = [10, 30, 60, 150, 300, 600]; // bonus for each, earned once per habit
const WEEKLY_XP = 100;
const PR_XP = 15;          // a workout in Training that sets at least one personal record

/* ---------- habits (order = storage position; add new ones at the END) ----------
   t: "d" daily (default) · "w" weekly target (w sessions) · "q" quit (counts clean days)
   tier: XP tier · a: attributes it trains · c: has an applications counter */
const H = [
  { n: "Brush – Morning", tier: "s", a: ["VIT"] },
  { n: "Rauchen aufhören", t: "q", a: ["VIT", "DIS"] },
  { n: "Fitness", t: "w", w: 4, tier: "f", a: ["STR"] },
  { n: "10K Steps or 45 Cardio", tier: "n", a: ["END"] },
  { n: "Breakfast + Omega 3 + Vitamin D", tier: "s", a: ["VIT"] },
  { n: "Protein 1", tier: "n", a: ["STR", "VIT"] },
  { n: "Room Clean", tier: "n", a: ["DIS"] },
  { n: "Ausbildung suchen", tier: "h", c: 1, a: ["DIS", "INT"] },
  { n: "Arbeit suchen", tier: "h", c: 1, a: ["DIS", "INT"] },
  { n: "Protein 2", tier: "n", a: ["STR", "VIT"] },
  { n: "Brush – Night", tier: "s", a: ["VIT"] },
  { n: "Magnesium + Ashwagandha", tier: "s", a: ["VIT"] },
  { n: "Hair Care", t: "w", w: 3, tier: "s", a: ["CHA"] },
  { n: "LoMo Exercise", tier: "n", a: ["CHA"] },
  { n: "FoMo", t: "q", a: ["DIS"] },
  { n: "K aufhören", t: "q", a: ["DIS", "VIT"] },
  { n: "10 Pages Reading", tier: "n", a: ["INT"] },
  { n: "YA aufhören", t: "q", a: ["DIS"] },
  { n: "Skin Care – Morning", tier: "s", a: ["CHA"] },
  { n: "Skin Care – Night", tier: "s", a: ["CHA"] },
  { n: "TT Smo", tier: "n", a: ["DIS"] },
  { n: "TT Bod", t: "w", w: 1, tier: "n", a: ["DIS", "STR"] },
  { n: "TT LoMo", tier: "n", a: ["CHA"] },
  { n: "Store – 30 min", tier: "h", a: ["INT", "DIS"] },
  { n: "No unnecessary spending", tier: "n", a: ["DIS"] }
];
const GROUPS = [
  { k: "Morning", sub: "", ids: [0, 18, 4, 5] },
  { k: "Day", sub: "", ids: [3, 7, 8, 13, 20, 21, 22, 23] },
  { k: "Evening", sub: "", ids: [2, 9, 6, 12, 24] },
  { k: "Night", sub: "before bed", ids: [10, 19, 11, 16, 1, 15, 17, 14] }
];

/* ---------- accessors ---------- */
const typeOf = (S, i) => S.types[i] || H[i].t || "d";
const targetOf = (S, i) => S.targets[i] || H[i].w || 3;
const tierOf = (S, i) => S.tiers[i] || H[i].tier || "n";
const xpOf = (S, i) => (typeOf(S, i) === "q" ? QUIT_XP : TIER[tierOf(S, i)].xp);
const attrsOf = i => H[i].a;
const hidden = (S, i) => !!S.hidden[i];
const pausedOn = (S, i, d) => (S.pauses[i] || []).some(p => p.s <= d && (!p.e || d <= p.e));
const scheduled = (S, i, d) => !S.days[i] || !S.days[i].length || S.days[i].includes(dow(d));
const DEF_GROUP = {}; GROUPS.forEach((g, gi) => g.ids.forEach(i => (DEF_GROUP[i] = gi)));
const groupOf = (S, i) => (S.groups[i] !== undefined ? S.groups[i] : DEF_GROUP[i] !== undefined ? DEF_GROUP[i] : 1);

/* ---------- levels ---------- */
const lvTotal = L => (L <= 1 ? 0 : Math.round(130 * Math.pow(L - 1, 1.77)));
const atTotal = L => (L <= 1 ? 0 : Math.round(40 * Math.pow(L - 1, 1.6)));
const levelFrom = (xp, fn) => { let L = 1; while (fn(L + 1) <= xp && L < 999) L++; return L; };
function levelInfo(xp, fn) {
  const L = levelFrom(xp, fn), base = fn(L), next = fn(L + 1);
  return { lv: L, xp, into: xp - base, need: next - base, toNext: next - xp };
}

/* ---------- state upgrade (additive only, never deletes) ---------- */
function ensureQuit(S, i, td) {
  if (S.quit[i] && S.quit[i].r && S.quit[i].r.length) return;
  const st = new Set(S.logs[i] || []); let d = td; if (!st.has(d)) d = add(d, -1);
  let n = 0; while (st.has(d)) { n++; d = add(d, -1); }
  S.quit[i] = { r: [n ? d : td] };
}
function norm(S, td) {
  td = td || today();
  S.logs = S.logs || {}; S.weights = S.weights || {};
  ["groups", "skips", "counts", "quit", "types", "targets", "hidden", "tiers", "days", "pauses"].forEach(k => (S[k] = S[k] || {}));
  S.bosses = S.bosses || [];
  S.settings = Object.assign({ sound: true, brief: true }, S.settings || {});
  if (typeof S.name !== "string") S.name = "Yadhu";
  H.forEach((_, i) => { if (typeOf(S, i) === "q") ensureQuit(S, i, td); });
  return S;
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
  const r = { t: "q", cur: 0, best: 0, total: 0, clean: [], ms: [], slips: R.length - 1, since: R[R.length - 1],
    first: R[0], runs: [], R, done: false, comeback7: null, comeback30: null };
  let best = 0, broke = false;
  R.forEach((a, k) => {
    const end = k < R.length - 1 ? add(R[k + 1], -1) : td;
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
  { k: "iron", n: "Iron Week", d: "Reach your weekly Fitness target", h: [2], need: S => targetOf(S, 2), a: ["STR"] },
  { k: "scholar", n: "Scholar's Week", d: "Read 10 pages on 5 days (50 pages)", h: [16], need: () => 5, a: ["INT"] },
  { k: "dawn", n: "Dawn Ritual", d: "Brush and do morning skin care on 5 days", h: [0, 18], all: 1, need: () => 5, a: ["CHA", "VIT"] },
  { k: "night", n: "Night Ritual", d: "Brush and do night skin care on 5 days", h: [10, 19], all: 1, need: () => 5, a: ["CHA", "VIT"] },
  { k: "fuel", n: "Fuel the Vessel", d: "Hit Protein 1 and Protein 2 on 5 days", h: [5, 9], all: 1, need: () => 5, a: ["STR"] },
  { k: "doors", n: "Open Doors", d: "Search for an Ausbildung or a job on 4 days", h: [7, 8], need: () => 4, a: ["DIS", "INT"] },
  { k: "sanctuary", n: "Clean Sanctuary", d: "Clean your room on 5 days", h: [6], need: () => 5, a: ["DIS"] }
];
const SQ = [
  { k: "first50", n: "First Steps", d: "Complete 50 quests", xp: 150, a: ["DIS"], need: 50, src: C => C.allDone },
  { k: "ironInit", n: "Iron Initiation", d: "Complete 12 Fitness sessions", xp: 200, a: ["STR"], need: 12, src: C => C.logs(2) },
  { k: "pages", n: "Page Turner", d: "Read 10 pages on 30 days (300 pages)", xp: 200, a: ["INT"], need: 30, src: C => C.logs(16) },
  { k: "hunter", n: "Job Hunter", d: "Log 20 applications", xp: 250, a: ["DIS", "INT"], need: 20, src: C => C.apps },
  { k: "store", n: "Store Builder", d: "Work on your store on 20 days", xp: 250, a: ["INT", "DIS"], need: 20, src: C => C.logs(23) },
  { k: "air", n: "Clean Air", d: "Stay smoke-free for 30 days in a row", xp: 300, a: ["VIT"], need: 30, reach: 1 },
  { k: "groom", n: "Grooming Ritual", d: "Morning and night skin care on 21 days", xp: 200, a: ["CHA"], need: 21, src: C => C.both(18, 19) },
  { k: "archive", n: "Body Archive", d: "Record 8 TT Bod videos", xp: 200, a: ["DIS"], need: 8, src: C => C.logs(21) }
];
const HQ = [
  { k: "momentum", n: "Momentum", d: "Complete 10 quests in a single day", xp: 50, a: ["DIS"] },
  { k: "perfect", n: "Perfect Day", d: "Complete every daily quest in one day", xp: 150, a: ["DIS"] },
  { k: "comeback", n: "Comeback", d: "Rebuild a broken streak to 7 days", xp: 100, a: ["DIS"] },
  { k: "fullweek", n: "Full Week", d: "Do 5 daily habits on all 7 days of one week", xp: 200, a: ["DIS"] },
  { k: "steadfast", n: "Steadfast", d: "Stay clean on every quit habit for 7 days together", xp: 200, a: ["DIS", "VIT"] }
];
const BOSS = [
  { k: "discipline", n: "The Discipline Trial", d: "Complete 140 quests in 14 days. Every habit counts.", days: 14, xp: 400, a: ["DIS"],
    obj: [{ n: "Quests completed", kind: "all", need: 140 }] },
  { k: "body", n: "The Body Reforging Trial", d: "Train 4 times a week and move every day for 30 days.", days: 30, xp: 500, a: ["STR", "END"],
    obj: [{ n: "Fitness sessions", h: [2], need: 16 }, { n: "10K steps or 45 min cardio", h: [3], need: 20 }] },
  { k: "mind", n: "The Mind Awakening", d: "Read 200 pages in 4 weeks.", days: 28, xp: 400, a: ["INT"],
    obj: [{ n: "Reading sessions (10 pages)", h: [16], need: 20 }] },
  { k: "future", n: "The Future Builder", d: "Search steadily for an Ausbildung or a job for 30 days.", days: 30, xp: 500, a: ["DIS", "INT"],
    obj: [{ n: "Days searching", h: [7, 8], need: 20 }, { n: "Applications sent", kind: "apps", need: 10 }] }
];
const bossDef = b => (b.k ? BOSS.find(x => x.k === b.k) : b.c);
function customReward(S, i, need) { return Math.max(100, Math.min(500, Math.round(need * xpOf(S, i) * 0.5) + 100)); }
function customLimit(S, i, days) { return i === 2 ? Math.floor((days * 6) / 7) : days; } // never ask for daily training

/* ---------- achievements & ranks (titles, no XP: avoids circular rewards) ---------- */
const ACH = [
  { k: "first", n: "First Blood", d: "Complete your first quest", t: "Initiate", f: C => C.nthAll(1) },
  { k: "lv5", n: "Awakening", d: "Reach level 5", t: "The Awakened", f: C => C.lvDate(5) },
  { k: "s7", n: "Disciplined", d: "Keep any habit going for 7 days in a row", t: "The Disciplined", f: C => C.msFirst(7) },
  { k: "lv10", n: "Licensed", d: "Reach level 10", t: "Licensed Hunter", f: C => C.lvDate(10) },
  { k: "s30", n: "Unbreakable", d: "Keep any habit going for 30 days in a row", t: "Unbreakable", f: C => C.msFirst(30) },
  { k: "lungs", n: "Clean Lungs", d: "Stay smoke-free for 30 days", t: "Smoke Breaker", f: C => C.reach(1, 30) },
  { k: "order", n: "Clean Environment", d: "Clean your room 30 times", t: "Keeper of Order", f: C => nth(C.logs(6), 30) },
  { k: "architect", n: "Future Architect", d: "Complete 30 Ausbildung or Arbeit quests", t: "Future Architect", f: C => nth(C.career, 30) },
  { k: "relentless", n: "Relentless", d: "Log 25 applications", t: "Relentless", f: C => nth(C.apps, 25) },
  { k: "radiant", n: "Presence", d: "Morning and night skin care on 30 days", t: "Radiant", f: C => nth(C.both(18, 19), 30) },
  { k: "merchant", n: "Merchant", d: "Work on your store on 20 days", t: "Merchant", f: C => nth(C.logs(23), 20) },
  { k: "weekly", n: "Weekly Warrior", d: "Complete 10 weekly quests", t: "Weekly Warrior", f: C => nth(C.weeklyDates, 10) },
  { k: "boss1", n: "Boss Slayer", d: "Defeat a boss battle", t: "Boss Slayer", f: C => nth(C.bossDates, 1) },
  { k: "chron", n: "Chronicler", d: "Log your weight on 30 days", t: "Chronicler", f: C => nth(C.weighDates, 30) },
  { k: "iron", n: "Iron Body", d: "Complete 50 Fitness sessions", t: "Iron Body", f: C => nth(C.logs(2), 50) },
  { k: "scholar", n: "Scholar", d: "Complete 100 reading sessions", t: "Scholar", f: C => nth(C.logs(16), 100) },
  { k: "s100", n: "Centurion", d: "Keep any habit going for 100 days in a row", t: "Centurion", f: C => C.msFirst(100) },
  { k: "will", n: "Iron Will", d: "Reach 100 clean days on any quit habit", t: "Iron Will", f: C => C.quitReach(100) },
  { k: "boss5", n: "Dungeon Breaker", d: "Defeat 5 boss battles", t: "Dungeon Breaker", f: C => nth(C.bossDates, 5) },
  { k: "lv30", n: "Reborn", d: "Reach level 30", t: "The Reborn", f: C => C.lvDate(30) },
  { k: "veteran", n: "Veteran", d: "Complete 1,000 quests", t: "Veteran", f: C => C.nthAll(1000) },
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
  td = td || today();
  const ev = [];
  const push = (d, xp, attrs, src, key, label, i) => {
    if (!d || d > td || !xp) return;
    const a = {}, per = Math.floor(xp / attrs.length);
    attrs.forEach((x, k) => (a[x] = (a[x] || 0) + per + (k === 0 ? xp - per * attrs.length : 0)));
    ev.push({ d, xp, a, src, key, label, i });
  };

  /* habits */
  const hab = H.map((h, i) => {
    const r = walk(S, i, td), A = attrsOf(i), x = xpOf(S, i);
    r.i = i; r.xp = x;
    const days = r.t === "q" ? r.clean : r.t === "w" ? r.xpDates : r.dates;
    days.forEach(d => push(d, x, A, "habit", "h" + i + ":" + d, h.n, i));
    r.ms.forEach(m => push(m.d, MS_XP[m.k], A, "streak", "ms" + i + ":" + m.m,
      `${h.n}: ${m.m}-${r.t === "w" ? "week" : "day"} streak`, i));
    const next = (r.t === "w" ? MS_W : MS_D).find(m => m > r.cur);
    r.next = next ? { m: next, xp: next > r.best ? MS_XP[(r.t === "w" ? MS_W : MS_D).indexOf(next)] : 0 } : null;
    return r;
  });

  /* personal records from Training (X.prs: [{d, n:[exercise names]}]) */
  ((X && X.prs) || []).forEach(p => push(p.d, PR_XP, ["STR"], "pr", "pr:" + p.d + ":" + p.n.join("|"),
    "New PR: " + p.n.slice(0, 2).join(", ") + (p.n.length > 2 ? " +" + (p.n.length - 2) : "")));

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

  /* weekly quests */
  const firstAll = allDone[0] || td;
  const activeWQ = q => (q.all ? q.h.every(i => !hidden(S, i)) : q.h.some(i => !hidden(S, i)));
  const wqDates = q => (q.all ? both(q.h[0], q.h[1]) : anyOf(q.h));
  const weeklyDates = [];
  const weekly = WQ.map(q => {
    const list = wqDates(q), need = q.need(S), byW = {};
    list.forEach(d => (byW[wk(d)] = byW[wk(d)] || []).push(d));
    Object.keys(byW).forEach(w => {
      const a = byW[w]; if (a.length >= need) {
        push(a[need - 1], WEEKLY_XP, q.a, "weekly", "wq:" + q.k + ":" + w, q.n);
        weeklyDates.push(a[need - 1]);
      }
    });
    const cur = (byW[wk(td)] || []).length;
    return Object.assign({}, q, { need, count: Math.min(cur, need), done: cur >= need, active: activeWQ(q), xp: WEEKLY_XP });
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
  const quits = H.map((_, i) => i).filter(i => typeOf(S, i) === "q" && !hidden(S, i));
  let steadfast = null;
  if (quits.length >= 2) {
    const sets = quits.map(i => new Set(hab[i].clean));
    const start = quits.map(i => hab[i].first).sort()[0];
    let run = 0;
    for (let d = add(start, 1); d <= td; d = add(d, 1)) {
      run = sets.every(s => s.has(d)) ? run + 1 : 0;
      if (run >= 7) { steadfast = d; break; }
    }
  }
  let fullweek = null;
  for (let w = wk(firstAll); add(w, 6) <= td; w = add(w, 7)) {
    let n = 0;
    dailies.forEach(i => { let all = true; for (let k = 0; k < 7; k++) if (!dSets[i].l.has(add(w, k))) all = false; if (all) n++; });
    if (n >= 5) { fullweek = add(w, 6); break; }
  }
  const comebacks = hab.map(r => r.comeback7).filter(Boolean).sort();
  const hq = {
    momentum: Object.keys(perDay).sort().find(d => perDay[d] >= 10) || null,
    perfect: perfectDays[0] || null,
    comeback: comebacks[0] || null,
    fullweek, steadfast
  };
  const hiddenQ = HQ.map(q => { const date = hq[q.k]; if (date) push(date, q.xp, q.a, "hidden", "hq:" + q.k, q.n); return Object.assign({}, q, { done: !!date, date }); });

  /* boss battles */
  const bossDates = [];
  const bosses = S.bosses.map(b => {
    const def = bossDef(b); if (!def) return null;
    const end = add(b.s, def.days - 1), lim = end < td ? end : td;
    const inWin = list => list.filter(d => d >= b.s && d <= lim);
    const objs = def.obj.map(o => {
      let list;
      if (o.kind === "all") list = inWin(allDone);
      else if (o.kind === "apps") list = inWin(apps);
      else if (o.kind === "clean") list = inWin(hab[o.h[0]].t === "q" ? hab[o.h[0]].clean : []);
      else list = inWin(o.h.length > 1 ? anyOf(o.h) : logs(o.h[0]));
      return { n: o.n, need: o.need, prog: Math.min(o.need, list.length), date: nth(list, o.need) };
    });
    const won = maxDate(objs.map(o => o.date));
    const valid = won && (!b.ab || won <= b.ab);
    if (valid) { push(won, def.xp, def.a, "boss", "b:" + b.id, def.n); bossDates.push(won); }
    const status = valid ? "won" : b.ab ? "abandoned" : td > end ? "failed" : "active";
    return { b, def, objs, end, status, won: valid ? won : null, daysLeft: Math.max(0, diff(td, end) + 1), day: Math.min(def.days, diff(b.s, td) + 1) };
  }).filter(Boolean);
  bossDates.sort();

  /* XP → levels and attributes, walked in date order to know when each level was reached */
  ev.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  const xpByDate = {}, at = {}; ATTR_KEYS.forEach(k => (at[k] = 0));
  const levelHist = []; let total = 0, L = 1, balanced = null;
  for (let k = 0; k < ev.length; k++) {
    const e = ev[k]; total += e.xp; xpByDate[e.d] = (xpByDate[e.d] || 0) + e.xp;
    Object.keys(e.a).forEach(x => (at[x] += e.a[x]));
    if (k === ev.length - 1 || ev[k + 1].d !== e.d) {
      const nl = levelFrom(total, lvTotal);
      while (L < nl) { L++; levelHist.push({ lv: L, d: e.d }); }
      if (!balanced && ATTR_KEYS.every(x => levelFrom(at[x], atTotal) >= 10)) balanced = e.d;
    }
  }
  const level = levelInfo(total, lvTotal);
  const attrs = {}; ATTR_KEYS.forEach(x => (attrs[x] = Object.assign({ k: x }, ATTR[x], levelInfo(at[x], atTotal))));
  const lvDate = n => (n <= 1 ? "0000" : (levelHist.find(z => z.lv === n) || {}).d || null);

  /* achievements */
  const dayHabs = hab.filter(r => r.t !== "w");
  const msFirst = m => dayHabs.map(r => (r.ms.find(z => z.m === m) || {}).d).filter(Boolean).sort()[0] || null;
  const C = {
    nthAll: n => nth(allDone, n), lvDate, msFirst, reach, logs, both, career, apps, weeklyDates, bossDates, weighDates, perfectDays,
    quitReach: m => hab.filter(r => r.t === "q").map(r => (r.ms.find(z => z.m === m) || {}).d).filter(Boolean).sort()[0] || null,
    comeback30: hab.map(r => r.comeback30).filter(Boolean).sort()[0] || null, balanced
  };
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
    if (R.boss) out.push({ n: R.boss + " bosses defeated", cur: bossDates.length, need: R.boss, d: nth(bossDates, R.boss) });
    return out.map(x => Object.assign(x, { met: !!x.d }));
  };
  const rankHist = [{ r: 0, d: allDone[0] || td }]; let rank = 0, prev = "0000";
  for (let k = 1; k < RANKS.length; k++) {
    const d = maxDate(reqs(RANKS[k]).map(x => x.d));
    if (!d) break;
    prev = d > prev ? d : prev; rank = k; rankHist.push({ r: k, d: prev });
  }
  const achRank = ACH.filter(a => a.rank).map(a => Object.assign({}, a, { date: rank >= a.rank ? rankHist[a.rank].d : null }));
  const ach = achBase.concat(achRank);

  /* summaries */
  const cw = wk(td);
  const xpToday = xpByDate[td] || 0;
  let xpWeek = 0; Object.keys(xpByDate).forEach(d => { if (d >= cw) xpWeek += xpByDate[d]; });
  const questsDone = ev.filter(e => e.src !== "streak" && e.src !== "pr").length;
  const startDates = [allDone[0], weighDates[0], ...hab.filter(r => r.t === "q" && (r.slips || r.cur)).map(r => r.first)].filter(Boolean).sort();
  const start = startDates[0] || td;

  return {
    td, ev, xpByDate, total, level, levelHist, attrs, hab, weekly, special, hidden: hiddenQ, bosses, ach,
    rank, rankInfo: RANKS[rank], nextRank: RANKS[rank + 1] ? Object.assign({}, RANKS[rank + 1], { reqs: reqs(RANKS[rank + 1]) }) : null,
    rankHist, achCount: ach.filter(a => a.date).length, xpToday, xpWeek, questsDone, perDay, perfectDays,
    curMax: Math.max(0, ...dayHabs.filter(r => !hidden(S, r.i)).map(r => r.cur)),
    bestMax: Math.max(0, ...dayHabs.map(r => r.best)), start, daysJourney: diff(start, td) + 1
  };
}

const E = {
  iso, today, add, diff, dow, wk, H, GROUPS, ATTR, ATTR_KEYS, TIER, QUIT_XP, MS_D, MS_W, MS_XP, WEEKLY_XP, PR_XP,
  WQ, SQ, HQ, BOSS, ACH, RANKS, typeOf, targetOf, tierOf, xpOf, attrsOf, hidden, pausedOn, scheduled, groupOf,
  lvTotal, atTotal, levelInfo, norm, ensureQuit, walk, dayStatus, derive, bossDef, customReward, customLimit
};
G.SYS = E;
if (typeof module !== "undefined" && module.exports) module.exports = E;
})(typeof window !== "undefined" ? window : globalThis);
