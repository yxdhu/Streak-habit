/* Art direction for the creatures of Varenthal (data only).
   One shared style, then for every creature: its design (anatomy, silhouette, materials, face),
   setting, palette, and four separately composed stages (pose, body, lighting, camera).
   buildPrompt() turns this into prompts for any image generator (Gemini, ChatGPT, Stable Diffusion…).
   Stage 0 is generated from scratch; stages 1–3 are best made by editing the stage-0 image,
   so the creature keeps its identity. */
(function (G) {
  const STYLE = {
    common: "Dark-fantasy creature concept art for an ancient, forgotten mythology. One original mythical creature painted as a cinematic, realistic, three-dimensional illustration: believable anatomy, musculature and joints; richly detailed skin, scales, hide, fur, feathers or chitin with scars, wear and natural ancient markings; dramatic volumetric lighting and atmospheric depth; the quality of a AAA game creature concept painting.",
    vice: "Mood: menacing, predatory and wrong. Cold shadows, haze and a single sickly accent light.",
    virtue: "Mood: majestic, sacred and powerful. Warm rim light, god rays and a sense of awe.",
    frame: "Square 1:1 image. The entire creature is visible from head to tail, centred, filling about two-thirds of the frame, with space above and below it.",
    avoid: "No text, letters, logos, frames or borders. Not a cartoon, icon, vector, flat silhouette or glowing outline drawing. No people. Not a dragon."
  };
  const LABEL = { vice: ["Full power", "Wounded", "Bound", "Sealed"], virtue: ["Fledgling", "Awakened", "Exalted", "Ancient"] };

  const C = {
    /* ---------------- THE HUNGERING: vices ---------------- */
    kapnomora: {
      core: "An enormous ash-born predator with a skeletal, reptilian body on four elongated, too-long limbs ending in hooked charcoal claws. Its armour is plates of charred obsidian split by glowing cracks through which smoke constantly leaks. Its long, distorted skull has a narrow snout, ember-filled eye sockets and a throat that glows orange like a drawn cigarette. Tattered membranes of smoke hang from its spine like torn sails. It looks ancient, diseased and predatory.",
      setting: "jagged black reef rocks in a sea of grey ash under a smoky night sky, ash falling like snow",
      palette: "charcoal black, ash grey, ember orange",
      st: [
        "Rearing up on the reef with its neck stretched toward the viewer, jaws wide, exhaling a torrent of smoke and embers. Every crack in its armour blazes orange. Low camera looking up, ash storm swirling around it.",
        "Crouched and defensive. One obsidian plate has shattered off its flank, exposing brittle grey bone; a foreleg drags; the smoke-sails are torn to rags and half its cracks have gone dark. The embers in its eye sockets are dimming. Eye-level camera, ash slowly settling.",
        "Pinned flat across the reef by heavy black iron chains staked deep into the rock. Its body is thinner and greyer, ribs heaving, only a dull red glow left in its throat, a thin trickle of smoke. High camera looking down on it.",
        "Curled and motionless, its whole body turned to cold grey ash-stone like a fossil half sunk into the reef. Mouth closed, no smoke, no glow at all. Clean pale dawn light and clear air for the first time. Wide, calm camera."
      ]
    },
    lotophagon: {
      core: "A tall, unsettling many-limbed creature rising from a lake of glowing lotus. A long, pale, almost boneless torso is held up by eight thin jointed limbs, part heron leg, part spider leg. Dozens of small violet eyes sit in lotus-pod pits across its face and shoulders, each looking a different way. Instead of a mouth it has a ring of soft feeding tendrils that unfurl like petals and sip from floating glowing blossoms. Translucent skin with violet veins.",
      setting: "a misty black lake covered in glowing lotus flowers at night, drifting motes of pollen light",
      palette: "deep violet, black water, sickly pink-white glow",
      st: [
        "Towering over the lake with its limbs splayed wide, every eye open and glowing, feeding tendrils fanned out over hundreds of shining blossoms, pollen light swirling. Low, wide camera.",
        "Swaying unsteadily. Half its eyes are closed and clouded, two limbs are broken and folded, its tendrils hang limp and the blossoms around it are dark and wilting. Eye-level camera.",
        "Crouched on the shore, its limbs bound by thick growths of white salt crystal climbing up from the drying ground. The lotus around it has gone grey; only a few eyes are faintly lit. High camera.",
        "A withered, collapsed husk of grey petal-skin and dry folded limbs lying on a cracked, dry lake bed. Every eye is closed, there is no glow. Plain dawn light. Wide, quiet camera."
      ]
    },
    kenos: {
      core: "A subterranean abyssal predator from a bottomless sinkhole in the sea floor. A thick, eyeless, worm-like body of dark wet leathery hide, scarred and crusted with barnacles. Its head is a single enormous circular jaw ringed with layer upon layer of inward-pointing teeth spiralling down its throat. Long pale whisker-feelers and pitted sensory organs around the rim taste the water.",
      setting: "a dark sea strait at night spiralling into a whirlpool, faint bioluminescent particles",
      palette: "black-teal water, bone-white teeth, deep red throat",
      st: [
        "Erupting upward out of the whirlpool with the full circular maw open toward the viewer, rows of teeth visible deep inside the throat, feelers lashing, spray everywhere. Camera low at the water surface looking into the maw.",
        "Lower in the water and twisting. Several rows of teeth are cracked or missing, a feeler is torn off, ragged wounds cross its hide, and the whirlpool is slowing. Side camera.",
        "Half submerged, its maw forced half closed by heavy black chains stretched across the strait between two rock pillars; its body strains against them. The water is almost still. High camera.",
        "Shrunken and coiled on the sea floor, the great maw grown shut with wrinkled scar tissue, feelers limp, motionless. Dim blue light from far above. Underwater side camera."
      ]
    },
    chrysomas: {
      core: "A parasitic golden sea-hydra. One bloated, pulsing body of liquid-gold skin is anchored to the rock by root-like feeding tubes. Seven long, thin necks of jointed gold-plated vertebrae rise from it, each ending in a different eyeless head that holds a glittering bait in its jaws: a coin, a jewel, a key, a small glowing pane of light. Beneath the beautiful gold, raw red flesh shows at every joint.",
      setting: "shallow tide pools on a rocky shore at dusk",
      palette: "liquid gold, raw crimson, dark slate",
      st: [
        "All seven necks raised and fanned out like a crown, baits glittering toward the viewer, body pulsing and glowing. Low sun blazing behind it. Low camera.",
        "Three necks burned down to blackened stumps, gold plating flaking away to raw flesh, the remaining heads drooping, baits dropped into the water. Overcast light. Eye-level camera.",
        "Its golden skin turning to dull grey lead from the feeding tubes upward, coils weighed down into the mud, only two heads still twitching. Cold grey light. High camera.",
        "A sunken leaden husk on the sea floor, its necks folded and fused together, the baits rusted and scattered, no shine at all. Still blue-green underwater light. Side camera."
      ]
    },
    charyx: {
      core: "An ancient hoarding beast like a colossal hermit crab. Armoured legs of layered bronze-green chitin; two enormous mismatched crushing claws with serrated metallic edges; a heavy beetle-like head with mandible jaws and clusters of stalked eyes. It has no shell of its own: on its back it wears a towering hoard of coins, chests, crates and boxed goods fused into its soft pale abdomen by metallic veins. Dangerous and possessive.",
      setting: "a sea cave heaped with treasure, wet rocks, cold light glinting off coins",
      palette: "verdigris bronze, tarnished gold, pale flesh",
      st: [
        "Rearing over the viewer with both claws raised and open, mandibles spread, every stalked eye fixed forward, its hoard piled impossibly high. Low camera.",
        "Its hoard cracking and avalanching off its back; one claw broken at the joint, chitin chipped and scraped; it scrambles to hold the pile together. Side camera.",
        "Pinned on its side under its own collapsed hoard, legs twisted, claws trapped beneath heavy chests, eyes dull. High camera looking down.",
        "A small, soft, pale crab with no hoard crawling away into clear shallow water, leaving the empty fused treasure mound behind like a dead shell. Gentle morning light. Low, wide camera."
      ]
    },
    gastrimargos: {
      core: "A huge boar-like predator built like a bull: massive hunched shoulders, a long, intimidating skull with heavy brow ridges, enormous curved tusks scarred and yellowed, small glittering eyes and a wet snout. Bristling black-brown fur over scarred hide, thick muscular legs and cloven hooves. Around its neck is a dented golden collar, the last trace that it was once a man.",
      setting: "a witch's feasting hall on a lonely island, a long table heaped with food, candlelight and smoke",
      palette: "dark brown, tarnished gold, candle orange",
      st: [
        "Standing over the endless table, head lowered to charge, tusks forward, steam from its nostrils, food spilling to the floor. Low camera.",
        "Gaunt-sided, one tusk snapped off, fresh scars across its snout, the golden collar cracked, the table half empty. It hesitates. Eye-level camera.",
        "Chained by its collar to a massive table leg, straining toward food just out of reach, ribs showing, bristles thinning. High camera.",
        "Its collar broken on the floor, the beast shrunk to a small, ordinary grey boar lying still beside a bare table. Cool morning light through a window. Wide camera."
      ]
    },

    /* ---------------- THE KINDLED: virtues ---------------- */
    odontis: {
      core: "A colossal crocodilian river guardian. A long armoured body of slate-grey osteoderm scales veined with silver, a ridged tail, river moss and old scars on its hide. Its massive head has a heavy brow and a long jaw lined with perfect teeth of polished pearl; golden amber eyes with vertical pupils.",
      setting: "a misty river delta at sunrise with reeds and ancient temple ruins on the bank",
      palette: "slate, silver, pearl white, dawn gold",
      st: [
        "A young, smaller Odontis half submerged in muddy shallows, scales dull and caked with mud, only a few pearl teeth showing. Soft grey dawn. Eye-level camera at the water line.",
        "Climbing onto a riverbank stone, jaw slightly open to reveal full rows of gleaming pearl teeth, silver veins brightening in its scales, body larger and heavier. First golden rays. Three-quarter camera.",
        "A huge adult lying across ancient temple steps at the river's edge, a crown of natural river-stone horns grown along its brow, a white heron perched on its snout. Strong sunrise rim light. Low camera.",
        "Gigantic, the length of a temple barge, scales polished to ivory and silver, jaws open with dawn light pouring out between the pearl teeth, mist rising around it. God rays. Low heroic camera."
      ]
    },
    ischyros: {
      core: "A colossal titan guardian of living stone. Exceptionally developed musculature under layered plates of grey stone armour, broad shoulders, a thick neck, a heavy carved stone face with deep-set glowing eyes. Cracks in the stone reveal molten gold beneath. It carries a great sphere of the world on its shoulders.",
      setting: "windswept mountain peaks with storm clouds breaking",
      palette: "granite grey, bronze, molten gold",
      st: [
        "Kneeling under the weight of the sphere, head bowed, a rough unfinished stone body with only faint gold in a few cracks. Overcast light. Eye-level camera.",
        "Pushing up on one fist, muscles swelling, gold veins spreading across its arms and chest, chips of stone falling away. Light breaking through the clouds. Low camera.",
        "Rising to one knee with the glowing sphere lifted, armour plates now polished bronze over defined muscle, a powerful stance. Dramatic sunbeams. Low camera.",
        "Standing fully upright on the summit, holding the world-sphere high overhead with ease, molten gold light pouring from every seam, clouds parting around it. Heroic low camera."
      ]
    },
    hodoporos: {
      core: "A supernatural stag taller than an oak: lean and long-legged with powerful haunches, realistic deer anatomy, a long muscular neck and a noble narrow skull, intricate grey-silver fur. Enormous branching antlers fork like a map of roads, with small lanterns of living light hanging from the tines. Its breath steams silver.",
      setting: "an ancient forest road between giant trees, morning mist",
      palette: "moss green, silver, warm lantern amber",
      st: [
        "A young stag on a misty forest path, short bare antlers, thin legs, breath steaming. Cool blue morning. Eye-level camera.",
        "Mid-stride on the road, antlers branching wider with a few small glowing lanterns, muscles more defined. Light shafts through the trees. Three-quarter camera.",
        "Galloping powerfully, antlers like a glowing road-map, silver hoofprints shining on the path behind it. Dynamic side camera.",
        "Colossal and still on a hilltop above the forest, a vast crown of lantern-lit antlers, every path it has walked glowing through the trees below. Dawn god rays. Low camera."
      ]
    },
    helioktys: {
      core: "A mythic salmon the size of a longship. A powerful streamlined body with the hooked kype jaw of a spawning salmon, scales of beaten sunlight-gold and silver, long translucent amber fins like sails, an oily deep-sea sheen, and scars from a thousand river crossings.",
      setting: "a great waterfall gorge at sunrise, spray and rainbows",
      palette: "silver, gold, amber, deep river blue",
      st: [
        "A silver salmon resting in a cold, dark pool below the falls, only a few golden scales. Blue pre-dawn light. Underwater-surface camera.",
        "Swimming hard against the current, half its scales gleaming like sunlight, amber fins spread. First sun on the water. Side camera.",
        "Leaping a great waterfall in a powerful arc, body flexed, trailing light and spray. Backlit sunrise. Low camera.",
        "A colossal fish of living sunlight clearing the top of the falls like a sunrise, water turning to gold around it. God rays. Low heroic camera."
      ]
    },
    taurox: {
      core: "A primordial aurochs. Shoulders like a hill of stacked muscle, a heavy dewlapped neck, thick dark hide with natural bony armour plates along its spine and flanks, long bronze horns that curve forward like forge-tongs, cracked hooves, and breath that glows like furnace heat.",
      setting: "a volcanic highland pasture beside an ancient mountain forge, drifting sparks",
      palette: "dark umber, bronze, furnace orange",
      st: [
        "A young aurochs with short horns and a lean body, faint heat in its breath. Grey morning. Eye-level camera.",
        "Broader and heavier, bronze horns lengthening, furnace-glow breath, sparks at its hooves. Three-quarter camera.",
        "A massive bull with bronze armour plates along its spine, head lowered, muscles straining, the ground cracking under it. Fiery rim light. Low camera.",
        "A colossus of muscle and bronze, its breath a forge fire, a storm of iron sparks around it, the mountain forge glowing behind. Low heroic camera."
      ]
    },
    khepran: {
      core: "A scarab guardian the size of a chariot with realistic beetle anatomy: segmented, articulated, spined legs, a broad horned head shield, and iridescent lapis-blue and green wing cases edged with natural gold, finely textured and scratched. It rolls a sun-orb before it.",
      setting: "an ancient sandstone temple courtyard, dust in shafts of light",
      palette: "lapis blue, turquoise iridescence, gold, sandstone",
      st: [
        "A small blue scarab pushing a dim, dusty orb across the temple floor. Soft shade. Low macro-like camera.",
        "Larger, with gold bands along its carapace, the orb beginning to glow. Light shafts. Three-quarter camera.",
        "A chariot-sized scarab rolling a bright sun through the temple's colonnade, wing cases slightly parted. Strong side light. Low camera.",
        "Colossal, carapace of lapis and gold, wings spread like stained glass, rolling a blazing sun that lights the whole temple. God rays. Low heroic camera."
      ]
    },
    chelonar: {
      core: "An ancient tortoise-like celestial guardian. A realistic reptilian head with wise, heavy-lidded eyes and a beaked mouth, thick scaled legs like an elephant's, and a monumental domed shell whose scutes form natural terraces. Over time a town of workshops grows on its shell.",
      setting: "a high mountain pass above the clouds",
      palette: "weathered stone, moss, warm lantern light",
      st: [
        "A tortoise with a plain stone shell and one small lantern, plodding up a rocky path. Dusk. Eye-level camera.",
        "Small workshops, chimneys and lamps beginning to appear on its terraced shell. Evening glow. Three-quarter camera.",
        "A terraced town of glowing halls, forges and looms on its back, smoke rising from the chimneys. Warm light against blue mountains. Low camera.",
        "A colossal tortoise carrying a radiant city of crafts across the mountains, clouds parting around its feet. Golden hour. Low heroic camera."
      ]
    },
    thalassornis: {
      core: "A mysterious mythical sea-bird with an albatross-like wingspan wider than a ship, a powerful hooked beak, and a sharp, intelligent predatory gaze from storm-grey eyes. Its plumage looks like weathered sailcloth with natural markings that resemble compass lines; a crest of long storm feathers sweeps back from its head.",
      setting: "a storm over the open sea, towering waves, distant lightning",
      palette: "slate grey, white, deep sea blue, pale gold markings",
      st: [
        "A young grey sea-bird battered by wind, wings half folded, struggling above the waves. Dark storm light. Eye-level camera.",
        "Wings spread wider, the compass markings faintly glowing, holding steady in the wind. Lightning behind. Three-quarter camera.",
        "Gliding effortlessly through the heart of the storm on vast sail-like wings. Dramatic rim light. Low camera.",
        "A colossal storm-bird, wings a glowing chart of the sea, the storm parting in a ring of clear sky around it. God rays. Low heroic camera."
      ]
    },
    mastodor: {
      core: "A colossal mammoth guardian: a towering domed skull, enormous spiralling tusks carved with tally marks, a thick shaggy coat frosted with silver, natural plates of horn-like armour on its forehead and shoulders, and pillar-like legs.",
      setting: "a windswept snowy steppe below a white mountain",
      palette: "frost white, umber fur, ivory, aurora green",
      st: [
        "A young mammoth with short tusks standing in falling snow. Grey light. Eye-level camera.",
        "Long tusks carved with faintly glowing tallies, coat thickening. Pale sun. Three-quarter camera.",
        "A towering mammoth hauling great stones toward a rising mountain, breath steaming. Dramatic side light. Low camera.",
        "A colossus of ivory and silver fur beside a completed white mountain under a blazing aurora. Low heroic camera."
      ]
    },
    leukeros: {
      core: "A towering mythical heron with moon-white feathers of fine realistic structure, a long beak like a silver blade, reed-thin legs, golden eyes, and a crest of long silver plumes trailing like a mane.",
      setting: "a moonlit river with reeds and drifting mist",
      palette: "moon white, silver, deep blue night, touches of gold",
      st: [
        "A slender young heron standing in the reeds, plumes short. Faint moonlight. Eye-level camera.",
        "A crest of long silver plumes, wings half raised, a soft moonglow on its feathers. Three-quarter camera.",
        "A towering heron standing inside the open jaws of a giant sleeping crocodile in the river, cleaning its pearl teeth by moonlight, plumes streaming. Strong moonlit rim light. Low camera.",
        "A colossal heron of moonlight with a crown of silver plumes, the whole river shining beneath it. Low heroic camera."
      ]
    },
    nyktiel: {
      core: "A great guardian with the body of a fruit bat: soft silver fur, a gentle fox-like face with large dark eyes half closed, delicate finger bones, clawed wing-thumbs, and huge wings of thin translucent membrane with stars visible inside them.",
      setting: "the night sky above a sleeping village",
      palette: "silver, midnight blue, starlight",
      st: [
        "A small pale bat hanging folded from a branch under the moon. Eye-level camera.",
        "Wings unfolding, faint stars appearing in the membrane. Moonlight. Three-quarter camera.",
        "Vast star-filled wings spread over the sleeping town, rooftops below. Low camera.",
        "A colossal moon guardian whose wings hold the whole night sky, the moon behind its head like a halo. Low heroic camera."
      ]
    },
    chaitarion: {
      core: "A great mythic lion: a heavy muscular body, scarred powerful paws, a calm, noble face, and a vast mane of thick golden hair in which every strand is distinct and flowing, glowing like fire at the tips.",
      setting: "a high mountain plateau at sunset",
      palette: "gold, amber, deep ochre",
      st: [
        "A young lion with a thin, dull mane resting on a rock. Hazy light. Eye-level camera.",
        "A fuller mane catching the golden light, standing alert. Three-quarter camera.",
        "A great lion on a cliff edge, mane of steady golden fire streaming in the wind. Backlit sunset. Low camera.",
        "A colossal lion whose blazing mane turns the whole valley gold, roaring at the sky. Low heroic camera."
      ]
    },
    hierax: {
      core: "A great eagle with a face carved in sharp, clean lines: a strong brow ridge, a hooked beak, a jaw like a chisel and intense amber eyes. Bronze-edged feathers rendered in realistic detail. It stands perfectly upright with its wings folded precisely.",
      setting: "a stone spire above a sea of clouds",
      palette: "bronze, gold, slate, cold sky blue",
      st: [
        "A young eagle with soft, rounded features and ruffled feathers. Grey light. Eye-level camera.",
        "Sharper face, bronze-edged feathers, a steadier posture. Morning light. Three-quarter camera.",
        "Perfectly upright on the spire, chiselled features and polished plumage. Crisp rim light. Low camera.",
        "A colossal bronze-and-gold eagle with a face like a statue, wings half spread, its gaze lighting the valley. Low heroic camera."
      ]
    },
    glaukaster: {
      core: "An enormous ancient owl guardian: an extraordinary owl skull with a deep facial disc, layered feather structures like natural armour, and deeply intelligent eyes. Its feathers carry subtle patterns like an ancient inscription in a script no one living can read.",
      setting: "the broken dome of an ancient observatory under an aurora",
      palette: "indigo, silver, parchment ivory, aurora green",
      st: [
        "A young owl with plain feathers and a few faint glyph-like markings, perched on a fallen stone beam. Dim light. Eye-level camera.",
        "Feathers covered in inscription-like patterns, eyes reflecting starlight. Three-quarter camera.",
        "Wings spread over the broken dome, constellations turning in its eyes. Aurora behind. Low camera.",
        "A colossal owl whose feathers are a library of stars, perched atop the observatory like a crown. Low heroic camera."
      ]
    },
    lepidora: {
      core: "A great pangolin whose overlapping scales are iridescent mother-of-pearl, each shifting colour as it moves. A long tapered tail, strong digging claws and a gentle, narrow face with small dark eyes.",
      setting: "a misty forest glade in the morning",
      palette: "pearl, soft rainbow iridescence, moss green",
      st: [
        "A young pangolin with dull, pale scales curled on the forest floor. Soft grey light. Eye-level camera.",
        "Walking on its hind legs, scales turning iridescent with a faint rainbow sheen. Three-quarter camera.",
        "Brilliant mother-of-pearl armour casting colours across the glade. Sunbeams. Low camera.",
        "A colossal pangolin of living pearl with a rainbow halo of light around it. Low heroic camera."
      ]
    },
    ambrotos: {
      core: "A great axolotl of the moon pools: translucent pale skin with visible delicate veins, feathery external gills that glow soft pink and blue, a wide gentle face with a faint smile, and small four-fingered hands. It regrows anything it loses.",
      setting: "a cave pool lit by crystals under a moonlit opening",
      palette: "pale pink, moon blue, crystal white",
      st: [
        "A small pale axolotl resting in a dim pool. Eye-level camera at the water.",
        "Feathery gills glowing pink and blue, swimming upward. Three-quarter camera.",
        "A large axolotl in a glowing crystal pool under the moon, gills fanned wide. Low camera.",
        "A colossal radiant axolotl whose glow lights the whole cave. Low heroic camera."
      ]
    },
    mnemorax: {
      core: "A raven the size of a horse with black feathers carrying a blue-violet sheen, eyes like polished silver mirrors, a heavy sharp beak, and around its neck a cord of knotted runes, one knot for every honest word spoken.",
      setting: "a field of grey ash with ruined statues",
      palette: "black, blue-violet sheen, silver",
      st: [
        "A ragged young raven perched on a broken fence in the ash. Grey light. Eye-level camera.",
        "A cord of glowing knotted runes around its neck, feathers glossier. Three-quarter camera.",
        "Silver mirror-eyes, wings with a violet sheen, perched on a ruined statue's head. Low camera.",
        "A colossal raven with wings spread, its feathers covered in glowing runes of memory. Low heroic camera."
      ]
    },
    ekdysis: {
      core: "A great serpent coiled in a perfect spiral, with fresh bright scales and a calm, intelligent head. Around it, laid out like a record, are the translucent skins it has shed, each a little larger than the last.",
      setting: "the stone floor of an ancient temple",
      palette: "jade green, ivory, temple gold",
      st: [
        "A young serpent coiled beside its first shed skin. Dim temple light. Eye-level camera.",
        "A spiral of several faintly glowing shed skins around it. Three-quarter camera.",
        "A great serpent with brilliant fresh scales amid a long spiral of skins. Shafts of light. Low camera.",
        "A colossal radiant serpent at the centre of a glowing spiral of every form it has outgrown. Low heroic camera."
      ]
    },
    eidyllis: {
      core: "A swan of immense size with feathers like brushed silver, a long elegant neck, a calm dark eye, and a perfect reflection beneath it on still water.",
      setting: "a still mountain lake at dawn",
      palette: "silver, pale blue, soft gold",
      st: [
        "A grey young swan on rippled water, reflection broken. Overcast. Eye-level camera.",
        "White feathers with a silver sheen and a clearer reflection. Morning light. Three-quarter camera.",
        "A great silver swan and its perfect reflection on a still lake, wings half raised. Low camera.",
        "A colossal swan of light whose reflection glows like a second swan, wings fully spread. Low heroic camera."
      ]
    },
    melissara: {
      core: "A queen bee the size of a falcon with realistic insect anatomy: a body of banded gold and black velvet, wings like stained glass, segmented legs, compound eyes. Behind her a hive grows into a golden city of comb.",
      setting: "a sunlit flowering grove",
      palette: "honey gold, black, stained-glass amber",
      st: [
        "A single bee on one small comb. Soft light. Close eye-level camera.",
        "A thriving hive of glowing comb around her. Three-quarter camera.",
        "A golden city of comb rising behind her, worker bees in the air. Low camera.",
        "A colossal queen before a radiant city of honey and light. Low heroic camera."
      ]
    },
    arktor: {
      core: "A great white bear of the far north with shoulders like a glacier, a heavy skull, fur rimed with frost, and immense forelegs that press the frozen earth away as it rises.",
      setting: "a frozen tundra under the aurora",
      palette: "ice white, glacier blue, aurora green",
      st: [
        "A young white bear stirring under snow in its den. Dim blue light. Eye-level camera.",
        "Broad frost-rimed shoulders pushing up through the ice. Three-quarter camera.",
        "A great bear rising out of cracked ice under the aurora, forelegs locked. Low camera.",
        "A colossal bear of ice and light standing on a shattered glacier. Low heroic camera."
      ]
    },
    aigilos: {
      core: "A mountain ibex with enormous ridged horns sweeping back in a full arc, a lean powerful body, and hooves that grip sheer rock.",
      setting: "a sheer cliff face above the clouds",
      palette: "granite, tawny fur, gold",
      st: [
        "A young ibex clinging to the bottom of the cliff. Grey light. Eye-level camera.",
        "Long ridged horns, halfway up the sheer face. Morning sun. Three-quarter camera.",
        "A great ibex on a narrow ledge high above the clouds. Low camera.",
        "A colossal ibex with spiralling golden horns on the summit. Low heroic camera."
      ]
    },
    sphenor: {
      core: "A manta ray wider than a harbour, perfectly flat and perfectly level, its back patterned with faint geometric lines, its wings moving only at the very tips.",
      setting: "the open sea seen from just below the surface",
      palette: "deep blue, silver, teal light",
      st: [
        "A young manta in dim water. Eye-level underwater camera.",
        "Geometric patterns across its back beginning to glow. Three-quarter camera.",
        "A vast manta gliding perfectly level beneath a storm-lit surface. Low camera.",
        "A colossal manta of light, perfectly still, the sea calm around it. Low heroic camera."
      ]
    },
    girtablu: {
      core: "A colossal scorpion of sun-baked bronze, its segmented tail curling over its back in a powerful arc ending in a glowing sun-sting, its plated body built like a fortress gate.",
      setting: "a desert temple gate at sunrise",
      palette: "bronze, sand, sun gold",
      st: [
        "A small bronze scorpion at the foot of the gate. Eye-level camera.",
        "A segmented bronze tail curling powerfully, claws raised. Three-quarter camera.",
        "A towering scorpion guarding the gate, sting glowing. Low camera.",
        "A colossal sun-warden, tail arched over the gate like a rising sun. Low heroic camera."
      ]
    },
    anadyon: {
      core: "A great dolphin-like sea beast, sleek and dense with muscle, skin dark blue with silver lines like currents, built to dive to the deepest trench and burst back to the surface.",
      setting: "the open ocean at night under the moon",
      palette: "deep blue, silver, moonlight",
      st: [
        "A young sea beast in the shallows. Eye-level camera at the surface.",
        "Silver current-lines along its dark body, diving. Three-quarter camera.",
        "A great breach in a full arc against the moon. Low camera.",
        "A colossal leaping sovereign, the sea rising with it in a wave of light. Low heroic camera."
      ]
    }
  };

  /* mode "new": the full prompt, used for stage 0 (or any stage from scratch).
     mode "edit": attach the previous stage's image and use this, so it stays the same creature. */
  function buildPrompt(c, stage, mode) {
    const a = C[c.slug]; if (!a) return "";
    const lab = LABEL[c.kind][stage], s = a.st[stage];
    if (mode === "edit" && stage > 0)
      return `Using the attached image as reference: it shows ${c.n}, ${c.t}. Keep it unmistakably the same creature, with the same species, skull and face, body proportions, materials, markings, colours and painting style. Now show its next stage, "${lab}": ${s} Change the pose, the body itself and the surroundings to show this; do not just add effects or symbols on top of the old image. ${STYLE.frame} ${STYLE.avoid}`;
    return `${STYLE.common} ${STYLE[c.kind]}\n\nThe creature: ${c.n}, ${c.t}. ${a.core}\n\nThis image shows stage ${stage} of 4, "${lab}": ${s}\n\nSetting: ${a.setting}. Palette: ${a.palette}.\n\n${STYLE.frame} ${STYLE.avoid}`;
  }

  G.ART_DIRECTION = { STYLE, LABEL, C, buildPrompt };
  if (typeof module !== "undefined" && module.exports) module.exports = G.ART_DIRECTION;
})(typeof window !== "undefined" ? window : globalThis);
