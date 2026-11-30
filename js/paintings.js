/* Creature paintings you add on this device (from Photos, Files, Gemini, ChatGPT…).
   Stored in IndexedDB as square images, keyed "<slug>-<stage>". Kept apart from the habit
   history, so adding or removing art can never touch progress. */
(function (G) {
  const DB = "system-art", ST = "paintings", SIZE = 1024;
  G.CREATURE_LOCAL = {};
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    if (!("indexedDB" in G)) return rej(new Error("no indexedDB"));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => {
    const t = db.transaction(ST, mode), s = t.objectStore(ST), out = fn(s);
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error);
  }));
  const setURL = (key, blob) => { if (G.CREATURE_LOCAL[key]) URL.revokeObjectURL(G.CREATURE_LOCAL[key]); if (blob) G.CREATURE_LOCAL[key] = URL.createObjectURL(blob); else delete G.CREATURE_LOCAL[key]; };

  /* centre-crop to a square and scale to 1024 px, so every painting has the same proportions */
  function squarify(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const s = Math.min(img.naturalWidth, img.naturalHeight), out = Math.min(SIZE, s), c = document.createElement("canvas");
        c.width = c.height = out;
        const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
        g.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, out, out);
        URL.revokeObjectURL(url);
        c.toBlob(b => b && b.type === "image/webp" ? res(b) : c.toBlob(j => j ? res(j) : rej(new Error("encode")), "image/jpeg", 0.9), "image/webp", 0.88);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("That file isn't an image this browser can read.")); };
      img.src = url;
    });
  }

  G.PAINT = {
    init() {
      return tx("readonly", s => { const keys = s.getAllKeys(), vals = s.getAll(); return { keys, vals }; })
        .then(r => { r.keys.result.forEach((k, n) => setURL(k, r.vals.result[n])); return r.keys.result.length; })
        .catch(() => 0);
    },
    add(slug, stage, file) { return squarify(file).then(b => tx("readwrite", s => s.put(b, slug + "-" + stage)).then(() => setURL(slug + "-" + stage, b))); },
    remove(slug, stage) { return tx("readwrite", s => s.delete(slug + "-" + stage)).then(() => setURL(slug + "-" + stage, null)); },
    has(slug, stage) { return !!G.CREATURE_LOCAL[slug + "-" + stage]; },
    count() { return Object.keys(G.CREATURE_LOCAL).length; }
  };
})(window);
