/* Bundles the web app into www/ for the iOS shell. Everything the app needs is copied in,
   so the installed app never touches the network (fonts included). The GitHub Pages site
   keeps working from the repo root as before. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), out = path.join(root, "www");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const cp = (s, d) => fs.cpSync(path.join(root, s), path.join(out, d || s), { recursive: true });

["css", "js", "art", "vendor", "anatomy", "training", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.json"].forEach(p => cp(p));
fs.rmSync(path.join(out, "art/prompts.json"), { force: true });        // authoring data, not needed at run time

/* fonts: copy only the weights the CSS asks for, as local woff2 */
const fonts = [
  ["chakra-petch", "chakra-petch", [500, 600, 700], ["normal"]],
  ["cinzel", "cinzel", [600, 700], ["normal"]],
  ["cormorant-garamond", "cormorant-garamond", [500, 600, 700], ["normal", "italic"]],
];
let css = "";
fs.mkdirSync(path.join(out, "fonts"), { recursive: true });
for (const [pkg, fam, weights, styles] of fonts) {
  for (const w of weights) for (const st of styles) {
    const name = `${fam}-latin-${w}-${st}.woff2`, src = path.join(root, "node_modules/@fontsource", pkg, "files", name);
    if (!fs.existsSync(src)) continue;
    fs.copyFileSync(src, path.join(out, "fonts", name));
    const family = fam.split("-").map(x => x[0].toUpperCase() + x.slice(1)).join(" ");
    css += `@font-face{font-family:"${family}";font-style:${st};font-weight:${w};font-display:swap;src:url(../fonts/${name}) format("woff2")}\n`;
  }
}
fs.appendFileSync(path.join(out, "css/style.css"), "\n/* bundled fonts (iOS build) */\n" + css);

/* index.html: drop Google Fonts and the service worker, add the native bridge */
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace(/<link rel="preconnect"[^>]*>\s*/g, "").replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\s*/g, "");
html = html.replace('<link rel="manifest" href="manifest.json">\n', "");
/* native boot: load app scripts only after durable storage has been restored */
const list = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>\n?/g)].map(m => m[1]).filter(s => s !== "js/native.js");
html = html.replace(/<script src="js\/(?!native)[^"]+"><\/script>\n?/g, "");
html = html.replace("</body>", `<script>(function(){var L=${JSON.stringify(list)};function go(){L.forEach(function(s){var e=document.createElement("script");e.src=s;e.async=false;document.body.appendChild(e)})}(window.NATIVE&&NATIVE.ready?NATIVE.ready:Promise.resolve()).then(go,go)})()</script>\n</body>`);
fs.writeFileSync(path.join(out, "index.html"), html);

/* training sub-app uses Google Fonts too */
const tp = path.join(out, "training/index.html");
if (fs.existsSync(tp)) {
  let th = fs.readFileSync(tp, "utf8").replace(/<link[^>]*fonts\.(googleapis|gstatic)[^>]*>\s*/g, "");
  /* its one inline script reads storage immediately: defer it until restore is done */
  const m = th.match(/<script>([\s\S]*)<\/script>/);
  if (m) th = th.replace(m[0], `<script src="../js/native.js"></script>\n<script>(function(){var C=${JSON.stringify(m[1]).replace(/</g, "\\u003c")};function go(){var e=document.createElement("script");e.textContent=C;document.body.appendChild(e)}(window.NATIVE&&NATIVE.ready?NATIVE.ready:Promise.resolve()).then(go,go)})()</script>`);
  th = th.replace("</head>", '<link rel="stylesheet" href="native.css">\n</head>');
  fs.writeFileSync(tp, th);
}

const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log("www built:", (size(out) / 1048576).toFixed(1), "MB");
