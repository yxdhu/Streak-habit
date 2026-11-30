/* Your own creature artwork (from Draw Things). When a file exists, the app shows it instead of the drawing.
   Put files in art/creatures/ named <slug>-<stage>.webp (stage 0–3, e.g. odontis-0.webp, kapnomora-2.webp)
   and list the stages you have here, e.g.  odontis: [0, 1],  kapnomora: [0].
   Missing stages fall back to the nearest lower stage you have. See docs/CREATURE-ART.md. */
window.CREATURE_ART_EXT = "webp";
window.CREATURE_ART = {
  kapnomora: [0, 1, 2, 3],
  kenos: [0, 1, 2, 3],
  lotophagon: [0, 1, 2, 3],
};
