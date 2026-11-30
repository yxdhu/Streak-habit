/* THE BEASTS OF THE ODYSSEY — one creature for each timed trial (js/engine.js BOSS).
   Keyed "t-" + trial key. Same fields as js/bosses.js, plus trial = the engine key. */
(function (G) {
"use strict";
Object.assign(G.BOSSLORE = G.BOSSLORE || {}, {
  "t-discipline": {
    n: "Charybdis", t: "The Maelstrom Mother", cls: "Beast of the Strait · Maelstrom", r: "A", slug: "charybdis", h: 175, e: 330, boss: "The Discipline Trial", trial: "discipline",
    look: "She does not chase ships. She is the sea's open mouth, a wheel of curved teeth turning slowly under the water, and everything that drifts too near is drawn down into her, slowly and politely, for ever.",
    anatomy: "A ring of barnacled, backward-curved teeth around a black funnel, set in slick green hide. Two dull red eyes sit on the rim above the waterline. Broken masts and hulls turn inside the funnel, where she has been collecting them for centuries.",
    sym: "Charybdis is drift. She is the habit of letting the current decide, one small concession after another, until the whole voyage turns to follow her.",
    origin: "The old sailors said she was once a hungry daughter of the sea, cursed to swallow the water three times a day. She grew into the whirlpool itself, and her hunger has never been matched by anything she swallows.",
    nature: "Rhythmic and patient. She breathes in and out on the same schedule every day, and she wins by that regularity. She is never in a hurry, because most travellers lose their line within a few days.",
    story: [
      "In the old song, the hero had one road through the strait: between the rock that snatches and the whirlpool that swallows. Go too far from one and the other has you. The only answer was a steady hand and a straight course, held at every wave.",
      "That is all this trial asks. One hundred and forty quests in fourteen days: ten a day, on every day, no heroic bursts and no gaps. Any day you drift a little toward her, she pulls a little harder the next.",
      "A good course through Charybdis is not exciting. It is the same careful stroke, repeated, until you notice that the water has gone calm behind you."
    ],
    hold: "She makes one easy skipped task feel like nothing, then another, and then the pull is yours to explain.",
    fall: "On the fourteenth day you glance back and the whirlpool is a hundred strokes behind you, turning on nothing. Charybdis sinks, still hungry, and the strait is just water.",
    rite: "Do the ordinary ten, every day. Never drift two days in a row."
  },
  "t-body": {
    n: "Polyphemos", t: "The One-Eyed Herdsman", cls: "Beast of the Cave · Cyclops", r: "A", slug: "polyphemos", h: 25, e: 38, boss: "The Body Reforging Trial", trial: "body",
    look: "A mountain of a creature crouches at the mouth of his cave with a boulder in his hands. He has one great amber eye in the middle of his brow, and he grips the rock the way other creatures grip their food.",
    anatomy: "Heavy, scarred hide in rust and ash, a ruff of matted black fur, shoulders like landslides and hands that can shut a cave. A single round amber eye burns in the centre of his forehead. Sheep bones lie scattered at his feet.",
    sym: "Polyphemos is raw strength with no road in front of it. He is the body as it is before it has been taught anything, and the cave is how long you have been shut inside your limits.",
    origin: "The sea-god's son lived alone on a green island and grew as large as the loneliness required. When strangers came to his cave he closed it with a stone no ten men could move, and kept them there.",
    nature: "Blunt, proud and enormous. He does not understand cleverness, and does not need to. He respects only what is lifted.",
    story: [
      "The song says the hero escaped him by wit, and left a boaster's name behind. But the cave is still there, and the boulder is still in the doorway.",
      "This trial does not ask you to trick him. It asks you to grow, on foot every day and under the iron four times a week, for thirty days, until the stone that once sealed you in feels like something you could carry out of the door.",
      "Polyphemos knows, deep down, that he is strong because no one ever challenged him. The first time someone lifts what he lifts, he is quiet for a long time."
    ],
    hold: "He keeps the stone in the doorway, and it feels reasonable to rest outside it one more day.",
    fall: "On the thirtieth day you take the boulder in both hands and set it aside. Polyphemos looks at his empty doorway with his one eye and, for the first time, steps back to let you pass.",
    rite: "Train four times a week and move every day. Lift what you lifted last week, then a little more."
  },
  "t-mind": {
    n: "Proteus", t: "The Old Man of the Sea", cls: "Beast of the Shore · Shapeshifter", r: "B", slug: "proteus", h: 190, e: 180, boss: "The Mind Awakening", trial: "mind",
    look: "A huge, bearded seal-beast hauls itself out of the foam, and as you watch, its mane is a lion's, its tail is a serpent's, and a tree grows from its back, dripping with seawater. Its pearl-white eyes never change.",
    anatomy: "A great seal's body, black and glistening, that will not stay one animal. A lion's mane, a serpent's coil, a sprout of branches, each half-formed and flowing into the next. Only the eyes stay the same: wide, pale and very old.",
    sym: "Proteus is knowledge. It will not give itself to anyone who grabs it once and lets go at the first change. Truth keeps changing shape because that is how it tests whether you really want it.",
    origin: "He was the herdsman of the sea-god's seals, and he knew everything that had happened and everything that would. He hid in the shapes of beasts and water so that no one could ask him anything.",
    nature: "Elusive and wise. Proteus is not hostile; he only refuses to be handled lightly. He answers the one who holds on.",
    story: [
      "In the old tale, a king lay in wait on the shore and caught the Old Man as he slept. He turned into a lion, a serpent, a leopard, water and a tree. The king held on through every one of them, and at last the Old Man gave up the way home.",
      "Reading is the same. The first pages are a lion; they bite. The next are a serpent; they slip. Then there is a day with nothing in it but water, and you want to put the book down. That is the day he is watching for.",
      "Two hundred pages in four weeks is not a lot. It is simply long enough for something that keeps changing to realise you are not going to let go."
    ],
    hold: "He changes the page into something dull, and you decide that tomorrow will be better for reading.",
    fall: "On the last page, the water in your hands goes still. Proteus lies in his own shape at last, an old seal on the sand, and tells you what you came to the shore to hear.",
    rite: "Read ten pages every session, through every shape the book takes."
  },
  "t-future": {
    n: "Lotophagos", t: "The Lotus-Eater", cls: "Beast of the Island · Dream-Moth", r: "B", slug: "lotophagos", h: 330, e: 45, boss: "The Future Builder", trial: "future",
    look: "A soft, pale, sloth-faced moth lies in the warm sand with lotus blossoms growing from its shoulders. Its eyes are half-closed, its wings are dusty and open to the sun, and it looks so peaceful that you almost lie down beside it.",
    anatomy: "A heavy, drowsy body in cream fur, claws curled in sleep, and wide, veined moth wings dusted with pollen. Pink and white lotuses grow from its back and mouth, and petals drift around it. Behind the warmth, its shadow on the sand is a little too long.",
    sym: "Lotophagos is comfortable stalling. He is not cruel, and nothing about him hurts. He is the gentle voice that says the future can wait while you rest in the present.",
    origin: "Sailors who tasted the lotus on the island forgot their ships and their homes and sat down on the shore for ever. The island kept a keeper for them, and that keeper grew into this creature, fed on forgetting.",
    nature: "Soft, warm and sleepy. He never asks you to stay and never needs to. Staying is just what happens when you do nothing.",
    story: [
      "The hero's men came ashore, ate the sweet flower, and wanted nothing else. They stopped talking about their families, their ships and their roads. The hero had to drag them back to the boats, weeping.",
      "Searching for work or an apprenticeship can feel like that island: warm days when nothing is required, nothing is rejected and nothing is lost. The longer you stay, the sweeter it gets, and the less you remember what you were looking for.",
      "Thirty days. Twenty of them spent actually searching, ten applications sent, and the lotus loses its taste. Lotophagos does not fight; he simply watches you get up, brush the petals off, and walk toward the boats."
    ],
    hold: "He tells you that today is not the day, that tomorrow will be easier, and that you have earned a rest.",
    fall: "On the thirtieth day the sand is cold underfoot. The petals blow away, and Lotophagos opens his eyes just long enough to watch you go.",
    rite: "Search a little every day, and send the application even when you are not ready."
  }
});
})(typeof window !== "undefined" ? window : globalThis);
