/* THE GUARDIANS OF THE GATES — the dungeon bosses of Varenthal.
   One creature guards the bottom of each dungeon, and one stands at the gate of Iron Week.
   k = dungeon key (js/world.js DUN) or "iron" for the weekly boss · slug = painting in art/creatures/<slug>-0.webp
   kapnomora is not repeated here: the Abyss opens her own card from the Bestiary. */
(function (G) {
"use strict";
G.BOSSLORE = {
  discipline: {
    n: "Mellonax", t: "The Lord of Tomorrow", cls: "Guardian of the Gates · Sloth-Lord", r: "A", slug: "mellonax", h: 270, e: 40, boss: "The Lord of Procrastination",
    look: "A black ram the size of a cathedral lies curled on a hill of letters nobody opened. Pale sand runs from its cracked ribs, and has been running for longer than the hall has had a roof.",
    anatomy: "Wide spiralling horns, hung with dead clock hands on rusted chains. Rows of sealed eyelids line its back like sleeping windows. Cobweb, moss and dust cover it, and the sand never stops falling from its chest.",
    sym: "Mellonax is the sentence 'I will do it tomorrow', grown to the size of a beast. The sand is your hours leaving. The shut eyes are every task you decided not to look at yet.",
    origin: "The first people of Varenthal swore to begin their great works at dawn. Dawn came, and they said: not today. Mellonax rose from the first unfinished promise. He has never harmed anyone. He only waits, and waiting has been enough to bury kingdoms.",
    nature: "Gentle, warm and patient. Mellonax never argues. He lets you lie down beside him, tells you the work will still be there, and he is right: it will be, a little larger each time.",
    story: [
      "Long ago a mason named Orsa began a tower. She laid the first stone, then looked at the sky and decided the weather was wrong. Next morning she decided she was tired. By the third day the stone had a shadow, and in the shadow lay something very large and very comfortable.",
      "'Rest,' said Mellonax. 'The tower is not going anywhere.' Orsa rested. The tower stayed one stone tall for forty years, and when she finally rose, the shadow had its own horns.",
      "Now he lies at the bottom of the Dungeon of Discipline, on a heap of scrolls that were once someone's good intentions. He cannot be fought with strength or fury. He is undone only by a small act done at once: one cleared room, one application sent, one thing begun before the feeling arrives."
    ],
    hold: "He sells you a better time that never comes. Each delay feels free, and each one is paid for in sand.",
    fall: "When the last application is sent and the last hall is clear, the sand stops falling. Mellonax lifts his head, looks at the sky, and for the first time in an age it is morning. He gets up.",
    rite: "Begin the smallest piece now, before you feel ready. Clean the room. Send the application."
  },
  forest: {
    n: "Asthenos", t: "The Hollow Titan", cls: "Guardian of the Gates · Titan", r: "A", slug: "asthenos", h: 140, e: 0, boss: "The Titan of Weakness",
    look: "A giant of grey stone and dead wood stoops between the trees. His ribs are hollow, his arms are strangled by black vines, and in his empty eye sockets only moss is growing.",
    anatomy: "Cracked, pitted stone skin. A rib cage with nothing inside it. Long arms that drag on the ground, and a broken tree trunk he leans on to stay upright. Two red embers burn far back in his skull, the last of what he once was.",
    sym: "Asthenos is the body that was never asked to do anything. He is not evil; he is unused. The vines are the habits that bound him, and the hollow chest is strength that was never built.",
    origin: "In the age of the Forge-Aurochs, a titan was set to guard the forest paths. No one ever came to train with him, so he sat down. He grew still, the forest grew over him, and his strength turned to stone.",
    nature: "Slow, heavy and sad. Asthenos does not hunt. He blocks the path, and anyone too weak to push past turns back and never knows how close they were.",
    story: [
      "The old rangers say the forest was once full of the sound of feet. Runners, climbers, carriers. The Titan stood at the clearing's heart and watched them grow strong, and was glad.",
      "Then the paths emptied. The Titan waited for one summer, then ten. He stopped lifting stones and stopped walking. Moss crept up his legs, vines wound round his arms, and he forgot what his own strength felt like.",
      "He stands there still, bigger than any tree, holding the forest closed. The way through is not a spell. It is steps taken on the moving paths, and iron lifted in the training grounds, again and again, until his stone gives way before something that has become stronger than he is."
    ],
    hold: "He makes the first step feel pointless, and the second one heavy. Weakness feeds on 'not today'.",
    fall: "When your last personal record lands, a crack runs from his brow to his heel. The vines let go, and the Titan, grey and enormous, finally lies down to rest.",
    rite: "Move every day. Train until the weights are no longer his."
  },
  library: {
    n: "Agnoön", t: "The Blind Archivist", cls: "Guardian of the Gates · Chimera", r: "A", slug: "agnoon", h: 220, e: 48, boss: "The Beast of Ignorance",
    look: "A huge owl-bear sits among toppled shelves, its feathers cut from scorched book pages. Its eyes are stitched shut with black thread, and above them rise antlers made of burnt spines.",
    anatomy: "Heavy shoulders, bear's paws with silver claws, an owl's face and a hooked black beak. The page-feathers rustle when it breathes, and every burned page shows half a sentence. Its eyes are sewn shut, but a yellow glow burns under the stitches.",
    sym: "Agnoön is not a creature that cannot read. It is one that has chosen not to. The stitches are the excuse, the burnt pages are what you could have known, and the candle that never goes out is how close the answer always was.",
    origin: "When the first Library of Varenthal burned, a great owl sat among the ashes and refused to leave. It decided it would rather not see what was lost. It sewed its own eyes shut, and the burnt pages grew into its wings.",
    nature: "Proud and drowsy. Agnoön will explain, at length and with total confidence, things it has never read. It is angriest when you open a book.",
    story: [
      "A scholar once asked the beast what lay in the lowest vault. 'Nothing worth knowing,' said Agnoön, and it said so with such calm that the scholar went home. The vault held the thing she had been looking for all her life.",
      "The beast has done this to a thousand scholars. It does not forbid reading. It makes reading seem unnecessary, a little tiring, something for later.",
      "Page by page, the beast shrinks. Ten pages a day take a few thread-stitches out of its eyes; fourteen reading sessions in a row will open them. It does not like what it sees, which is itself, and how much it never knew."
    ],
    hold: "It says you already know enough. Each page you skip feels harmless, and the shelves keep burning anyway.",
    fall: "When your last session ends, the thread snaps. Agnoön opens its eyes onto a library full of light, and for the first time reads a single page. It stays to read the rest.",
    rite: "Read ten pages. Then one more session tomorrow."
  },
  fortress: {
    n: "Sideros", t: "The Iron Tyrant", cls: "Guardian of the Gates · War-Beast", r: "S", slug: "sideros", h: 8, e: 18, boss: "The Iron Tyrant",
    look: "A war-rhinoceros the size of a gatehouse crouches in the courtyard, plated in riveted iron. A furnace glows in his chest, and chains hang from his horn.",
    anatomy: "Iron plates grafted into grey hide, with spiked shoulder-guards like rams' horns. A furnace-mouth in his chest, steam hissing at every joint, and claws like iron anchors. He is not a machine; the plates are his own, grown and then hammered flat.",
    sym: "Sideros is strength that serves nothing. He has more power than he can use, and a fortress to guard that no one is attacking. He is what a body becomes when it is fed and trained, but with no purpose to point it at.",
    origin: "The Iron Kings built their fortress around a single beast and fed him the best iron and meat in the land. He grew to love being fed more than the work the food was for. When the kings died, he stayed, still guarding, still hungry.",
    nature: "Bored and enormous. Sideros respects only force that has been earned. Beg him, and he laughs. Arrive fed and trained, and he stands up.",
    story: [
      "The fortress has three gates. At the outer wall you must prove you can feed the body: protein at dawn and protein at dusk, seven days running. At the barracks you must prove you can use it. Only then do the doors of the keep open.",
      "Sideros sits at the very centre, chained to nothing, daring you. Those who come underfed are crushed. Those who come untrained are trampled. A few who come ready find that he has been waiting a very long time for someone to be worth fighting.",
      "He is not cruel. He is a test, and he has only ever measured one thing: whether you did the work."
    ],
    hold: "He tempts you to skip a meal, skip a session, and still arrive. He has watched that fail for ten thousand years.",
    fall: "Eight sessions, two weeks of fuel, and the last plate on his flank cracks. The furnace dies down to embers. Sideros bows his horned head, the first creature to bow in that courtyard, and the gate swings open.",
    rite: "Eat your protein, then train. Both, on the same day, every day."
  },
  labyrinth: {
    n: "Skiaklon", t: "The Shadow That Wavers", cls: "Guardian of the Gates · Stalker", r: "S", slug: "skiaklon", h: 255, e: 215, boss: "The Shadow of Inconsistency",
    look: "A tall, long-legged hound of shadow lopes down a mirrored corridor. Its body fades into mist, and two ghost-copies of it follow a step behind, never quite in time with the one in front.",
    anatomy: "A black, whip-thin hound with legs too long for its body, a face with no snout to speak of and pale, hollow eyes. Its edges blur. Several afterimages trail it, each a slightly different animal, each slightly off.",
    sym: "Skiaklon is every version of you that only showed up some days. The copies behind it are the weeks you started and did not finish. The one in front is whichever of them is winning today.",
    origin: "A traveller once swore to walk the Endless Corridor every day. He walked it for nine days, then stopped. His shadow kept going, and when it came back it had learned to walk without him.",
    nature: "Quick, restless and ever-changing. Skiaklon never fights the same way twice, and he does not need to. He only needs you to forget what you did yesterday.",
    story: [
      "The Labyrinth of Consistency has no walls that matter. Its corridors repeat, and the only way through is to keep walking the same direction, even when it looks like the same hall again.",
      "Skiaklon thrives on a good day followed by a bad one, then a good one, then a gap. Each gap gives him another copy. A week of strong days, and the copies fall behind. Two weeks, and they lose the thread.",
      "He cannot be struck. He can only be outlasted: fourteen days with twelve quests each, one after another, until the only shadow left in the corridor is your own, walking in step with you."
    ],
    hold: "He makes one missed day feel like the end of the streak, and one great day feel like enough. Both are his.",
    fall: "On the fourteenth day, the copies fold into one, and the one stops running. Skiaklon sits, a plain black hound, looks up at you, and falls in beside you. It is the shadow that walks where you do.",
    rite: "Do the ordinary things on the ordinary days. Showing up beats being perfect."
  },
  iron: {
    n: "Phylax", t: "The Iron Warden", cls: "Guardian of the Gates · Gate-Beast", r: "B", slug: "phylax", h: 28, e: 40, boss: "The Iron Warden",
    look: "An enormous bronze-shelled tortoise with the horns of an aurochs stands where the mountain road narrows. Its shell is a walking gatehouse, and a lantern burns steadily behind its jaw.",
    anatomy: "A domed shell of riveted bronze plates carved with rune slabs, thick pillar legs scaled like old bark, curved black horns and a calm, heavy face. The lantern in its throat has not gone out in a thousand years.",
    sym: "Phylax is the week itself: slow, patient and impossible to rush. He asks for the same effort every seven days and gives the same fair answer. Rest days never hurt him; he counts them as part of the work.",
    origin: "When the first roads were cut through the mountains, the road-builders needed someone to decide who was ready to cross. They carved a tortoise from the mountain's bronze heart and gave it a lantern. It has kept that post ever since.",
    nature: "Stern, fair and unhurried. Phylax does not punish a week that fell short. He simply stands, and the week resets, and he asks again.",
    story: [
      "Every Monday the Warden stands up at the pass. Every Sunday night he lies down. In between, each workout you complete is one blow he cannot return, because he is not trying to hurt you. He is trying to see whether you will keep coming back.",
      "Travellers who rest on the rest days and train on the training days find him easy. Travellers who train once, wildly, then vanish for a week find him exactly as stubborn as before.",
      "Phylax teaches the mountain's oldest rule: strength is a rhythm, not a flood. Keep the rhythm, and the Warden opens the gate every single week, with the lantern raised."
    ],
    hold: "He tempts you to one huge effort followed by silence. The Warden has seen a thousand of those, and remembers none.",
    fall: "When your last workout of the week lands, Phylax lowers his horns, lifts the lantern and steps aside. The pass is open until Monday. Then he stands up again.",
    rite: "Train on your training days, rest on your rest days, and hit your weekly count."
  }
};
})(typeof window !== "undefined" ? window : globalThis);
