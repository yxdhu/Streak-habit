/* Varenthal — the world of The System.
   Pure content: monsters for every habit, materials, potions, spells, gear and dungeons.
   All of it is original. Rewards are computed from real history in engine.js;
   nothing here can change XP or lower a real-world requirement. */
(function (G) {
"use strict";
const nth = (a, n) => (n > 0 && a.length >= n ? a[n - 1] : null);

const WORLD = {
  name: "Varenthal",
  academy: "Duskhaven Academy",

  /* eight attributes */
  ATTR: {
    STR: { n: "Strength", d: "Physical strength and resistance. Grows with training and protein." },
    VIT: { n: "Vitality", d: "Health and recovery. Grows with care routines, supplements and staying smoke-free." },
    END: { n: "Endurance", d: "Stamina and sustained effort. Grows with training, cardio and core work." },
    AGI: { n: "Agility", d: "Movement and athletic performance. Grows with steps, cardio and bodyweight work." },
    INT: { n: "Intelligence", d: "Learning and intellect. Grows with reading, your store and career quests." },
    DIS: { n: "Discipline", d: "Self-control and keeping commitments. Grows with quit streaks and routines." },
    MAG: { n: "Magical Power", d: "Inner power, earned through reading, reflection and resisting temptation." },
    CHA: { n: "Presence", d: "How you carry yourself. Grows with skin, hair and LoMo work." }
  },

  /* monster ranks and the XP a defeat is worth */
  RANK: { E: 15, D: 20, C: 30, B: 40, A: 50, S: 75 },
  RANK_NAMES: { E: "E-Rank", D: "D-Rank", C: "C-Rank", B: "B-Rank", A: "A-Rank", S: "S-Rank" },

  /* materials: each monster drops the essence of its first attribute (1 per 5 defeats) */
  MAT: {
    STR: { n: "Iron Shard", c: "#ff9aa8" }, VIT: { n: "Vital Bloom", c: "#7ff0b8" }, END: { n: "Ember Heart", c: "#ffb36b" },
    AGI: { n: "Wind Feather", c: "#bfe8ff" }, INT: { n: "Lore Page", c: "#8fd2ff" }, DIS: { n: "Oath Stone", c: "#c2a8ff" },
    MAG: { n: "Mana Crystal", c: "#7aa7ff" }, CHA: { n: "Mirror Dust", c: "#ffb3e0" },
    core: { n: "Rift Core", c: "#9b7bff", d: "Dropped the first time a monster evolves (7 and 30 day streaks)." },
    ancient: { n: "Ancient Core", c: "#f2c46d", d: "Dropped when a monster reaches its ancient form (100 days)." },
    sigil: { n: "Dungeon Sigil", c: "#5fe3d6", d: "Dropped by every cleared dungeon and defeated trial boss." }
  },
  DROP_EVERY: 5,

  /* one monster per habit, by habit position. f = emblem form, h = hue, r = default rank,
     ev = names for base form and evolutions (day habits 7/30/100 days, weekly 2/8/26 weeks) */
  M: [
    { n: "The Rotting Maw", f: "slime", h: 95, r: "E", lore: "A grinning maw that feeds on every morning you skip. Two minutes of brushing starves it.", ev: ["Rotting Maw", "Festering Maw", "Plague Maw", "Ancient Maw"] },
    { n: "The Nicotine Demon", f: "demon", h: 12, r: "B", lore: "It whispers that one won't hurt. Every clean day burns another chain off your lungs.", ev: ["Nicotine Demon", "Nicotine Demon Commander", "Nicotine Demon Lord", "Ancient Nicotine Overlord"] },
    { n: "The Iron Golem", f: "golem", h: 210, r: "B", lore: "A walking fortress of rust. Only real training cracks its plates.", ev: ["Iron Golem", "Steel Golem", "Runic Golem", "Titan Golem"] },
    { n: "The Shadow Stalker", f: "stalker", h: 260, r: "C", lore: "It follows the still and the idle. Keep moving and it can never catch you.", ev: ["Shadow Stalker", "Fleetshade", "Night Hunter", "Wraithrunner"] },
    { n: "The Malnutrition Wraith", f: "wraith", h: 45, r: "E", lore: "It drains strength from empty mornings. A real breakfast dissolves it.", ev: ["Malnutrition Wraith", "Famine Wraith", "Starveling Lord", "Ancient Famine"] },
    { n: "The Hunger Beast", f: "beast", h: 28, r: "D", lore: "A beast that eats the muscle you built. Feed yourself before it feeds on you.", ev: ["Hunger Beast", "Ravenous Beast", "Gorger Alpha", "Ancient Devourer"] },
    { n: "The Chaos Goblin", f: "goblin", h: 110, r: "D", lore: "It multiplies in clutter. A clean room leaves it nowhere to hide.", ev: ["Chaos Goblin", "Goblin Gang", "Goblin Chieftain", "Goblin King of Clutter"] },
    { n: "The Knowledge Guardian", f: "guardian", h: 195, r: "C", lore: "It guards the gates of every trade. It only opens for those who keep knocking.", ev: ["Knowledge Guardian", "Archive Sentinel", "Gatekeeper of Trades", "Ancient Gate Warden"] },
    { n: "The Fortune Seeker", f: "spirit", h: 50, r: "C", lore: "A wisp that hoards opportunity. Each application you send pulls one free.", ev: ["Fortune Seeker", "Coin Wisp", "Fate Broker", "Ancient Lord of Fortune"] },
    { n: "The Night Hunger Beast", f: "beast", h: 330, r: "D", lore: "The Hunger Beast's twin, awake in the evening. It has its own appetite and its own streak.", ev: ["Night Hunger Beast", "Ravenous Night Beast", "Moon Gorger", "Ancient Night Devourer"] },
    { n: "The Midnight Maw", f: "slime", h: 160, r: "E", lore: "The Rotting Maw's nocturnal cousin. It grows fat on nights without brushing.", ev: ["Midnight Maw", "Gloom Maw", "Dread Maw", "Ancient Midnight Maw"] },
    { n: "The Restless Spirit", f: "spirit", h: 240, r: "E", lore: "It rattles your nights and steals your calm. The evening ritual puts it to rest.", ev: ["Restless Spirit", "Sleepless Shade", "Insomnia Wraith", "Ancient Unrest"] },
    { n: "The Untamed Beast", f: "beast", h: 75, r: "E", lore: "A wild mane with a mind of its own. Regular care tames it.", ev: ["Untamed Beast", "Wild Mane", "Tangle Fiend", "Ancient Mane Lord"] },
    { n: "The Stiffness Demon", f: "golem", h: 300, r: "D", lore: "It turns flesh to stone, one skipped session at a time.", ev: ["Stiffness Demon", "Rigor Fiend", "Petrified Lord", "Ancient Stoneflesh"] },
    { n: "The Lurking Phantom", f: "wraith", h: 280, r: "C", lore: "It waits in idle moments and late nights. Every day you resist, it fades further.", ev: ["Lurking Phantom", "Phantom Tempter", "Phantom Sovereign", "Ancient Phantom"] },
    { n: "The Hollow Craving", f: "spirit", h: 350, r: "C", lore: "An emptiness that wants to be filled the easy way. Starve it of what it asks for.", ev: ["Hollow Craving", "Craving Fiend", "Craving Lord", "Ancient Hollow"] },
    { n: "The Ignorance Wraith", f: "wraith", h: 205, r: "D", lore: "A fog that settles on idle minds. Ten pages a day clear the air.", ev: ["Ignorance Wraith", "Fog Wraith", "Veil Wraith", "Abyssal Wraith"] },
    { n: "The Gilded Lure", f: "demon", h: 45, r: "C", lore: "It glitters to pull you off your path. Walk past it and its shine dulls.", ev: ["Gilded Lure", "Gilded Trickster", "Gilded Tyrant", "Ancient Gilded One"] },
    { n: "The Corruption Slime", f: "slime", h: 135, r: "E", lore: "It creeps across neglected skin. The morning routine dissolves it.", ev: ["Corruption Slime", "Blight Ooze", "Rot Colossus", "Ancient Blight"] },
    { n: "The Night Corruption", f: "slime", h: 285, r: "E", lore: "The slime returns at dusk. The night routine sends it back.", ev: ["Night Corruption", "Dusk Ooze", "Eclipse Colossus", "Ancient Night Blight"] },
    { n: "The Smoke-Mirror Echo", f: "mirror", h: 15, r: "D", lore: "A mirror that repeats every excuse you've made. Speak honestly to the camera and it cracks.", ev: ["Smoke-Mirror Echo", "Echo of Ash", "Ash Mirror Lord", "Ancient Ash Mirror"] },
    { n: "The Reflection Warden", f: "mirror", h: 190, r: "C", lore: "It shows you only the body you had. Record the one you're building and it yields.", ev: ["Reflection Warden", "Glass Sentinel", "Mirror Colossus", "Ancient Reflection"] },
    { n: "The Mask Mimic", f: "mirror", h: 320, r: "D", lore: "It wears a borrowed face. Show up for your own and it loses its disguise.", ev: ["Mask Mimic", "Many-Faced Mimic", "Mimic Sovereign", "Ancient Mimic"] },
    { n: "The Idle Merchant", f: "guardian", h: 40, r: "C", lore: "It sells you tomorrow's excuses. Thirty focused minutes on your store bankrupt it.", ev: ["Idle Merchant", "Ledger Ghoul", "Coin Wyrm", "Ancient Market Wyrm"] },
    { n: "The Coin Leech", f: "slime", h: 55, r: "D", lore: "It drinks from every impulse buy. A day of restraint leaves it starving.", ev: ["Coin Leech", "Purse Leech", "Gold-Gorged Leech", "Ancient Leech"] }
  ],
  EVO_D: [7, 30, 100],
  EVO_W: [2, 8, 26],

  /* calisthenics from Training's Daily tab: a small reward once per exercise per day */
  CAL: { "Sit-ups": ["END"], "Pull-ups": ["STR", "AGI"], "Push-ups": ["STR"], "Hanging leg raises": ["END"], "Plank": ["END"], "Dips": ["STR"] },
  CAL_XP: 5,
  PR_XP: 15,

  /* dungeons: floors cleared in order, each counting real completions from the floor's start */
  DUN: [
    { k: "discipline", n: "The Dungeon of Discipline", boss: "The Lord of Procrastination", f: "demon", h: 280, xp: 450, a: ["DIS"],
      d: "Order your space, guard your purse, then face the Lord of Procrastination.",
      floors: [
        { n: "Floor 1 · The Cluttered Hall", obj: [{ n: "Room Clean", h: [6], need: 5 }] },
        { n: "Floor 2 · The Vault of Restraint", obj: [{ n: "Days without unnecessary spending", h: [24], need: 7 }, { n: "Room Clean", h: [6], need: 3 }] },
        { n: "Boss · The Lord of Procrastination", boss: 1, obj: [{ n: "Days searching for Ausbildung or work", h: [7, 8], need: 8 }, { n: "Applications sent", k: "apps", need: 5 }] }] },
    { k: "forest", n: "The Forest of Physical Trials", boss: "The Titan of Weakness", f: "golem", h: 25, xp: 500, a: ["STR", "END", "AGI"],
      d: "Move through the forest, train in its clearings, then bring down the Titan.",
      floors: [
        { n: "Floor 1 · The Moving Paths", obj: [{ n: "10K steps or 45 min cardio", h: [3], need: 7 }] },
        { n: "Floor 2 · The Training Grounds", obj: [{ n: "Training workouts", h: [2], need: 6 }] },
        { n: "Boss · The Titan of Weakness", boss: 1, obj: [{ n: "Training workouts", h: [2], need: 10 }, { n: "Workouts with a personal record", k: "pr", need: 2 }] }] },
    { k: "library", n: "The Library of Forgotten Knowledge", boss: "The Beast of Ignorance", f: "wraith", h: 205, xp: 450, a: ["INT", "MAG"],
      d: "Read your way through the stacks and confront the Beast of Ignorance.",
      floors: [
        { n: "Floor 1 · The Dusty Stacks", obj: [{ n: "Reading sessions", h: [16], need: 7 }] },
        { n: "Floor 2 · The Sealed Archive", obj: [{ n: "Reading sessions", h: [16], need: 10 }, { n: "Store sessions", h: [23], need: 4 }] },
        { n: "Boss · The Beast of Ignorance", boss: 1, obj: [{ n: "Reading sessions", h: [16], need: 14 }] }] },
    { k: "abyss", n: "The Abyss of Addiction", boss: "The Ancient Nicotine Overlord", f: "demon", h: 5, xp: 600, a: ["DIS", "VIT", "MAG"],
      d: "Descend through the cravings. At the bottom waits the Overlord itself.",
      floors: [
        { n: "Floor 1 · The Whispering Ledge", obj: [{ n: "Days clean on every quit habit", k: "cleanAll", need: 3 }] },
        { n: "Floor 2 · The Hall of Temptation", obj: [{ n: "Days clean on every quit habit", k: "cleanAll", need: 7 }] },
        { n: "Boss · The Ancient Nicotine Overlord", boss: 1, obj: [{ n: "Smoke-free days", k: "clean", h: [1], need: 21 }] }] },
    { k: "fortress", n: "The Fortress of Strength", boss: "The Iron Tyrant", f: "golem", h: 0, xp: 550, a: ["STR", "VIT"],
      d: "Fuel the body, train the body, then storm the fortress.",
      floors: [
        { n: "Floor 1 · The Outer Wall", obj: [{ n: "Days with Protein 1 and Protein 2", h: [5, 9], all: 1, need: 7 }] },
        { n: "Floor 2 · The Barracks", obj: [{ n: "Training workouts", h: [2], need: 8 }] },
        { n: "Boss · The Iron Tyrant", boss: 1, obj: [{ n: "Training workouts", h: [2], need: 8 }, { n: "Days with Protein 1 and Protein 2", h: [5, 9], all: 1, need: 14 }] }] },
    { k: "labyrinth", n: "The Labyrinth of Consistency", boss: "The Shadow of Inconsistency", f: "stalker", h: 250, xp: 600, a: ["DIS", "MAG"],
      d: "Strong days, again and again. The Shadow only falls to steady footsteps.",
      floors: [
        { n: "Floor 1 · The First Turn", obj: [{ n: "Days with 10+ quests completed", k: "busy", min: 10, need: 5 }] },
        { n: "Floor 2 · The Endless Corridor", obj: [{ n: "Days with 10+ quests completed", k: "busy", min: 10, need: 10 }] },
        { n: "Boss · The Shadow of Inconsistency", boss: 1, obj: [{ n: "Days with 12+ quests completed", k: "busy", min: 12, need: 14 }] }] }
  ],

  /* potions: unlock with a real milestone, crafted from materials; drinking gives a one-day aura */
  POT: [
    { k: "vit", n: "Potion of Vitality", r: "Uncommon", c: "#5fe3a6", d: "A green draught that hums with life.", need: { VIT: 3, MAG: 1 }, req: "Vitality level 3", f: C => C.attrLv("VIT", 3) },
    { k: "focus", n: "Focus Potion", r: "Uncommon", c: "#4cb3ff", d: "Clears the fog for a single scholar's night.", need: { INT: 3, MAG: 1 }, req: "10 reading sessions", f: C => nth(C.logs(16), 10) },
    { k: "glow", n: "Mirror Tonic", r: "Uncommon", c: "#ff8fd0", d: "Your reflection stands a little taller.", need: { CHA: 3, VIT: 1 }, req: "Presence level 3", f: C => C.attrLv("CHA", 3) },
    { k: "recover", n: "Potion of Recovery", r: "Uncommon", c: "#8fe0ff", d: "Brewed only by those who know when to rest.", need: { VIT: 2, DIS: 2 }, req: "Clear Iron Week 4 times (training with rest days)", f: C => nth(C.weekly("iron"), 4) },
    { k: "str", n: "Elixir of Strength", r: "Rare", c: "#ff6f86", d: "Thick, red and heavy. Iron in a bottle.", need: { STR: 4, core: 1 }, req: "12 Training workouts", f: C => nth(C.logs(2), 12) },
    { k: "end", n: "Elixir of Endurance", r: "Rare", c: "#ffb36b", d: "It burns slowly, like a long road.", need: { END: 3, AGI: 2 }, req: "20 step or cardio quests", f: C => nth(C.logs(3), 20) },
    { k: "dis", n: "Potion of Discipline", r: "Rare", c: "#9b7bff", d: "Bitter. You drink it anyway.", need: { DIS: 5, core: 1 }, req: "A 14-day streak on any habit", f: C => C.msFirst(14) },
    { k: "phoenix", n: "Phoenix Draught", r: "Legendary", c: "#f2c46d", d: "Brewed from the ashes of a broken streak rebuilt.", need: { ancient: 1, sigil: 1, MAG: 3 }, req: "Discover the Comeback hidden quest", f: C => C.hq("comeback") }
  ],

  /* spells: learned at Duskhaven through real milestones. The signature spell plays when you slay a monster. */
  SPELL: [
    { k: "lumen", n: "Lumen Script", c: "#8fe0ff", d: "Runes of light that reveal what you're learning.", req: "Intelligence level 5", f: C => C.attrLv("INT", 5) },
    { k: "aegis", n: "Aegis Ward", c: "#5fe3d6", d: "A shield woven from unbroken days.", req: "A 14-day streak on any habit", f: C => C.msFirst(14) },
    { k: "ember", n: "Ember Lance", c: "#ff8a5c", d: "A spear of fire forged in the gym.", req: "12 Training workouts", f: C => nth(C.logs(2), 12) },
    { k: "gale", n: "Gale Step", c: "#bfe8ff", d: "Wind at your heels.", req: "Agility level 5", f: C => C.attrLv("AGI", 5) },
    { k: "thread", n: "Summoning Thread", c: "#c2a8ff", d: "Pulls the hardest tasks toward you.", req: "Defeat 20 C-Rank or higher monsters", f: C => nth(C.hardDefeats, 20) },
    { k: "veil", n: "Veil of Stillness", c: "#9b7bff", d: "Silence for cravings and noise.", req: "30 clean days on any quit habit", f: C => C.quitReach(30) },
    { k: "bloom", n: "Verdant Bloom", c: "#7ff0b8", d: "Life returns where you tend it.", req: "Vitality level 8", f: C => C.attrLv("VIT", 8) },
    { k: "rift", n: "Riftbreaker", c: "#f2c46d", d: "The ultimate art of Duskhaven. It tears a gate shut.", req: "Reach level 30", f: C => C.lvDate(30) }
  ],

  /* gear: earned from milestones, never random. Power only raises Combat Power. */
  RARITY: { Common: { p: 5, c: "#9aa6c8" }, Uncommon: { p: 10, c: "#5fe3a6" }, Rare: { p: 20, c: "#4cb3ff" }, Epic: { p: 35, c: "#b48cff" }, Legendary: { p: 60, c: "#f2c46d" }, Mythic: { p: 100, c: "#ff6f91" } },
  SLOTS: { wand: "Wand", robe: "Robe", armor: "Armour", ring: "Ring", tome: "Book", weapon: "Weapon", amulet: "Accessory", artifact: "Artifact" },
  ITEM: [
    { k: "w1", s: "wand", n: "Apprentice Wand", r: "Common", req: "Reach level 2", f: C => C.lvDate(2) },
    { k: "r1", s: "robe", n: "Duskhaven Robe", r: "Common", req: "Complete 25 quests", f: C => nth(C.allDone, 25) },
    { k: "a1", s: "armor", n: "Hunter's Leather Vest", r: "Common", req: "5 Training workouts", f: C => nth(C.logs(2), 5) },
    { k: "g1", s: "ring", n: "Copper Oath Ring", r: "Uncommon", req: "A 7-day streak on any habit", f: C => C.msFirst(7) },
    { k: "t1", s: "tome", n: "Tome of First Light", r: "Uncommon", req: "10 reading sessions", f: C => nth(C.logs(16), 10) },
    { k: "x1", s: "artifact", n: "Lantern of Duskhaven", r: "Uncommon", req: "A 7-day reading streak", f: C => C.habitMs(16, 7) },
    { k: "e1", s: "weapon", n: "Stalker's Fang Dagger", r: "Rare", req: "30 step or cardio quests", f: C => nth(C.logs(3), 30) },
    { k: "e2", s: "weapon", n: "Golemfist Gauntlets", r: "Rare", req: "20 Training workouts", f: C => nth(C.logs(2), 20) },
    { k: "w2", s: "wand", n: "Rowan Wand of Focus", r: "Rare", req: "Intelligence level 8", f: C => C.attrLv("INT", 8) },
    { k: "m1", s: "amulet", n: "Amulet of the Comeback", r: "Rare", req: "Discover the Comeback hidden quest", f: C => C.hq("comeback") },
    { k: "r2", s: "robe", n: "Robe of the Night Scholar", r: "Rare", req: "50 reading sessions", f: C => nth(C.logs(16), 50) },
    { k: "a2", s: "armor", n: "Rift-Steel Plate", r: "Epic", req: "Clear the Forest of Physical Trials or the Fortress of Strength", f: C => C.dunFirst(["forest", "fortress"]) },
    { k: "g2", s: "ring", n: "Ring of Unbroken Will", r: "Epic", req: "30 clean days on any quit habit", f: C => C.quitReach(30) },
    { k: "t2", s: "tome", n: "Grimoire of the Veil", r: "Epic", req: "Clear the Library of Forgotten Knowledge", f: C => C.dunFirst(["library"]) },
    { k: "m2", s: "amulet", n: "Crown-Shard Amulet", r: "Epic", req: "Reach C-Rank", f: C => C.rankDate(2) },
    { k: "x2", s: "artifact", n: "Riftgate Compass", r: "Epic", req: "Clear 3 dungeons", f: C => nth(C.dunClears, 3) },
    { k: "w3", s: "wand", n: "Wand of the Ancient Rift", r: "Legendary", req: "Reach level 30", f: C => C.lvDate(30) },
    { k: "r3", s: "robe", n: "Mantle of the Hundred Days", r: "Legendary", req: "A 100-day streak on any habit", f: C => C.msFirst(100) },
    { k: "e3", s: "weapon", n: "Overlord's Ashen Blade", r: "Legendary", req: "100 smoke-free days in a row", f: C => C.habitMs(1, 100) },
    { k: "x3", s: "artifact", n: "Heart of Varenthal", r: "Mythic", req: "Reach S-Rank", f: C => C.rankDate(5) }
  ],

  /* the System's daily message, picked by date */
  WHISPERS: [
    "A new day has begun. The monsters have returned to their lairs.",
    "System Notification: Your daily quests are available.",
    "The Rift is quiet this morning. Use it.",
    "Warning: Monsters grow bolder when they go unchallenged.",
    "Every hunter at Duskhaven started at E-Rank.",
    "The System records effort, not perfection.",
    "A missed day is not a lost war. Return and fight.",
    "Strength is built in repetitions no one sees.",
    "The gates open for those who keep showing up."
  ]
};
G.WORLD = WORLD;
if (typeof module !== "undefined" && module.exports) module.exports = WORLD;
})(typeof window !== "undefined" ? window : globalThis);
