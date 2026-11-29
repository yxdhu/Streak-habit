/* Varenthal monster emblems: original SVG creatures, drawn from a few forms.
   Each monster has its own hue; evolution adds horns, an aura and finally a crown.
   Defeated monsters fade and get a slash. Nothing here is copied artwork. */
(function (G) {
"use strict";
const RANK_COL = { E: "#8da0c9", D: "#4cb3ff", C: "#5fe3d6", B: "#a98bff", A: "#f2c46d", S: "#ff6f91", Boss: "#ff8a5c" };
const FORMS = {
  golem: (c, k) => `<rect x="18" y="23" width="28" height="25" rx="4" fill="${c}"/><rect x="23" y="9" width="18" height="15" rx="3" fill="${c}"/>
    <rect x="8" y="25" width="9" height="19" rx="3" fill="${c}"/><rect x="47" y="25" width="9" height="19" rx="3" fill="${c}"/>
    <rect x="20" y="48" width="9" height="9" rx="2" fill="${k}"/><rect x="35" y="48" width="9" height="9" rx="2" fill="${k}"/>
    <path d="M24 30h16M26 37h12" stroke="${k}" stroke-width="2" stroke-linecap="round"/>`,
  demon: (c, k) => `<path d="M7 26L23 23 20 42Z M57 26L41 23 44 42Z" fill="${k}"/><path d="M22 28Q32 17 42 28L40 54H24Z" fill="${c}"/>
    <path d="M24 13L19 3 29 11Z M40 13L45 3 35 11Z" fill="${c}"/><circle cx="32" cy="19" r="10" fill="${c}"/>`,
  wraith: (c, k) => `<path d="M32 6C46 6 50 22 48 34L55 58 44 52 38 58 32 50 26 58 20 52 9 58 16 34C14 22 18 6 32 6Z" fill="${c}"/>
    <ellipse cx="32" cy="24" rx="9" ry="11" fill="${k}"/>`,
  beast: (c, k) => `<path d="M13 10L24 22H40L51 10 48 34C46 46 40 54 32 56 24 54 18 46 16 34Z" fill="${c}"/>
    <path d="M25 40L32 51 39 40Z" fill="${k}"/><path d="M18 14L22 20M46 14L42 20" stroke="${k}" stroke-width="2"/>`,
  goblin: (c, k) => `<path d="M19 26L3 17 18 35Z M45 26L61 17 46 35Z" fill="${c}"/><ellipse cx="32" cy="27" rx="14" ry="12" fill="${c}"/>
    <path d="M21 39H43L45 57H19Z" fill="${k}"/><path d="M25 32Q32 37 39 32" stroke="${k}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  slime: (c, k) => `<path d="M8 52C8 30 18 14 32 14S56 30 56 52C50 50 48 56 42 54 38 58 34 52 30 56 26 52 20 58 16 54 12 56 10 52 8 52Z" fill="${c}"/>
    <path d="M24 42Q32 47 40 42" stroke="${k}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="22" cy="24" r="3" fill="#ffffff" opacity=".25"/>`,
  spirit: (c, k) => `<path d="M32 4C40 16 50 22 48 38 46 52 38 58 32 58S18 52 16 38C14 26 26 20 32 4Z" fill="${c}"/>
    <path d="M32 22C36 30 41 33 40 42 39 49 35 52 32 52S25 49 24 42C23 34 29 31 32 22Z" fill="${k}" opacity=".55"/>`,
  stalker: (c, k) => `<path d="M14 57L20 31H44L50 57Z" fill="${k}"/><path d="M19 19C23 6 41 6 45 19L47 35H17Z" fill="${c}"/>
    <ellipse cx="32" cy="23" rx="9" ry="7" fill="${k}"/><path d="M47 31L61 14 51 35Z" fill="#dfe8ff"/>`,
  guardian: (c, k) => `<path d="M32 6L54 14 52 36C50 48 42 54 32 58 22 54 14 48 12 36L10 14Z" fill="${c}"/>
    <ellipse cx="32" cy="30" rx="11" ry="7.5" fill="${k}"/>`,
  mirror: (c, k) => `<ellipse cx="32" cy="32" rx="18" ry="24" fill="${k}" stroke="${c}" stroke-width="5"/>
    <path d="M40 14L33 30 38 34 30 50" stroke="${c}" stroke-width="1.6" fill="none" opacity=".8"/>`
};
const EYES = {
  golem: [[28, 16], [36, 16]], demon: [[28, 19], [36, 19]], wraith: [[28, 24], [36, 24]], beast: [[26, 30], [38, 30]],
  goblin: [[27, 25], [37, 25]], slime: [[25, 33], [39, 33]], spirit: [[28, 38], [36, 38]], stalker: [[28, 23], [36, 23]],
  guardian: [[32, 30]], mirror: [[27, 28], [37, 28]]
};
function emblem(o) {
  const f = FORMS[o.form] ? o.form : "spirit", st = o.stage || 0, size = o.size || 44, h = o.hue || 220;
  if (o.unknown) {
    return `<svg class="emb unk" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><g>${FORMS[f]("#1b2546", "#0e152c")}</g></svg>`;
  }
  const c = `hsl(${h} 72% ${58 + st * 4}%)`, k = `hsl(${h} 45% 16%)`, eye = st >= 3 ? "#ffe9a8" : st >= 2 ? "#fff3f3" : "#eaf6ff";
  const rc = RANK_COL[o.rank] || "#8da0c9";
  const aura = st >= 2 ? `<circle cx="32" cy="32" r="30" fill="none" stroke="${c}" stroke-width="1.5" opacity=".55" stroke-dasharray="3 4"/>` : "";
  const glow = st >= 1 ? `<circle cx="32" cy="34" r="26" fill="${c}" opacity="${0.08 + st * 0.05}"/>` : "";
  const horns = st >= 1 && !["demon", "beast"].includes(f) ? `<path d="M21 12L16 2 25 9Z M43 12L48 2 39 9Z" fill="${rc}"/>` : "";
  const crown = st >= 3 ? `<path d="M22 6L26 0 29 5 32 -1 35 5 38 0 42 6Z" fill="#f2c46d" transform="translate(0 3)"/>` : "";
  const eyes = (EYES[f] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${f === "guardian" ? 4 : 2.6}" fill="${eye}"/>`).join("");
  const slash = o.slain ? `<path class="slash" d="M6 58L58 6" stroke="#ff7088" stroke-width="3.2" stroke-linecap="round"/>` : "";
  return `<svg class="emb ${o.slain ? "slain" : ""}" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" style="--mc:${c}">
    ${glow}${aura}<g class="body">${FORMS[f](c, k)}${horns}${crown}<g class="eyes">${eyes}</g></g>${slash}</svg>`;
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
G.ART = { emblem, bottle, itemIcon, RANK_COL };
})(typeof window !== "undefined" ? window : globalThis);
