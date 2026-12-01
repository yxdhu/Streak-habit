/* Body / Muscle Recovery.
   Reads (never writes) Training's workouts and plan, plus the calisthenics habits, and turns them into
   per-muscle training load, recovery estimates and history. Only soreness feedback and the moment a new
   workout was first seen are stored (in the main save, so backups include them).
   Everything here is an estimate for information; it never changes the training plan. */
(function (G) {
"use strict";
const HR = 3600e3;

/* ---------- muscles ----------
   base: hours to recover from a typical session (about 3–4 hard sets as the main muscle) */
const MUS = [
  { id: "chest", n: "Chest", lat: "Pectoralis major & minor", r: "up", base: 60, side: "f" },
  { id: "delt_f", n: "Front deltoids", lat: "Deltoideus, anterior", r: "up", base: 48, side: "f" },
  { id: "delt_l", n: "Lateral deltoids", lat: "Deltoideus, lateral", r: "up", base: 44, side: "fb" },
  { id: "delt_r", n: "Rear deltoids", lat: "Deltoideus, posterior", r: "up", base: 44, side: "b" },
  { id: "biceps", n: "Biceps", lat: "Biceps brachii & brachialis", r: "up", base: 48, side: "f" },
  { id: "triceps", n: "Triceps", lat: "Triceps brachii", r: "up", base: 48, side: "fb" },
  { id: "forearms", n: "Forearms", lat: "Flexors, extensors & brachioradialis", r: "up", base: 36, side: "fb" },
  { id: "traps", n: "Trapezius", lat: "Trapezius, upper/mid/lower", r: "up", base: 48, side: "fb" },
  { id: "lats", n: "Latissimus dorsi", lat: "Latissimus dorsi", r: "up", base: 60, side: "b" },
  { id: "rhomboids", n: "Rhomboids", lat: "Rhomboideus major & minor", r: "up", base: 48, side: "b" },
  { id: "abs", n: "Rectus abdominis", lat: "Rectus abdominis", r: "core", base: 36, side: "f" },
  { id: "obliques", n: "Obliques", lat: "Obliquus externus & internus", r: "core", base: 36, side: "f" },
  { id: "tva", n: "Transverse abdominis", lat: "Transversus abdominis (deep)", r: "core", base: 24, side: "f", deep: 1 },
  { id: "lowback", n: "Lower back", lat: "Erector spinae", r: "core", base: 60, side: "b" },
  { id: "quads", n: "Quadriceps", lat: "Quadriceps femoris", r: "low", base: 64, side: "f" },
  { id: "hams", n: "Hamstrings", lat: "Biceps femoris, semitendinosus, semimembranosus", r: "low", base: 64, side: "b" },
  { id: "glutes", n: "Glutes", lat: "Gluteus maximus & medius", r: "low", base: 60, side: "b" },
  { id: "adductors", n: "Adductors", lat: "Adductor longus, magnus & gracilis", r: "low", base: 48, side: "fb" },
  { id: "hipflex", n: "Hip flexors", lat: "Iliopsoas, rectus femoris (hip), TFL", r: "low", base: 40, side: "f" },
  { id: "calves", n: "Calves", lat: "Gastrocnemius & soleus", r: "low", base: 36, side: "fb" },
  { id: "tibialis", n: "Tibialis anterior", lat: "Tibialis anterior", r: "low", base: 30, side: "f" }
];
const BY = {}; MUS.forEach(m => (BY[m.id] = m));
const PUSH = ["chest", "delt_f", "delt_l", "triceps"], PULL = ["lats", "rhomboids", "delt_r", "biceps", "traps"];
const UPPER = MUS.filter(m => m.r === "up").map(m => m.id), LOWER = MUS.filter(m => m.r === "low").map(m => m.id);
const FRONTCH = ["chest", "delt_f", "abs", "quads", "hipflex"], BACKCH = ["lats", "rhomboids", "delt_r", "lowback", "hams", "glutes"];

/* ---------- individual muscles ----------
   Each unit is a real anatomical muscle or subdivision, matched to the named meshes of the 3D model
   (BodyParts3D / Z-Anatomy names, side removed). g = the group it rolls up into. */
const UNITS = [
  ["pec_clav", "Upper chest", "Pectoralis major, clavicular part", "chest", /^clavicular part of pectoralis major$/],
  ["pec_stern", "Middle chest", "Pectoralis major, sternocostal part", "chest", /^sternocostal part of pectoralis major$/],
  ["pec_abd", "Lower chest", "Pectoralis major, abdominal part", "chest", /^abdominal part of pectoralis major$/],
  ["pec_min", "Pectoralis minor", "Pectoralis minor (deep)", "chest", /^pectoralis minor$/],
  ["serratus", "Serratus anterior", "Serratus anterior", "chest", /^serratus anterior$/],
  ["delt_ant", "Front deltoid", "Deltoid, clavicular part", "delt_f", /^clavicular part of deltoid$/],
  ["delt_lat", "Side deltoid", "Deltoid, acromial part", "delt_l", /^acromial part of deltoid$/],
  ["delt_post", "Rear deltoid", "Deltoid, spinal part", "delt_r", /^spinal part of deltoid$/],
  ["cuff", "Rotator cuff", "Supraspinatus, infraspinatus, teres minor, subscapularis", "delt_r", /^(supraspinatus|infraspinatus muscle|teres minor|subscapularis)$/],
  ["bic_long", "Biceps, long head", "Biceps brachii, caput longum", "biceps", /^long head of biceps brachii$/],
  ["bic_short", "Biceps, short head", "Biceps brachii, caput breve", "biceps", /^short head of biceps brachii$/],
  ["brachialis", "Brachialis", "Brachialis & coracobrachialis", "biceps", /^(brachialis|coracobrachialis)$/],
  ["tri_long", "Triceps, long head", "Triceps brachii, caput longum", "triceps", /^long head of triceps brachii$/],
  ["tri_lat", "Triceps, lateral head", "Triceps brachii, caput laterale", "triceps", /^lateral head of triceps brachii$/],
  ["tri_med", "Triceps, medial head", "Triceps brachii, caput mediale & anconeus", "triceps", /^(medial head of triceps brachii|anconeus)$/],
  ["brachiorad", "Brachioradialis", "Brachioradialis", "forearms", /^brachioradialis$/],
  ["fa_flex", "Forearm flexors", "Flexor carpi, flexor digitorum, palmaris longus, pronator teres", "forearms", /^(flexor carpi radialis|humeral head of flexor carpi ulnaris|ulnar head of flexor carpi ulnaris|palmaris longus|flexor digitorum superficialis.*|flexor digitorum profundus|flexor pollicis longus|humeral head of pronator teres|ulnar head of pronator teres|pronator quadratus)$/],
  ["fa_ext", "Forearm extensors", "Extensor carpi, extensor digitorum, supinator", "forearms", /^(extensor carpi radialis (longus|brevis)|extensor carpi ulnaris.*|extensor digitorum|extensor digiti minimi|extensor indicis|extensor pollicis (longus|brevis)|abductor pollicis longus|supinator)$/],
  ["trap_up", "Upper trapezius", "Trapezius, descending part & levator scapulae", "traps", /^(descending part of trapezius|levator scapulae)$/],
  ["trap_mid", "Middle trapezius", "Trapezius, transverse part", "traps", /^transverse part of trapezius$/],
  ["trap_low", "Lower trapezius", "Trapezius, ascending part", "traps", /^ascending part of trapezius$/],
  ["lats", "Latissimus dorsi", "Latissimus dorsi", "lats", /^latissimus dorsi$/],
  ["teres_maj", "Teres major", "Teres major", "lats", /^teres major$/],
  ["rhomb", "Rhomboids", "Rhomboid major & minor", "rhomboids", /^rhomboid (major|minor)$/],
  ["rect_abd", "Rectus abdominis", "Rectus abdominis", "abs", /^rectus abdominis$/],
  ["ext_obl", "External oblique", "Obliquus externus abdominis", "obliques", /^external oblique$/],
  ["int_obl", "Internal oblique", "Obliquus internus abdominis", "obliques", /^internal oblique$/],
  ["tva", "Transverse abdominis", "Transversus abdominis (deep)", "tva", /^transversus abdominis$/],
  ["erector", "Erector spinae", "Iliocostalis, longissimus, spinalis", "lowback", /^(iliocostalis (lumborum|thoracis)|longissimus thoracis|spinalis thoracis|spinalis)$/],
  ["multifidus", "Multifidus", "Multifidus & rotatores (deep)", "lowback", /^(multifidus (lumborum|thoracis)|rotatores)$/],
  ["ql", "Quadratus lumborum", "Quadratus lumborum (deep)", "lowback", /^quadratus lumborum$/],
  ["rect_fem", "Rectus femoris", "Quadriceps: rectus femoris", "quads", /^rectus femoris$/],
  ["vast_lat", "Vastus lateralis", "Quadriceps: vastus lateralis", "quads", /^vastus lateralis$/],
  ["vast_med", "Vastus medialis", "Quadriceps: vastus medialis", "quads", /^vastus medialis$/],
  ["vast_int", "Vastus intermedius", "Quadriceps: vastus intermedius (deep)", "quads", /^vastus intermedius$/],
  ["bf_long", "Biceps femoris, long head", "Hamstrings: biceps femoris, caput longum", "hams", /^long head of biceps femoris$/],
  ["bf_short", "Biceps femoris, short head", "Hamstrings: biceps femoris, caput breve", "hams", /^short head of biceps femoris$/],
  ["semiten", "Semitendinosus", "Hamstrings: semitendinosus", "hams", /^semitendinosus$/],
  ["semimem", "Semimembranosus", "Hamstrings: semimembranosus", "hams", /^semimembranosus$/],
  ["glute_max", "Gluteus maximus", "Gluteus maximus", "glutes", /^gluteus maximus$/],
  ["glute_med", "Gluteus medius", "Gluteus medius", "glutes", /^gluteus medius$/],
  ["glute_min", "Gluteus minimus & TFL", "Gluteus minimus, tensor fasciae latae", "glutes", /^(gluteus minimus|tensor fasciae latae)$/],
  ["add_magnus", "Adductor magnus", "Adductor magnus & minimus", "adductors", /^adductor (magnus|minimus)$/],
  ["add_long", "Adductor longus & brevis", "Adductor longus, brevis, pectineus", "adductors", /^(adductor (longus|brevis)|pectineus)$/],
  ["gracilis", "Gracilis", "Gracilis", "adductors", /^gracilis$/],
  ["psoas", "Iliopsoas", "Psoas major & iliacus", "hipflex", /^(psoas major|iliacus)$/],
  ["sartorius", "Sartorius", "Sartorius", "hipflex", /^sartorius$/],
  ["gastro_med", "Gastrocnemius, medial head", "Gastrocnemius, caput mediale", "calves", /^medial head of gastrocnemius$/],
  ["gastro_lat", "Gastrocnemius, lateral head", "Gastrocnemius, caput laterale", "calves", /^lateral head of gastrocnemius$/],
  ["soleus", "Soleus", "Soleus & plantaris", "calves", /^(soleus|plantaris)$/],
  ["tib_ant", "Tibialis anterior", "Tibialis anterior", "tibialis", /^tibialis anterior$/]
].map(([id, n, lat, g, re]) => ({ id, n, lat, g, re, unit: 1 }));
const UBY = {}; UNITS.forEach(u => (UBY[u.id] = u));
/* group token → its default units (used by keyword rules and Training's muscle groups) */
const GDEF = { chest: "pec_stern pec_clav pec_abd", delt_f: "delt_ant", delt_l: "delt_lat", delt_r: "delt_post", biceps: "bic_long bic_short brachialis",
  triceps: "tri_long tri_lat tri_med", forearms: "brachiorad fa_flex fa_ext", traps: "trap_up trap_mid trap_low", lats: "lats teres_maj", rhomboids: "rhomb",
  abs: "rect_abd", obliques: "ext_obl int_obl", tva: "tva", lowback: "erector multifidus", quads: "rect_fem vast_lat vast_med vast_int",
  hams: "bf_long bf_short semiten semimem", glutes: "glute_max glute_med", adductors: "add_long add_magnus gracilis", hipflex: "psoas", calves: "gastro_med gastro_lat soleus", tibialis: "tib_ant" };
const meshKey = name => String(name || "").toLowerCase().replace(/_/g, " ").replace(/\b(left|right)\b/g, "").replace(/\s+/g, " ").trim();
function unitOfMesh(name) { const k = meshKey(name); const u = UNITS.find(x => x.re.test(k)); return u ? u.id : null; }

/* ---------- exercises → individual muscles: [primary, secondary] ---------- */
const EX = {
  "Bench Press (Barbell or DB)": ["pec_stern pec_clav", "pec_abd delt_ant tri_lat tri_med tri_long serratus"],
  "Incline Bench Press": ["pec_clav delt_ant", "pec_stern tri_lat tri_med"],
  "Decline Bench Press": ["pec_abd pec_stern", "tri_lat tri_med delt_ant"],
  "Cable Chest Press (Bench DB Fly)": ["pec_stern", "pec_clav pec_abd delt_ant bic_short"],
  "Cable Chest Press (Lower Chest)": ["pec_abd pec_stern", "tri_lat tri_med"],
  "Cable Chest Fly (Upper Chest)": ["pec_clav", "delt_ant pec_stern bic_short"],
  "Triceps Bench Skull Extension": ["tri_long tri_lat tri_med", ""],
  "Dumbbell Seated Triceps Extension": ["tri_long", "tri_lat tri_med"],
  "Cable Pushdown": ["tri_lat tri_med", "tri_long"],
  "Low Pulley Overhead Tricep": ["tri_long", "tri_lat tri_med"],
  "Dumbbell Triceps Kickback": ["tri_lat tri_long", "tri_med delt_post"],
  "Small Bar Pushdown": ["tri_lat tri_med", "tri_long"],
  "Dumbbell Tricep Extension": ["tri_long", "tri_lat tri_med"],
  "Lat Pulldown (Front & Back)": ["lats teres_maj", "bic_long bic_short brachialis rhomb trap_low delt_post"],
  "Lat Pulldown Close Grip": ["lats", "teres_maj brachialis bic_long bic_short rhomb"],
  "Seated Cable Row": ["rhomb trap_mid lats", "delt_post teres_maj bic_long brachialis erector"],
  "Bent Over Rows": ["lats rhomb trap_mid", "delt_post teres_maj erector bic_long brachialis glute_max"],
  "Chest-Supported Row": ["rhomb trap_mid lats", "delt_post teres_maj brachialis"],
  "Straight-Arm Pulldown": ["lats teres_maj", "tri_long pec_abd"],
  "Back Extension": ["erector", "glute_max semiten semimem bf_long multifidus"],
  "45° Hyperextension Bench": ["erector", "glute_max semiten semimem bf_long multifidus"],
  "Conventional Deadlift": ["erector glute_max add_magnus", "semiten semimem bf_long vast_lat vast_med rect_fem trap_up fa_flex lats multifidus"],
  "Barbell Curls": ["bic_long bic_short", "brachialis brachiorad"],
  "Dumbbell Curls": ["bic_long bic_short", "brachialis brachiorad"],
  "Hammer Curls": ["brachialis brachiorad", "bic_long"],
  "Cable Machine Short Bar": ["bic_short bic_long", "brachialis"],
  "Concentration Curl": ["bic_short bic_long", "brachialis"],
  "Preacher Curl": ["bic_short brachialis", "bic_long"],
  "Shoulder Press": ["delt_ant", "delt_lat tri_lat tri_med tri_long trap_up serratus pec_clav"],
  "Dumbbell Shoulder Press": ["delt_ant", "delt_lat tri_lat tri_med trap_up serratus"],
  "Arnold Press (Dumbbell)": ["delt_ant delt_lat", "tri_lat tri_med trap_up"],
  "Seated Lateral Raise": ["delt_lat", "delt_ant trap_up"],
  "Face Pull": ["delt_post", "cuff trap_mid rhomb"],
  "Reverse Pec Deck (Rear Delt Fly)": ["delt_post", "trap_mid rhomb cuff"],
  "Dumbbell Shrug": ["trap_up", "fa_flex trap_mid"],
  "Wrist Curl": ["fa_flex", ""],
  "Barbell Back Squat": ["vast_lat vast_med vast_int rect_fem glute_max", "add_magnus erector soleus"],
  "Barbell Front Squat": ["vast_lat vast_med vast_int rect_fem", "glute_max erector rect_abd"],
  "Leg Press": ["vast_lat vast_med vast_int", "glute_max add_magnus rect_fem"],
  "Leg Extension": ["rect_fem vast_lat vast_med vast_int", ""],
  "Walking Lunges": ["glute_max vast_lat vast_med vast_int", "rect_fem add_magnus glute_med gastro_med soleus"],
  "Bulgarian Split Squat": ["glute_max vast_lat vast_med", "vast_int rect_fem add_magnus glute_med"],
  "Seated Leg Curl": ["semiten semimem bf_long bf_short", "gastro_med gastro_lat gracilis sartorius"],
  "Romanian Deadlift": ["semiten semimem bf_long glute_max", "erector add_magnus fa_flex"],
  "Hip Thrust": ["glute_max", "glute_med semiten bf_long add_magnus"],
  "Standing Calf Raise": ["gastro_med gastro_lat", "soleus"],
  "Seated Calf Raise": ["soleus", "gastro_med gastro_lat"],
  "Hanging Leg Raises": ["psoas rect_abd", "ext_obl rect_fem fa_flex"],
  "Cable Crunch": ["rect_abd", "ext_obl int_obl"],
  "Sit-ups": ["rect_abd psoas", "ext_obl rect_fem"],
  "Russian Twists": ["ext_obl int_obl", "rect_abd tva"],
  /* calisthenics habits */
  "Push-ups": ["pec_stern", "pec_clav delt_ant tri_lat tri_med serratus tva"],
  "Pull-ups": ["lats", "teres_maj bic_long bic_short brachialis rhomb trap_low fa_flex"],
  "Plank": ["tva rect_abd", "ext_obl int_obl delt_ant glute_max"],
  "Dips": ["tri_lat tri_med tri_long pec_abd", "delt_ant pec_stern"]
};
/* custom or renamed exercises: keyword rules, then Training's own muscle group */
const KW = [
  [/pull-?up|chin-?up/i, "lats", "biceps rhomboids forearms"], [/pulldown/i, "lats", "biceps rhomboids"], [/row/i, "lats rhomboids", "biceps delt_r traps"],
  [/deadlift|rdl/i, "hams glutes lowback", "forearms traps"], [/squat/i, "quads glutes", "adductors lowback"], [/lunge|split/i, "quads glutes", "adductors hams"],
  [/leg press/i, "quads", "glutes adductors"], [/leg ext/i, "quads", ""], [/leg curl|ham curl|nordic/i, "hams", "calves"], [/hip thrust|glute bridge|kickback.*glute/i, "glutes", "hams"],
  [/calf/i, "calves", ""], [/adduct/i, "adductors", ""], [/abduct/i, "glutes", ""], [/tibialis|toe raise/i, "tibialis", ""],
  [/rear delt|reverse fly|reverse flye|face pull|reverse pec/i, "delt_r", "rhomboids traps"],
  [/bench|chest press|push-?up|fly|flye|pec/i, "chest", "delt_f triceps"], [/dip/i, "triceps chest", "delt_f"],
  [/lateral raise|side raise|upright/i, "delt_l", "traps"],
  [/shoulder press|overhead press|ohp|military|arnold/i, "delt_f", "delt_l triceps"], [/front raise/i, "delt_f", ""],
  [/shrug/i, "traps", "forearms"], [/curl/i, "biceps", "forearms"], [/tricep|pushdown|skull|extension/i, "triceps", ""],
  [/wrist|grip|farmer/i, "forearms", "traps"], [/back ext|hyperext|good morning/i, "lowback", "glutes hams"],
  [/crunch|sit-?up|ab wheel|rollout/i, "abs", "obliques hipflex"], [/twist|oblique|woodchop|side bend/i, "obliques", "abs"], [/leg raise|knee raise/i, "hipflex abs", "obliques"],
  [/plank|hollow|dead ?bug|vacuum/i, "tva abs", "obliques"]
];
const GRP = { Chest: ["chest", "delt_f triceps"], Back: ["lats rhomboids", "biceps delt_r"], Shoulders: ["delt_f delt_l", "triceps"], "Rear delts": ["delt_r", "rhomboids"],
  Biceps: ["biceps", "forearms"], Triceps: ["triceps", ""], Forearms: ["forearms", ""], Traps: ["traps", ""], Quads: ["quads", "glutes"], Hamstrings: ["hams", "glutes"],
  Glutes: ["glutes", "hams"], Calves: ["calves", ""], Abs: ["abs", "obliques"] };
const sp = s => [...new Set((s ? s.split(" ").filter(Boolean) : []).flatMap(t => (UBY[t] ? [t] : GDEF[t] ? GDEF[t].split(" ") : [])))];
/* individual muscles an exercise trains: { p: primary unit ids, s: secondary unit ids } */
function musclesOf(name, F) {
  let m = EX[name];
  if (!m) { const k = KW.find(([re]) => re.test(name)); if (k) m = [k[1], k[2]]; }
  if (!m) { const g = F && F.exo && F.exo[name] && F.exo[name].m; if (g && GRP[g]) m = GRP[g]; }
  if (!m) return { p: [], s: [] };
  const p = sp(m[0]); return { p, s: sp(m[1]).filter(x => !p.includes(x)) };
}
/* the same, rolled up to the 21 groups */
function groupsOf(name, F) { const m = musclesOf(name, F), p = [...new Set(m.p.map(u => UBY[u].g))]; return { p, s: [...new Set(m.s.map(u => UBY[u].g))].filter(g => !p.includes(g)) }; }

/* ---------- sessions: Training workouts + calisthenics habits ---------- */
const at = (d, h) => { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd, h || 0, 0, 0).getTime(); };
function sessions(S, V, F, H, now) {
  const out = [], seen = S.bodyT || {}, today = isoOf(now);
  ((F && F.sessions) || []).forEach((x, k) => {
    if (!x || !x.date || !x.e) return;
    const key = "t:" + x.date + ":" + k;
    let t = seen[key] || (x.date === today ? null : at(x.date, 18));
    if (t == null) t = now;
    const ex = Object.keys(x.e).map(n => ({ n, sets: (x.e[n] || []).filter(s => Array.isArray(s) && (+s[1] > 0)).map(s => ({ w: +s[0] || 0, r: +s[1] })) })).filter(e => e.sets.length);
    if (ex.length) out.push({ key, d: x.date, t, name: x.n || "Workout", src: "Training", ex });
  });
  /* calisthenics habits (Push-ups … Dips): a completed day counts as a small session in the evening */
  H.forEach((h, i) => {
    if (!h.cal) return;
    (V.logs[i] || []).forEach(d => {
      const e = ((V.reps || {})[i] || {})[d] || {}, v = +e.v || 0;
      const n = h.u === "min" ? Math.max(1, Math.min(4, Math.round(v * 1.5) || 2)) : Math.max(1, Math.min(5, Math.round(v / (h.cal === "Push-ups" || h.cal === "Sit-ups" ? 15 : h.cal === "Dips" ? 8 : 5)) || 2));
      const key = "h:" + i + ":" + d, t = seen[key] || (d === today ? null : at(d, 21));
      out.push({ key, d, t: t == null ? now : t, name: h.n, src: "Evening quest", light: 0.6, ex: [{ n: h.cal, sets: Array.from({ length: n }, () => ({ w: 0, r: h.u === "min" ? 0 : Math.round(v / n) || 10 })) }] });
    });
  });
  return out.sort((a, b) => a.t - b.t);
}
function isoOf(ms) { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

/* load of one session per individual muscle, in "effective sets": primary 1.0 (shared when an exercise
   has several prime movers), secondary 0.5; heavy sets (≤5 reps) count a little more, very light (>20) less.
   Groups get the highest load of their muscles, so a bench press is ~4 sets of chest, not 4 × 3 parts. */
function sessionLoad(s, F) {
  const U = {}, uvol = {}, uprim = {}, info = [], k = s.light || 1;
  s.ex.forEach(e => {
    const m = musclesOf(e.n, F), share = Math.min(1, 1.25 / Math.max(1, m.p.length * 0.6));
    let eff = 0, kg = 0;
    e.sets.forEach(x => { eff += (x.r && x.r <= 5 ? 1.15 : x.r > 20 ? 0.8 : 1) * k; kg += (x.w || 0) * (x.r || 0); });
    m.p.forEach(id => { U[id] = (U[id] || 0) + eff * share; uvol[id] = (uvol[id] || 0) + kg; uprim[id] = 1; });
    m.s.forEach(id => { U[id] = (U[id] || 0) + eff * 0.5; uvol[id] = (uvol[id] || 0) + kg * 0.5; });
    info.push({ n: e.n, sets: e.sets.length, p: m.p, s: m.s, gp: [...new Set(m.p.map(u => UBY[u].g))], gs: [...new Set(m.s.map(u => UBY[u].g))] });
  });
  const L = {}, vol = {}, prim = {};
  Object.keys(U).forEach(id => { const g = UBY[id].g; L[g] = Math.max(L[g] || 0, U[id]); vol[g] = Math.max(vol[g] || 0, uvol[id]); if (uprim[id]) prim[g] = 1; });
  return { U, uvol, uprim, L, vol, prim, info };
}

/* ---------- recovery model (per individual muscle) ----------
   Fresh need = base × clamp(0.35 + 0.1·load, 0.4, 1.4) × 1.15 if untrained 10+ days.
   Leftover fatigue carries over partly (max of fresh and leftover, plus ¼ of the leftover for real sessions),
   capped at 1.6 × base. Soreness you report for a group after its last session scales what's left:
   none ×0.8, mild ×1, moderate ×1.15, very ×1.3. Groups show their slowest-recovering muscle. */
const SORE = [{ k: 0, n: "None", f: 0.8 }, { k: 1, n: "Mild", f: 1 }, { k: 2, n: "Moderate", f: 1.15 }, { k: 3, n: "Very sore", f: 1.3 }];
function blank(id) { return { id, last: null, end: 0, R: 0, L: 0, prim: 0, hits: [], early: [], left: 0, frac: 0, status: "none", sore: null, doms: null }; }
function finish(x, base, now) {
  const left = x.last ? Math.max(0, (x.end - now) / HR) : 0, frac = x.R ? left / x.R : 0;
  x.left = left; x.frac = frac;
  x.status = !x.last ? "none" : left <= 0 ? (now - x.end > 12 * 24 * HR ? "none" : "ready") : frac > 0.66 ? "red" : frac > 0.33 ? "orange" : "yellow";
  if (x.last) { const sinceH = (now - x.last.t) / HR, sc = x.last.L * (x.last.novel ? 1.6 : 1) * (x.last.prim ? 1 : 0.6); x.doms = sinceH > 96 ? null : sc >= 6 ? "Likely" : sc >= 3 ? "Possible" : "Unlikely"; }
}
function model(S, V, F, H, now) {
  const ses = sessions(S, V, F, H, now).filter(s => s.t <= now);
  ses.forEach(s => Object.assign(s, sessionLoad(s, F)));
  const su = {}; UNITS.forEach(u => (su[u.id] = blank(u.id)));
  ses.forEach(s => Object.keys(s.U).forEach(id => {
    const x = su[id], L = s.U[id], base = BY[UBY[id].g].base; if (L < 0.4) return;
    const novel = !x.last || s.t - x.last.t > 10 * 24 * HR, carry = Math.max(0, x.end - s.t) / HR;
    if (x.last && L >= 2 && carry > x.R * 0.33) x.early.push({ t: s.t, d: s.d, left: carry });
    const fresh = base * Math.max(0.4, Math.min(1.4, 0.35 + 0.1 * L)) * (novel ? 1.15 : 1);
    const R = Math.min(base * 1.6, Math.max(fresh, carry) + (L >= 2 ? carry * 0.25 : 0));
    x.last = { t: s.t, d: s.d, L, R, prim: !!s.uprim[id], name: s.name, novel };
    x.R = R; x.L = L; x.end = s.t + R * HR; x.prim = !!s.uprim[id];
    x.hits.push({ t: s.t, d: s.d, L, prim: !!s.uprim[id], vol: s.uvol[id] || 0 });
  }));
  /* soreness is reported per group and applies to its muscles trained before the report */
  const sore = {};
  MUS.forEach(m => { const fb = ((S.sore || {})[m.id] || []).filter(e => e.t <= now); sore[m.id] = fb.length ? fb[fb.length - 1] : null; });
  UNITS.forEach(u => {
    const x = su[u.id], f = sore[u.g];
    if (x.last && f && f.t >= x.last.t) { const k = SORE[f.lv].f; x.end = x.last.t + (x.end - x.last.t) * k; x.R *= k; x.sore = f.lv; }
    finish(x, BY[u.g].base, now);
  });
  /* groups: the slowest-recovering muscle decides; history from the most-loaded muscle per session */
  const st = {};
  MUS.forEach(m => {
    const us = UNITS.filter(u => u.g === m.id).map(u => su[u.id]), act = us.filter(x => x.last);
    const worst = act.slice().sort((a, b) => b.left - a.left || b.frac - a.frac || (b.last.t - a.last.t))[0];
    const g = worst ? Object.assign(blank(m.id), { last: worst.last, end: worst.end, R: worst.R, L: worst.L, prim: worst.prim }) : blank(m.id);
    g.early = [].concat(...us.map(x => x.early)).sort((a, b) => a.t - b.t).filter((e, i, a) => !i || a[i - 1].d !== e.d);
    g.units = us.map(x => x.id);
    const fb = sore[m.id]; g.sore = worst && fb && fb.t >= worst.last.t ? fb.lv : !worst && fb ? fb.lv : null;
    finish(g, m.base, now);
    if (worst) { g.status = worst.status; g.left = worst.left; g.frac = worst.frac; g.doms = worst.doms; }
    st[m.id] = g;
  });
  return { ses, st, su };
}

/* history for a window: days with work, effective sets, volume per group (and per muscle) */
function history(ses, now, days, units) {
  const from = days ? now - days * 24 * HR : -Infinity, out = {}, list = units ? UNITS : MUS;
  list.forEach(m => (out[m.id] = { days: new Set(), primDays: new Set(), sets: 0, vol: 0 }));
  ses.filter(s => s.t >= from && s.t <= now).forEach(s => {
    const L = units ? s.U : s.L, P = units ? s.uprim : s.prim, VV = units ? s.uvol : s.vol;
    Object.keys(L).forEach(id => { const o = out[id]; if (!o || L[id] < 0.4) return; o.days.add(s.d); if (P[id]) o.primDays.add(s.d); o.sets += L[id]; o.vol += VV[id] || 0; });
  });
  return out;
}

/* ---------- the plan: next workouts in Training's rotation ----------
   Training keeps its plan in its own data; if you never edited it, it uses this default (copied, read only). */
const DEF_PLAN = [
  { n: "Push A", ex: ["Bench Press (Barbell or DB)", "Incline Bench Press", "Shoulder Press", "Seated Lateral Raise", "Cable Pushdown", "Triceps Bench Skull Extension"] },
  { n: "Pull A", ex: ["Lat Pulldown (Front & Back)", "Seated Cable Row", "Face Pull", "Barbell Curls", "Hammer Curls", "Dumbbell Shrug"] },
  { n: "Legs A + Abs", ex: ["Barbell Back Squat", "Romanian Deadlift", "Leg Press", "Seated Leg Curl", "Standing Calf Raise", "Hanging Leg Raises", "Cable Crunch"] },
  { n: "Push B", ex: ["Dumbbell Shoulder Press", "Decline Bench Press", "Cable Chest Press (Bench DB Fly)", "Cable Chest Fly (Upper Chest)", "Arnold Press (Dumbbell)", "Low Pulley Overhead Tricep", "Dumbbell Seated Triceps Extension"] },
  { n: "Pull B", ex: ["Lat Pulldown Close Grip", "Bent Over Rows", "Reverse Pec Deck (Rear Delt Fly)", "Dumbbell Curls", "Cable Machine Short Bar", "Concentration Curl", "Back Extension"] },
  { n: "Legs B + Abs", ex: ["Barbell Front Squat", "Hip Thrust", "Leg Extension", "Seated Leg Curl", "Seated Calf Raise", "Sit-ups", "Russian Twists"] }
];
function planInfo(F) {
  const P = F && Array.isArray(F.plan) && F.plan.length ? F.plan : DEF_PLAN;
  if (!P.length) return null;
  let next = 0; const ss = (F && F.sessions) || [];
  for (let i = ss.length - 1; i >= 0; i--) if (ss[i] && ss[i].v === 2 && typeof ss[i].day === "number") { next = (ss[i].day + 1) % P.length; break; }
  if (F && typeof F.day === "number" && F.day >= 0 && F.day < P.length) next = F.day;
  return { P, next };
}
function dayMuscles(day, F) {
  const p = {}, s = {};
  (day.ex || []).forEach(n => { const m = groupsOf(n, F); m.p.forEach(id => (p[id] = 1)); m.s.forEach(id => { if (!p[id]) s[id] = 1; }); });
  Object.keys(p).forEach(id => delete s[id]);
  return { p: Object.keys(p), s: Object.keys(s) };
}

/* ---------- anatomy (original illustration, 200 × 460; right half drawn, left mirrored) ---------- */
const mir = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => +(200 - x).toFixed(1) + " " + y);
const SIL = "M100 8 C110 8 116 16 116 27 C116 36 113 43 108 47 L108 52 C112 56 120 58 130 60 C142 62 152 68 156 80 C159 92 158 104 158 114 C160 128 162 142 163 156 C166 170 170 190 172 210 C174 224 174 236 172 246 C170 256 166 260 162 256 C160 248 160 238 160 228 C155 210 149 194 146 178 C143 166 141 156 139 146 L137 132 C138 150 138 172 137 188 C142 200 146 214 148 232 C151 258 150 286 145 312 C143 322 141 330 141 340 C143 362 140 386 136 404 C138 414 142 422 139 428 L119 428 C117 420 119 412 121 404 C116 384 113 362 113 340 C113 330 111 322 110 316 C106 294 104 268 104 248 C104 238 102 232 100 230 Z";
/* [muscle id, path, fibre angle] */
const FRONT = [
  ["traps", "M108 50 C112 55 120 58 131 60 L114 62 C110 59 108 55 108 50 Z", 20],
  ["delt_l", "M138 61 C150 62 158 72 158 86 C158 98 152 106 147 110 C146 98 146 84 144 72 C143 66 141 63 138 61 Z", 80],
  ["delt_f", "M127 62 C136 60 143 64 145 72 C146 84 142 96 139 104 C134 94 129 84 124 74 C122 68 123 64 127 62 Z", 65],
  ["chest", "M101 66 C110 62 120 63 126 68 C132 76 138 88 139 100 C130 108 116 112 102 109 C101 96 101 80 101 66 Z", 165],
  ["triceps", "M152 106 C157 112 160 124 160 138 C160 148 158 154 156 158 C156 142 155 124 152 106 Z", 90],
  ["biceps", "M141 108 C147 106 153 114 155 126 C157 140 155 152 151 160 C146 152 142 140 141 128 C140 120 140 112 141 108 Z", 90],
  ["forearms", "M150 162 C157 160 164 168 167 184 C170 200 170 214 168 228 L161 230 C157 214 153 198 151 184 C150 176 149 168 150 162 Z", 80],
  ["forearms", "M147 166 C152 178 156 196 158 214 L161 230 C155 218 150 200 148 186 C146 178 146 172 147 166 Z", 75],
  ["abs", "M101 112 L117 112 C119 140 119 172 116 206 C110 212 104 214 101 214 Z", 90],
  ["obliques", "M118 113 C126 112 134 116 137 126 C139 146 139 166 135 184 C129 196 121 204 116 206 C120 172 120 140 118 113 Z", 130],
  ["hipflex", "M116 200 C124 198 132 204 135 214 C133 224 127 232 121 234 C118 224 117 212 116 200 Z", 70],
  ["hipflex", "M136 194 C141 200 143 212 141 228 L135 222 C136 212 136 202 136 194 Z", 85],
  ["adductors", "M104 228 C112 232 118 242 119 256 C117 270 113 280 109 290 C105 272 103 250 104 228 Z", 60],
  ["quads", "M137 222 C147 238 149 270 145 300 C141 312 135 318 131 320 C133 290 133 256 137 222 Z", 95],
  ["quads", "M122 234 C132 240 136 262 134 292 C132 304 128 312 124 316 C118 296 116 266 119 244 C120 238 121 236 122 234 Z", 90],
  ["quads", "M112 272 C117 286 123 304 125 318 C117 316 111 308 109 296 C108 286 109 278 112 272 Z", 70],
  ["calves", "M113 334 C111 348 111 364 115 380 C118 362 118 346 117 334 Z", 90],
  ["calves", "M136 334 C141 348 140 368 136 386 L132 380 C135 364 136 348 136 334 Z", 90],
  ["tibialis", "M125 332 C131 342 133 364 131 386 C129 396 127 402 125 406 C123 390 121 360 125 332 Z", 88]
];
const FRONT_DECO = "M101 132 L118 133 M101 152 L119 152 M101 172 L118 172 M101 192 L117 192 M134 102 L141 104 L136 108 M135 110 L142 112 L137 116 M136 118 L143 120 L138 124 M121 234 C114 254 110 276 112 300 M104 34 C106 40 108 46 110 52";
const TVA = "M103 150 C112 150 126 152 132 162 C132 178 124 194 112 204 L103 206 Z";
const BACK = [
  ["traps", "M100 40 L107 44 C110 52 120 57 134 61 C126 64 118 66 112 68 L100 70 Z", 25],
  ["traps", "M100 70 L112 68 C116 72 118 76 116 80 L100 84 Z", 0],
  ["traps", "M100 106 L110 98 C112 114 106 130 100 142 Z", 60],
  ["rhomboids", "M100 84 L116 80 C118 88 116 96 110 98 L100 106 Z", 150],
  ["delt_l", "M146 63 C154 68 159 78 158 92 L152 98 C152 86 151 74 146 63 Z", 80],
  ["delt_r", "M128 62 C140 61 150 67 154 78 C150 86 144 92 139 96 C136 86 132 74 126 68 Z", 110],
  ["lats", "M110 98 C120 96 132 96 140 104 C141 122 137 144 129 162 C121 174 111 182 101 188 L101 146 C106 128 108 112 110 98 Z", 120],
  ["lowback", "M101 146 L109 144 C112 162 112 182 110 200 L101 206 Z", 90],
  ["triceps", "M143 100 C152 100 158 110 158 124 C158 140 156 152 152 162 C146 156 142 142 141 128 C140 116 141 106 143 100 Z", 90],
  ["forearms", "M151 164 C159 164 165 176 167 192 C168 208 168 220 167 230 L160 230 C156 214 152 198 150 184 C150 176 150 170 151 164 Z", 80],
  ["glutes", "M118 190 C130 188 140 194 142 206 C136 200 128 196 118 194 Z", 20],
  ["glutes", "M101 196 C114 190 130 194 139 206 C144 220 140 236 130 242 C118 246 108 244 101 240 Z", 140],
  ["adductors", "M101 240 C106 252 108 268 106 290 C104 272 102 256 101 240 Z", 80],
  ["hams", "M121 248 C130 248 138 252 140 258 C140 282 136 302 131 318 C127 320 124 320 122 318 C122 296 121 270 121 248 Z", 92],
  ["hams", "M106 248 C112 246 118 246 120 248 C120 272 121 296 121 318 C116 320 112 318 110 314 C106 294 104 272 106 248 Z", 88],
  ["calves", "M110 332 C116 326 121 336 121 352 C121 366 117 374 113 378 C108 366 106 350 110 332 Z", 90],
  ["calves", "M122 332 C130 326 137 334 137 350 C137 364 133 372 127 376 C123 362 122 346 122 332 Z", 90],
  ["calves", "M113 380 C118 382 128 382 132 376 C132 390 128 400 124 405 L118 405 C116 396 114 388 113 380 Z", 90]
];
const BACK_DECO = "M100 44 L100 214 M114 70 C122 68 130 72 134 80 C130 88 122 92 116 90 C114 84 113 76 114 70 M118 405 L120 422 M100 196 L100 240";
const ANG = [0, 20, 25, 60, 65, 70, 75, 80, 85, 88, 90, 92, 95, 110, 120, 130, 140, 150, 165];

/* colour: fn(id) → { c: fill colour or null, o: opacity, glow } ; sel: selected id */
function figure(view, fn, sel, label) {
  const parts = view === "f" ? FRONT : BACK, deco = view === "f" ? FRONT_DECO : BACK_DECO, uid = "bd" + view + Math.random().toString(36).slice(2, 7);
  const pat = ANG.map(a => `<pattern id="${uid}a${a}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(${a})"><line x1="0" y1="0" x2="0" y2="2.4" stroke="#000" stroke-opacity=".28" stroke-width=".7"/></pattern>`).join("");
  const draw = ([id, d, a], m) => {
    const p = m ? mir(d) : d, k = fn(id) || {}, on = sel === id;
    const fill = k.c || "url(#" + uid + "mu)";
    return `<g class="bm ${k.c ? "lit" : ""} ${on ? "sel" : ""}" data-m="${id}" style="${k.c ? `--mc:${k.c}` : ""}"><path d="${p}" fill="${fill}" fill-opacity="${k.o == null ? 1 : k.o}"/><path d="${p}" fill="url(#${uid}a${a})"/><path class="bo" d="${p}" fill="none"/></g>`;
  };
  const tva = view === "f" ? (() => { const k = fn("tva") || {}; return [TVA, mir(TVA)].map(d => `<g class="bm deep ${k.c ? "lit" : ""} ${sel === "tva" ? "sel" : ""}" data-m="tva" style="${k.c ? `--mc:${k.c}` : ""}"><path d="${d}" fill="${k.c || "none"}" fill-opacity="${k.c ? 0.55 : 0}" stroke-dasharray="2 2"/></g>`).join(""); })() : "";
  return `<svg class="bfig" viewBox="0 0 200 440" role="img" aria-label="${label}">
  <defs>${pat}<linearGradient id="${uid}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2140"/><stop offset="1" stop-color="#0d1124"/></linearGradient>
  <linearGradient id="${uid}mu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a2c3c"/><stop offset="1" stop-color="#2c1a28"/></linearGradient>
  <radialGradient id="${uid}fl" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#4cb3ff" stop-opacity=".18"/><stop offset="1" stop-color="#4cb3ff" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="100" cy="230" rx="96" ry="210" fill="url(#${uid}fl)"/>
  <ellipse cx="100" cy="432" rx="46" ry="5" fill="#000" opacity=".45"/>
  <path d="${SIL}" fill="url(#${uid}sk)" stroke="#2c3560" stroke-width=".8"/><path d="${mir(SIL)}" fill="url(#${uid}sk)" stroke="#2c3560" stroke-width=".8"/>
  ${view === "f" ? `<ellipse cx="100" cy="27" rx="13" ry="17" fill="#141a33"/>` : `<path d="M88 22 C88 10 112 10 112 22 C112 34 106 42 100 42 C94 42 88 34 88 22 Z" fill="#141a33"/>`}
  ${parts.map(p => draw(p, 0) + draw(p, 1)).join("")}${tva}
  <path d="${deco} ${mir(deco)}" fill="none" stroke="#05070f" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>
  ${view === "f" ? `<ellipse cx="124" cy="325" rx="5" ry="6" fill="#1b2140" stroke="#2c3560" stroke-width=".5"/><ellipse cx="76" cy="325" rx="5" ry="6" fill="#1b2140" stroke="#2c3560" stroke-width=".5"/>` : ""}
  </svg>`;
}

/* remember when a workout from today was first seen, so its recovery clock starts then (stored once, never moved) */
function stamp(S, V, F, H, now) {
  const today = isoOf(now); let changed = false; S.bodyT = S.bodyT || {};
  ((F && F.sessions) || []).forEach((x, k) => { const key = "t:" + (x && x.date) + ":" + k; if (x && x.date === today && !S.bodyT[key]) { S.bodyT[key] = now; changed = true; } });
  H.forEach((h, i) => { if (h.cal && (V.logs[i] || []).includes(today)) { const key = "h:" + i + ":" + today; if (!S.bodyT[key]) { S.bodyT[key] = now; changed = true; } } });
  return changed;
}
G.BODY = { stamp, DEF_PLAN, UNITS, UBY, GDEF, groupsOf, unitOfMesh, meshKey, MUS, BY, EX, SORE, PUSH, PULL, UPPER, LOWER, FRONTCH, BACKCH, musclesOf, sessions, sessionLoad, model, history, planInfo, dayMuscles, figure, isoOf, HR };
if (typeof module !== "undefined" && module.exports) module.exports = G.BODY;
})(typeof window !== "undefined" ? window : globalThis);
