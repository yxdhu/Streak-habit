/* Varenthal monster art: original SVG portraits, drawn in code.
   Each monster has a body form (titan, colossus, siren, shade, beast, worm, weaver, cyclops,
   gorgon, serpent, maw, mirror, masks, boar), its own hue, eye colour and backdrop.
   Evolution adds power: brighter rim light, more spikes or heads, an aura, and finally a crown.
   Defeated monsters are greyed and slashed; undiscovered ones are silhouettes. Nothing is copied artwork. */
(function (G) {
"use strict";
const RANK_COL = { E: "#8da0c9", D: "#4cb3ff", C: "#5fe3d6", B: "#a98bff", A: "#f2c46d", S: "#ff6f91", Boss: "#ff8a5c" };
let UID = 0;
const f1 = n => Math.round(n * 10) / 10;

/* a tapering tube along a cubic curve (necks, tails, tentacles, serpents) */
function tube(p0, c1, c2, p3, w0, w1, n) {
  n = n || 22; const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
    const dx = 3 * u * u * (c1[0] - p0[0]) + 6 * u * t * (c2[0] - c1[0]) + 3 * t * t * (p3[0] - c2[0]);
    const dy = 3 * u * u * (c1[1] - p0[1]) + 6 * u * t * (c2[1] - c1[1]) + 3 * t * t * (p3[1] - c2[1]);
    const l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2, nx = -dy / l * w, ny = dx / l * w;
    L.push(f1(x + nx) + " " + f1(y + ny)); R.unshift(f1(x - nx) + " " + f1(y - ny));
  }
  return "M" + L.join(" L") + " L" + R.join(" L") + "Z";
}
const mirrorX = d => d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (m, x, y) => f1(100 - x) + " " + y);

/* ---------- body forms (100 x 100) ---------- */
function F(P) {
  const B = d => `<path d="${d}" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".8" stroke-opacity="${0.45 + P.st * 0.12}" stroke-linejoin="round"/>`;
  const K = (d, o) => `<path d="${d}" fill="${P.k}" ${o || ""}/>`;
  const Ln = (d, w, col, op) => `<path d="${d}" fill="none" stroke="${col || P.hl}" stroke-width="${w || 0.8}" stroke-linecap="round" stroke-opacity="${op || 0.7}"/>`;
  const Tooth = (x, y, w, h, rot) => `<path d="M${f1(x - w / 2)} ${y}L${x} ${f1(y + h)}L${f1(x + w / 2)} ${y}Z" fill="#e9e1cf" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
  const E = (x, y, r, sh) => P.eyes.push([x, y, r, sh || 0]);
  return { B, K, Ln, Tooth, E };
}
const FORMS = {
  titan(P) {
    const { B, K, Ln, Tooth, E } = F(P), st = P.st, m = P.mod;
    let s = "";
    if (m === "storm") s += [0, 1, 2].map(k => `<path d="${tube([50, 70], [20 - k * 8, 60 - k * 6], [6 - k * 4, 40], [-6, 30 - k * 12], 14 - k * 3, 2)}" fill="${P.c}" opacity="${0.08 + k * 0.03}"/>`).join("") + `<path d="${mirrorX(tube([50, 70], [20, 60], [6, 40], [-6, 30], 14, 2))}" fill="${P.c}" opacity=".1"/>`;
    s += B("M-4 100L-4 80C3 67 16 59 30 56C35 55 38 51 39 47L61 47C62 51 65 55 70 56C84 59 97 67 104 80L104 100Z");
    s += Ln("M50 62L50 100M33 66C40 73 46 72 50 67C54 72 60 73 67 66M38 82C44 86 56 86 62 82", 1, P.k, 0.9);
    if (m === "storm") s += `<path d="M47 64L53 72L48 74L55 86" stroke="${P.e}" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M28 92C34 88 38 92 44 89" stroke="${P.c}" stroke-width="1" fill="none" opacity=".5"/>`;
    const horn = st >= 1 || m === "storm" ? 1 : 0.7;
    s += B(`M40 27C${f1(32 - 6 * horn)} 24 ${f1(24 - 6 * horn)} 15 ${f1(25 - 4 * horn)} ${f1(5 - 6 * horn)}C29 13 35 18 44 22Z`) + B(mirrorX(`M40 27C${f1(32 - 6 * horn)} 24 ${f1(24 - 6 * horn)} 15 ${f1(25 - 4 * horn)} ${f1(5 - 6 * horn)}C29 13 35 18 44 22Z`));
    if (st >= 2) s += B("M43 22C41 14 44 8 48 4C47 11 48 16 50 20C52 16 53 11 52 4C56 8 59 14 57 22Z");
    s += B("M37 47C34 37 37 22 50 20C63 22 66 37 63 47C60 55 40 55 37 47Z");
    s += K("M37 32C43 36 47 36 50 33C53 36 57 36 63 32L63 36C57 39 43 39 37 36Z");
    s += K("M42 45C45 49 55 49 58 45C55 47 45 47 42 45Z") + [44, 47, 50, 53, 56].map(x => Tooth(x, 45.6, 2.2, 2.4)).join("");
    if (m === "stone") s += Ln("M40 26L44 30L42 34M60 40L56 43M30 62L36 70L33 76M70 64L66 72M56 76L60 84", 0.7, P.k, 1);
    if (m === "wax") s += [[40, 50, 9], [45, 52, 13], [57, 51, 10], [62, 49, 7], [30, 58, 12], [72, 59, 9]].map(([x, y, l]) => `<path d="M${x - 1.3} ${y}C${x - 1.3} ${y + l * 0.6} ${x - 1.8} ${y + l} ${x} ${y + l}C${x + 1.8} ${y + l} ${x + 1.3} ${y + l * 0.6} ${x + 1.3} ${y}Z" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".5" stroke-opacity=".5"/>`).join("");
    E(44, 35.3, 1.9, 1); E(56, 35.3, 1.9, 1);
    return s;
  },
  colossus(P) {
    const { B, K, Ln, E } = F(P), st = P.st, m = P.mod;
    let s = "";
    if (m === "point") s += B("M72 62L86 46L94 14L99 15L92 50L78 68Z") + B("M92 16L94 4L101 5L99 17Z");
    s += B("M-4 100L-2 74L16 63L36 58L64 58L84 63L102 74L104 100Z");
    s += B("M32 61L68 61L64 88L50 96L36 88Z");
    s += Ln("M37 67L63 67M39 75L61 75M42 83L58 83", 0.9, P.k, 0.9);
    s += [36, 42, 58, 64].map(x => `<circle cx="${x}" cy="63.5" r=".8" fill="${P.c}" opacity=".6"/>`).join("");
    const pd = `M2 74C4 62 16 56 30 59L32 72C22 70 12 72 2 80Z`;
    s += B(pd) + B(mirrorX(pd));
    const sp = [[8, 66], [16, 61], [24, 59]].slice(0, 2 + Math.min(1, st));
    s += sp.map(([x, y]) => B(`M${x - 2.5} ${y + 2}L${x - 1} ${y - 7 - st * 2}L${x + 2.5} ${y + 1}Z`) + B(mirrorX(`M${x - 2.5} ${y + 2}L${x - 1} ${y - 7 - st * 2}L${x + 2.5} ${y + 1}Z`))).join("");
    if (m === "hollow") s += `<path d="M44 69L56 69L54 86L46 86Z" fill="#000"/><ellipse cx="50" cy="80" rx="${3 + st}" ry="${2.4 + st}" fill="${P.e}" opacity="${0.3 + st * 0.15}"/>`;
    s += Ln("M24 76L22 90M76 76L79 92M40 90L44 98", 0.7, "hsl(150 45% 45%)", 0.35);
    s += B(`M50 21C42 ${f1(8 - st * 2)} 58 ${f1(-2 - st * 2)} 76 6C64 6 56 12 54 22Z`);
    s += B("M38 58L36 35C36 26 42 20 50 20C58 20 64 26 64 35L62 58L56 58L56 46L44 46L44 58Z");
    s += `<path d="M42 30L58 30L56 46L44 46Z" fill="#000"/><path d="M48.6 30L51.4 30L51 46L49 46Z" fill="url(#${P.id}b)"/>`;
    s += Ln("M38 40L44 41M62 40L56 41M40 50L44 50M60 50L56 50", 0.8, P.k, 1);
    if (st >= 1) s += Ln("M20 64L26 76L22 86M80 64L74 78M58 90L54 98M44 24L46 29", 0.9, P.e, 0.5 + st * 0.12);
    if (m === "point") s += Ln("M8 92C20 88 28 94 40 90M60 94C72 90 82 95 96 91", 0.8, P.c, 0.4);
    E(45.5, 36, 1.5, 1); E(54.5, 36, 1.5, 1);
    return s;
  },
  siren(P) {
    const { B, K, Ln, E } = F(P), st = P.st, m = P.mod, sp = 1 + st * 0.08;
    let s = "";
    const wing = `M47 46C${f1(36 - 4 * sp)} 30 ${f1(18 - 6 * sp)} 22 ${f1(-2 - 2 * sp)} 24C6 30 10 34 12 38C3 39 -1 46 -2 52C8 50 14 52 18 55C10 59 8 66 8 74C17 66 26 62 34 63C30 68 30 74 32 80C38 72 42 66 46 60Z`;
    s += B(wing) + B(mirrorX(wing));
    const ribs = [0, 1, 2, 3].map(k => `M${36 - k * 4} ${36 + k * 7}L${16 - k * 3} ${30 + k * 9}`).join("");
    s += Ln(ribs + mirrorX(ribs), 0.6, P.k, 0.9);
    if (m === "harpy") s += Ln("M14 70L10 82M20 66L18 80M80 66L82 80M86 70L90 82", 1, P.c, 0.4);
    s += B("M44 44C41 58 40 74 37 100L63 100C60 74 59 58 56 44Z");
    if (m === "ember") s += `<path d="M45 56C47 54 53 54 55 56M44 62C47 60 53 60 56 62M44 68C47 66 53 66 56 68" stroke="${P.e}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".9"/><ellipse cx="50" cy="63" rx="3" ry="6" fill="${P.e}" opacity=".35"/>`;
    s += B("M44 48C38 54 33 62 31 72L27 82M56 48C62 54 67 62 69 72L73 82") + `<path d="M31 72L27 82M69 72L73 82" stroke="url(#${P.id}b)" stroke-width="3.4" stroke-linecap="round"/>`;
    s += Ln("M27 82L23 88M27 82L27 89M27 82L30 88M73 82L77 88M73 82L73 89M73 82L70 88", 1.1, "#d9d2c0", 0.9);
    const hair = [[-12, 26], [-8, 34], [12, 26], [9, 35], [-4, 42], [4, 42]];
    s += hair.map(([dx, dy], k) => `<path d="${tube([50 + dx * 0.25, 22], [50 + dx * 0.8, 20 + dy * 0.3], [50 + dx * 1.4, 22 + dy * 0.7], [50 + dx * 1.9, 18 + dy], 5, 0.6)}" fill="url(#${P.id}b)" opacity="${m === "ember" ? 0.7 : 0.9}"/>`).join("");
    s += B("M43.5 26C43 17 57 17 56.5 26C57.5 34 54.5 41 50 42C45.5 41 42.5 34 43.5 26Z");
    s += K("M45 27.5C46 26 48.5 26 49 28.5C48 30 46 30 45 27.5ZM55 27.5C54 26 51.5 26 51 28.5C52 30 54 30 55 27.5Z");
    s += K("M47.6 35.5C48.6 34.6 51.4 34.6 52.4 35.5C52 38.6 48 38.6 47.6 35.5Z");
    if (m === "ember") s += `<circle cx="50" cy="40" r="0.9" fill="${P.e}"/><circle cx="51.5" cy="44" r="0.6" fill="${P.e}" opacity=".7"/>`;
    if (m === "harpy" || st >= 1) s += B("M45 21L40 12L46 18Z") + B(mirrorX("M45 21L40 12L46 18Z"));
    E(47, 28, 1.2); E(53, 28, 1.2);
    return s;
  },
  shade(P) {
    const { B, K, Ln, E } = F(P), st = P.st, m = P.mod;
    let s = "";
    if (m === "lotus") s += [[50, 12, 0], [40, 15, -30], [60, 15, 30], [33, 21, -55], [67, 21, 55]].map(([x, y, r]) => `<path d="M${x} ${y + 6}C${x - 4} ${y + 2} ${x - 3} ${y - 4} ${x} ${y - 7}C${x + 3} ${y - 4} ${x + 4} ${y + 2} ${x} ${y + 6}Z" fill="${P.e}" opacity=".85" transform="rotate(${r} ${x} ${y + 6})"/>`).join("");
    s += B("M50 12C33 12 28 26 28 40C26 56 17 76 6 100L94 100C83 76 74 56 72 40C72 26 67 12 50 12Z");
    s += Ln("M40 52C38 66 34 82 28 100M60 52C62 66 66 82 72 100M50 56L50 100", 0.8, P.k, 0.8);
    const arm = tube([31, 50], [22, 56], [17, 64], [12, 76], 6, 2.4);
    s += B(arm) + B(mirrorX(arm));
    s += Ln("M12 76L7 83M12 76L10 85M12 76L14 85M88 76L93 83M88 76L90 85M88 76L86 85", 1, "#d8dcea", 0.85);
    s += `<path d="M50 20C40 20 36 30 37 40C38 49 44 53 50 53C56 53 62 49 63 40C64 30 60 20 50 20Z" fill="#000"/>`;
    s += `<ellipse cx="50" cy="40" rx="9" ry="10" fill="url(#${P.id}v)"/>`;
    if (m === "water") s += [84, 89, 94].map((y, k) => `<path d="M${10 + k * 6} ${y}C30 ${y - 2} 70 ${y - 2} ${90 - k * 6} ${y}" stroke="${P.c}" stroke-width=".7" fill="none" opacity="${0.5 - k * 0.12}"/>`).join("");
    if (m === "eyes") {
      const pts = [[38, 62, 1.3], [61, 60, 1.4], [44, 72, 1.1], [56, 74, 1.2], [34, 80, 1], [66, 82, 1.1], [50, 86, 1.2], [42, 92, 1], [58, 94, 1], [24, 92, .9], [76, 92, .9], [20, 70, .8], [80, 70, .8], [50, 64, 1]];
      pts.slice(0, 8 + st * 2).forEach(([x, y, r]) => E(x, y, r, 1));
    }
    if (st >= 1 && m !== "lotus") s += B("M38 18L33 6L42 15Z") + B(mirrorX("M38 18L33 6L42 15Z"));
    E(45.5, 39, 1.6); E(54.5, 39, 1.6);
    return s;
  },
  beast(P) {
    const { B, K, Ln, Tooth, E } = F(P), st = P.st;
    let s = "";
    const sp = 4 + st * 2;
    for (let k = 0; k < sp; k++) { const a = Math.PI * (0.95 + (k / (sp - 1)) * 1.1), x = 50 + Math.cos(a) * 34, y = 52 + Math.sin(a) * 36;
      s += B(`M${f1(50 + Math.cos(a - 0.12) * 24)} ${f1(52 + Math.sin(a - 0.12) * 26)}L${f1(x)} ${f1(y)}L${f1(50 + Math.cos(a + 0.12) * 24)} ${f1(52 + Math.sin(a + 0.12) * 26)}Z`); }
    s += B("M-4 100C4 84 18 76 30 72L70 72C82 76 96 84 104 100Z");
    s += B("M24 24L19 3L35 18Z") + B(mirrorX("M24 24L19 3L35 18Z"));
    s += B("M50 17L64 25L77 20L76 40C81 52 71 68 61 76L50 90L39 76C29 68 19 52 24 40L23 20L36 25Z");
    s += K("M27 37L42 44L41 47L28 41Z") + K(mirrorX("M27 37L42 44L41 47L28 41Z"));
    s += Ln("M66 28L72 36M68 30L64 40M30 55L34 62", 0.8, P.k, 0.9);
    s += B("M42 55L58 55L57 70L50 76L43 70Z");
    s += K("M46.5 57.5C48 56 52 56 53.5 57.5C52.5 60 47.5 60 46.5 57.5Z");
    s += K("M38 70C42 74 46 75 50 75C54 75 58 74 62 70L58 86L50 93L42 86Z");
    s += Tooth(41, 71, 2.6, 7, -10) + Tooth(59, 71, 2.6, 7, 10) + [45, 48, 52, 55].map(x => Tooth(x, 74, 1.8, 2.6)).join("");
    s += `<path d="M44 87L46 80L48 87ZM52 87L54 80L56 87Z" fill="#e9e1cf" transform="rotate(180 50 84)"/>`;
    E(37, 44.5, 1.7, 1); E(63, 44.5, 1.7, 1);
    return s;
  },
  worm(P) {
    const { B, K, Tooth, E } = F(P), st = P.st;
    let s = "";
    const seg = [[8, 104, 14], [16, 92, 15], [24, 82, 16], [32, 72, 17], [42, 62, 18]];
    s += seg.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.86)}" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".7" stroke-opacity=".45"/>`).join("");
    if (st >= 1) s += seg.map(([x, y, r]) => B(`M${x - 3} ${f1(y - r * 0.8)}L${x} ${f1(y - r * 0.8 - 4 - st * 1.5)}L${x + 3} ${f1(y - r * 0.8)}Z`)).join("");
    s += `<circle cx="54" cy="38" r="25" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".9" stroke-opacity=".6"/>`;
    s += `<circle cx="54" cy="38" r="17.5" fill="${P.k}"/><circle cx="54" cy="38" r="11" fill="#000"/><circle cx="54" cy="38" r="6" fill="url(#${P.id}v)"/>`;
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, x = 54 + Math.cos(a) * 17.5, y = 38 + Math.sin(a) * 17.5; s += Tooth(f1(x), f1(y), 3.6, 5.5, f1(a * 180 / Math.PI + 90)); }
    for (let k = 0; k < 11; k++) { const a = (k / 11) * Math.PI * 2 + 0.3, x = 54 + Math.cos(a) * 11, y = 38 + Math.sin(a) * 11; s += Tooth(f1(x), f1(y), 2.4, 3.6, f1(a * 180 / Math.PI + 90)); }
    s += `<path d="M30 30C33 22 40 16 46 14" stroke="${P.hl}" stroke-width="1" fill="none" opacity=".6"/>`;
    if (st >= 2) { E(36, 22, 1.2); E(72, 20, 1.2); }
    if (st >= 3) E(78, 34, 1.1);
    return s;
  },
  weaver(P) {
    const { B, K, E } = F(P), st = P.st;
    let s = "";
    const legs = [[38, 42, 16, 24, 2, 4], [37, 46, 10, 40, -2, 32], [38, 50, 12, 62, -2, 74], [40, 54, 20, 78, 10, 100]];
    legs.forEach(([x0, y0, x1, y1, x2, y2]) => {
      const L = `<path d="M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}" fill="none" stroke="url(#${P.id}b)" stroke-width="5.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x0} ${y0}L${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${P.c}" stroke-width=".5" stroke-opacity=".5"/>`;
      s += L + mirrorX(L);
    });
    s += `<ellipse cx="50" cy="70" rx="${23 + st}" ry="${19 + st}" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".8" stroke-opacity=".55"/>`;
    s += `<path d="M50 56L45 64L50 70L55 64ZM50 74L46 80L50 86L54 80Z" fill="${P.e}" opacity=".55"/>`;
    s += `<ellipse cx="50" cy="45" rx="14" ry="12" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".8" stroke-opacity=".6"/>`;
    s += B("M44 54C42 58 42 62 45 64C45 60 46 57 47 55Z") + B(mirrorX("M44 54C42 58 42 62 45 64C45 60 46 57 47 55Z"));
    [[46, 41, 1.6], [54, 41, 1.6], [42.5, 44, 1.1], [57.5, 44, 1.1], [48, 37.5, 1], [52, 37.5, 1], [44.5, 48, .9], [55.5, 48, .9]].forEach(([x, y, r]) => E(x, y, r));
    return s;
  },
  cyclops(P) {
    const { B, K, Ln, Tooth, E } = F(P), st = P.st;
    let s = "";
    s += B("M-4 100C-2 90 6 84 18 80L82 80C94 84 102 90 104 100Z");
    s += B(`M46 18L50 ${6 - st * 2}L54 18Z`) + (st >= 2 ? B("M36 24L30 12L40 21Z") + B(mirrorX("M36 24L30 12L40 21Z")) : "");
    s += B("M18 100C13 72 15 42 29 26C39 15 61 15 71 26C85 42 87 72 82 100Z");
    s += B("M16 50C10 48 8 54 10 60C12 64 16 64 18 62Z") + B(mirrorX("M16 50C10 48 8 54 10 60C12 64 16 64 18 62Z"));
    s += `<ellipse cx="50" cy="46" rx="14" ry="11" fill="#d8d0bf"/><circle cx="50" cy="46" r="8.5" fill="url(#${P.id}i)"/><ellipse cx="50" cy="46" rx="1.8" ry="7" fill="#000"/><circle cx="47" cy="43" r="1.6" fill="#fff" opacity=".8"/>`;
    s += `<ellipse cx="50" cy="46" rx="14" ry="11" fill="none" stroke="${P.k}" stroke-width="2.4"/>`;
    s += K("M30 36C38 30 46 31 50 35C54 31 62 30 70 36L70 41C62 36 56 37 50 40C44 37 38 36 30 41Z");
    s += Ln("M44 60C47 62 53 62 56 60M32 56L36 66M68 56L64 66", 0.8, P.k, 0.9);
    s += `<path d="M30 72C40 82 60 82 70 72C64 88 36 88 30 72Z" fill="#000" stroke="${P.c}" stroke-width=".6" stroke-opacity=".5"/><ellipse cx="50" cy="80" rx="12" ry="3" fill="url(#${P.id}v)"/>` + [38, 42, 46, 50, 54, 58, 62].map(x => Tooth(x, 76 + Math.abs(x - 50) * -0.12, 2.6, 3.4)).join("");
    s += `<path d="M34 76C30 72 29 66 31 60C33 66 36 70 38 74Z" fill="#e9e1cf"/><path d="${mirrorX("M34 76C30 72 29 66 31 60C33 66 36 70 38 74Z")}" fill="#e9e1cf"/>`;
    P.glow = [50, 46, 15];
    return s;
  },
  gorgon(P) {
    const { B, K, Tooth, E } = F(P), st = P.st;
    let s = "";
    const n = 8 + st * 2;
    for (let k = 0; k < n; k++) {
      const a = Math.PI * (1.08 + (k / (n - 1)) * 0.84), r = 26 + (k % 3) * 6, bx = 50 + Math.cos(a) * r, by = 40 + Math.sin(a) * r;
      const d = tube([50 + Math.cos(a) * 10, 42 + Math.sin(a) * 8], [50 + Math.cos(a - 0.4) * r * 0.55, 40 + Math.sin(a - 0.4) * r * 0.55], [50 + Math.cos(a + 0.35) * r * 0.85, 40 + Math.sin(a + 0.35) * r * 0.85], [bx, by], 5, 2.4);
      s += `<path d="${d}" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".5" stroke-opacity=".5"/>`;
      s += `<ellipse cx="${f1(bx)}" cy="${f1(by)}" rx="3.2" ry="2.2" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".5" stroke-opacity=".6" transform="rotate(${f1(a * 180 / Math.PI)} ${f1(bx)} ${f1(by)})"/><circle cx="${f1(bx + Math.cos(a) * 0.8)}" cy="${f1(by + Math.sin(a) * 0.8 - 0.6)}" r=".7" fill="${P.e}"/>`;
    }
    s += B("M40 72C38 80 28 84 14 90L8 100L92 100L86 90C72 84 62 80 60 72Z");
    s += B("M50 33C39 33 35 44 36 54C37 66 43 74 50 76C57 74 63 66 64 54C65 44 61 33 50 33Z");
    s += K("M40 47C44 50 47 50 49 48L49 51C46 52 42 51 40 49ZM60 47C56 50 53 50 51 48L51 51C54 52 58 51 60 49Z");
    s += K("M44 65C47 68 53 68 56 65C54 70 46 70 44 65Z") + Tooth(46.5, 65.8, 1.4, 3.2) + Tooth(53.5, 65.8, 1.4, 3.2);
    s += `<path d="M48 58L50 60L52 58" stroke="${P.k}" fill="none" stroke-width=".9"/>`;
    E(45, 52.2, 1.7); E(55, 52.2, 1.7);
    return s;
  },
  serpent(P) {
    const { B, K, Tooth, E } = F(P), st = P.st, hydra = P.mod === "hydra";
    let s = "";
    const heads = hydra ? [3, 3, 5, 7][st] : st >= 2 ? 2 : 1;
    const spots = hydra ? [[50, 14], [24, 26], [76, 26], [10, 46], [90, 46], [36, 8], [64, 8]] : [[52, 26], [20, 30]];
    s += B(tube([-6, 108], [8, 80], [0, 70], [-8, 56], 22, 14)) + B(tube([106, 108], [92, 84], [104, 72], [110, 62], 20, 12));
    for (let k = heads - 1; k >= 0; k--) {
      const [hx, hy] = spots[k], bx = 50 + (hx - 50) * 0.3;
      s += B(tube([bx, 110], [bx + (hx - 50) * 0.2, 80], [hx - (hx - 50) * 0.4 + (k % 2 ? 8 : -8), hy + 34], [hx, hy + 9], hydra ? 18 : 34, hydra ? 8 : 15));
      const sc = hydra ? 0.85 : k ? 1.1 : 1.55, H = d => `<g transform="translate(${hx} ${hy}) scale(${sc})">${d}</g>`;
      s += H(`<path d="M-9 4C-11 -4 -6 -11 0 -11C6 -11 11 -4 9 4L5 11L-5 11Z" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".8" stroke-opacity=".6"/>
        <path d="M-6 -6L-4 -3L-9 -5ZM6 -6L4 -3L9 -5Z" fill="${P.k}"/>
        <path d="M-5 7L-6 15L-3 9ZM5 7L6 15L3 9Z" fill="#e9e1cf"/><path d="M-4 8C-2 10 2 10 4 8L3 11L-3 11Z" fill="#000"/>
        <path d="M-7 -9L-12 -16L-5 -11ZM7 -9L12 -16L5 -11Z" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".5" stroke-opacity=".5"/>`);
      E(f1(hx - 3.6 * sc), f1(hy - 3.4 * sc), 1.2 * sc, 1); E(f1(hx + 3.6 * sc), f1(hy - 3.4 * sc), 1.2 * sc, 1);
    }
    const scales = [];
    for (let y = 70; y < 100; y += 6) for (let x = 38 + (y % 12 ? 3 : 0); x < 62; x += 6) scales.push(`M${x - 2.5} ${y}C${x - 2.5} ${y + 3} ${x + 2.5} ${y + 3} ${x + 2.5} ${y}`);
    if (!hydra) s += `<path d="${scales.join("")}" fill="none" stroke="${P.k}" stroke-width=".7" opacity=".8"/>`;
    if (hydra) s += [[30, 62], [66, 58], [46, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${P.e}" opacity=".8"/>`).join("");
    return s;
  },
  maw(P) {
    const { K, Tooth, E } = F(P), st = P.st, gold = P.mod === "gold";
    let s = "";
    for (let k = 0; k < 6; k++) s += `<ellipse cx="50" cy="${64 + k * 1.2}" rx="${54 - k * 6}" ry="${27 - k * 3}" fill="${k ? "none" : "url(#" + P.id + "b)"}" stroke="${P.c}" stroke-width="${0.9 - k * 0.08}" stroke-opacity="${0.25 + k * 0.08}" stroke-dasharray="${k % 2 ? "14 6" : "30 4"}"/>`;
    s += `<ellipse cx="50" cy="66" rx="30" ry="15" fill="${P.k}" stroke="${P.c}" stroke-width="1" stroke-opacity=".7"/><ellipse cx="50" cy="68" rx="21" ry="10" fill="#000"/><ellipse cx="50" cy="69" rx="10" ry="4.6" fill="url(#${P.id}v)"/>`;
    for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2, x = 50 + Math.cos(a) * 30, y = 66 + Math.sin(a) * 15; s += Tooth(f1(x), f1(y), 3.4, 6 + (k % 3), f1(Math.atan2(Math.sin(a) * 15, Math.cos(a) * 30) * 180 / Math.PI + 90)); }
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + 0.2, x = 50 + Math.cos(a) * 21, y = 68 + Math.sin(a) * 10; s += Tooth(f1(x), f1(y), 2.2, 4, f1(Math.atan2(Math.sin(a) * 10, Math.cos(a) * 21) * 180 / Math.PI + 90)); }
    if (gold) s += [[42, 70], [55, 72], [49, 67], [60, 68], [38, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="1" fill="#f2c46d"/>`).join("");
    s += `<path d="${tube([18, 56], [10, 36], [26, 22], [30, 6], 7, 2)}" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".6" stroke-opacity=".5"/><path d="${mirrorX(tube([18, 56], [10, 36], [26, 22], [30, 6], 7, 2))}" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width=".6" stroke-opacity=".5"/>`;
    if (st >= 1) s += `<path d="${tube([30, 52], [26, 40], [36, 30], [40, 22], 5, 1.5)}" fill="url(#${P.id}b)"/><path d="${mirrorX(tube([30, 52], [26, 40], [36, 30], [40, 22], 5, 1.5))}" fill="url(#${P.id}b)"/>`;
    E(40, 44, 1.8, 1); E(60, 44, 1.8, 1); E(50, 40, 1.4, 1);
    if (st >= 2) { E(31, 48, 1.1, 1); E(69, 48, 1.1, 1); }
    return s;
  },
  mirror(P) {
    const { B, K, Ln, E } = F(P), st = P.st, warp = P.mod === "warp";
    let s = "";
    s += B("M50 4L56 14L50 11L44 14Z") + B("M28 22L18 8L32 18Z") + B(mirrorX("M28 22L18 8L32 18Z"));
    if (st >= 1) s += B("M22 46L8 40L22 54Z") + B(mirrorX("M22 46L8 40L22 54Z"));
    s += B("M44 92L56 92L62 100L38 100Z");
    s += `<ellipse cx="50" cy="52" rx="27" ry="40" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width="1" stroke-opacity=".7"/>`;
    s += `<ellipse cx="50" cy="52" rx="21" ry="33" fill="url(#${P.id}v)" stroke="${P.k}" stroke-width="2"/>`;
    const fig = warp ? "M50 30C44 30 42 36 43 41C44 46 47 48 50 48C55 48 58 45 59 40C60 35 56 30 50 30ZM34 84C34 66 40 56 50 54C62 56 70 68 66 84Z" : "M50 30C45 30 43 35 43.5 40C44 45 47 48 50 48C53 48 56 45 56.5 40C57 35 55 30 50 30ZM33 84C34 66 40 56 50 54C60 56 66 66 67 84Z";
    s += `<path d="${fig}" fill="${P.k}" opacity=".9"/>`;
    s += Ln(`M58 24L52 38L57 42L49 58L54 62L47 80${st >= 2 ? "M38 30L44 42L40 50" : ""}`, 0.7, "#e6eeff", 0.55);
    if (P.env === "ash") s += [[36, 60], [62, 70], [44, 76], [58, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="${P.e}" opacity=".8"/>`).join("");
    E(47, 39.5, 1.1); E(53, 39.5, 1.1);
    return s;
  },
  masks(P) {
    const { B, K, Ln, E } = F(P), st = P.st;
    let s = "";
    s += B("M50 18C36 18 30 30 30 44C28 60 20 80 12 100L88 100C80 80 72 60 70 44C70 30 64 18 50 18Z");
    s += [[36, 54], [44, 60], [56, 60], [64, 54], [40, 70], [60, 70]].map(([x, y]) => `<path d="M${x} ${y}C${x - 2} ${y + 10} ${x + 2} ${y + 18} ${x - 1} ${y + 28}" stroke="${P.c}" stroke-width="1.6" fill="none" opacity=".35"/>`).join("");
    s += `<path d="M50 24C42 24 38 32 39 40C40 48 45 52 50 52C55 52 60 48 61 40C62 32 58 24 50 24Z" fill="#000"/>`;
    const mask = (x, y, r, sc) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc})"><path d="M0 -9C7 -9 9 -3 8 3C7 8 4 11 0 11C-4 11 -7 8 -8 3C-9 -3 -7 -9 0 -9Z" fill="#d9d2c4" stroke="${P.c}" stroke-width=".6"/>
      <path d="M-5 -1C-4 -3 -1 -3 -1 -0.5C-2 1 -4 1 -5 -1ZM5 -1C4 -3 1 -3 1 -0.5C2 1 4 1 5 -1Z" fill="#000"/><path d="M-3 5C-1 7 1 7 3 5" stroke="#000" fill="none" stroke-width=".8"/></g>`;
    const M = [[18, 34, -18, 1], [82, 34, 18, 1], [22, 66, -10, 0.9], [78, 66, 10, 0.9], [50, 8, 0, 0.8], [10, 50, -30, 0.8], [90, 50, 30, 0.8]];
    s += M.slice(0, 4 + Math.min(3, st)).map(m => mask(...m)).join("");
    E(46, 38.5, 1.4); E(54, 38.5, 1.4);
    return s;
  },
  boar(P) {
    const { B, K, Ln, Tooth, E } = F(P), st = P.st;
    let s = "";
    s += B("M-4 100C2 86 16 80 30 78L70 78C84 80 98 86 104 100Z");
    const n = 7 + st * 2;
    for (let k = 0; k < n; k++) { const x = 28 + (k * 44) / (n - 1), h = 10 + (1 - Math.abs(k - (n - 1) / 2) / ((n - 1) / 2)) * (8 + st * 2);
      s += B(`M${f1(x - 3)} 30L${f1(x)} ${f1(26 - h)}L${f1(x + 3)} 30Z`); }
    s += B("M26 32L10 14L34 25Z") + B(mirrorX("M26 32L10 14L34 25Z"));
    s += B("M50 22C30 22 18 34 16 50C14 64 24 78 36 84L64 84C76 78 86 64 84 50C82 34 70 22 50 22Z");
    s += K("M28 40L44 46L43 49L29 44Z") + K(mirrorX("M28 40L44 46L43 49L29 44Z"));
    s += Ln("M34 30L38 36M62 30L66 36M24 58L28 64M76 58L72 64", 0.8, P.k, 0.9);
    s += `<ellipse cx="50" cy="67" rx="15" ry="10.5" fill="url(#${P.id}s)" stroke="${P.c}" stroke-width=".7" stroke-opacity=".5"/>`;
    s += K("M43.5 67C43.5 64 47 63.5 47.5 66.5C47 69.5 43.5 70 43.5 67ZM56.5 67C56.5 64 53 63.5 52.5 66.5C53 69.5 56.5 70 56.5 67Z");
    s += K("M40 78C44 82 56 82 60 78L58 82C54 85 46 85 42 82Z");
    const tusk = `M38 74C${f1(28 - st)} 74 ${f1(20 - st * 2)} 64 ${f1(22 - st * 2)} ${f1(48 - st * 3)}C27 60 32 67 41 69Z`;
    s += `<path d="${tusk}" fill="#ece3cc" stroke="#7a6a4a" stroke-width=".5"/><path d="${mirrorX(tusk)}" fill="#ece3cc" stroke="#7a6a4a" stroke-width=".5"/>`;
    s += `<path d="M24 92C36 98 64 98 76 92" stroke="#f2c46d" stroke-width="2.4" fill="none"/><circle cx="50" cy="97" r="2.6" fill="#f2c46d"/>`;
    s += `<path d="M47 84C47 87 48 89 47.5 91M53 84C53.5 86 53 88 53.5 90" stroke="#bfe2ff" stroke-width=".8" fill="none" opacity=".55"/>`;
    E(37, 47.5, 1.6, 1); E(63, 47.5, 1.6, 1);
    return s;
  }
};
/* silhouette form: an original creature silhouette from js/sigils.js (game-icons.net, CC BY 3.0),
   lit and layered like the hand-drawn forms. Virtues gain runic markings as they ascend. */
FORMS.sigil = function (P) {
  const S = G.SIGILS && G.SIGILS[P.sig]; if (!S) return FORMS.shade(P);
  const v = P.kind !== "vice";
  /* the hero banner is wider than tall and crops top and bottom, so the silhouette sits smaller and lower there */
  const t = P.hero ? "translate(27 27) scale(" + (46 / 512) + ")" : "translate(9 10) scale(" + (82 / 512) + ")";
  let s = `<g transform="${t}">`;
  s += `<path d="${S.d}" fill="none" stroke="${P.c}" stroke-width="${v ? 30 : 16}" stroke-opacity="${v ? 0.16 + P.st * 0.07 : 0.14}" stroke-linejoin="round"/>`;
  s += `<path d="${S.d}" fill="url(#${P.id}b)" stroke="${P.c}" stroke-width="5" stroke-opacity="${0.55 + P.st * 0.12}" stroke-linejoin="round"/>`;
  if (v && P.st >= 1) s += `<path d="${S.d}" fill="url(#${P.id}rn)" opacity="${(P.hero ? 0.12 : 0.3) + P.st * (P.hero ? 0.09 : 0.17)}"/>`;
  s += `<path d="${S.d}" fill="url(#${P.id}sh)"/></g>`;
  return s;
};
/* older form names (dungeon bosses, Iron Warden) map onto the new bodies */
const ALIAS = { golem: "colossus", demon: "titan", wraith: "shade", stalker: "shade", goblin: "beast", slime: "worm", spirit: "shade", guardian: "colossus" };

/* ---------- backdrops ---------- */
function backdrop(env, h, id) {
  const sil = `hsl(${h} 35% 9%)`, dim = `hsl(${h} 40% 15%)`;
  const stars = n => Array.from({ length: n }, (_, k) => `<circle cx="${(k * 37) % 100}" cy="${(k * 23) % 46}" r="${k % 3 ? 0.35 : 0.6}" fill="#fff" opacity="${0.25 + (k % 4) * 0.12}"/>`).join("");
  const sea = `<path d="M0 76C12 73 22 77 34 74C46 71 58 76 70 73C82 70 92 74 100 72L100 100L0 100Z" fill="${dim}" opacity=".7"/><path d="M0 82C14 79 26 83 40 80C54 77 66 82 80 79C90 77 96 79 100 78" stroke="hsl(${h} 50% 40%)" stroke-width=".5" fill="none" opacity=".5"/>`;
  const cols = x => `<path d="M${x} 100L${x} 40L${x + 7} 38L${x + 8} 52L${x + 9} 100Z" fill="${sil}"/><rect x="${x - 2}" y="36" width="12" height="3" fill="${sil}"/>`;
  switch (env) {
    case "cave": return `<path d="M0 0L100 0L100 10L94 26L90 12L84 20L80 8L74 16L66 6L58 14L50 4L42 14L34 6L26 18L20 8L14 24L8 10L4 30L0 16Z" fill="${sil}"/><path d="M0 100L0 60L6 70L10 58L14 100ZM100 100L100 56L94 66L90 54L86 100Z" fill="${sil}"/>`;
    case "ruins": return cols(4) + cols(84) + `<path d="M70 100L72 64L80 62L80 100Z" fill="${sil}" opacity=".6"/>`;
    case "lake": case "lotus": return `<path d="M0 80L100 80L100 100L0 100Z" fill="${dim}" opacity=".6"/>` + [84, 89, 95].map((y, k) => `<path d="M${6 + k * 8} ${y}L${94 - k * 8} ${y}" stroke="hsl(${h} 50% 45%)" stroke-width=".4" opacity="${0.4 - k * 0.1}"/>`).join("") +
      `<path d="M6 80L4 60M9 80L10 64M92 80L94 58M95 80L92 66" stroke="${sil}" stroke-width="1.2"/>` +
      (env === "lotus" ? [[16, 86], [84, 90], [28, 94], [72, 85]].map(([x, y]) => `<path d="M${x - 4} ${y}C${x - 3} ${y - 4} ${x + 3} ${y - 4} ${x + 4} ${y}C${x + 2} ${y - 2} ${x - 2} ${y - 2} ${x - 4} ${y}Z" fill="hsl(${h} 70% 55%)" opacity=".5"/>`).join("") : "");
    case "night": return stars(18) + `<circle cx="80" cy="16" r="7" fill="hsl(${h} 30% 85%)" opacity=".75"/><circle cx="83" cy="14" r="6.4" fill="hsl(${h} 45% 12%)" opacity=".9"/>`;
    case "storm": return `<path d="M0 10C10 2 26 4 34 10C44 2 60 4 66 12C76 4 92 6 100 12L100 0L0 0Z" fill="${sil}"/><path d="M84 6L78 22L84 22L76 40" stroke="hsl(${h} 90% 80%)" stroke-width="1" fill="none" opacity=".75"/><path d="M14 8L18 18L14 18L19 30" stroke="hsl(${h} 90% 80%)" stroke-width=".7" fill="none" opacity=".5"/>`;
    case "ash": return `<path d="M0 88C20 84 40 90 60 86C76 83 90 87 100 85L100 100L0 100Z" fill="${dim}" opacity=".8"/>` + Array.from({ length: 14 }, (_, k) => `<circle cx="${(k * 29 + 7) % 100}" cy="${(k * 41 + 5) % 80}" r=".5" fill="hsl(${h} 90% 65%)" opacity=".6"/>`).join("");
    case "cliff": return `<path d="M0 100L0 30L8 34L12 50L18 56L16 100Z" fill="${sil}"/><path d="M100 100L100 40L92 46L90 60L84 64L86 100Z" fill="${sil}"/>` + stars(8);
    case "reef": case "abyss": return (env === "abyss" ? "" : stars(6)) + sea + `<path d="M0 100L4 80L10 86L16 76L22 100ZM100 100L96 78L90 86L84 74L78 100Z" fill="${sil}"/>`;
    case "isle": return stars(8) + sea + `<path d="M0 78C8 70 18 68 26 74L26 80L0 80Z" fill="${sil}"/><path d="M84 76L86 60L87 76M90 76L91 64L92 76" stroke="${sil}" stroke-width="1"/>`;
    case "dawn": return `<circle cx="50" cy="78" r="30" fill="hsl(${h} 90% 70%)" opacity=".18"/><circle cx="50" cy="78" r="14" fill="hsl(40 95% 75%)" opacity=".35"/>` + sea;
    case "peaks": return `<path d="M0 100L0 70L12 56L20 64L32 46L42 60L50 52L60 64L70 44L82 62L92 54L100 66L100 100Z" fill="${sil}"/><path d="M0 84C20 80 40 86 60 82C78 79 90 83 100 81L100 100L0 100Z" fill="${dim}" opacity=".7"/>`;
    case "grove": return [6, 16, 84, 94].map((x, k) => `<path d="M${x - 2} 100L${x - 1} ${20 + k * 6}L${x + 1} ${20 + k * 6}L${x + 2} 100Z" fill="${sil}"/>`).join("") + [30, 50, 70].map((x, k) => `<path d="M${x - 3} 0L${x + 3} 0L${x + 12} 100L${x - 6} 100Z" fill="hsl(${h} 80% 80%)" opacity="${0.05 + k * 0.015}"/>`).join("");
    case "aurora": return stars(16) + [0, 1, 2].map(k => `<path d="M0 ${18 + k * 7}C25 ${8 + k * 7} 45 ${28 + k * 6} 70 ${14 + k * 7}C82 ${8 + k * 6} 92 ${18 + k * 6} 100 ${12 + k * 7}" stroke="hsl(${150 + k * 30} 80% 60%)" stroke-width="${4 - k}" fill="none" opacity="${0.22 - k * 0.05}"/>`).join("") + `<path d="M0 88C30 84 70 90 100 86L100 100L0 100Z" fill="${dim}" opacity=".8"/>`;
    case "moon": return stars(20) + `<circle cx="50" cy="30" r="20" fill="hsl(${h} 40% 88%)" opacity=".2"/><circle cx="50" cy="30" r="13" fill="hsl(${h} 30% 90%)" opacity=".28"/>`;
    case "temple": return cols(4) + cols(84) + [36, 56].map(x => `<path d="M${x} 0L${x + 8} 0L${x + 18} 100L${x - 6} 100Z" fill="hsl(${h} 80% 82%)" opacity=".07"/>`).join("");
    case "sea": default: return stars(10) + sea + `<path d="M8 76L10 58L11 76M16 77L17 64L18 77" stroke="${sil}" stroke-width=".9"/>`;
  }
}

/* ---------- portrait ---------- */
/* your own artwork (art/creatures/<slug>-<stage>.webp, listed in js/creature-art.js) replaces the drawing */
function artFile(slug, stage) {
  if (!slug) return null;
  const local = G.CREATURE_LOCAL || {}, repo = (G.CREATURE_ART && G.CREATURE_ART[slug]) || [];
  const src = k => local[slug + "-" + k] || (repo.includes(k) ? "art/creatures/" + slug + "-" + k + "." + (G.CREATURE_ART_EXT || "webp") : null);
  /* the exact stage, else the nearest lower one, else the nearest higher one */
  for (let k = stage; k >= 0; k--) { const f = src(k); if (f) return { f, exact: k === stage }; }
  for (let k = stage + 1; k < 4; k++) { const f = src(k); if (f) return { f, exact: false }; }
  return null;
}
function emblem(o) {
  const id = "v" + (++UID), size = o.size || 44, hero = !!o.hero;
  const art = !o.unknown && !o.noArt && artFile(o.slug, o.stage || 0);
  if (art) {
    /* a painting is shown as it is: no cracks, chains or glow drawn over it. If the file is missing, the drawing shows. */
    const fb = emblem(Object.assign({}, o, { noArt: 1 })).replace('class="emb ', 'class="emb fb ');
    return `<span class="emb img ${o.slain ? "slain" : ""} ${hero ? "hero" : ""} ${o.kind || ""} st${o.stage || 0} ${art.exact ? "" : "near"}" style="width:${size}px;height:${size}px"><img src="${art.f}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('broken')">${fb}${o.slain && !hero ? `<svg class="sl" viewBox="0 0 100 100"><path class="slash" d="M8 92L92 8" stroke="#ff4d6a" stroke-width="3" stroke-linecap="round"/></svg>` : ""}</span>`;
  }
  const form = FORMS[o.form] ? o.form : ALIAS[o.form] || "shade";
  const st = Math.max(0, Math.min(3, o.stage || 0)), h = o.hue == null ? 220 : o.hue, eh = o.eye == null ? h : o.eye;
  const cls = `emb ${o.slain ? "slain" : ""} ${o.unknown ? "unk" : ""} ${hero ? "hero" : ""} ${o.kind || ""} st${st} ${o.kind === "vice" && st >= 3 ? "sealed" : ""}`;
  const vb = hero ? "0 0 100 100" : "4 4 92 92";
  if (o.unknown) {
    const P = { id, st: 0, sig: o.sig, kind: o.kind, mod: o.mod, env: o.env, c: "#33406a", k: "#05070f", hl: "#1b2546", e: "#000", eyes: [] };
    const body = FORMS[form](P);
    return `<svg class="${cls}" viewBox="${vb}" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a36"/><stop offset="1" stop-color="#05070f"/></linearGradient>
      <radialGradient id="${id}v"><stop offset="0" stop-color="#0b1022"/><stop offset="1" stop-color="#000"/></radialGradient><radialGradient id="${id}i"><stop offset="0" stop-color="#0b1022"/><stop offset="1" stop-color="#000"/></radialGradient><radialGradient id="${id}s"><stop offset="0" stop-color="#121a36"/><stop offset="1" stop-color="#05070f"/></radialGradient>
      <radialGradient id="${id}bg" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#1a2446"/><stop offset="1" stop-color="#03050b"/></radialGradient></defs>
      <filter id="${id}u" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .035 0 0 0 0 .045 0 0 0 0 .09 0 0 0 1 0"/></filter><rect width="100" height="100" fill="url(#${id}bg)"/><g filter="url(#${id}u)">${body}</g><text x="50" y="58" text-anchor="middle" font-size="22" fill="#3a4a7a" font-family="serif">?</text></svg>`;
  }
  /* vices weaken as you win: full power at stage 0, then cracked, chained and sealed.
     virtues ascend: markings, then rays, then a halo of light. */
  const vice = o.kind === "vice", virtue = o.kind === "virtue", wk = vice ? st : 0, pw = vice ? [2, 1, 1, 0][st] : st;
  const lit = (virtue ? 66 : 58) + pw * 4, eyeCol = vice && st >= 3 ? "#7b8194" : virtue && st >= 3 ? "#fff6d8" : !vice && !virtue && st >= 3 ? "#ffe08a" : `hsl(${eh} 100% ${70 + pw * 4}%)`;
  const P = { id, st: pw, hero, kind: o.kind, sig: o.sig, mod: o.mod, env: o.env, eyes: [], c: `hsl(${h} 85% ${lit}%)`, k: `hsl(${h} 45% 4%)`, hl: `hsl(${h} 55% 40%)`, e: eyeCol };
  const body = FORMS[form](P);
  const eyes = P.eyes.map(([x, y, r, sh]) => {
    const core = sh === 1 ? `<ellipse cx="${x}" cy="${y}" rx="${f1(r * 1.25)}" ry="${f1(r * 0.55)}" fill="${eyeCol}"/>` : sh === 2 ? `<rect x="${f1(x - r * 1.4)}" y="${f1(y - r * 0.45)}" width="${f1(r * 2.8)}" height="${f1(r * 0.9)}" fill="${eyeCol}"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${eyeCol}"/>`;
    return `<circle cx="${x}" cy="${y}" r="${f1(r * (3.4 + st * 0.5))}" fill="url(#${id}e)"/>${core}<circle cx="${x}" cy="${y}" r="${f1(r * 0.35)}" fill="#fff" opacity=".9"/>`;
  }).join("");
  const g = P.glow ? `<circle cx="${P.glow[0]}" cy="${P.glow[1]}" r="${P.glow[2] * 2}" fill="url(#${id}e)" opacity=".7"/>` : "";
  const aura = (vice ? pw >= 2 : st >= 2) ? `<g class="aura"><circle cx="50" cy="44" r="40" fill="none" stroke="hsl(${h} 90% 65%)" stroke-width=".6" stroke-dasharray="2 5" opacity=".5"/><circle cx="50" cy="44" r="34" fill="none" stroke="hsl(${h} 90% 70%)" stroke-width=".4" stroke-dasharray="8 4 1 4" opacity=".4"/></g>` : "";
  const rays = virtue && st >= 2 ? `<g class="rays" opacity="${st >= 3 ? 0.5 : 0.32}">${Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * Math.PI * 2; return `<path d="M50 44L${f1(50 + Math.cos(a - 0.05) * 70)} ${f1(44 + Math.sin(a - 0.05) * 70)}L${f1(50 + Math.cos(a + 0.05) * 70)} ${f1(44 + Math.sin(a + 0.05) * 70)}Z" fill="hsl(${eh} 90% 85%)" opacity="${k % 2 ? 0.35 : 0.6}"/>`; }).join("")}</g>` : "";
  const halo = virtue && st >= 3 ? `<g><circle cx="50" cy="40" r="44" fill="none" stroke="#fff1c4" stroke-width=".8" opacity=".75"/><circle cx="50" cy="40" r="41" fill="none" stroke="#f2c46d" stroke-width=".5" stroke-dasharray="1 2.4" opacity=".9"/>${Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return `<path d="M${f1(50 + Math.cos(a) * 44)} ${f1(40 + Math.sin(a) * 44)}L${f1(50 + Math.cos(a) * (k % 3 ? 46 : 49))} ${f1(40 + Math.sin(a) * (k % 3 ? 46 : 49))}" stroke="#fff1c4" stroke-width=".7" opacity=".8"/>`; }).join("")}</g>` : "";
  const crown = !vice && !virtue && st >= 3 ? `<g opacity=".95"><circle cx="50" cy="20" r="15" fill="none" stroke="#f2c46d" stroke-width=".7" opacity=".6"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => { const a = Math.PI * (1.1 + k * 0.1), x = 50 + Math.cos(a) * 15, y = 20 + Math.sin(a) * 15; return `<path d="M${f1(x - Math.cos(a + 1.57) * 1.2)} ${f1(y - Math.sin(a + 1.57) * 1.2)}L${f1(50 + Math.cos(a) * 20)} ${f1(20 + Math.sin(a) * 20)}L${f1(x + Math.cos(a + 1.57) * 1.2)} ${f1(y + Math.sin(a + 1.57) * 1.2)}Z" fill="#f2c46d"/>`; }).join("")}</g>` : "";
  const embers = st >= 1 || hero ? Array.from({ length: hero ? 16 : 3 + st * 2 }, (_, k) => `<circle class="emr" cx="${(k * 31 + 11) % 96 + 2}" cy="${60 + ((k * 17) % 36)}" r="${0.4 + (k % 3) * 0.25}" fill="hsl(${eh} 100% 75%)" style="animation-delay:${(k * 0.37) % 3}s"/>`).join("") : "";
  const fog = hero ? `<filter id="${id}f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .04" numOctaves="3" seed="${(h * 7) % 97}"/><feColorMatrix values="0 0 0 0 .55 0 0 0 0 .6 0 0 0 0 .75 1.2 0 0 0 -.62"/></filter>` : "";
  const slash = o.slain ? `<path class="slash" d="M8 92L92 8" stroke="#ff4d6a" stroke-width="3" stroke-linecap="round"/><path d="M8 92L92 8" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".8"/>` : "";
  return `<svg class="${cls}" viewBox="${vb}" width="${size}" height="${size}" ${hero ? 'preserveAspectRatio="xMidYMid slice"' : ""} aria-hidden="true" style="--mc:hsl(${h} 85% ${lit}%)">
  <defs>
    <radialGradient id="${id}bg" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="hsl(${h} ${virtue ? 50 : 55}% ${virtue ? 30 + st * 4 : 18 + pw * 3}%)"/><stop offset=".45" stop-color="hsl(${h} 50% ${virtue ? 13 : 8}%)"/><stop offset="1" stop-color="#020308"/></radialGradient>
    <radialGradient id="${id}l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="hsl(${h} 95% 62%)" stop-opacity="${0.5 + st * 0.08}"/><stop offset="1" stop-color="hsl(${h} 95% 62%)" stop-opacity="0"/></radialGradient>
    ${virtue ? `<linearGradient id="${id}b" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="hsl(${h} 55% ${70 + st * 4}%)"/><stop offset=".45" stop-color="hsl(${h} 45% ${44 + st * 3}%)"/><stop offset="1" stop-color="hsl(${h} 50% 18%)"/></linearGradient>`
      : `<linearGradient id="${id}b" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="hsl(${h} 32% ${22 + pw * 2}%)"/><stop offset=".5" stop-color="hsl(${h} 38% 11%)"/><stop offset="1" stop-color="hsl(${h} 45% 4%)"/></linearGradient>`}
    <pattern id="${id}rn" width="128" height="128" patternUnits="userSpaceOnUse"><path d="M20 16L36 36L20 56M60 20L84 20M72 10L72 48M96 80L112 96L96 112M24 92A16 16 0 1 0 56 92" fill="none" stroke="hsl(${eh} 100% 88%)" stroke-width="6" stroke-linecap="round"/></pattern>
    <filter id="${id}ds" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${vice ? [1, 0.75, 0.45, 0.08][st] : 1}"/></filter>
    <linearGradient id="${id}sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${virtue ? 0.22 : 0.06}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}s" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="hsl(${h} 30% 34%)"/><stop offset="1" stop-color="hsl(${h} 40% 12%)"/></radialGradient>
    <radialGradient id="${id}e"><stop offset="0" stop-color="${eyeCol}" stop-opacity=".9"/><stop offset=".35" stop-color="${eyeCol}" stop-opacity=".35"/><stop offset="1" stop-color="${eyeCol}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}v"><stop offset="0" stop-color="hsl(${eh} 100% 60%)" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}i"><stop offset="0" stop-color="hsl(${eh} 100% 70%)"/><stop offset=".7" stop-color="hsl(${eh} 90% 40%)"/><stop offset="1" stop-color="hsl(${eh} 80% 20%)"/></radialGradient>
    <radialGradient id="${id}vg" cx=".5" cy=".45" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
    <linearGradient id="${id}fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h} 40% 30%)" stop-opacity="0"/><stop offset="1" stop-color="hsl(${h} 40% 30%)" stop-opacity=".45"/></linearGradient>
    ${fog}${hero ? `<linearGradient id="${id}mg" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="${id}mm"><rect width="100" height="100" fill="url(#${id}mg)"/></mask>` : ""}
  </defs>
  <rect width="100" height="100" fill="url(#${id}bg)"/>${backdrop(o.env, h, id)}
  ${rays}<circle cx="50" cy="40" r="${36 + pw * 3}" fill="url(#${id}l)"/>${aura}${halo}${crown}
  <g class="body" ${vice && wk ? `filter="url(#${id}ds)"` : ""}>${body}${g}<g class="eyes">${eyes}</g></g>${vice && wk ? weakness(wk) : ""}
  ${hero ? `<g mask="url(#${id}mm)"><rect class="mist" width="100" height="100" filter="url(#${id}f)" opacity=".55"/></g>` : ""}
  <rect y="70" width="100" height="30" fill="url(#${id}fg)"/>${embers}
  <rect width="100" height="100" fill="url(#${id}vg)"/>${slash}</svg>`;
}

/* a vice losing its power: cracks (1), iron chains (2), and a seal over a petrified body (3) */
function weakness(k) {
  let s = "";
  if (k >= 1) s += `<path d="M30 20L38 34L33 40L42 52M66 24L60 36L66 44L58 58M44 64L50 72L46 82M24 60L32 66" fill="none" stroke="#e8eefc" stroke-width=".9" stroke-linecap="round" opacity=".75"/><path d="M30 20L38 34L33 40L42 52M66 24L60 36L66 44L58 58" fill="none" stroke="#000" stroke-width="2.2" opacity=".35" transform="translate(.6 .6)"/>`;
  if (k >= 2) { const link = (x, y, a) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3.2" ry="1.8" fill="none" stroke="#9aa3b8" stroke-width="1.3" transform="rotate(${a} ${f1(x)} ${f1(y)})"/>`;
    for (let i = 0; i < 16; i++) { s += link(4 + i * 6, 30 + i * 3.4, 30 + (i % 2) * 60); s += link(96 - i * 6, 34 + i * 3.2, -30 - (i % 2) * 60); } }
  if (k >= 3) s += `<g opacity=".85"><circle cx="50" cy="48" r="16" fill="rgba(6,10,24,.55)" stroke="#8fd2ff" stroke-width="1.2"/><circle cx="50" cy="48" r="12.5" fill="none" stroke="#8fd2ff" stroke-width=".6" stroke-dasharray="1.5 2"/><path d="M50 37L50 59M39 48L61 48M42 40L58 56M58 40L42 56" stroke="#8fd2ff" stroke-width=".9" opacity=".8"/><circle cx="50" cy="48" r="3" fill="#8fd2ff"/></g>`;
  return s;
}
/* potion bottle and item glyphs */
function bottle(color, size) {
  return `<svg viewBox="0 0 40 48" width="${size || 36}" height="${(size || 36) * 1.2}" aria-hidden="true"><path d="M15 3h10v9c7 3 11 9 11 17 0 10-7 17-16 17S4 39 4 29c0-8 4-14 11-17Z" fill="rgba(255,255,255,.08)" stroke="rgba(220,230,255,.5)" stroke-width="1.5"/>
    <path d="M6.5 30c0 8.5 6 14.5 13.5 14.5S33.5 38.5 33.5 30c-4 2-9 2-13.5 0s-9-2-13.5 0Z" fill="${color}"/><rect x="13" y="1" width="14" height="4" rx="1.5" fill="#8a6a3a"/>
    <circle cx="14" cy="34" r="2" fill="#fff" opacity=".5"/></svg>`;
}
const SLOT_ICON = {
  wand: '<path d="M8 40L34 14" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M36 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="currentColor"/>',
  robe: '<path d="M16 6h16l6 10-4 4v22H14V20l-4-4Z" fill="currentColor" opacity=".9"/><path d="M24 8v34" stroke="#000" opacity=".3"/>',
  armor: '<path d="M10 10l14-4 14 4v14c0 10-6 16-14 20-8-4-14-10-14-20Z" fill="currentColor"/>',
  ring: '<circle cx="24" cy="28" r="12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 4l6 8H18Z" fill="currentColor"/>',
  tome: '<path d="M10 8h22a6 6 0 016 6v26H16a6 6 0 01-6-6Z" fill="currentColor"/><path d="M16 14h16M16 20h12" stroke="#000" opacity=".35" stroke-width="2"/>',
  weapon: '<path d="M10 38L32 16l4-10 2 2-10 4L6 34Z" fill="currentColor"/><path d="M8 32l8 8" stroke="currentColor" stroke-width="4"/>',
  amulet: '<path d="M10 6c4 12 24 12 28 0" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 18l9 10-9 14-9-14Z" fill="currentColor"/>',
  artifact: '<path d="M24 4l16 10v20L24 44 8 34V14Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="7" fill="currentColor"/>'
};
const itemIcon = (slot, color, size) => `<svg viewBox="0 0 48 48" width="${size || 30}" height="${size || 30}" style="color:${color}" aria-hidden="true">${SLOT_ICON[slot] || SLOT_ICON.artifact}</svg>`;
G.ART = { emblem, artFile, bottle, itemIcon, RANK_COL, FORMS: Object.keys(FORMS) };
})(typeof window !== "undefined" ? window : globalThis);
