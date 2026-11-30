# Creature artwork: making the paintings for the Bestiary

The drawings in the app are **sketches**, placeholders until each creature has a real
painting. The paintings are made with a free AI image generator, and every creature
has its own art direction: anatomy, silhouette, materials, face, setting, lighting,
camera, and four separately composed stages. The prompts are in the app, so you can
do all of this on your iPhone.

## Which generator

Any good image generator works, as long as it can **take an image you attach and
change it**. That keeps the creature the same from stage to stage. Free options:

- **Google Gemini** (app or gemini.google.com): very good at keeping a creature
  consistent when you attach the previous image.
- **ChatGPT**: also edits from an attached image.

Free plans have daily limits. Doing a few creatures a day is fine.

## Making one creature (on the iPhone)

1. In the app, open the creature (Hunt tab), scroll to **Artwork**.
2. **Stage 0:** tap **Copy prompt**, paste it into Gemini or ChatGPT and send.
   If it isn't right, ask again or say what to change ("more muscular", "show the
   whole tail", "darker"). Keep going until it looks like a creature from a
   dark-fantasy game.
3. Save the image (press and hold, **Save to Photos**), then in the app tap
   **Add painting** on stage 0 and pick it.
4. **Stage 1:** in the same chat, attach the stage 0 image, tap **Evolve prompt**
   in the app, paste and send. Save it, **Add painting** on stage 1.
5. Do the same for stages 2 and 3, each time attaching the stage before.

Vices should look clearly weaker at each stage: wounded, then restrained, then
defeated and powerless. Virtues should grow: bigger, more developed, more
magnificent. If a stage looks like the same picture with something drawn on top,
ask again: "change its body and pose, not just add effects".

## What makes a good painting

- The **whole creature** is visible, centred, with space around it.
- Realistic anatomy and textures, dramatic lighting, an atmospheric setting.
- No text, frames, logos, or glowing outlines.
- Square is best. Other shapes are cropped to the centre square when you add them.

## How the app stores them

- Paintings you add are cropped to a square (up to 1024 px) and saved **on that
  device**, separate from your habit history. Adding or removing art never changes
  XP, streaks or progress.
- Until a stage has its own painting, the app shows the nearest earlier painting
  (marked "Painting of an earlier stage"), or the sketch if there is none.
- Keep the originals in Photos. To make them permanent in the app for every device,
  send them to Claude and they'll be added to the repository as
  `art/creatures/<slug>-<stage>.webp` and listed in `js/creature-art.js`.

## All prompts in one place

[CREATURE-PROMPTS.md](CREATURE-PROMPTS.md) has every creature's full prompt and
evolve prompt for all four stages, generated from `js/artdirection.js`
(`node tools/make-prompts.js`). They also work in Stable Diffusion tools such as
Draw Things if you ever use one.
