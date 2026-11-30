# Creature artwork: making the paintings for the Bestiary

The app already draws every creature in code. You can replace any of them with a
painting made in **Draw Things** with **DreamShaper 8 (Stable Diffusion 1.5)** on
the MacBook Air M2 (8 GB). You can add them one at a time. Creatures without a
painting keep their drawing.

- Prompts for all 31 creatures and their 4 stages: [CREATURE-PROMPTS.md](CREATURE-PROMPTS.md)
- The same prompts as data: `art/prompts.json`
- Where the files go: `art/creatures/`
- The list the app reads: `js/creature-art.js`

## 1. Draw Things settings

| Setting | Value |
|---|---|
| Model | DreamShaper 8 (SD 1.5) |
| Size | 512 × 512 (square) |
| Sampler | DPM++ 2M Karras |
| Steps | 28 to 32 |
| CFG / Text guidance | 6.5 to 7 |
| Batch | 1 at a time (8 GB of memory) |
| Seed | Fixed once you like a creature: write it down |
| Upscaler (optional) | Real-ESRGAN 2× to get 1024 × 1024 |

Draw Things accepts prompts longer than SD 1.5's 77-token window. The prompts are
ordered so the creature and the stage come first and the style words come last,
so nothing important is lost if the end is weighted less.

## 2. Making the four stages of one creature

1. **Stage 0.** Paste the Stage 0 positive prompt and the creature's negative
   prompt. Generate until you get one you like. Note the seed.
2. **Stages 1 to 3.** Switch to image-to-image with the stage 0 picture as the
   source, keep the same seed, paste the next stage's prompt, and set strength
   to about **0.55 to 0.65**. Lower keeps the same body; higher changes more.
   This keeps it recognisably the same creature as it weakens or ascends.
3. Vices should look **less** powerful at each stage (wounded → chained →
   sealed in stone or ash). Virtues should look **more** magnificent (more
   light, more detail, larger). The look for each stage is written next to each
   prompt in CREATURE-PROMPTS.md.

You don't need all four. One stage-0 painting is enough: the app uses the
nearest lower stage you have, and still adds the cracks, chains and seal over
vice paintings and dims a sealed vice.

## 3. Composition

- Keep the creature **centred**, with its head in the middle of the picture.
- The Bestiary grid uses the whole square.
- The big banner at the top of a creature's card is wider than tall, so it crops
  the top and bottom of the square. Leave a little empty space above the head
  and below the feet.
- No text, frames or borders. The negative prompts already ask for this.

## 4. File format and size

- Format: **WebP**, quality about 80. 768 × 768 px is plenty; 512 × 512 is fine.
  Each file should end up around 60 to 150 KB.
- Draw Things exports PNG. To convert, drop the PNG on https://squoosh.app
  (choose WebP, quality 80, resize to 768), or with Homebrew:
  `cwebp -q 80 -resize 768 768 in.png -o odontis-0.webp`
- If you'd rather keep PNGs, set `window.CREATURE_ART_EXT = "png";` in
  `js/creature-art.js`. All files then need to be PNG.

## 5. Naming and adding a file

Name each file `<slug>-<stage>.webp`. The slug is shown next to every creature
in CREATURE-PROMPTS.md (e.g. `odontis`, `kapnomora`, `chelonar`). Stage is 0 to 3.

```
art/creatures/odontis-0.webp
art/creatures/odontis-3.webp
art/creatures/kapnomora-0.webp
```

Then list the stages you have in `js/creature-art.js`:

```js
window.CREATURE_ART = {
  odontis: [0, 3],
  kapnomora: [0],
};
```

Upload both to the GitHub repo (the files and the edited `js/creature-art.js`).
After the next app reload the paintings appear. If a listed file is missing, the
card shows the drawing instead, so a typo can't break anything.

## 6. Silhouette credits

Until a creature has a painting, its drawing uses a silhouette from
[game-icons.net](https://game-icons.net) under CC BY 3.0, credited on the card
and in `art/ATTRIBUTION.md`. Your own paintings replace those, and the credit
line disappears for that creature.
