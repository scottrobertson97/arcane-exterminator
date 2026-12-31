(() => {
  // src/data/campaign.js
  var stages = [
    { id: "world", name: "The Courtyard", hint: "Hunt the four guardians in the old castle grounds." },
    {
      id: "woods",
      name: "Whispering Woods",
      gate: "rat_king",
      foe: "treant",
      lord: "stag",
      hint: "Escape creeping roots and clouds of poison."
    },
    {
      id: "ice",
      name: "Frozen Citadel",
      gate: "bat_queen",
      foe: "golem",
      lord: "bear",
      hint: "Slide across ice and dodge falling hail."
    },
    {
      id: "depths",
      name: "Infernal Depths",
      gate: "molten_beetle",
      foe: "imp",
      lord: "titan",
      hint: "Watch for fissures and erupting lava."
    },
    {
      id: "abyss",
      name: "Astral Abyss",
      gate: "lich_king",
      foe: "watcher",
      lord: "voidlord",
      hint: "Resist gravity wells and blink between star gates."
    }
  ];
  var difficulties = [
    { name: "Normal", power: 1, speed: 1, reward: 1 },
    { name: "Veteran", gate: "clear", power: 1.35, speed: 1.15, reward: 1.5 },
    { name: "Nightmare", gate: "veteran", power: 1.85, speed: 1.3, reward: 2 }
  ];
  var bestiary = {
    rat_small: ["Grey Rat", "Runs straight for you."],
    rat_big: ["Brown Rat", "A heavier pack hunter."],
    ash_bat: ["Ash Bat", "Weaves, then swoops in a straight line."],
    ironback_beetle: ["Ironback Beetle", "Sidestep its charge."],
    hex_acolyte: ["Hex Acolyte", "Fires bolts while retreating."],
    goblin: ["Treasure Goblin", "Chase it down for a golden chest."],
    skeleton: ["Bone Guard", "Raised by the Lich King."],
    treant: ["Rootwalker", "Leaves a snare when felled."],
    golem: ["Ice Golem", "Breaks into a burst of shards."],
    imp: ["Magma Imp", "Leaves a burning pool."],
    watcher: ["Void Eye", "Collapses into a gravity well."],
    rat_king: ["Rat King", "Charges, summons rats and stamps out shockwaves."],
    bat_queen: ["Bat Queen", "Blinks, calls bats and fires blood volleys."],
    molten_beetle: ["Molten Beetle", "Armored rushes, magma and falling rocks."],
    lich_king: ["Lich King", "Raises the dead and casts meteors and death rings."],
    stag: ["Briar Monarch", "Snaring antlers and waves of poisonous roots."],
    bear: ["Queen of Rime", "A glacial charge that calls down hail."],
    titan: ["Cinder Titan", "Splits the earth into burning fault lines."],
    voidlord: ["The All-Seeing", "Warps space and summons void eyes."]
  };
  var achievements = [
    ["first", "First blood", "Defeat an enemy", "Death Scythe"],
    ["hunter", "Pack hunter", "Defeat 50 foes in one run", "Blood Lance"],
    ["storm", "Storm chaser", "Reach wave 3", "Thunder Hammer"],
    ["scholar", "Scholar", "Reach level 10", "Holy Bible"],
    ["alchemy", "Alchemist", "Collect a rare drop", "Poison Flask"],
    ["bones", "Bone collector", "Defeat 150 foes in one run", "Bone Boomerang"],
    ["rat_king", "Dethroned", "Defeat the Rat King", "Woods, Rook and Arcane Familiar"],
    ["bat_queen", "Night flight", "Defeat the Bat Queen", "Citadel, Nyx and Time Rift"],
    ["molten_beetle", "Cold forge", "Defeat the Molten Beetle", "Infernal Depths"],
    ["lich_king", "King\u2019s end", "Defeat the Lich King", "Astral Abyss"],
    ["clear", "Last light", "Clear a stage", "Veteran difficulty"],
    ["veteran", "Unbroken", "Clear Veteran", "Nightmare difficulty"]
  ];
  var skins = ["Classic", "Moonlit", "Ember"];
  var heroSkills = {
    pip: "Every fifth projectile explodes on impact.",
    eira: "Chilled foes can freeze and shatter.",
    brann: "Nearby foes increase your damage and armor.",
    zeph: "Moving charges a chain lightning burst.",
    rook: "Collect XP from farther away and recover health.",
    nyx: "Leech health with each critical strike."
  };
  function newRun(stage = stages[0], difficulty = difficulties[0], skin = 0) {
    return {
      stage,
      difficulty,
      skin,
      damage: {},
      cooldowns: {},
      sounds: {},
      shake: 0,
      nextContactSpark: 0,
      zoneTimer: 6,
      goblinTimer: 45,
      iceX: 0,
      iceY: 0,
      root: 0,
      stop: 0,
      frenzy: 0,
      xpTone: 0,
      lastXp: -1,
      shots: 0,
      charge: 0,
      crowd: 0,
      unlocks: [],
      banner: "",
      bannerTime: 0,
      flash: "",
      flashTime: 0
    };
  }

  // src/data/characters.js
  var characters = [
    {
      id: "pip",
      sprite: "wizard",
      name: "Pip",
      role: "Ember Mage",
      weapon: "bullets",
      health: 100,
      speed: 180,
      description: "Pip learned fire magic lighting streetlamps. Now he fires at the nearest threat."
    },
    {
      id: "eira",
      sprite: "eira",
      name: "Eira",
      role: "Frost Ranger",
      weapon: "frost",
      health: 90,
      speed: 195,
      multiply: { speed: 1.2 },
      description: "Eira scouts the frozen passes. Her ice shards pierce enemies and slow the chase."
    },
    {
      id: "brann",
      sprite: "brann",
      name: "Brann",
      role: "Iron Vanguard",
      weapon: "blades",
      health: 145,
      speed: 155,
      multiply: { damage: 1.15 },
      description: "Brann holds the gate. His blades cut down anything that comes within tusk\u2019s reach."
    },
    {
      id: "zeph",
      sprite: "zeph",
      name: "Zeph",
      role: "Storm Monk",
      weapon: "chain",
      health: 80,
      speed: 215,
      multiply: { cooldown: 0.85 },
      description: "Zeph stole a spark from the temple bell. His lightning leaps from foe to foe."
    },
    {
      id: "rook",
      sprite: "rat_king",
      name: "Rook",
      role: "Sewer Prince",
      gate: "rat_king",
      weapon: "familiar",
      health: 120,
      speed: 180,
      multiply: { pickup: 1.4 },
      add: { recovery: 0.5 },
      description: "The exiled prince raised a dragon to win back his throne."
    },
    {
      id: "nyx",
      sprite: "bat_queen",
      name: "Nyx",
      role: "Night Duchess",
      gate: "bat_queen",
      weapon: "lance",
      health: 90,
      speed: 205,
      add: { critChance: 0.12 },
      description: "A former court assassin who feeds on critical strikes."
    }
  ];
  function getCharacter(id) {
    return characters.find((hero) => hero.id === id) || characters[0];
  }

  // src/data/weapons.js
  function spell(id, name, gate, stats, finalRank, continuous = false) {
    return {
      id,
      name,
      gate,
      stats,
      continuous,
      expansion: true,
      ranks: [
        { desc: "+40% damage", multiply: { damage: 1.4 } },
        { desc: "-20% cooldown", multiply: { cooldown: 0.8 } },
        finalRank
      ]
    };
  }
  var weaponDefs = [
    {
      id: "pulse",
      name: "Lightning Pulse",
      stats: { cooldown: 4.5, size: 120, damage: 28, knockback: 320 },
      ranks: [
        { desc: "-15% cooldown", multiply: { cooldown: 0.85 } },
        { desc: "+30 radius, +8 damage", add: { size: 30, damage: 8 } }
      ]
    },
    {
      id: "blades",
      name: "Orbiting Blades",
      orbital: true,
      stats: { amount: 2, radius: 34, speed: 2.4, damage: 14, cooldown: 0.35, size: 11 },
      ranks: [
        { desc: "+1 blade", add: { amount: 1 } },
        { desc: "+1 blade, +6 damage", add: { amount: 1, damage: 6 } },
        { desc: "+0.4 orbit speed", add: { speed: 0.4 } }
      ]
    },
    {
      id: "frost",
      name: "Frost Shards",
      stats: {
        cooldown: 1 / 0.9,
        damage: 10,
        speed: 360,
        pierce: 2,
        amount: 2,
        size: 4,
        duration: 1.4,
        spread: 0.18,
        slow: 1.1
      },
      ranks: [
        { desc: "+1 shard per burst", add: { amount: 1 } },
        { desc: "+2 damage", add: { damage: 2 } },
        { desc: "+1 pierce", add: { pierce: 1 } },
        { desc: "+0.3 fire rate", multiply: { cooldown: 0.9 / 1.2 } }
      ]
    },
    {
      id: "nova",
      name: "Arcane Nova",
      stats: { cooldown: 2.6, size: 70, damage: 14, knockback: 220 },
      ranks: [
        { desc: "-15% cooldown", multiply: { cooldown: 0.85 } },
        { desc: "+15 radius", add: { size: 15 } },
        { desc: "+6 damage", add: { damage: 6 } }
      ]
    },
    {
      id: "chain",
      name: "Chain Lightning",
      stats: { cooldown: 1.6, damage: 12, range: 120, amount: 3 },
      ranks: [
        { desc: "+1 target", add: { amount: 1 } },
        { desc: "+4 damage", add: { damage: 4 } },
        { desc: "+25 jump range", add: { range: 25 } }
      ]
    },
    {
      id: "starfall",
      name: "Starfall Barrage",
      stats: { cooldown: 3.4, amount: 8, damage: 10, speed: 280, duration: 0.9, size: 4, pierce: 1 },
      ranks: [
        { desc: "+2 projectiles per burst", add: { amount: 2 } },
        { desc: "+4 damage", add: { damage: 4 } },
        { desc: "-20% cooldown", multiply: { cooldown: 0.8 } }
      ]
    },
    {
      id: "mines",
      name: "Arc Mines",
      stats: {
        cooldown: 5.5,
        damage: 22,
        size: 54,
        armTime: 0.35,
        amount: 1,
        maxActive: 2,
        duration: 8,
        knockback: 180
      },
      ranks: [
        { desc: "-20% cooldown", multiply: { cooldown: 0.8 } },
        { desc: "+14 explosion damage", add: { damage: 14 } },
        { desc: "+18 blast radius", add: { size: 18 } },
        { desc: "+1 max active mine", add: { maxActive: 1 } }
      ]
    },
    {
      id: "trail",
      name: "Molten Trail",
      continuous: true,
      minCooldown: 0.06,
      stats: { cooldown: 0.3, duration: 1.2, size: 20, damage: 14, maxActive: 24 },
      ranks: [
        { desc: "-25% patch spawn interval", multiply: { cooldown: 0.75 } },
        { desc: "+6 DPS", add: { damage: 6 } },
        { desc: "+0.6s patch life", add: { duration: 0.6 } },
        { desc: "+8 patch radius", add: { size: 8 } }
      ]
    },
    {
      id: "vortex",
      name: "Gravity Well",
      continuous: true,
      stats: { cooldown: 7, duration: 2.2, size: 120, pull: 260, damage: 9, amount: 1 },
      ranks: [
        { desc: "+0.8s duration", add: { duration: 0.8 } },
        { desc: "-18% cooldown", multiply: { cooldown: 0.82 } },
        { desc: "+35 radius", add: { size: 35 } },
        { desc: "+6 DPS", add: { damage: 6 } }
      ]
    },
    {
      id: "solar",
      name: "Solar Orbs",
      orbital: true,
      stats: { amount: 1, radius: 60, speed: 1.2, damage: 8, cooldown: 0.6, size: 8 },
      ranks: [
        { desc: "+1 orb", add: { amount: 1 } },
        { desc: "+2 damage", add: { damage: 2 } },
        { desc: "+0.4 orbit speed", add: { speed: 0.4 } }
      ]
    },
    {
      id: "bullets",
      name: "Firebolts",
      stats: {
        damage: 18,
        cooldown: 1 / 1.2,
        speed: 420,
        size: 4,
        amount: 1,
        spread: 0.13,
        duration: 1.5,
        pierce: 1
      },
      ranks: [
        { desc: "+6 damage", add: { damage: 6 } },
        { desc: "+0.4 fire rate", multiply: { cooldown: 1.2 / 1.6 } },
        { desc: "+8 damage", add: { damage: 8 } },
        { desc: "+80 projectile speed", add: { speed: 80 } }
      ]
    },
    spell(
      "scythe",
      "Death Scythe",
      "first",
      { damage: 34, cooldown: 1.7, size: 105, knockback: 120 },
      { desc: "+35 reach", add: { size: 35 } }
    ),
    spell(
      "familiar",
      "Arcane Familiar",
      "rat_king",
      { damage: 20, cooldown: 0.95, amount: 1, speed: 480, size: 6, duration: 1.3, pierce: 1 },
      { desc: "+1 familiar", add: { amount: 1 } }
    ),
    spell(
      "lance",
      "Blood Lance",
      "hunter",
      { damage: 24, cooldown: 1, amount: 1, speed: 560, size: 7, duration: 1.2, pierce: 4, spread: 0.14 },
      { desc: "+2 pierce", add: { pierce: 2 } }
    ),
    spell(
      "hammer",
      "Thunder Hammer",
      "storm",
      { damage: 52, cooldown: 2.9, size: 66, knockback: 230 },
      { desc: "+22 blast radius", add: { size: 22 } }
    ),
    spell(
      "poison",
      "Poison Flask",
      "alchemy",
      { damage: 20, cooldown: 3, size: 62, duration: 3.6 },
      { desc: "+1.5s poison", add: { duration: 1.5 } },
      true
    ),
    spell(
      "bone",
      "Bone Boomerang",
      "bones",
      { damage: 23, cooldown: 1.8, amount: 1, speed: 330, size: 10, duration: 1.8, pierce: 3, spread: 0.38 },
      { desc: "+1 boomerang", add: { amount: 1 } }
    ),
    spell(
      "bible",
      "Holy Bible",
      "scholar",
      { damage: 19, cooldown: 0.65, size: 13, amount: 3, radius: 80, speed: 1.6 },
      { desc: "+2 orbiting tomes", add: { amount: 2 } }
    ),
    spell(
      "rift",
      "Time Rift",
      "bat_queen",
      { damage: 24, cooldown: 6, size: 136, duration: 1.5 },
      { desc: "+1s stasis", add: { duration: 1 } }
    )
  ];

  // src/data/evolutions.js
  var evolutionDefs = [
    {
      id: "inferno_salvo",
      weaponId: "bullets",
      passiveId: "might",
      name: "Inferno Salvo",
      desc: "Fire two extra shots as piercing phoenixes with +50% damage and +25% fire rate.",
      multiply: { damage: 1.5, cooldown: 1 / 1.25 },
      add: { amount: 2, pierce: 1, duration: 0.2, size: 1 }
    },
    {
      id: "glacial_crown",
      weaponId: "frost",
      passiveId: "projectile_speed",
      name: "Glacial Crown",
      desc: "Launch two extra shards with +60% damage, +3 pierce and a longer slow.",
      multiply: { damage: 1.6 },
      add: { amount: 2, pierce: 3, slow: 1.1 }
    },
    {
      id: "blade_tempest",
      weaponId: "blades",
      passiveId: "area",
      name: "Blade Tempest",
      desc: "Add two blades, widen and accelerate their orbit, and deal 60% more damage.",
      multiply: { damage: 1.6 },
      add: { amount: 2, speed: 0.6, size: 3, radius: 18 }
    },
    {
      id: "star_aegis",
      weaponId: "nova",
      passiveId: "vitality",
      name: "Star Aegis",
      desc: "Wider novas heal up to 5 HP on hit, deal 60% more damage and recharge 20% sooner.",
      multiply: { damage: 1.6, cooldown: 0.8 },
      add: { size: 25 }
    },
    {
      id: "tempest_lattice",
      weaponId: "chain",
      passiveId: "cooldown",
      name: "Tempest Lattice",
      desc: "Strike three extra targets with +60% damage, +60 range and 20% less cooldown.",
      multiply: { damage: 1.6, cooldown: 0.8 },
      add: { amount: 3, range: 60 }
    },
    {
      id: "singularity",
      weaponId: "vortex",
      passiveId: "magnet",
      name: "Singularity",
      desc: "Pull enemies into a wider, longer black hole with +80% damage and +35% pull.",
      multiply: { damage: 1.8, cooldown: 0.8, pull: 1.35 },
      add: { size: 40, duration: 1.2 }
    },
    ...[
      ["pulse", "knockback", "thunder", "Thunder Crown", "A second pulse erupts beyond the first.", { size: 40 }],
      ["starfall", "amount", "meteor", "Meteor Choir", "Six more stars burst on impact.", { amount: 6 }],
      ["mines", "luck", "hellmine", "Hellfire Mines", "Drop a second mine and leave burning ground.", { amount: 1, maxActive: 2 }],
      ["trail", "move_speed", "wildfire", "Wildfire", "A wider path burns twice as long.", { size: 14, duration: 1.8 }],
      ["solar", "duration", "eclipse", "Twin Eclipse", "Two extra suns scorch a wider orbit.", { amount: 2, size: 6, radius: 18 }],
      ["scythe", "crit_damage", "reaper", "Reaper\u2019s Dominion", "Sweep a full circle around the hero.", { size: 30 }],
      ["familiar", "amount", "dragon", "Elder Dragon", "Dragonfire bursts on contact.", { pierce: 2, size: 4 }],
      ["lance", "recovery", "impaler", "Crimson Impaler", "A second spear doubles the drain.", { amount: 1, pierce: 2 }],
      ["hammer", "crit_chance", "worldbreaker", "Worldbreaker", "Strike again in a larger aftershock.", { size: 20 }],
      ["poison", "curse", "plague", "Plague Engine", "Scatter three spreading pools.", { duration: 2 }],
      ["bone", "pierce", "cyclone", "Bone Cyclone", "Three more blades bounce and return.", { amount: 3, pierce: 3 }],
      ["bible", "vitality", "judgment", "Divine Judgment", "More tomes erase incoming bolts.", { amount: 2, size: 5 }],
      ["rift", "duration", "eternity", "Eternity Collapse", "Freeze the field, then collapse the rift.", { duration: 0.8 }]
    ].map(([weaponId, passiveId, id, name, desc, add]) => ({
      weaponId,
      passiveId,
      id,
      name,
      desc: desc + " +60% damage.",
      add,
      multiply: { damage: 1.6 }
    }))
  ];

  // src/config/constants.js
  var zoomLevels = [1, 2, 4];
  var WORLD_WIDTH = 2400;
  var WORLD_HEIGHT = 1600;
  var MAX_WEAPON_SLOTS = 6;
  var MAX_PASSIVE_SLOTS = 6;
  var STAGE_DURATION = 10 * 60;
  var STAGE_WAVE_COUNT = 20;
  var MAX_ENEMIES = 160;
  var MAX_ENEMY_PROJECTILES = 120;
  var MAX_XP_ORBS = 300;
  var EVOLUTION_START_WAVE = 10;
  var RELIC_SPAWN_INTERVAL = 75;
  var ENEMY_SEP_RADIUS = 42;
  var ENEMY_SEP_FORCE = 120;
  var BAT_WINDUP_TIME = 0.25;
  var BAT_SWOOP_TIME = 0.45;
  var BEETLE_CHARGE_TIME = 0.65;
  var BEETLE_WINDUP_TIME = 0.65;
  var HEX_CAST_RANGE = 480;
  var ELITE_BASE_CHANCE = 0.05;
  var ELITE_WAVE_BONUS = 4e-3;
  var ELITE_MAX_CHANCE = 0.2;
  var ELITE_FAST_SPEED_MULT = 1.45;
  var ELITE_TANK_HP_MULT = 1.7;
  var ELITE_LEECH_HEAL_FACTOR = 0.35;
  var ELITE_VOLATILE_RADIUS = 76;
  var ELITE_VOLATILE_DAMAGE = 20;
  var ELITE_XP_BONUS = 6;
  var BOSS_WAVE_INTERVAL = 5;
  var BOSS_HP_BASE = 260;
  var BOSS_HP_WAVE_SCALE = 28;
  var BOSS_HP_WAVE_GROWTH = 0.055;
  var BOSS_SPEED_BASE = 58;
  var BOSS_SPEED_WAVE_SCALE = 2;
  var BOSS_RADIUS = 24;
  var BOSS_DAMAGE = 28;
  var BOSS_XP_REWARD = 28;
  var COMBO_TIMEOUT = 4;
  var COMBO_KILLS_PER_STEP = 2;
  var COMBO_XP_BONUS_PER_STEP = 0.1;
  var COMBO_XP_MAX_BONUS = 0.6;
  var RELIC_BRONZE_CHANCE = 0.6;
  var RELIC_SILVER_CHANCE = 0.3;
  var RELIC_GOLD_CHANCE = 0.1;
  var RELIC_BRONZE_STAT_MULT = 1;
  var RELIC_SILVER_STAT_MULT = 1.25;
  var RELIC_GOLD_STAT_MULT = 1.5;

  // src/data/upgrades.js
  var passiveDefs = [
    {
      id: "magnet",
      name: "Magnet Field",
      max: 3,
      desc: "Attract XP and increase pickup radius by 25%",
      multiply: { pickup: 1.25 }
    },
    {
      id: "might",
      name: "Ember Sigil",
      max: 5,
      desc: "+10% weapon damage",
      multiply: { damage: 1.1 }
    },
    {
      id: "cooldown",
      name: "Chronicle",
      max: 5,
      desc: "-8% weapon cooldowns",
      multiply: { cooldown: 0.92 }
    },
    {
      id: "vitality",
      name: "Iron Ward",
      max: 5,
      desc: "+20% max HP and heal the increase",
      multiply: { maxHp: 1.2 }
    },
    {
      id: "projectile_speed",
      name: "Kinetic Rune",
      max: 5,
      desc: "+12% projectile and orbit speed",
      multiply: { speed: 1.12 }
    },
    {
      id: "area",
      name: "Astral Lens",
      max: 5,
      desc: "+10% size, orbit radius and chain range",
      multiply: { area: 1.1 }
    },
    {
      id: "move_speed",
      name: "Windstep Boots",
      max: 5,
      desc: "+8% move speed",
      multiply: { moveSpeed: 1.08 }
    },
    {
      id: "recovery",
      name: "Mending Charm",
      max: 5,
      desc: "+0.35 HP per second",
      add: { recovery: 0.35 }
    },
    {
      id: "amount",
      name: "Echo Prism",
      max: 2,
      desc: "+1 projectile, orb, blade, chain target, mine or well per cast",
      add: { amount: 1 }
    },
    {
      id: "duration",
      name: "Dusk Hourglass",
      max: 4,
      desc: "+15% projectile, mine, trail and well lifetime",
      multiply: { duration: 1.15 }
    },
    {
      id: "pierce",
      name: "Phantom Lance",
      max: 3,
      desc: "Projectiles hit 1 more enemy",
      add: { pierce: 1 }
    },
    {
      id: "crit_chance",
      name: "Hawkeye",
      max: 5,
      desc: "+6% critical hit chance",
      add: { critChance: 0.06 }
    },
    {
      id: "crit_damage",
      name: "Blood Fang",
      max: 4,
      desc: "+2% critical chance and +0.4\xD7 critical damage",
      add: { critChance: 0.02, critDamage: 0.4 }
    },
    {
      id: "knockback",
      name: "Siege Hammer",
      max: 3,
      desc: "+25% knockback from pulses, novas and mines",
      multiply: { knockback: 1.25 }
    },
    {
      id: "luck",
      name: "Gilded Clover",
      max: 4,
      desc: "+20% health drop chance and silver or gold relic odds",
      add: { luck: 0.2 }
    },
    {
      id: "curse",
      name: "Hollow Crown",
      max: 4,
      desc: "+10% enemy HP and spawn rate for +15% XP",
      add: { curse: 0.1, xp: 0.15 }
    }
  ];
  var upgradeDefs = [
    ...weaponDefs.map(({ id, name, gate, ranks }) => ({
      gate,
      id,
      name,
      kind: "weapon",
      max: ranks.length + 1,
      desc: (level) => level ? ranks[level - 1]?.desc : "Unlocks " + name
    })),
    ...passiveDefs.map(({ id, name, max, desc }) => ({
      id,
      name,
      kind: "passive",
      max,
      desc: () => desc
    }))
  ];
  var relicStatMultipliers = {
    bronze: RELIC_BRONZE_STAT_MULT,
    silver: RELIC_SILVER_STAT_MULT,
    gold: RELIC_GOLD_STAT_MULT
  };
  function relic(name, value, label, bonus, flat = false) {
    const amount = (rarity) => {
      const scaled = value * (relicStatMultipliers[rarity] ?? 1);
      return flat ? Math.round(scaled) : scaled;
    };
    return {
      name,
      desc: (rarity) => `+${+amount(rarity).toFixed(1)}${flat ? "" : "%"} ${label}`,
      bonus: (rarity) => bonus(flat ? amount(rarity) : 1 + amount(rarity) / 100)
    };
  }
  var statUpgrades = [
    relic("Heavy Rounds", 25, "all weapon damage", (damage) => ({ multiply: { damage } })),
    relic("Overclock", 20, "attack speed", (rate) => ({ multiply: { cooldown: 1 / rate } })),
    relic("Sprint Boots", 15, "move speed", (moveSpeed) => ({ multiply: { moveSpeed } })),
    relic("Iron Heart", 30, "max HP", (extraHp) => ({ add: { extraHp } }), true),
    relic("Railcast", 20, "projectile and orbit speed", (speed) => ({ multiply: { speed } }))
  ];

  // src/systems/combat/scaling.js
  function applyBonus(stats, bonus, count = 1) {
    for (const [key, value] of Object.entries(bonus.add || {})) stats[key] += value * count;
    for (const [key, value] of Object.entries(bonus.multiply || {})) stats[key] *= value ** count;
  }
  function talentRank(level = 1) {
    return 1 + Math.min(3, Math.floor(level / 10));
  }
  function globalModifiers(player2) {
    const meta = player2.meta;
    const mods = {
      damage: meta.damage,
      cooldown: 1 / meta.fireRate,
      moveSpeed: meta.moveSpeed,
      maxHp: meta.maxHp,
      extraHp: 0,
      pickup: 1,
      recovery: 0,
      xp: 1,
      speed: 1,
      area: 1,
      duration: 1,
      amount: 0,
      pierce: 0,
      knockback: 1,
      critChance: 0,
      critDamage: 2,
      luck: 1,
      curse: 1
    };
    applyBonus(mods, player2.character);
    if (player2.character.id === "rook") mods.recovery += (talentRank(player2.level) - 1) * 0.25;
    for (const passive of passiveDefs) {
      const level = player2.upgrades[passive.id];
      if (level) applyBonus(mods, passive, level);
    }
    for (const relic2 of statUpgrades) {
      for (const rarity of Object.keys(relicStatMultipliers)) {
        const count = player2.relics[relic2.name]?.[rarity];
        if (count) applyBonus(mods, relic2.bonus(rarity), count);
      }
    }
    mods.xp *= meta.xpGain;
    return mods;
  }
  function weaponStats(def, level, evolution, mods) {
    const stats = { ...def.stats };
    for (const rank of def.ranks.slice(0, level - 1)) applyBonus(stats, rank);
    if (evolution) applyBonus(stats, evolution);
    for (const key of ["damage", "speed", "duration", "knockback"]) {
      if (key in stats) stats[key] *= mods[key];
    }
    for (const key of ["size", "radius", "range"]) {
      if (key in stats) stats[key] *= mods.area;
    }
    if ("amount" in stats) stats.amount += mods.amount;
    if ("pierce" in stats) stats.pierce += mods.pierce;
    if ("maxActive" in stats && "amount" in stats) stats.maxActive += mods.amount;
    stats.cooldown = Math.max(
      def.minCooldown ?? 0.04,
      stats.cooldown * Math.max(0.05, mods.cooldown)
    );
    stats.critChance = mods.critChance;
    stats.critDamage = mods.critDamage;
    return { ...stats, id: def.id, level, evolution: evolution?.id, name: evolution?.name || def.name };
  }
  function refreshStats(player2) {
    const mods = globalModifiers(player2);
    const weapons = {};
    for (const def of weaponDefs) {
      const level = player2.upgrades[def.id];
      if (!level) continue;
      const evolution = evolutionDefs.find((e) => e.weaponId === def.id && player2.evolutions[e.id]);
      weapons[def.id] = weaponStats(def, level, evolution, mods);
    }
    player2.weapons = weapons;
    player2.modifiers = mods;
    const maxHp = Math.round(player2.character.health * mods.maxHp + mods.extraHp);
    player2.hp = Math.min(maxHp, player2.hp + Math.max(0, maxHp - player2.maxHp));
    player2.maxHp = maxHp;
    player2.speed = Math.round(player2.character.speed * mods.moveSpeed);
    player2.pickupRadius = Math.round(30 * mods.pickup);
    player2.recovery = mods.recovery;
    player2.xpGainMultiplier = mods.xp;
  }
  function initialBuild(characterId) {
    const character = getCharacter(characterId);
    return {
      character,
      upgrades: { [character.weapon]: 1 },
      evolutions: {},
      relics: {},
      meta: { damage: 1, fireRate: 1, moveSpeed: 1, maxHp: 1, xpGain: 1 },
      weapons: {},
      modifiers: {},
      bladeAngle: 0,
      orbAngle: 0
    };
  }
  function rollDamage(stats) {
    const critical = stats.critChance > 0 && Math.random() < stats.critChance;
    return stats.damage * (critical ? stats.critDamage : 1);
  }

  // src/core/dom.js
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var hud = {
    wave: document.getElementById("wave"),
    time: document.getElementById("time"),
    hp: document.getElementById("hp"),
    level: document.getElementById("level"),
    xp: document.getElementById("xp"),
    combo: document.getElementById("combo"),
    kills: document.getElementById("kills"),
    metaBonus: document.getElementById("meta-bonus")
  };
  var loadout = {
    panel: document.getElementById("loadout"),
    weapons: document.getElementById("weapon-loadout"),
    passives: document.getElementById("passive-loadout"),
    weaponCount: document.getElementById("weapon-slot-count"),
    passiveCount: document.getElementById("passive-slot-count")
  };
  var statsPanel = {
    portrait: document.getElementById("stats-portrait"),
    title: document.getElementById("stats-title"),
    dialog: document.getElementById("stats"),
    open: document.getElementById("open-stats"),
    close: document.getElementById("close-stats"),
    context: document.getElementById("stats-context"),
    character: document.getElementById("character-stats"),
    weapons: document.getElementById("weapon-stats")
  };
  var runNotice = document.getElementById("run-notice");
  var levelup = document.getElementById("levelup");
  var choicesEl = document.getElementById("choices");
  var menuOverlay = document.getElementById("menu-overlay");
  var heroSelect = {
    form: document.getElementById("hero-select"),
    roster: document.getElementById("hero-roster"),
    role: document.getElementById("hero-role"),
    description: document.getElementById("hero-description"),
    sprite: document.getElementById("hero-sprite"),
    stats: document.getElementById("hero-stats"),
    back: document.getElementById("hero-back")
  };
  var menuPanels = {
    title: document.getElementById("menu-title-panel"),
    meta: document.getElementById("menu-meta-panel"),
    controls: document.getElementById("menu-controls-panel")
  };
  var menuButtons = {
    play: document.getElementById("menu-play"),
    meta: document.getElementById("menu-meta"),
    controls: document.getElementById("menu-controls")
  };
  var metaPanel = {
    shards: document.getElementById("meta-shards"),
    lifetime: document.getElementById("meta-lifetime"),
    list: document.getElementById("meta-list"),
    back: document.getElementById("meta-back"),
    reset: document.getElementById("meta-reset")
  };
  var controlsBack = document.getElementById("controls-back");
  var recipeList = document.getElementById("recipe-list");
  var runSummary = {
    hero: document.getElementById("summary-hero"),
    change: document.getElementById("summary-change"),
    overlay: document.getElementById("run-summary"),
    result: document.getElementById("summary-result"),
    wave: document.getElementById("summary-wave"),
    time: document.getElementById("summary-time"),
    level: document.getElementById("summary-level"),
    kills: document.getElementById("summary-kills"),
    evolutions: document.getElementById("summary-evolutions"),
    shards: document.getElementById("summary-shards"),
    total: document.getElementById("summary-total"),
    play: document.getElementById("summary-play"),
    meta: document.getElementById("summary-meta")
  };
  var zoomControls = {
    out: document.getElementById("zoom-out"),
    in: document.getElementById("zoom-in"),
    label: document.getElementById("zoom-label")
  };

  // src/state/gameState.js
  var SCREEN_STATES = Object.freeze({
    TITLE: "title",
    CHARACTERS: "characters",
    META: "meta",
    CONTROLS: "controls",
    RUNNING: "running",
    RUN_SUMMARY: "runSummary"
  });
  var zoomState = {
    index: 1,
    zoom: zoomLevels[1],
    viewWidth: canvas.width / zoomLevels[1],
    viewHeight: canvas.height / zoomLevels[1]
  };
  var state = {
    run: newRun(),
    book: [],
    bookDirty: false,
    muted: false,
    selection: { stage: 0, mode: 0, skin: 0 },
    screen: SCREEN_STATES.TITLE,
    running: false,
    paused: false,
    lastTime: 0,
    elapsed: 0,
    waveDuration: 30,
    activeWave: 0,
    nextBossWave: 5,
    pendingLevels: 0,
    pendingStatUps: 0,
    pendingRelicRarities: [],
    comboKills: 0,
    comboExpiresAt: 0,
    comboXpMultiplier: 1,
    kills: 0,
    bossesDefeated: 0,
    evolutionCount: 0,
    stageItemsCollected: 0,
    bonusShards: 0,
    runResult: null,
    noticeText: "",
    noticeExpiresAt: 0,
    menuCamX: WORLD_WIDTH / 2,
    menuCamY: WORLD_HEIGHT / 2,
    menuCamVX: 34,
    menuCamVY: 24,
    metaBonusText: "Perm: HP +0% SPD +0% DMG +0% ROF +0% XP +0%"
  };
  var input = {
    up: false,
    down: false,
    left: false,
    right: false,
    mouseActive: false,
    mouseX: 0,
    mouseY: 0
  };
  var player = {
    x: WORLD_WIDTH / 2,
    y: WORLD_HEIGHT / 2,
    r: 12,
    speed: 180,
    isMoving: false,
    facingLeft: false,
    runDistance: 0,
    maxHp: 100,
    hp: 100,
    ...initialBuild()
  };
  refreshStats(player);
  var entities = {
    strikes: [],
    hazards: [],
    drops: [],
    numbers: [],
    bullets: [],
    enemies: [],
    enemyProjectiles: [],
    hostileEffects: [],
    defeats: [],
    orbs: [],
    mines: [],
    trails: [],
    vortexes: [],
    relics: [],
    healthPacks: [],
    stageItems: [],
    pulses: [],
    particles: [],
    streams: [],
    impacts: [],
    chainArcs: []
  };
  var orbitCache = {
    blades: [],
    solars: []
  };
  var timers = {
    shoot: 0,
    starfall: 0,
    spawn: 0,
    mines: 0,
    trail: 0,
    vortex: 0,
    pulse: 0,
    nova: 0,
    frost: 0,
    chain: 0,
    relic: 0
  };

  // src/systems/world/enemyEffects.js
  var elements = {
    hex_bolt: "violet",
    blood: "blood",
    ice: "ice",
    hail: "ice",
    blink: "void",
    roots: "venom",
    poison: "venom",
    gravity: "void",
    gate: "spirit",
    rocks: "gold",
    ash_bat: "violet",
    bat_queen: "blood",
    bear: "ice",
    golem: "ice",
    stag: "venom",
    watcher: "void",
    voidlord: "void",
    lich_king: "spirit",
    hex_acolyte: "violet",
    goblin: "gold",
    skeleton: "steel",
    rat_king: "gold",
    treant: "venom",
    rat_big: "blood",
    rat_small: "blood"
  };
  function enemyElement(kind) {
    return elements[kind] || "fire";
  }
  function enemyBurst(point, element, radius, shot = null) {
    const events = entities.hostileEffects;
    for (let i = events.length - 1; i >= 0; i--) {
      const previous = events[i];
      if (state.elapsed - previous.born > 0.06) break;
      if (previous.element === element && previous.radius >= radius && Math.abs(previous.x - point.x) < 14 && Math.abs(previous.y - point.y) < 14) return;
    }
    if (events.length >= 48) events.shift();
    events.push({
      x: point.x,
      y: point.y,
      element,
      radius,
      shot,
      born: state.elapsed,
      duration: radius >= 35 ? 0.42 : 0.27
    });
  }
  function contactSpark(enemy) {
    if (state.elapsed < state.run.nextContactSpark) return;
    const angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
    const x = player.x + Math.cos(angle) * player.r;
    const y = player.y + Math.sin(angle) * player.r;
    state.run.nextContactSpark = state.elapsed + 0.16;
    const heavy = enemy.dash > 0 || enemy.behaviorPhase === "charge";
    enemyBurst({ x, y }, enemyElement(enemy.kind || enemy.spriteKey), heavy ? 31 : 18);
  }
  function defeatEnemy(enemy) {
    const deaths = entities.defeats;
    if (deaths.length >= 40) {
      const slot = deaths.findIndex((d) => !d.enemy.isBoss);
      if (slot < 0) return;
      deaths.splice(slot, 1);
    }
    const kind = enemy.kind || enemy.spriteKey;
    const style = enemy.isBoss ? "guardian" : ["ironback_beetle", "golem", "skeleton", "treant"].includes(kind) ? "shatter" : ["ash_bat", "imp"].includes(kind) ? "flutter" : ["hex_acolyte", "watcher"].includes(kind) ? "spirit" : "tumble";
    const aim = Math.atan2(enemy.y - player.y, enemy.x - player.x);
    deaths.push({
      enemy,
      aim,
      style,
      facingLeft: enemy.kind === "goblin" ? enemy.vx < 0 : player.x < enemy.x,
      element: enemy.affix === "volatile" ? "fire" : enemyElement(kind),
      born: state.elapsed,
      duration: enemy.isBoss ? 1.14 : enemy.isElite ? 0.72 : 0.54
    });
  }
  function updateEnemyEffects() {
    for (const events of [entities.defeats, entities.hostileEffects]) {
      for (let i = events.length - 1; i >= 0; i--) {
        const age = state.elapsed - events[i].born;
        if (age < 0 || age >= events[i].duration) events.splice(i, 1);
      }
    }
  }

  // src/core/assets.js
  function image(path) {
    const sprite = new Image();
    sprite.src = "sprites/" + path;
    return sprite;
  }
  function spriteSet(folder, names2) {
    return Object.fromEntries([...new Set(names2)].map((name) => [name, image(folder + name + ".png")]));
  }
  var maps = Object.fromEntries(["woods", "ice", "depths", "abyss"].map((id) => [id, image("scenes/" + id + ".webp")]));
  var courtyard = image("scenes/world.webp");
  var playerKeys = characters.map((hero) => hero.sprite);
  var playerSprites = spriteSet("", playerKeys);
  var healthSprite = image("health.png");
  var relicSprite = image("chest.png");
  var bladeSprite = image("knife.png");
  var guardianKeys = {
    5: "rat_king",
    10: "bat_queen",
    15: "molten_beetle",
    20: "lich_king"
  };
  var enemySheets = ["ironback_beetle", "hex_acolyte", ...Object.values(guardianKeys)];
  var enemySpriteMap = {
    rat_small: image("rat_gray.png"),
    rat_big: image("rat_brown.png"),
    ...spriteSet("", ["ash_bat", ...enemySheets, "treant", "golem", "imp", "watcher", "goblin", "skeleton", "stag", "bear", "titan"])
  };
  var icons = spriteSet("icons/", [
    ..."scythe familiar lance hammer poison bone bible rift reaper dragon impaler worldbreaker plague cyclone judgment eternity thunder meteor hellmine wildfire eclipse vacuum stop nuke frenzy".split(" "),
    "might",
    "cooldown",
    "vitality",
    "area",
    "mines",
    "solar",
    "bronze",
    "silver",
    "gold",
    "crown",
    "fast",
    "tank",
    "volatile",
    "leech"
  ]);
  var scenery = spriteSet("scenes/", ["brazier", "ivy", "candles", "arch"]);
  var sheets = spriteSet("animation/", [
    ...playerKeys,
    "rats",
    "bat",
    "fire",
    "brazier",
    ...enemySheets
  ]);
  var fx = spriteSet("fx/", [
    "fire",
    "frost",
    "inferno",
    "hex",
    "gem",
    "overflow",
    "star",
    "blood",
    "pulse",
    "nova",
    "aegis",
    "blast",
    "vortex",
    "singularity",
    "lava",
    "sigil",
    "glacial",
    "tempest_blade",
    "tempest"
  ]);
  var music = new Audio("Glinting Gold.wav");
  music.loop = true;
  music.volume = 0.5;

  // src/systems/render/elementalArt.js
  var colors = {
    fire: ["#c71612", "#ff5a0a", "#ffcc32", "#fffbd1"],
    ice: ["#154abc", "#1cb9ff", "#9bfaff", "#ffffff"],
    gold: ["#db590c", "#ffa616", "#fff05a", "#ffffed"],
    blood: ["#830449", "#ff1445", "#ff8979", "#fff2d7"],
    spirit: ["#0e807f", "#13e1be", "#b2ffce", "#ffffe0"],
    bolt: ["#4832e1", "#189cff", "#53faff", "#ffffff"],
    steel: ["#344dc1", "#72a8ff", "#c0fbff", "#ffffff"],
    violet: ["#5519aa", "#be41ff", "#ff97ff", "#fff4ff"],
    venom: ["#197530", "#75e427", "#e9ff56", "#ffffd9"],
    void: ["#441996", "#713dff", "#f38aff", "#fdf2ff"]
  };
  var tau = Math.PI * 2;
  var frames = /* @__PURE__ */ new Map();
  function effectFrame(element, stream2, phase) {
    const count = stream2 ? 12 : 16;
    const frame = Math.min(count - 1, Math.floor(phase * count));
    const key = element + (stream2 ? "-trail" : "-hit") + frame;
    if (frames.has(key)) return frames.get(key);
    const canvas2 = document.createElement("canvas");
    canvas2.width = stream2 ? 208 : 128;
    canvas2.height = stream2 ? 64 : 128;
    const g = canvas2.getContext("2d");
    if (stream2) paintStream(g, colors[element], element, frame / count);
    else {
      g.translate(64, 64);
      paintImpact(g, colors[element], element, (frame + 0.5) / count);
    }
    frames.set(key, canvas2);
    return canvas2;
  }
  function glow(g, x, y, radius, color) {
    const light = g.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(0.44, color + "66");
    light.addColorStop(1, color + "00");
    g.fillStyle = light;
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function gem(g, x, y, length, width, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x - length, y);
    g.lineTo(x, y - width);
    g.lineTo(x + length, y);
    g.lineTo(x, y + width);
    g.fill();
  }
  function paintStream(g, c, element, phase) {
    const fire = element === "fire";
    const ice = element === "ice";
    const theta = phase * tau;
    g.translate(176, 32);
    g.scale(1, 0.77);
    glow(g, -5, 0, 34, c[1]);
    function ribbon(length, width, side, index) {
      const gradient = g.createLinearGradient(-length, 0, 0, 0);
      gradient.addColorStop(0, c[0] + "00");
      gradient.addColorStop(0.32, c[index] + "99");
      gradient.addColorStop(0.86, c[Math.min(3, index + 1)]);
      gradient.addColorStop(1, c[3]);
      g.fillStyle = gradient;
      g.beginPath();
      for (const sign of [1, -1]) {
        for (let i = 0; i <= 64; i++) {
          const t = sign === 1 ? i / 64 : 1 - i / 64;
          const d = t * length;
          const wave = d * 0.091 - theta;
          const drift = (fire ? 6 : 2) * Math.sin(wave) * Math.sqrt(t);
          const braid = side * (11 + 6 * Math.sin(wave + theta * 2)) * Math.sin(Math.PI * t);
          const edge = fire ? 1 + 0.27 * Math.sin(wave * 2 + sign) + 0.17 * Math.cos(wave * 5 - sign * 2) : 1;
          const thickness = width * (1 - t) ** 0.8 * edge;
          g.lineTo(-d, drift + braid + sign * thickness);
        }
      }
      g.fill();
    }
    ribbon(175, 14, 0, 0);
    ribbon(148, 9, 0, 1);
    ribbon(115, 4, 0, 2);
    for (const side of [-1, 1]) ribbon(154, fire ? 3 : 1.5, side, 1);
    for (let i = 0; i < 19; i++) {
      const t = (phase + i * 0.618) % 1;
      const x = -12 - t * 151;
      const y = ((i % 2 ? 1 : -1) * (5 + i * 13 % 21) + Math.sin(i + theta) * 5) * Math.sqrt(t);
      g.globalAlpha = Math.sin(t * Math.PI);
      const r = 1 + i % 3 * 0.55;
      gem(g, x, y, r * (ice ? 5 : 2.2), r, c[1 + i % 3]);
      if (i % 4 === 0 && !fire) gem(g, x, y, 1.2, r * 3.2, c[3]);
    }
  }
  function fireCloud(g, c, t, travel2) {
    for (let layer = 0; layer < 3; layer++) {
      g.fillStyle = c[layer];
      g.beginPath();
      for (let i = 0; i < 11; i++) {
        const a = i * tau / 11 + 0.12 * Math.sin(i * 13) + t * 0.32;
        const r = travel2 * (27 + i * 17 % 14) - layer * 3;
        const size = (13 + i * 7 % 10) * (1 - t) ** 1.1 * (1 - 0.23 * layer);
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        g.moveTo(x + size, y);
        g.arc(x, y, size, 0, tau);
      }
      g.fill();
    }
  }
  function paintImpact(g, c, element, t) {
    const fire = element === "fire";
    const ice = element === "ice";
    const cut = ["blood", "steel", "violet"].includes(element);
    const fade = 1 - t;
    const travel2 = 1 - fade ** 3;
    glow(g, 0, 0, 58 * (1 - t * 0.6), c[1]);
    g.globalAlpha = fade;
    if (fire) {
      fireCloud(g, c, t, travel2);
      g.save();
      g.rotate(t * 0.8);
      for (let i = 0; i < 8; i++) {
        g.rotate(tau / 8);
        const d = travel2 * (46 + i * 11 % 13);
        g.fillStyle = i % 2 ? c[2] : c[1];
        g.beginPath();
        g.moveTo(d * 0.45, -5 * fade);
        g.quadraticCurveTo(d * 0.72, 6 * fade, d, -10);
        g.quadraticCurveTo(d * 0.74, 16 * fade, d * 0.45, 5 * fade);
        g.fill();
      }
      g.restore();
    }
    g.strokeStyle = c[2];
    g.lineWidth = 3 * fade;
    for (let i = 0; i < 3; i++) {
      const a = i * tau / 3 + t * 1.2;
      g.beginPath();
      g.arc(0, 0, 50 * travel2, a, a + 1.45 * fade);
      g.stroke();
    }
    for (let i = 0; i < 17; i++) {
      const angle = i * 2.4 + 0.3 * Math.cos(i * 31);
      const dist = (33 + i * 7 % 23) * (element === "void" ? 1 - travel2 : travel2);
      const size = (2 + i * 3 % 7) * fade;
      g.save();
      g.rotate(angle);
      g.globalAlpha = Math.min(1, fade * 2);
      if (element === "bolt" && i % 3 === 0) {
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(dist * 0.55, 5);
        g.lineTo(dist * 0.48, -3);
        g.lineTo(dist, 0);
        g.lineWidth = 6 * fade;
        g.strokeStyle = c[1];
        g.stroke();
        g.lineWidth = 2 * fade;
        g.strokeStyle = c[3];
        g.stroke();
      } else if (element === "venom") {
        g.strokeStyle = c[2];
        g.lineWidth = 2;
        g.beginPath();
        g.arc(dist, 0, size, 0, tau);
        g.stroke();
      } else {
        const length = size * (ice ? 3.8 : 2.4);
        gem(g, dist, 0, length, size * (ice ? 1.1 : 0.56), c[1]);
        gem(g, dist, -size * 0.18, length * 0.83, size * 0.36, c[2 + i % 2]);
        if (element === "gold" && i % 2) gem(g, dist, 0, size * 0.42, size * 1.8, c[3]);
      }
      g.restore();
    }
    g.globalAlpha = fade * fade;
    if (cut) g.rotate(-0.76);
    if (fire) g.rotate(0.34 + 0.4 * t);
    for (let i = 0; i < 2; i++) {
      const length = cut ? 60 : (fire ? 32 : 48) * fade;
      gem(g, 0, 0, length, 8 * fade, c[2]);
      gem(g, 0, 0, length, 3 * fade, c[3]);
      g.rotate(cut ? 1.15 : Math.PI / 2);
    }
    glow(g, 0, 0, 29 * fade, c[3]);
  }

  // src/systems/render/frame.js
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function beginFrame() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.save();
    if (state.run.shake && !reducedMotion.matches) {
      ctx.translate(Math.sin(state.elapsed * 101) * state.run.shake, Math.cos(state.elapsed * 83) * state.run.shake);
    }
    ctx.scale(zoomState.zoom, zoomState.zoom);
  }
  function endWorldTransform() {
    ctx.restore();
  }

  // src/systems/world/weaponEffects.js
  var elements2 = {
    bullets: "fire",
    frost: "ice",
    starfall: "gold",
    familiar: "fire",
    bone: "spirit",
    lance: "blood",
    blades: "steel",
    scythe: "violet",
    chain: "bolt",
    pulse: "bolt",
    hammer: "bolt",
    solar: "fire",
    bible: "gold",
    nova: "violet",
    rift: "ice",
    mines: "fire",
    trail: "fire",
    poison: "venom",
    vortex: "void"
  };
  function elementOf(w) {
    if (w.evolution) {
      if (w.id === "chain" || w.id === "nova") return "gold";
      if (w.id === "blades" || w.id === "poison") return "violet";
      if (w.id === "scythe") return "blood";
    }
    return elements2[w.id];
  }
  function shedStream(shot) {
    if (!(shot.distance > 2)) return;
    const w = shot.weapon || shot.w;
    const tails = entities.streams;
    if (tails.length >= 32) tails.shift();
    tails.push({
      x: shot.x,
      y: shot.y,
      aim: shot.aim,
      distance: shot.distance,
      w,
      born: state.elapsed,
      duration: 0.14
    });
    shot.distance = 0;
  }
  function contactEffect(w, target, shot, critical) {
    const effect = elementOf(w);
    if (!effect) return;
    const aim = shot?.aim ?? Math.atan2(target.y - player.y, target.x - player.x);
    const strong = critical || shot?.explosive || w.evolution;
    const radius = shot ? Math.min(51, 22 + w.size * 1.7) : w.continuous ? 12 : 19;
    const x = shot ? shot.x : target.x - Math.cos(aim) * target.r * 0.42;
    const y = shot ? shot.y : target.y - Math.sin(aim) * target.r * 0.42;
    emit(effect, x, y, aim, radius * (strong ? 1.26 : 1), !!shot);
  }
  function detonation(w, center) {
    emit(elementOf(w), center.x, center.y, 0, Math.min(95, w.size * 0.95), true);
  }
  function emit(effect, x, y, aim, radius, major) {
    const hits = entities.impacts;
    if (!major && hits.length >= 32) return;
    const gap = major ? 12 : 26;
    for (let i = hits.length - 1; i >= 0; i--) {
      const old = hits[i];
      if (state.elapsed - old.born > (major ? 0.055 : 0.11)) break;
      if (major && (effect !== old.effect || old.radius < radius)) continue;
      if (Math.abs(old.x - x) < gap && Math.abs(old.y - y) < gap) return;
    }
    if (hits.length >= 56) hits.shift();
    hits.push({
      effect,
      x,
      y,
      aim,
      radius,
      born: state.elapsed,
      duration: major ? 0.42 : 0.26
    });
  }
  function updateWeaponEffects() {
    for (const events of [entities.impacts, entities.streams]) {
      for (let i = events.length - 1; i >= 0; i--) {
        const age = state.elapsed - events[i].born;
        if (age < 0 || age >= events[i].duration) events.splice(i, 1);
      }
    }
  }

  // src/systems/render/weaponEffects.js
  function outside(x, y, pad) {
    return x < -pad || x > zoomState.viewWidth + pad || y < -pad || y > zoomState.viewHeight + pad;
  }
  function stream(shot, cam, reduced, fade = 1) {
    const w = shot.weapon || shot.w;
    const element = elementOf(w);
    const x = shot.x - cam.x;
    const y = shot.y - cam.y;
    if (!element || outside(x, y, 145)) return;
    const length = Math.min(140, w.speed * (w.evolution ? 0.23 : 0.18)) * (reduced ? 0.46 : 1);
    const height = Math.min(44, 16 + w.size * 3.4) * (w.evolution ? 1.25 : 1);
    const visible = Math.min(shot.distance, length) * fade;
    if (!(visible > 0)) return;
    const phase = reduced ? 0 : (state.elapsed * 2.6 + Math.abs(shot.aim)) % 1;
    const intensity = Math.min(1, 0.54 + 8 / (1 + entities.bullets.length + entities.strikes.length));
    drawStream(element, phase, x, y, shot.aim, length, visible, height, fade * intensity * (reduced ? 0.52 : 0.95));
  }
  function drawStream(element, phase, x, y, angle, length, visible, height, opacity) {
    if (!(visible > 0)) return;
    const art = effectFrame(element, true, phase);
    const width = 176 * visible / length;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    ctx.drawImage(
      art,
      176 - width,
      0,
      width + 32,
      64,
      -visible,
      -height / 2,
      visible + 32 * length / 176,
      height
    );
    ctx.restore();
  }
  function drawStreams(cam) {
    const reduced = reducedMotion.matches;
    if (!reduced) {
      for (const tail of entities.streams) stream(tail, cam, false, 1 - (state.elapsed - tail.born) / tail.duration);
    }
    for (const shot of entities.bullets) stream(shot, cam, reduced);
    for (const shot of entities.strikes) {
      if (shot.seen) stream(shot, cam, reduced);
    }
  }
  function drawImpacts(cam) {
    const reduced = reducedMotion.matches;
    const density = Math.min(1, 0.38 + 9 / Math.max(1, entities.impacts.length));
    for (const hit2 of entities.impacts) {
      const x = hit2.x - cam.x;
      const y = hit2.y - cam.y;
      const r = hit2.radius * (reduced ? 0.62 : density);
      if (outside(x, y, r)) continue;
      const phase = (state.elapsed - hit2.born) / hit2.duration;
      const art = effectFrame(hit2.effect, false, reduced ? 0.38 : phase);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(hit2.aim);
      const opacity = reduced ? 0.55 * (1 - phase) : density * Math.min(1, (1 - phase) * 2);
      if (hit2.effect === "fire" && hit2.radius > 23 && !reduced && fx.blast.naturalWidth) {
        const wave = r * (1 - (1 - phase) ** 4);
        ctx.globalAlpha = opacity * (1 - phase) * 0.72;
        ctx.drawImage(fx.blast, -wave, -wave, wave * 2, wave * 2);
      }
      ctx.globalAlpha = opacity;
      ctx.drawImage(art, -r, -r, 2 * r, 2 * r);
      ctx.restore();
    }
  }

  // src/systems/render/sprite.js
  function drawSprite(image3, x, y, size, angle = 0, flip = false, sheet = null, frame = 0) {
    const animated = sheet?.naturalWidth > 0;
    if (!animated && !image3?.naturalWidth) return false;
    const transform = angle || flip;
    if (transform) {
      ctx.save();
      ctx.translate(x, y);
      if (angle) ctx.rotate(angle);
      if (flip) ctx.scale(-1, 1);
      x = 0;
      y = 0;
    }
    const left = x - size / 2;
    const top = y - size / 2;
    if (animated) {
      const side = sheet.naturalWidth / 4;
      const sx = frame % 4 * side;
      const sy = Math.floor(frame / 4) * side;
      ctx.drawImage(sheet, sx, sy, side, side, left, top, size, size);
    } else {
      ctx.drawImage(image3, left, top, size, size);
    }
    if (transform) ctx.restore();
    return true;
  }
  function disc(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  function ring(x, y, radius, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // src/systems/render/hostile.js
  var tau2 = Math.PI * 2;
  function shotTail(shot, x, y, fade) {
    const dim = reducedMotion.matches;
    const length = dim ? 17 : Math.min(73, shot.speed * 0.37);
    const visible = Math.min(length, shot.age * shot.speed) * fade;
    drawStream(
      shot.element,
      dim ? 0 : shot.age * 2.6 % 1,
      x,
      y,
      shot.aim,
      length,
      visible,
      shot.r * 4.2,
      fade * (dim ? 0.5 : 0.88)
    );
  }
  function drawEnemyProjectiles(cam) {
    for (const shot of entities.enemyProjectiles) {
      const x = shot.x - cam.x;
      const y = shot.y - cam.y;
      if (x < -65 || x > zoomState.viewWidth + 65 || y < -65 || y > zoomState.viewHeight + 65) continue;
      const r = shot.r;
      shotTail(shot, x, y, 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(shot.aim);
      const tint = colors[shot.element];
      const art = shot.type === "blood" ? fx.blood : shot.type === "ice" ? fx.glacial : fx.hex;
      drawSprite(art, -r * 1.15, 0, r * 4.2);
      disc(0, 0, r + 1.8, "#220922");
      ring(0, 0, r + 0.9, "#ff4052", 1.35);
      disc(0, 0, r * 0.81, tint[1]);
      disc(r * 0.13, 0, r * 0.49, "#fffbec");
      ctx.strokeStyle = "#ffc4ab";
      ctx.lineWidth = 1.2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, side * (r + 2));
        ctx.lineTo(r * 0.25, side * (r + 2.5));
        ctx.lineTo(r, side * 0.72 * r);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawEnemyBursts(cam) {
    const dim = reducedMotion.matches;
    for (const event of entities.hostileEffects) {
      const x = event.x - cam.x;
      const y = event.y - cam.y;
      const life = (state.elapsed - event.born) / event.duration;
      const r = event.radius * (dim ? 0.65 : 1);
      if (!dim && event.shot && life < 0.5) shotTail(event.shot, x, y, 1 - 2 * life);
      ctx.save();
      ctx.globalAlpha = (dim ? 0.45 : 0.92) * (1 - life * life);
      ctx.translate(x, y);
      ctx.rotate(event.shot?.aim || 0);
      ctx.drawImage(effectFrame(event.element, false, dim ? 0.36 : life), -r, -r, r * 2, r * 2);
      ctx.restore();
    }
  }
  function warningLane(range, width, charge, boss) {
    if (range <= 0) return;
    const compact = !boss && entities.enemies.length > 60;
    const height = width * (boss ? 1 : 0.68);
    ctx.fillStyle = boss ? "#ef312f45" : "#fa372223";
    ctx.strokeStyle = "#ff8158";
    ctx.lineWidth = boss ? 2 : 1.3;
    if (!boss) ctx.setLineDash([5, 4]);
    if (compact) {
      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(range, 0);
      ctx.stroke();
    } else {
      ctx.fillRect(0, -height, range, height * 2);
      ctx.strokeRect(0, -height, range, height * 2);
    }
    ctx.setLineDash([]);
    const step = boss ? 36 : compact ? 54 : 23;
    ctx.lineWidth = boss ? 3 : 2;
    ctx.strokeStyle = "#fff1b8";
    ctx.beginPath();
    for (let i = 0; i < range; i += step) {
      const x = i + (reducedMotion.matches ? 0.4 : charge * 2 % 1) * step;
      if (x < width || x >= range) continue;
      ctx.moveTo(x - 6, -height * 0.48);
      ctx.lineTo(x, 0);
      ctx.lineTo(x - 6, height * 0.48);
    }
    ctx.stroke();
  }
  function drawRush(e, x, y, pose, aim, element, distance4) {
    if (reducedMotion.matches || distance4 <= 0) return;
    const len = e.isBoss ? 104 : 58;
    const span = Math.min(len, distance4);
    const dx = Math.cos(aim);
    const dy = Math.sin(aim);
    const clock = e.isBoss ? e.dash : e.phaseTimer;
    drawStream(element, clock * 3 % 1, x, y, aim, len, span, e.r * 2.55, 0.88);
    ctx.save();
    for (let i = 1; i <= 3; i++) {
      const d = span * i * 0.26;
      ctx.globalAlpha = (4 - i) * 0.1;
      drawSprite(
        pose.sprite,
        x - dx * d,
        y - dy * d + pose.lift,
        pose.size * (1 - i * 0.09),
        0,
        pose.left,
        pose.sheet,
        pose.frame
      );
    }
    ctx.restore();
  }
  function drawEnemyAttack(e, x, y, pose) {
    const boss = e.isBoss;
    const bat = e.archetype === "ash_bat";
    const caster = !boss && e.archetype === "hex_acolyte";
    const dash = boss ? e.dash > 0 : e.behaviorPhase === "charge" || e.behaviorPhase === "swoop";
    const preparing = boss ? e.windup > 0 : e.behaviorPhase === "windup";
    const casting = caster && e.abilityCooldown <= 0.45 && Math.hypot(e.x - player.x, e.y - player.y) <= HEX_CAST_RANGE;
    if (!dash && !preparing && !casting) return;
    const aim = boss ? e.aim : Math.atan2(e.chargeY, e.chargeX);
    const element = enemyElement(e.kind || e.spriteKey);
    const time = bat ? BAT_SWOOP_TIME : BEETLE_CHARGE_TIME;
    const distance4 = boss ? e.range : e.speed * (bat ? 2.5 : 3.6) * time * (e.shockTimer > 0 ? 0.55 : 1);
    if (dash) {
      const progress2 = boss ? 1 - e.dash / 0.6 : 1 - e.phaseTimer / time;
      drawRush(e, x, y, pose, aim, element, distance4 * progress2);
      return;
    }
    const windup = boss ? e.windup / e.windupDuration : e.phaseTimer / (bat ? BAT_WINDUP_TIME : BEETLE_WINDUP_TIME);
    const progress = Math.max(0, Math.min(1, 1 - (casting ? e.abilityCooldown / 0.45 : windup)));
    const tint = colors[element];
    ctx.save();
    ctx.translate(x, y);
    if (casting || boss) {
      const radius = e.r + (boss ? 20 : 10);
      ctx.globalAlpha = 0.4 + 0.45 * progress;
      drawSprite(casting ? fx.vortex : fx.sigil, 0, 0, radius * 2, reducedMotion.matches ? 0 : progress * 2);
      ctx.globalAlpha = 1;
      if (!reducedMotion.matches) {
        for (let i = 0; i < 6; i++) {
          const a = i * tau2 / 6 + progress * 3;
          const d = radius * (1.5 - progress * 0.8);
          drawSprite(fx.star, Math.cos(a) * d, Math.sin(a) * d, 4 + 6 * progress);
        }
      }
    }
    if (!casting && (!boss || e.action === "charge" || e.action === "rush")) {
      ctx.rotate(aim);
      warningLane(distance4, e.r, progress, boss);
    }
    ring(0, 0, e.r + 5, tint[1], 1.5);
    ctx.beginPath();
    ctx.arc(0, 0, e.r + 6, -Math.PI / 2, -Math.PI / 2 + tau2 * progress);
    ctx.lineWidth = boss ? 3 : 2;
    ctx.strokeStyle = "#fff1b8";
    ctx.stroke();
    ctx.restore();
  }

  // src/systems/render/sweep.js
  function drawSweep(x, y, radius, angle, arc, width, color) {
    if (reducedMotion.matches) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    for (const layer of [1, 0.45, 0.1]) {
      const gradient = ctx.createLinearGradient(
        radius * Math.cos(arc),
        -radius * Math.sin(arc),
        radius,
        0
      );
      gradient.addColorStop(0, color + "00");
      gradient.addColorStop(0.72, color + (layer === 1 ? "6a" : "e0"));
      gradient.addColorStop(1, layer === 1 ? color : "#ffffff");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      for (let i = -16; i <= 16; i++) {
        const t = 1 - Math.abs(i) / 16;
        const a = -arc * t;
        const r = radius + Math.sign(i) * width * layer * (1 - t);
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      ctx.fill();
    }
    ctx.restore();
  }

  // src/systems/render/entities.js
  function shadow(x, y, r) {
    ctx.fillStyle = "#06091c88";
    ctx.beginPath();
    ctx.ellipse(x, y + r, r, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawBladeOrbits(cam) {
    const blades = player.weapons.blades;
    const evolved = blades?.evolution;
    for (const blade of orbitCache.blades) {
      const angle = Math.atan2(blade.y - player.y, blade.x - player.x);
      const sprite = evolved ? fx.tempest_blade : bladeSprite;
      const x = blade.x - cam.x;
      const y = blade.y - cam.y;
      const arc = Math.min(evolved ? 1.6 : 0.92, 4.6 / blades.amount);
      drawSweep(
        player.x - cam.x,
        player.y - cam.y,
        blades.radius,
        angle,
        arc,
        evolved ? 8 : 5,
        evolved ? "#ca60ff" : "#74cfff"
      );
      if (!drawSprite(sprite, x, y, blades.size * 2, angle + Math.PI / 2)) {
        disc(x, y, blades.size, "#dbe7ff");
      }
    }
  }
  function drawSolarOrbits(cam) {
    for (const orb of orbitCache.solars) {
      const x = orb.x - cam.x;
      const y = orb.y - cam.y;
      const { size, radius, amount, evolution } = player.weapons.solar;
      drawSweep(
        player.x - cam.x,
        player.y - cam.y,
        radius,
        Math.atan2(orb.y - player.y, orb.x - player.x),
        Math.min(1.14, 4.2 / amount),
        size * 0.78,
        evolution ? "#ff6341" : "#ffad23"
      );
      if (!drawSprite(player.weapons.solar.evolution ? icons.eclipse : icons.solar, x, y, size * 2.625, state.elapsed)) disc(x, y, size, "#ffda75");
    }
  }
  function missile(shot, cam, sprite, size, color) {
    const angle = shot.aim ?? Math.atan2(shot.vy, shot.vx);
    const x = shot.x - cam.x;
    const y = shot.y - cam.y;
    const evolved = shot.type === "inferno" || shot.type === "glacial";
    const fire = shot.type === "fire";
    const tail = size * (evolved ? 0.34 : fire ? 0.31 : 0.25);
    const frame = fire ? 7 - Math.floor(shot.life * 24) % 8 : 0;
    if (!drawSprite(
      sprite,
      x - Math.cos(angle) * tail,
      y - Math.sin(angle) * tail,
      size,
      angle,
      false,
      fire ? sheets.fire : null,
      frame
    )) {
      disc(x, y, shot.r, color);
    }
  }
  function drawBullets(cam) {
    for (const bullet of entities.bullets) {
      if (bullet.type === "starfall") {
        const x = bullet.x - cam.x;
        const y = bullet.y - cam.y;
        if (!drawSprite(fx.star, x, y, bullet.r * 4, state.elapsed * 3)) disc(x, y, bullet.r, "#ffeb89");
      } else if (bullet.type === "glacial") {
        missile(bullet, cam, fx.glacial, bullet.r * 8, "#bbf1ff");
      } else if (bullet.type === "inferno") {
        missile(bullet, cam, fx.inferno, bullet.r * 6.4, "#ffb768");
      } else {
        missile(bullet, cam, fx[bullet.type], bullet.r * (bullet.type === "fire" ? 6.6 : 5), "#ffb768");
      }
    }
  }
  function drawMines(cam) {
    ctx.save();
    for (const mine of entities.mines) {
      const armed = mine.armTimer <= 0;
      const x = mine.x - cam.x;
      const y = mine.y - cam.y;
      ctx.globalAlpha = armed ? 0.65 + 0.25 * Math.sin(mine.life * 5) : 0.25;
      ring(x, y, mine.triggerRadius, "#ff9848");
      ctx.globalAlpha = armed ? 1 : 0.45;
      if (!drawSprite(mine.weapon.evolution ? icons.hellmine : icons.mines, x, y, mine.r * 2)) disc(x, y, mine.r, "#ff6029");
    }
    ctx.restore();
  }
  function drawStageItems(cam) {
    for (const item of entities.stageItems) {
      const x = item.x - cam.x;
      const y = item.y - cam.y;
      disc(x, y, item.r + 7, "#081128d9");
      ring(x, y, item.r + 6, item.color, 2);
      drawSprite(fx.sigil, x, y, 60, state.elapsed * 0.3);
      if (!drawSprite(icons[item.upgradeId], x, y + 2 * Math.sin(item.wobble), 30)) {
        disc(x, y, item.r, item.color);
      }
    }
  }
  function drawRelics(cam) {
    for (const relic2 of entities.relics) {
      const x = relic2.x - cam.x;
      const y = relic2.y - cam.y;
      const boss = relic2.source === "boss";
      const color = relic2.rarity === "gold" ? "#ffd258" : relic2.rarity === "silver" ? "#acdbff" : "#db925f";
      shadow(x, y, relic2.r);
      if (boss) drawSprite(fx.sigil, x, y, 48, state.elapsed * 0.5);
      ring(x, y, boss ? 20 : 16, color, 1.5);
      const sprite = icons[relic2.rarity] || relicSprite;
      if (!drawSprite(sprite, x, y + Math.sin(relic2.wobble), boss ? 31 : 25)) {
        disc(x, y, relic2.r, color);
      }
      drawSprite(fx.star, x + 9, y - 8, 7 + 4 * Math.sin(relic2.wobble));
    }
  }
  function drawHealthPacks(cam) {
    for (const pack of entities.healthPacks) {
      const x = pack.x - cam.x;
      const y = pack.y - cam.y;
      shadow(x, y, pack.r);
      if (!drawSprite(healthSprite, x, y + 2 * Math.sin(pack.wobble), pack.r * 2.2)) {
        disc(x, y, pack.r, "#ff345c");
      }
    }
  }
  var affixColors = { fast: "#ffd166", tank: "#72ed98", volatile: "#ff7049", leech: "#d090ff" };
  function enemyFrame(enemy, key) {
    switch (key) {
      case "ash_bat":
        if (enemy.behaviorPhase === "windup") return 0;
        if (enemy.behaviorPhase === "swoop") return 2;
        return Math.floor(enemy.behaviorAge * 16 + enemy.elitePulse) % 8;
      case "ironback_beetle":
        if (enemy.behaviorPhase === "windup") {
          return enemy.phaseTimer > BEETLE_WINDUP_TIME / 2 ? 4 : 5;
        }
        if (enemy.behaviorPhase === "charge") return 6 + Math.floor(enemy.phaseTimer * 16) % 2;
        return Math.floor(enemy.stridePhase);
      case "hex_acolyte":
        if (enemy.phaseTimer > 0) return 7;
        if (enemy.abilityCooldown <= 0.45 && Math.hypot(player.x - enemy.x, player.y - enemy.y) <= HEX_CAST_RANGE) {
          return enemy.abilityCooldown > 0.3 ? 4 : enemy.abilityCooldown > 0.15 ? 5 : 6;
        }
        return Math.floor(enemy.behaviorAge * 5 + enemy.stridePhase) % 4;
      case "bat_queen":
        return Math.floor(enemy.bossPulse * 3) % 8;
      case "lich_king":
        return Math.floor(enemy.bossPulse * 1.5) % 8;
      case "rat_big":
        return 4 + Math.floor(enemy.stridePhase);
      default:
        return Math.floor(enemy.stridePhase);
    }
  }
  function enemyPose(enemy, elapsed = state.elapsed) {
    const key = enemy.kind === "voidlord" ? "watcher" : enemy.kind || enemy.spriteKey;
    const r = enemy.r;
    const rat = key === "rat_small" || key === "rat_big";
    const bat = key === "ash_bat";
    const locked = (bat || key === "ironback_beetle") && enemy.behaviorPhase !== "seek";
    const flying = bat && !locked || key === "hex_acolyte" || key === "bat_queen";
    const lift = flying || enemy.kind ? 2 * Math.sin(elapsed * 6 + enemy.elitePulse) : 0;
    const size = r * (bat || key === "bat_queen" ? 3 : enemy.isBoss || rat ? 2.65 : 2.5);
    const sheet = rat ? sheets.rats : bat ? sheets.bat : sheets[key];
    const frame = enemyFrame(enemy, key);
    const left = enemy.dash > 0 ? Math.cos(enemy.aim) < 0 : locked ? enemy.chargeX < 0 : enemy.kind === "goblin" ? enemy.vx < 0 : player.x < enemy.x;
    return { sprite: enemySpriteMap[key], lift, size, sheet, frame, left };
  }
  function drawEnemies(cam) {
    for (const enemy of entities.enemies) {
      const x = enemy.x - cam.x;
      const y = enemy.y - cam.y;
      const r = enemy.r;
      const pose = enemyPose(enemy);
      const { sprite, lift, size, sheet, frame, left } = pose;
      drawEnemyAttack(enemy, x, y, pose);
      shadow(x, y, r);
      if (enemy.isBoss) {
        drawSprite(fx.sigil, x, y, (r + 14) * 2, state.elapsed * 0.45);
      }
      if (enemy.isElite) {
        const color = affixColors[enemy.affix];
        ring(x, y, r + 7, color, 1.7);
        drawSprite(icons[enemy.affix], x, y - r - 7, 13);
      }
      if (enemy.shockTimer > 0) {
        ctx.globalAlpha = Math.max(0.38, 1 - entities.impacts.length / 60);
        drawSprite(fx.pulse, x, y, (r + 6) * 2, enemy.shockTimer * 3);
        ctx.globalAlpha = 1;
      }
      if (enemy.freeze > 0 || state.run.stop > 0) ring(x, y, r + 3, "#85efff", 2);
      if (enemy.kind === "voidlord") {
        drawSprite(icons.crown, x, y - r, 32);
        ring(x, y, r + 11, "#c987ff", 2);
      }
      if (enemy.flash > 0) ctx.filter = "brightness(4)";
      if (!drawSprite(sprite, x, y + lift, size, 0, left, sheet, frame)) {
        disc(x, y, r, "#d68280");
      }
      if (enemy.flash > 0) ctx.filter = "none";
    }
  }
  function drawPlayer(cam) {
    const x = player.x - cam.x;
    const y = player.y - cam.y;
    shadow(x, y, player.r);
    const frame = player.runDistance > 0 ? 4 + Math.floor(player.runDistance / 15) % 4 : Math.floor(state.elapsed * 3) % 4;
    const key = player.character.sprite;
    if (state.run.skin) ctx.filter = state.run.skin === 1 ? "hue-rotate(140deg)" : "sepia(1) saturate(4)";
    if (!drawSprite(playerSprites[key], x, y, player.r * 3, 0, player.facingLeft, sheets[key], frame)) {
      disc(x, y, player.r, "#68ffe2");
    }
    if (state.run.skin) ctx.filter = "none";
  }
  function drawPlayerHpRing(cam) {
    const x = player.x - cam.x;
    const y = player.y - cam.y;
    const radius = player.r + 7;
    const hpRatio = Math.max(0, player.hp / player.maxHp);
    ring(x, y, radius, "#070d20dc", 4);
    ctx.strokeStyle = hpRatio < 0.3 ? "#ff516f" : "#52f5c7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hpRatio);
    ctx.stroke();
  }

  // src/systems/render/defeats.js
  var tau3 = Math.PI * 2;
  function scatter(pose, t, rising, color) {
    const { sprite, sheet, frame, size } = pose;
    const image3 = sheet?.naturalWidth ? sheet : sprite;
    if (!image3?.naturalWidth) return;
    const n = rising ? 6 : 4;
    const cell = size / n;
    const animated = image3 === sheet;
    const side = image3.naturalWidth / (animated ? 4 : 1);
    const top = animated ? Math.floor(frame / 4) * side : 0;
    const left = animated ? frame % 4 * side : 0;
    for (let i = 0; i < n * n; i++) {
      const col = i % n;
      const row = Math.floor(i / n);
      const a = i * 2.4;
      const u = Math.max(0, t * 1.25 - 0.24 * row / n);
      if (u >= 1) continue;
      const dx = (col + 0.5) * cell - size / 2;
      const dy = (row + 0.5) * cell - size / 2;
      const lift = rising ? -u * size * (0.9 + 0.6 * Math.sin(a)) : size * (1.45 * u * u - u * (0.85 + 0.55 * Math.sin(a)));
      ctx.save();
      ctx.translate(dx + (rising ? 0.29 : 1.6) * u * (dx + Math.cos(a) * cell), dy + lift);
      ctx.rotate(u * Math.cos(a) * 4);
      const r = cell * (1 - u * u) / 2;
      ctx.globalAlpha *= 1 - u * u;
      ctx.drawImage(
        image3,
        left + col * side / n,
        top + row * side / n,
        side / n,
        side / n,
        -r,
        -r,
        r * 2,
        r * 2
      );
      if (i % 3 === 1 && u > 0.17) {
        ctx.fillStyle = color;
        ctx.fillRect(-r / 2, -r / 2, r, r * 0.55);
      }
      ctx.restore();
    }
  }
  function guardianFall(t, pose, element) {
    const intensity = Math.sin(t * Math.PI);
    const spread = Math.min(1, t * 3);
    const tint = colors[element];
    ctx.save();
    ctx.globalAlpha = intensity;
    drawSprite(fx.sigil, 0, 0, 142 * spread, t * 1.7);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(tau3 / 12);
      const d = (i % 2 ? 70 : 105) * intensity;
      ctx.fillStyle = i % 2 ? tint[1] + "66" : "#ffdf7666";
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(d, 0);
      ctx.lineTo(0, 7);
      ctx.fill();
      drawSprite(fx.star, 86 * spread, 0, 12 * intensity);
    }
    ctx.restore();
    ctx.save();
    ctx.translate(0, -22 * intensity);
    if (pose.left) ctx.scale(-1, 1);
    if (t < 0.32) {
      if (t > 0.23) ctx.filter = "brightness(2.8)";
      drawSprite(pose.sprite, 0, 0, pose.size * (1 + t * 0.35), 0, false, pose.sheet, pose.frame);
    } else {
      scatter(pose, (t - 0.32) / 0.68, true, tint[2]);
    }
    ctx.restore();
    if (t > 0.28) {
      const u = (t - 0.28) / 0.72;
      const beam = 22 * Math.sin(Math.sqrt(u) * Math.PI);
      ctx.globalAlpha = 1 - u;
      const gradient = ctx.createLinearGradient(0, 0, 0, -160);
      gradient.addColorStop(0, "#fff9d2");
      gradient.addColorStop(0.42, tint[2] + "bc");
      gradient.addColorStop(1, tint[1] + "00");
      ctx.fillStyle = gradient;
      ctx.fillRect(-beam, -160, beam * 2, 160);
      ctx.drawImage(effectFrame("gold", false, u), -75, -89, 150, 150);
    }
  }
  function wisp(t, dir, tint) {
    const wave = Math.sin(t * tau3);
    ctx.save();
    ctx.translate(dir * (8 * wave - 14 * t), -10 - 40 * t);
    ctx.globalAlpha = 0.94 * Math.sin(Math.PI * t);
    ctx.scale(1 - t * 0.34, 1 + 0.18 * wave);
    drawSprite(fx.star, 0, 0, 33, t * 2);
    ctx.beginPath();
    ctx.arc(0, 0, 7, Math.PI, tau3);
    ctx.quadraticCurveTo(8 + 3 * wave, 10, 4 - 8 * wave, 15);
    ctx.lineTo(0, 10);
    ctx.lineTo(-4 - 7 * wave, 13);
    ctx.quadraticCurveTo(-8, 8, -7, 0);
    ctx.fillStyle = tint[2];
    ctx.fill();
    ctx.strokeStyle = tint[0];
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#251a39";
    ctx.fillRect(-3.4, -2, 2, 4);
    ctx.fillRect(1.4, -2, 2, 4);
    ctx.restore();
  }
  function fall(d, pose, t, crowd) {
    const { style, enemy, aim, element } = d;
    const dir = Math.cos(aim) < 0 ? -1 : 1;
    const ghost = style === "spirit";
    const flight = style === "flutter";
    const arc = Math.sin(Math.PI * t);
    const drift = Math.cos(aim) * enemy.r * t * (flight ? 2.6 : 1.8);
    const y = (Math.sin(aim) * t - arc * (flight ? 1.8 : 0.9) + t * t) * enemy.r;
    const tint = colors[element];
    ctx.save();
    if (!crowd) {
      ctx.globalAlpha = 0.66 * (1 - t);
      for (let i = 0; i < 7; i++) {
        const a = i * tau3 / 7 + aim;
        const spread = (0.55 + t) * enemy.r;
        disc(
          Math.cos(a) * spread,
          Math.sin(a) * spread - t * 18,
          (8 + i % 4) * (1 - t * t),
          "#21162e"
        );
      }
    }
    ctx.globalAlpha = Math.min(1, (1 - t) * 2) * (crowd ? 0.64 : 1);
    if (style === "shatter" || ghost) {
      if (d.facingLeft) ctx.scale(-1, 1);
      scatter(pose, t, ghost, tint[2]);
    } else {
      ctx.translate(drift, y);
      ctx.rotate(dir * t * (flight ? 5.5 : 2.85));
      const size = pose.size * (1 - t * t);
      drawSprite(pose.sprite, 0, 0, size, 0, d.facingLeft, pose.sheet, pose.frame);
    }
    ctx.restore();
    if (ghost || enemy.isElite) wisp(t, dir, tint);
    const count = crowd ? 4 : enemy.isElite ? 14 : 8;
    for (let i = 0; i < count; i++) {
      const a = i * 2.4 + aim;
      const dist = enemy.r * (1 - (1 - t) ** 3) * (1.4 + i % 4 * 0.46);
      const x = Math.cos(a) * dist;
      const y2 = Math.sin(a) * dist + (ghost ? -32 * t : 12 * t * t);
      const r = (1 - t) * (i % 3 + 1.5);
      if (i % 3 === 0) drawSprite(fx.star, x, y2, r * 4, t * 3);
      else {
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * r * 2.5, y2 - Math.sin(a) * r * 2.5);
        ctx.lineTo(x, y2);
        ctx.strokeStyle = tint[i % 3];
        ctx.lineWidth = r;
        ctx.stroke();
      }
    }
    if (enemy.isElite) {
      ctx.globalAlpha = 1 - t;
      drawSprite(icons[enemy.affix], 0, -enemy.r - 9 - t * 32, 17, t * 1.4);
      drawSprite(fx.sigil, 0, 0, (enemy.r + 25 * t) * 2, t * 2);
    }
  }
  function drawDefeats(cam) {
    for (const d of entities.defeats) {
      const x = d.enemy.x - cam.x;
      const y = d.enemy.y - cam.y;
      if (x < -110 || x > zoomState.viewWidth + 110 || y < -110 || y > zoomState.viewHeight + 160) continue;
      const t = (state.elapsed - d.born) / d.duration;
      const pose = enemyPose(d.enemy, d.born);
      pose.left = d.facingLeft;
      ctx.save();
      ctx.translate(x, y + pose.lift);
      if (reducedMotion.matches) {
        ctx.globalAlpha = Math.max(0, 0.75 - t * 1.5);
        drawSprite(pose.sprite, 0, 0, pose.size, 0, d.facingLeft, pose.sheet, pose.frame);
      } else if (d.enemy.isBoss) {
        guardianFall(t, pose, d.element);
      } else {
        fall(d, pose, t, entities.defeats.length > 16);
      }
      ctx.restore();
    }
  }

  // src/systems/progression/collection.js
  function unlocked(key) {
    return !key || state.book.includes(key);
  }
  function record(key) {
    if (unlocked(key)) return;
    state.book.push(key);
    state.bookDirty = true;
    if (key.startsWith("moon-")) state.run.unlocks.push("Moonlit skin");
    if (key.startsWith("ember-")) state.run.unlocks.push("Ember skin");
    const achievement = achievements.find((a) => a[0] === key);
    if (achievement) {
      state.run.unlocks.push(achievement[3]);
      state.noticeText = achievement[1] + "  \u2605  " + achievement[3] + " unlocked";
      state.noticeExpiresAt = state.elapsed + 3;
    }
  }
  function checkMilestones(hero) {
    if (state.kills) record("first");
    if (state.kills >= 50) record("hunter");
    if (state.kills >= 150) record("bones");
    if (state.activeWave >= 3) record("storm");
    if (hero.level >= 10) record("scholar");
    if (state.activeWave >= 5) record("moon-" + hero.character.id);
  }

  // src/core/sound.js
  var clips = {};
  var cues = {
    bullets: ["fire", 1],
    frost: ["icehit", 1.3],
    starfall: ["icehit", 0.75],
    blades: ["steel", 1.3],
    solar: ["bell", 1.7],
    pulse: ["boom", 1.4],
    nova: ["magic", 1.2],
    chain: ["zap", 1],
    mines: ["slam", 1],
    trail: ["pop", 0.6],
    vortex: ["magic", 0.6],
    scythe: ["steel", 0.8],
    familiar: ["fire", 1.7],
    lance: ["zap", 0.7],
    hammer: ["boom", 0.8],
    poison: ["pop", 1],
    bone: ["tick", 0.8],
    bible: ["bell", 1.25],
    rift: ["tick", 1.5]
  };
  function playSound(id, volume = 0.19) {
    const run = state.run;
    if (state.muted || run.sounds[id] > state.elapsed) return;
    run.sounds[id] = state.elapsed + (id === "xp" ? 0.045 : 0.18);
    const [sample, rate] = cues[id] || [id, 1];
    const clip = clips[id] || (clips[id] = new Audio("audio/" + sample + ".wav"));
    clip.preservesPitch = false;
    if (id === "xp") {
      run.xpTone = state.elapsed - run.lastXp < 0.35 ? Math.min(run.xpTone + 1, 10) : 0;
      run.lastXp = state.elapsed;
    }
    clip.volume = volume;
    clip.playbackRate = id === "xp" ? 0.85 + run.xpTone * 0.09 : rate;
    clip.currentTime = 0;
    clip.play().catch(() => {
    });
  }
  function toggleSound(button) {
    state.muted = !state.muted;
    music.muted = state.muted;
    for (const clip of Object.values(clips)) clip.muted = state.muted;
    button.textContent = state.muted ? "Sound off" : "Sound on";
  }
  function startMusic(stage) {
    const src = stage.id === "world" ? "Glinting Gold.wav" : "audio/" + stage.id + ".mp3";
    if (music.getAttribute("src") !== src) music.src = src;
    music.currentTime = 0;
    music.play().catch(() => {
    });
  }

  // src/systems/progression/build.js
  var upgradesById = new Map(upgradeDefs.map((option2) => [option2.id, option2]));
  function getEvolutionParts(recipe) {
    return {
      weapon: upgradesById.get(recipe.weaponId),
      passive: upgradesById.get(recipe.passiveId)
    };
  }
  function isFusedPassive(id) {
    return evolutionDefs.some((recipe) => recipe.passiveId === id && player.evolutions[recipe.id]);
  }
  function getOwnedUpgradeCount(kind) {
    return upgradeDefs.filter(
      (option2) => option2.kind === kind && player.upgrades[option2.id] > 0 && !(kind === "passive" && isFusedPassive(option2.id))
    ).length;
  }
  function canOfferUpgradeBySlots(option2) {
    if ((player.upgrades[option2.id] || 0) > 0) return true;
    if (option2.kind === "passive") {
      return getOwnedUpgradeCount("passive") < MAX_PASSIVE_SLOTS;
    }
    return getOwnedUpgradeCount("weapon") < MAX_WEAPON_SLOTS;
  }
  function isWeaponEvolved(weaponId) {
    return evolutionDefs.some(
      (recipe) => recipe.weaponId === weaponId && player.evolutions[recipe.id]
    );
  }
  function canEvolve(recipe) {
    if (!recipe || player.evolutions[recipe.id]) return false;
    const { weapon, passive } = getEvolutionParts(recipe);
    if (!weapon || !passive) return false;
    return player.upgrades[weapon.id] >= weapon.max && player.upgrades[passive.id] >= passive.max;
  }
  function getEligibleEvolutions() {
    return evolutionDefs.filter(canEvolve);
  }
  function resetEvolvedWeaponTimer(weaponId) {
    const timerKey = {
      bullets: "shoot",
      frost: "frost",
      nova: "nova",
      chain: "chain",
      vortex: "vortex"
    }[weaponId] || weaponId;
    if (timerKey in timers) timers[timerKey] = 0;
  }
  function activateEvolution(recipe) {
    if (!canEvolve(recipe)) return false;
    const freed = !isFusedPassive(recipe.passiveId);
    player.evolutions[recipe.id] = true;
    record("recipe-" + recipe.id);
    state.run.cooldowns[recipe.weaponId] = 0;
    state.run.banner = recipe.name + "  \u2605  Evolved";
    state.run.bannerTime = 2;
    playSound("bell", 0.5);
    playSound("magic");
    refreshStats(player);
    resetEvolvedWeaponTimer(recipe.weaponId);
    state.evolutionCount += 1;
    entities.pulses.push({
      type: "evolution",
      x: player.x,
      y: player.y,
      r: 0,
      max: 96,
      life: 0.8,
      maxLife: 0.8
    });
    state.noticeText = `\u2605 ${recipe.name} evolved${freed ? " \u2022 Passive slot freed" : ""}`;
    state.noticeExpiresAt = state.elapsed + 3;
    return true;
  }

  // src/systems/ui/icons.js
  var aliases = {
    blades: "knife",
    max_hp: "hp",
    damage: "might",
    fire_rate: "overclock",
    xp_gain: "shards",
    "Heavy Rounds": "heavy_rounds",
    Overclock: "overclock",
    "Sprint Boots": "sprint_boots",
    "Iron Heart": "iron_heart",
    Railcast: "railcast"
  };
  function itemIcon(id) {
    const key = aliases[id] || id;
    const icon = document.createElement("img");
    icon.className = "item-icon";
    icon.alt = "";
    icon.src = key === "knife" ? "sprites/knife.png" : `sprites/icons/${key}.png`;
    return icon;
  }
  function pairIcons(weapon, passive) {
    const ingredients = document.createElement("span");
    ingredients.className = "ingredients";
    for (const item of [weapon, passive]) {
      const part = document.createElement("span");
      part.append(itemIcon(item.id), item.name);
      if (item === passive) ingredients.append(" + ");
      ingredients.append(part);
    }
    return ingredients;
  }

  // src/systems/ui/campaign.js
  var el = (id) => document.getElementById(id);
  var pages = ["Achievements", "Bestiary", "Recipes", "Skins"];
  var images = { rat_small: "rat_gray", rat_big: "rat_brown", voidlord: "watcher" };
  var option = state.selection;
  function heroPortrait(hero) {
    return "sprites/portraits/" + hero.id + ".webp";
  }
  function image2(src) {
    const img = document.createElement("img");
    img.alt = "";
    img.src = src;
    return img;
  }
  function tag(type, text) {
    const item = document.createElement(type);
    item.textContent = text;
    return item;
  }
  function entry(art, title, desc, active) {
    const row = document.createElement("article");
    row.classList.toggle("locked", !active);
    const copy = document.createElement("div");
    copy.append(tag("strong", title), tag("p", desc));
    row.append(art, copy, tag("b", active ? "\u2713" : "\u25C7"));
    el("book-entries").append(row);
  }
  function showPage(page) {
    const entries = el("book-entries");
    entries.replaceChildren();
    for (const button of el("book-tabs").children) {
      button.setAttribute("aria-pressed", String(button.textContent === page));
    }
    if (page === "Achievements") {
      for (const [id, name, goal, reward] of achievements) {
        entry(itemIcon(unlocked(id) ? "crown" : "shards"), name, goal + " \xB7 " + reward, unlocked(id));
      }
    } else if (page === "Bestiary") {
      for (const [id, [name, desc]] of Object.entries(bestiary)) {
        const seen = unlocked("seen-" + id);
        entry(
          seen ? image2("sprites/" + (images[id] || id) + ".png") : itemIcon("wave"),
          seen ? name : "Unknown creature",
          seen ? desc : "Encounter during a run",
          seen
        );
      }
    } else if (page === "Recipes") {
      for (const recipe of evolutionDefs) {
        const { weapon, passive } = getEvolutionParts(recipe);
        const found = unlocked("recipe-" + recipe.id);
        entry(
          itemIcon(found ? recipe.id : weapon.id),
          found ? recipe.name : "Undiscovered",
          weapon.name + " + " + passive.name,
          found
        );
      }
    } else {
      for (const c of characters) {
        for (const [i, key] of ["moon-", "ember-"].entries()) {
          const img = image2(heroPortrait(c));
          img.className = "skin-" + (i + 1);
          entry(img, c.name + " \xB7 " + skins[i + 1], i ? "Clear a stage" : "Reach wave 5", unlocked(key + c.id));
        }
      }
    }
    el("collection").scrollTop = 0;
  }
  function choices(select, names2, value, available) {
    select.replaceChildren();
    names2.forEach((name, i) => {
      const item = new Option(name + (available(i) ? "" : " \xB7 Locked"), i);
      item.disabled = !available(i);
      select.add(item);
    });
    select.value = value;
  }
  function updateSelection(hero) {
    const skinOpen = (i) => !i || unlocked((i === 1 ? "moon-" : "ember-") + hero.id);
    if (!skinOpen(option.skin)) option.skin = 0;
    if (!unlocked(stages[option.stage].gate)) option.stage = 0;
    if (!unlocked(difficulties[option.mode].gate)) option.mode = 0;
    el("hero-sprite").className = "skin-" + option.skin;
    el("stage-open").textContent = "Stage \xB7 " + (option.stage + 1);
    el("stage-open").title = stages[option.stage].name + " \xB7 " + difficulties[option.mode].name + " \xB7 " + skins[option.skin];
    const mode = difficulties[option.mode];
    el("stage-rules").textContent = mode.power + "\xD7 enemy HP \xB7 " + mode.reward + "\xD7 shards. Clear Normal for Veteran, Veteran for Nightmare. Reach wave 5 for Moonlit and clear a stage for Ember with each hero.";
    choices(el("skin"), skins, option.skin, skinOpen);
    choices(el("difficulty"), difficulties.map((m) => m.name), option.mode, (i) => unlocked(difficulties[i].gate));
    for (const [i, button] of [...el("stage-list").children].entries()) {
      button.setAttribute("aria-pressed", String(i === option.stage));
    }
  }
  function openStages() {
    el("stage-list").replaceChildren();
    stages.forEach((stage, index) => {
      const button = document.createElement("button");
      button.disabled = !unlocked(stage.gate);
      const desc = button.disabled ? "Defeat " + bestiary[stage.gate][0] : stage.hint;
      button.append(image2("sprites/scenes/" + stage.id + ".webp"), tag("strong", stage.name + (unlocked("cleared-" + stage.id) ? " \u2713" : "")), tag("p", desc));
      button.addEventListener("click", () => {
        option.stage = index;
        updateSelection(getCharacter(el("hero-select").elements.hero.value));
      });
      el("stage-list").append(button);
    });
    updateSelection(getCharacter(el("hero-select").elements.hero.value));
    el("expedition").showModal();
  }
  function bindCampaign() {
    for (const page of pages) {
      const button = tag("button", page);
      button.addEventListener("click", () => showPage(page));
      el("book-tabs").append(button);
    }
    el("collection-open").addEventListener("click", () => {
      showPage(pages[0]);
      el("collection").showModal();
    });
    for (const button of document.querySelectorAll("[data-close]")) {
      button.addEventListener("click", () => button.closest("dialog").close());
    }
    el("stage-open").addEventListener("click", openStages);
    for (const [id, key] of [["difficulty", "mode"], ["skin", "skin"]]) {
      el(id).addEventListener("change", () => {
        option[key] = Number(el(id).value);
        updateSelection(getCharacter(el("hero-select").elements.hero.value));
      });
    }
    for (const button of document.querySelectorAll(".sound-toggle")) {
      button.addEventListener("click", () => {
        toggleSound(button);
        for (const other of document.querySelectorAll(".sound-toggle")) other.textContent = button.textContent;
      });
    }
  }
  function setLabel(node, label) {
    if (node.textContent !== label) node.textContent = label;
  }
  function renderCampaignHud() {
    const run = state.run;
    const bars = el("guardian-bars");
    const bosses = entities.enemies.filter((e) => e.isBoss);
    while (bars.childElementCount > bosses.length) bars.lastChild.remove();
    bosses.forEach((e, index) => {
      if (!bars.children[index]) bars.append(document.createElement("div"));
      const bar = bars.children[index];
      const phase = e.enraged ? "II" : "I";
      const action = e.windup > 0 ? " \xB7 " + e.action : e.armored ? " \xB7 armored" : "";
      const pct = Math.max(0, Math.ceil(100 * e.hp / e.maxHp));
      if (bar.style.getPropertyValue("--remaining") !== pct + "%") bar.style.setProperty("--remaining", pct + "%");
      setLabel(bar, bestiary[e.kind][0] + " " + phase + action + " \xB7 " + pct + "%");
    });
    setLabel(el("battle-banner"), run.bannerTime > 0 ? run.banner : "");
    const buffs = [];
    if (run.stop) buffs.push("Time stop " + Math.ceil(run.stop) + "s");
    if (run.frenzy) buffs.push("Frenzy " + Math.ceil(run.frenzy) + "s");
    if (run.crowd) buffs.push("Armor " + run.crowd * 4 + "%");
    if (player.character.id === "zeph") buffs.push("Static " + Math.floor(run.charge / 3.6) + "%");
    setLabel(el("buffs"), buffs.join("  \xB7  "));
  }
  function renderReport() {
    const run = state.run;
    el("run-finds").textContent = [
      run.stage.name,
      run.difficulty.name,
      ...run.unlocks.map((reward) => "\u2605 " + reward)
    ].join(" \xB7 ");
    el("damage-report").open = false;
    const rows = el("damage-rows");
    rows.replaceChildren();
    const hits = Object.entries(run.damage).sort((a, b) => b[1] - a[1]);
    if (!hits.length) rows.textContent = "No damage dealt";
    for (const [name, value] of hits) {
      const row = tag("div", name);
      row.append(tag("b", Math.round(value).toLocaleString()));
      row.style.setProperty("--remaining", 100 * value / hits[0][1] + "%");
      rows.append(row);
    }
  }

  // src/systems/combat/targeting.js
  function nearestEnemy(origin = player) {
    let best = null;
    let bestDist = Infinity;
    for (const enemy of entities.enemies) {
      if (enemy.hp <= 0) continue;
      const dx = enemy.x - origin.x;
      const dy = enemy.y - origin.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = enemy;
      }
    }
    return best;
  }

  // src/core/utils.js
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function distance(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  }
  function shuffledCopy(items, random = Math.random) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  // src/systems/combat/damage.js
  function skillTier() {
    return talentRank(player.level);
  }
  function hurtPlayer(damage) {
    player.hp -= damage * (1 - state.run.crowd * 0.04);
  }
  function impact(x, y, size, type = "blast", life = 0.28) {
    if (entities.pulses.length < 180) entities.pulses.push({ x, y, r: 0, max: size, life, maxLife: life, type });
  }
  function inflict(target, damage, name, crit = false, continuous = false, source = null) {
    if (target.hp <= 0 || damage <= 0) return;
    const run = state.run;
    damage *= (1 + run.crowd * 0.06) * (target.armored ? 0.45 : 1);
    const amount = Math.min(target.hp, damage);
    target.hp -= amount;
    run.damage[name] = (run.damage[name] || 0) + amount;
    if (continuous && target.tickLabel?.life > 0.25) {
      target.tickLabel.value += amount;
      return;
    }
    if (source) contactEffect(source, target);
    const label = { value: amount, x: target.x, y: target.y - target.r, life: 0.58, crit };
    if (continuous) target.tickLabel = label;
    target.flash = 0.085;
    if (entities.numbers.length >= 72) entities.numbers.shift();
    entities.numbers.push(label);
    if (crit) {
      if (player.character.id === "nyx") player.hp = Math.min(player.maxHp, player.hp + skillTier());
      run.shake = Math.max(run.shake, 1.4);
      impact(target.x, target.y, 17, "star");
    }
  }
  function hit(weapon, target, shot) {
    if (target.hp <= 0) return;
    const damage = rollDamage(weapon);
    contactEffect(weapon, target, shot, damage > weapon.damage);
    inflict(target, damage, weapon.name, damage > weapon.damage);
    if (weapon.id === "blades" || weapon.id === "solar" || weapon.id === "bible") playSound(weapon.id, 0.1);
    if (weapon.id === "lance") player.hp = Math.min(player.maxHp, player.hp + (weapon.evolution ? 2 : 1));
    if (weapon.slow) target.shockTimer = Math.max(target.shockTimer, weapon.slow);
    if (player.character.id === "eira" && target.shockTimer > 0 && !target.shatter && Math.random() < 0.2 + 0.1 * skillTier()) {
      target.freeze = target.isBoss ? 0.35 : 1.1;
      target.shatter = true;
    }
  }
  function burst(point, radius, damage, name, type) {
    impact(point.x, point.y, radius, type);
    for (const enemy of entities.enemies) {
      if (Math.hypot(enemy.x - point.x, enemy.y - point.y) < radius + enemy.r) inflict(enemy, damage, name);
    }
  }

  // src/systems/combat/abilities.js
  function pulseShockwave(weapon) {
    if (weapon.evolution) burst(player, weapon.size * 1.45, weapon.damage * 0.55, weapon.name, "pulse");
    entities.pulses.push({
      x: player.x,
      y: player.y,
      r: 0,
      max: weapon.size,
      life: 0.45,
      maxLife: 0.45,
      type: "pulse"
    });
    for (const enemy of entities.enemies) {
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist <= weapon.size) {
        hit(weapon, enemy);
        enemy.shockTimer = 1.2;
        const falloff = 1 - dist / weapon.size;
        const knock = weapon.knockback * Math.max(0.2, falloff);
        enemy.knockX += dx / dist * knock;
        enemy.knockY += dy / dist * knock;
      }
    }
  }
  function novaShockwave(weapon) {
    const evolved = Boolean(weapon.evolution);
    entities.pulses.push({
      x: player.x,
      y: player.y,
      r: 0,
      max: weapon.size,
      life: 0.35,
      maxLife: 0.35,
      type: evolved ? "aegis" : "nova"
    });
    let hitCount = 0;
    for (const enemy of entities.enemies) {
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist <= weapon.size) {
        hit(weapon, enemy);
        hitCount += 1;
        enemy.shockTimer = 0.6;
        const falloff = 1 - dist / weapon.size;
        const knock = weapon.knockback * Math.max(0.2, falloff);
        enemy.knockX += dx / dist * knock;
        enemy.knockY += dy / dist * knock;
      }
    }
    if (evolved && hitCount > 0) {
      const healing = Math.min(5, 1 + hitCount * 0.35);
      player.hp = Math.min(player.maxHp, player.hp + healing);
    }
  }
  function chainLightning(weapon) {
    if (entities.enemies.length === 0) return;
    const evolved = Boolean(weapon.evolution);
    const hit2 = [];
    let current = nearestEnemy();
    if (!current) return;
    entities.chainArcs.push({
      x1: player.x,
      y1: player.y,
      x2: current.x,
      y2: current.y,
      life: evolved ? 0.38 : 0.2,
      type: evolved ? "tempest" : "chain"
    });
    for (let i = 0; i < weapon.amount; i += 1) {
      if (!current) break;
      hit(weapon, current);
      current.shockTimer = Math.max(current.shockTimer, 0.8);
      hit2.push(current);
      if (i + 1 === weapon.amount) break;
      const next = entities.enemies.filter((enemy) => !hit2.includes(enemy)).map((enemy) => ({
        enemy,
        dist: Math.hypot(enemy.x - current.x, enemy.y - current.y)
      })).filter((entry2) => entry2.dist <= weapon.range).sort((a, b) => a.dist - b.dist)[0];
      if (next) {
        entities.chainArcs.push({
          x1: current.x,
          y1: current.y,
          x2: next.enemy.x,
          y2: next.enemy.y,
          life: evolved ? 0.38 : 0.2,
          type: evolved ? "tempest" : "chain"
        });
      }
      current = next ? next.enemy : null;
    }
  }
  function deployArcMines(dt, weapon) {
    timers.mines -= dt;
    if (timers.mines > 0) return;
    const target = nearestEnemy();
    if (!target) return;
    const aim = Math.atan2(target.y - player.y, target.x - player.x);
    for (let i = 0; i < weapon.amount; i++) {
      const angle = aim + (i - (weapon.amount - 1) / 2) * 0.65;
      const distance4 = 72 + Math.random() * 24;
      if (entities.mines.length >= weapon.maxActive) entities.mines.shift();
      entities.mines.push({
        x: clamp(player.x + Math.cos(angle) * distance4, 20, WORLD_WIDTH - 20),
        y: clamp(player.y + Math.sin(angle) * distance4, 20, WORLD_HEIGHT - 20),
        r: 11,
        radius: weapon.size,
        triggerRadius: Math.max(20, weapon.size * 0.45),
        weapon,
        armTimer: weapon.armTime,
        life: weapon.duration,
        maxLife: weapon.duration
      });
    }
    playSound(weapon.id);
    timers.mines = weapon.cooldown;
  }
  function castGravityWell(dt, weapon) {
    timers.vortex -= dt;
    if (timers.vortex > 0) return;
    const target = nearestEnemy();
    if (!target) return;
    const targets = [target];
    while (targets.length < weapon.amount) {
      let best = null;
      let separation = 0;
      for (const enemy of entities.enemies) {
        const distance4 = Math.min(...targets.map((t) => Math.hypot(t.x - enemy.x, t.y - enemy.y)));
        if (distance4 > separation) {
          best = enemy;
          separation = distance4;
        }
      }
      if (best) targets.push(best);
      else {
        const offset = targets.length === 1 ? 0.6 : -0.6;
        targets.push({ x: clamp(target.x + offset * weapon.size, 0, WORLD_WIDTH), y: target.y });
      }
    }
    for (const { x, y } of targets) {
      entities.vortexes.push({
        x,
        y,
        r: weapon.size,
        life: weapon.duration,
        maxLife: weapon.duration,
        dps: rollDamage(weapon),
        source: weapon,
        name: weapon.name,
        pull: weapon.pull,
        type: weapon.evolution ? "singularity" : "vortex"
      });
      entities.pulses.push({
        x,
        y,
        r: 0,
        max: Math.max(26, weapon.size * 0.35),
        life: 0.24,
        maxLife: 0.24,
        type: weapon.evolution ? "singularity" : "vortex"
      });
    }
    playSound(weapon.id);
    timers.vortex = weapon.cooldown;
  }

  // src/systems/combat/arsenal.js
  var spells = weaponDefs.filter((w) => w.expansion);
  var distance2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var turn = 2 * Math.PI;
  function satellite(w, i) {
    const angle = state.elapsed * (w.id === "bible" ? -w.speed : 1.9) + turn * i / w.amount;
    return {
      x: player.x + Math.cos(angle) * (w.radius || 46),
      y: player.y + Math.sin(angle) * (w.radius || 46)
    };
  }
  function updateTalent(distanceMoved) {
    const run = state.run;
    if (player.character.id === "brann") {
      run.crowd = Math.min(3 + skillTier(), entities.enemies.filter((e) => distance2(player, e) <= 110).length);
    }
    if (player.character.id === "zeph") {
      run.charge = Math.min(360, run.charge + distanceMoved);
      if (run.charge >= 360 && entities.enemies.length) {
        run.charge = 0;
        chainLightning({ ...player.weapons.chain, name: "Zeph \u2022 Static", amount: 2 + skillTier() });
        playSound("chain");
      }
    }
  }
  function areaHit(w, center, aim) {
    for (const enemy of entities.enemies) {
      const d = distance2(center, enemy) || 1;
      if (d > w.size + enemy.r) continue;
      const angle = Math.atan2(enemy.y - center.y, enemy.x - center.x);
      if (w.id === "scythe" && !w.evolution && Math.cos(angle - aim) < -0.15) continue;
      hit(w, enemy);
      enemy.knockX += Math.cos(angle) * w.knockback;
      enemy.knockY += Math.sin(angle) * w.knockback;
      if (w.id === "hammer") enemy.shockTimer = 1;
    }
  }
  function cast(w, target) {
    const aim = Math.atan2(target.y - player.y, target.x - player.x);
    const point = w.id === "scythe" ? player : target;
    const base = { w, x: point.x, y: point.y, aim, age: 0, life: 0.38 };
    switch (w.id) {
      case "hammer":
      case "scythe":
        areaHit(w, base, aim);
        entities.strikes.push(base);
        if (w.id === "hammer") {
          detonation(w, base);
          impact(base.x, base.y, w.size, "pulse");
          state.run.shake = 3;
        }
        break;
      case "poison":
        for (let i = 0; i < (w.evolution ? 3 : 1); i++) {
          entities.strikes.push({
            ...base,
            x: base.x + [0, -1, 1][i] * w.size,
            life: w.duration,
            dps: rollDamage(w),
            radius: 8
          });
        }
        break;
      case "rift":
        for (const enemy of entities.enemies) {
          if (w.evolution || distance2(enemy, target) <= w.size) {
            enemy.freeze = Math.max(enemy.freeze || 0, w.duration * (enemy.isBoss ? 0.35 : 1));
            hit(w, enemy);
          }
        }
        entities.strikes.push({ ...base, life: w.duration });
        break;
      default:
        for (let i = 0; i < w.amount; i++) {
          const start = w.id === "familiar" ? satellite(w, i) : player;
          const focus = w.id === "familiar" ? nearestEnemy(start) : target;
          const angle = Math.atan2(focus.y - start.y, focus.x - start.x) + (w.spread || 0) * (i - (w.amount - 1) / 2);
          entities.strikes.push({
            ...base,
            x: start.x,
            y: start.y,
            aim: angle,
            distance: 0,
            life: w.duration,
            seen: /* @__PURE__ */ new Set(),
            pierce: w.pierce,
            explosive: player.character.id === "pip" && ++state.run.shots % 5 === 0
          });
        }
    }
    playSound(w.id);
  }
  function travel(s, dt) {
    const w = s.w;
    if (w.id === "bone" && s.age > w.duration * 0.5) {
      if (!s.returning) {
        shedStream(s);
        s.returning = true;
        s.seen.clear();
      }
      s.aim = Math.atan2(player.y - s.y, player.x - s.x);
      if (distance2(s, player) < Math.max(14, w.speed * dt * 1.55)) s.life = 0;
    }
    const step = w.speed * dt * (s.returning ? 1.55 : 1);
    const steps = Math.max(1, Math.ceil(step / 12));
    for (let n = 0; n < steps && s.life > 0; n++) {
      s.distance += step / steps;
      s.x += Math.cos(s.aim) * step / steps;
      s.y += Math.sin(s.aim) * step / steps;
      for (const enemy of entities.enemies) {
        if (enemy.hp <= 0 || s.seen.has(enemy) || distance2(s, enemy) > w.size + enemy.r) continue;
        s.seen.add(enemy);
        hit(w, enemy, s);
        if (s.explosive) {
          burst(enemy, 50 + skillTier() * 10, w.damage * (0.5 + skillTier() * 0.25), "Pip \u2022 Kindling", "inferno");
          s.explosive = false;
        }
        if (w.id === "familiar" && w.evolution) burst(enemy, 46, w.damage * 0.6, w.name, "inferno");
        if (w.id === "bone") {
          if (!s.returning && --s.pierce > 0) {
            const next = entities.enemies.find((e) => e.hp > 0 && !s.seen.has(e) && distance2(s, e) < 180);
            if (next) {
              shedStream(s);
              s.aim = Math.atan2(next.y - s.y, next.x - s.x);
            }
          } else if (!s.returning) {
            s.age = w.duration;
            return;
          }
        } else if (--s.pierce <= 0) {
          s.life = 0;
          return;
        }
      }
    }
  }
  function updateTomes(w) {
    for (let i = 0; i < w.amount; i++) {
      const center = satellite(w, i);
      for (const enemy of entities.enemies) {
        if (enemy.bookUntil > state.elapsed || distance2(center, enemy) > w.size + enemy.r) continue;
        hit(w, enemy);
        enemy.bookUntil = state.elapsed + w.cooldown / (state.run.frenzy ? 2 : 1);
      }
      if (w.evolution) {
        for (let j = entities.enemyProjectiles.length - 1; j >= 0; j--) {
          const shot = entities.enemyProjectiles[j];
          if (distance2(center, shot) < w.size + 6) {
            enemyBurst(shot, "gold", 23, shot);
            entities.enemyProjectiles.splice(j, 1);
          }
        }
      }
    }
  }
  function updateArsenal(dt, attackTime) {
    const cooldowns = state.run.cooldowns;
    for (const { id } of spells) {
      const w = player.weapons[id];
      if (!w) continue;
      if (id === "bible") {
        updateTomes(w);
        continue;
      }
      cooldowns[id] = (cooldowns[id] || 0) - attackTime;
      if (cooldowns[id] > 0) continue;
      const target = nearestEnemy();
      if (!target || id === "scythe" && distance2(player, target) > w.size + target.r) continue;
      cast(w, target);
      cooldowns[id] = w.cooldown;
    }
    for (let i = entities.strikes.length - 1; i >= 0; i--) {
      const s = entities.strikes[i];
      s.life -= dt;
      s.age += dt;
      if (s.seen) travel(s, dt);
      if (s.w.id === "poison") {
        s.radius = s.w.size * Math.min(1, 0.15 + s.age * 0.75);
        for (const enemy of entities.enemies) {
          if (distance2(s, enemy) < s.radius + enemy.r) inflict(enemy, s.dps * dt, s.w.name, false, true, s.w);
        }
      }
      if (s.life <= 0) {
        if (s.w.evolution && ["hammer", "rift"].includes(s.w.id)) {
          burst(s, s.w.size * 1.3, s.w.damage, s.w.name, "nova");
        }
        if (s.seen) shedStream(s);
        entities.strikes.splice(i, 1);
      }
    }
  }

  // src/data/enemyArchetypes.js
  var enemyArchetypes = Object.freeze({
    rat: Object.freeze({
      id: "rat",
      spriteKey: "rat_small",
      hpMultiplier: 1,
      speedMultiplier: 1,
      damageMultiplier: 1,
      radiusDelta: 0,
      xpBonus: 0,
      behavior: "seek"
    }),
    ash_bat: Object.freeze({
      id: "ash_bat",
      spriteKey: "ash_bat",
      hpMultiplier: 0.68,
      speedMultiplier: 1.34,
      damageMultiplier: 0.8,
      radiusDelta: -2,
      xpBonus: 1,
      behavior: "swoop"
    }),
    ironback_beetle: Object.freeze({
      id: "ironback_beetle",
      spriteKey: "ironback_beetle",
      hpMultiplier: 2.15,
      speedMultiplier: 0.65,
      damageMultiplier: 1.25,
      radiusDelta: 3,
      xpBonus: 4,
      behavior: "charge"
    }),
    hex_acolyte: Object.freeze({
      id: "hex_acolyte",
      spriteKey: "hex_acolyte",
      hpMultiplier: 0.9,
      speedMultiplier: 0.78,
      damageMultiplier: 0.9,
      radiusDelta: 0,
      xpBonus: 3,
      behavior: "kite"
    })
  });
  function getEnemyArchetype(id) {
    return enemyArchetypes[id] || enemyArchetypes.rat;
  }
  function chooseEnemyArchetype(enemyMix2) {
    if (!Array.isArray(enemyMix2) || enemyMix2.length === 0) {
      return enemyArchetypes.rat;
    }
    const weightedArchetypes = enemyMix2.map((entry2) => ({
      archetype: enemyArchetypes[entry2?.id],
      weight: Number(entry2?.weight)
    })).filter((entry2) => entry2.archetype && Number.isFinite(entry2.weight) && entry2.weight > 0);
    const totalWeight = weightedArchetypes.reduce((total, entry2) => total + entry2.weight, 0);
    if (totalWeight <= 0) return enemyArchetypes.rat;
    let roll = Math.random() * totalWeight;
    for (const entry2 of weightedArchetypes) {
      roll -= entry2.weight;
      if (roll < 0) return entry2.archetype;
    }
    return weightedArchetypes[weightedArchetypes.length - 1].archetype;
  }

  // src/data/stageItems.js
  var stageItemDefs = [
    {
      upgradeId: "might",
      name: "Ember Sigil",
      x: 300,
      y: 260,
      color: "#e7683f",
      glyph: "\u2726"
    },
    {
      upgradeId: "cooldown",
      name: "Chronicle",
      x: 2100,
      y: 260,
      color: "#7cb7e8",
      glyph: "\u2301"
    },
    {
      upgradeId: "vitality",
      name: "Iron Ward",
      x: 300,
      y: 1340,
      color: "#78c993",
      glyph: "\u25C6"
    },
    {
      upgradeId: "area",
      name: "Astral Lens",
      x: 2100,
      y: 1340,
      color: "#bd8cf4",
      glyph: "\u25C9"
    }
  ];

  // src/core/camera.js
  function applyZoom() {
    zoomState.zoom = zoomLevels[zoomState.index];
    zoomState.viewWidth = canvas.width / zoomState.zoom;
    zoomState.viewHeight = canvas.height / zoomState.zoom;
    if (zoomControls.label) zoomControls.label.textContent = `${zoomState.zoom}X`;
    if (zoomControls.out) zoomControls.out.disabled = zoomState.index === 0;
    if (zoomControls.in)
      zoomControls.in.disabled = zoomState.index === zoomLevels.length - 1;
  }
  function setZoomIndex(nextIndex) {
    zoomState.index = clamp(nextIndex, 0, zoomLevels.length - 1);
    applyZoom();
  }
  function resizeCanvas() {
    const width = Math.max(320, Math.floor(window.innerWidth));
    const height = Math.max(240, Math.floor(window.innerHeight));
    canvas.width = width;
    canvas.height = height;
    applyZoom();
  }
  function camera() {
    const focusX = state.screen === SCREEN_STATES.RUNNING ? player.x : state.menuCamX;
    const focusY = state.screen === SCREEN_STATES.RUNNING ? player.y : state.menuCamY;
    const x = clamp(focusX - zoomState.viewWidth / 2, 0, WORLD_WIDTH - zoomState.viewWidth);
    const y = clamp(focusY - zoomState.viewHeight / 2, 0, WORLD_HEIGHT - zoomState.viewHeight);
    return { x, y, viewWidth: zoomState.viewWidth, viewHeight: zoomState.viewHeight };
  }

  // src/systems/world/spawning.js
  var eliteAffixes = ["fast", "tank", "volatile", "leech"];
  function randomEliteAffix() {
    return eliteAffixes[Math.floor(Math.random() * eliteAffixes.length)];
  }
  function randomAbilityCooldown(behavior) {
    if (behavior === "swoop") return 0.8 + Math.random() * 0.8;
    if (behavior === "charge") return 1.5 + Math.random() * 1.2;
    if (behavior === "kite") return 1 + Math.random() * 1.1;
    return 0;
  }
  function getEdgeSpawnPoint(margin) {
    const edge = Math.floor(Math.random() * 4);
    const cam = camera();
    let x = 0;
    let y = 0;
    if (edge === 0) {
      x = cam.x - margin;
      y = cam.y + Math.random() * cam.viewHeight;
    } else if (edge === 1) {
      x = cam.x + cam.viewWidth + margin;
      y = cam.y + Math.random() * cam.viewHeight;
    } else if (edge === 2) {
      x = cam.x + Math.random() * cam.viewWidth;
      y = cam.y - margin;
    } else {
      x = cam.x + Math.random() * cam.viewWidth;
      y = cam.y + cam.viewHeight + margin;
    }
    return {
      x: Math.max(0, Math.min(WORLD_WIDTH, x)),
      y: Math.max(0, Math.min(WORLD_HEIGHT, y))
    };
  }
  function rollRelicRarity() {
    const total = RELIC_GOLD_CHANCE + RELIC_SILVER_CHANCE + RELIC_BRONZE_CHANCE;
    const roll = Math.random() * total / player.modifiers.luck;
    if (roll < RELIC_GOLD_CHANCE) return "gold";
    if (roll < RELIC_GOLD_CHANCE + RELIC_SILVER_CHANCE) return "silver";
    return "bronze";
  }
  function addOrb(x, y, value) {
    if (entities.orbs.length >= MAX_XP_ORBS) {
      const overflowOrb = entities.orbs.find((orb) => orb.isOverflow) || entities.orbs[0];
      overflowOrb.value += value;
      overflowOrb.isOverflow = true;
      overflowOrb.r = Math.min(10, 7 + Math.log10(Math.max(1, overflowOrb.value)));
      return;
    }
    entities.orbs.push({
      x,
      y,
      baseY: y,
      bob: 0,
      r: 6,
      value,
      drift: Math.random() * Math.PI * 2,
      isOverflow: false
    });
  }
  function addRelic() {
    const cam = camera();
    const margin = 60;
    const x = Math.max(
      margin,
      Math.min(WORLD_WIDTH - margin, cam.x + Math.random() * cam.viewWidth)
    );
    const y = Math.max(
      margin,
      Math.min(WORLD_HEIGHT - margin, cam.y + Math.random() * cam.viewHeight)
    );
    entities.relics.push({
      x,
      y,
      r: 10,
      wobble: Math.random() * Math.PI * 2,
      rarity: rollRelicRarity(),
      source: "world",
      canEvolve: false
    });
  }
  function addRelicAt(x, y, rarity = null, source = "world", canEvolve2 = false) {
    entities.relics.push({
      x: Math.max(40, Math.min(WORLD_WIDTH - 40, x)),
      y: Math.max(40, Math.min(WORLD_HEIGHT - 40, y)),
      r: 10,
      wobble: Math.random() * Math.PI * 2,
      rarity: rarity || rollRelicRarity(),
      source,
      canEvolve: canEvolve2
    });
  }
  function spawnStageItems() {
    entities.stageItems.length = 0;
    for (const definition of stageItemDefs) {
      entities.stageItems.push({
        ...definition,
        r: 14,
        wobble: Math.random() * Math.PI * 2
      });
    }
  }
  function createEnemy(x, y, options = {}) {
    const wave = Math.floor(state.elapsed / state.waveDuration) + 1;
    const { stage, difficulty } = state.run;
    const kind = options.kind || (!options.forcedArchetype && stage.foe && Math.random() < 0.28 ? stage.foe : null);
    const variant = options.forcedArchetype || { treant: "rat", golem: "ironback_beetle", imp: "ash_bat", watcher: "hex_acolyte" }[kind];
    const archetype = variant ? getEnemyArchetype(variant) : chooseEnemyArchetype(options.enemyMix);
    const tierChance = options.tier2Chance ?? Math.min(0.15 + wave * 0.01, 0.4);
    const tier = options.forcedTier || (Math.random() < tierChance ? 2 : 1);
    const eliteChance = Math.min(ELITE_MAX_CHANCE, ELITE_BASE_CHANCE + wave * ELITE_WAVE_BONUS);
    const isElite = options.forcedElite === void 0 ? Boolean(options.forcedAffix) || Math.random() < eliteChance : Boolean(options.forcedElite);
    const affix = isElite ? options.forcedAffix || randomEliteAffix() : null;
    const baseHp = tier === 2 ? 70 : 40;
    const baseSpeed = tier === 2 ? 70 : 90;
    let hp = Math.round(
      (baseHp + wave * 8) * archetype.hpMultiplier * (options.hpMultiplier ?? 1) * player.modifiers.curse
    );
    let speed = (baseSpeed + wave * 4) * archetype.speedMultiplier * (options.speedMultiplier ?? 1);
    let r = (tier === 2 ? 16 : 12) + archetype.radiusDelta;
    const damage = (tier === 2 ? 18 : 12) * archetype.damageMultiplier * (options.damageMultiplier ?? 1);
    if (affix === "fast") {
      speed *= ELITE_FAST_SPEED_MULT;
    } else if (affix === "tank") {
      hp = Math.round(hp * ELITE_TANK_HP_MULT);
      speed *= 0.88;
      r += 2;
    } else if (affix === "leech") {
      hp = Math.round(hp * 1.15);
    } else if (affix === "volatile") {
      speed *= 1.08;
    }
    const enemy = {
      kind,
      x: Math.max(0, Math.min(WORLD_WIDTH, x)),
      y: Math.max(0, Math.min(WORLD_HEIGHT, y)),
      r,
      hp: Math.round(hp * difficulty.power),
      maxHp: Math.round(hp * difficulty.power),
      speed: speed * difficulty.speed,
      damage,
      tier,
      archetype: archetype.id,
      spriteKey: archetype.id === "rat" && tier === 2 ? "rat_big" : archetype.spriteKey,
      // Stagger a pack's footfalls without consuming another gameplay RNG roll.
      stridePhase: Math.abs(x + y) % 4,
      behavior: archetype.behavior,
      xpValue: (tier === 2 ? 12 : 8) + archetype.xpBonus,
      isElite,
      affix,
      elitePulse: Math.random() * Math.PI * 2,
      behaviorAge: 0,
      behaviorPhase: "seek",
      phaseTimer: 0,
      abilityCooldown: randomAbilityCooldown(archetype.behavior),
      chargeX: 0,
      chargeY: 0,
      chargeHit: false,
      strafeDirection: Math.random() < 0.5 ? -1 : 1,
      vx: 0,
      vy: 0,
      knockX: 0,
      knockY: 0,
      shockTimer: 0,
      bladeHitTimer: 0,
      orbHitTimer: 0,
      eventSpawn: Boolean(options.eventSpawn)
    };
    record("seen-" + (kind || enemy.spriteKey));
    entities.enemies.push(enemy);
    return enemy;
  }
  function spawnEnemy(options = {}) {
    const position = getEdgeSpawnPoint(120);
    return createEnemy(position.x, position.y, options);
  }
  function spawnEnemyAt(x, y, options = {}) {
    return createEnemy(Number(x) || 0, Number(y) || 0, options);
  }
  function spawnEnemyPack(count, options = {}) {
    for (let i = 0; i < count; i += 1) spawnEnemy(options);
  }
  function spawnMiniBoss(wave) {
    if (entities.enemies.length >= MAX_ENEMIES) {
      let farthest = -1;
      let slot = -1;
      entities.enemies.forEach((e, i) => {
        if (e.isBoss || e.kind === "goblin") return;
        const distance4 = Math.hypot(e.x - player.x, e.y - player.y);
        if (distance4 > farthest) {
          farthest = distance4;
          slot = i;
        }
      });
      if (slot >= 0) entities.enemies.splice(slot, 1);
    }
    const { x, y } = getEdgeSpawnPoint(140);
    const { stage, difficulty } = state.run;
    const kind = wave === 20 && stage.lord || { 5: "rat_king", 10: "bat_queen", 15: "molten_beetle", 20: "lich_king" }[wave] || "rat_king";
    record("seen-" + kind);
    const waveHp = (BOSS_HP_BASE + wave * BOSS_HP_WAVE_SCALE) * (1 + wave * BOSS_HP_WAVE_GROWTH);
    const hp = Math.round(difficulty.power * waveHp * player.modifiers.curse);
    const speed = BOSS_SPEED_BASE + wave * BOSS_SPEED_WAVE_SCALE;
    entities.enemies.push({
      x,
      y,
      kind,
      turn: 0,
      attackTimer: 1.8,
      windup: 0,
      dash: 0,
      poolTime: 0,
      r: BOSS_RADIUS,
      hp,
      maxHp: hp,
      speed: speed * difficulty.speed,
      damage: BOSS_DAMAGE,
      tier: 2,
      archetype: "rat",
      spriteKey: "rat_big",
      stridePhase: 0,
      behavior: "seek",
      isElite: false,
      affix: null,
      elitePulse: 0,
      behaviorAge: 0,
      behaviorPhase: "seek",
      phaseTimer: 0,
      abilityCooldown: 0,
      chargeX: 0,
      chargeY: 0,
      chargeHit: false,
      strafeDirection: 1,
      isBoss: true,
      bossWave: wave,
      chestCanEvolve: wave >= EVOLUTION_START_WAVE,
      bossPulse: Math.random() * Math.PI * 2,
      vx: 0,
      vy: 0,
      knockX: 0,
      knockY: 0,
      shockTimer: 0,
      bladeHitTimer: 0,
      orbHitTimer: 0
    });
    return entities.enemies.at(-1);
  }

  // src/systems/world/enemyProjectiles.js
  function spawnEnemyProjectile(projectile) {
    if (entities.enemyProjectiles.length >= MAX_ENEMY_PROJECTILES) return false;
    const x = Number(projectile.x);
    const y = Number(projectile.y);
    const vx = Number(projectile.vx);
    const vy = Number(projectile.vy);
    if (![x, y, vx, vy].every(Number.isFinite)) return false;
    entities.enemyProjectiles.push({
      x,
      y,
      vx,
      vy,
      aim: Math.atan2(vy, vx),
      speed: Math.hypot(vx, vy),
      age: 0,
      element: enemyElement(projectile.type || "hex_bolt"),
      r: Number.isFinite(projectile.r) ? Math.max(1, projectile.r) : 5,
      damage: Number.isFinite(projectile.damage) ? Math.max(0, projectile.damage) : 0,
      life: Number.isFinite(projectile.life) ? Math.max(0.05, projectile.life) : 3,
      type: projectile.type || "enemy",
      color: projectile.color || "#b86cff"
    });
    return true;
  }
  function updateEnemyProjectiles(dt) {
    const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    if (entities.enemyProjectiles.length > MAX_ENEMY_PROJECTILES) {
      entities.enemyProjectiles.splice(
        0,
        entities.enemyProjectiles.length - MAX_ENEMY_PROJECTILES
      );
    }
    for (let i = entities.enemyProjectiles.length - 1; i >= 0; i -= 1) {
      const projectile = entities.enemyProjectiles[i];
      projectile.life = Number.isFinite(projectile.life) ? projectile.life - step : 0;
      projectile.age += step;
      projectile.x += projectile.vx * step;
      projectile.y += projectile.vy * step;
      const radius = Number.isFinite(projectile.r) ? Math.max(1, projectile.r) : 1;
      const outOfBounds = projectile.x < -radius || projectile.x > WORLD_WIDTH + radius || projectile.y < -radius || projectile.y > WORLD_HEIGHT + radius;
      const invalid = !Number.isFinite(projectile.x) || !Number.isFinite(projectile.y) || !Number.isFinite(projectile.vx) || !Number.isFinite(projectile.vy);
      if (projectile.life <= 0 || outOfBounds || invalid) {
        entities.enemyProjectiles.splice(i, 1);
        continue;
      }
      const dx = player.x - projectile.x;
      const dy = player.y - projectile.y;
      if (Math.hypot(dx, dy) <= player.r + radius) {
        enemyBurst(projectile, projectile.element, 29, projectile);
        hurtPlayer(Math.max(0, projectile.damage));
        entities.enemyProjectiles.splice(i, 1);
      }
    }
  }

  // src/systems/world/encounters.js
  var patterns = {
    rat_king: ["charge", "shockwave", "rats"],
    bat_queen: ["blink", "blood", "bats"],
    molten_beetle: ["lava", "rush", "rocks"],
    lich_king: ["skeletons", "meteor", "death ring"],
    stag: ["roots", "charge", "poison"],
    bear: ["hail", "rush", "shockwave"],
    titan: ["fissure", "rocks", "rush"],
    voidlord: ["portal", "eyes", "gravity"]
  };
  var summons = { rats: "rat", bats: "ash_bat", skeletons: "skeleton", eyes: "watcher" };
  var distance3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var tau4 = Math.PI * 2;
  function announce(text, time = 1.6) {
    state.run.banner = text;
    state.run.bannerTime = time;
  }
  function danger(type, x, y, radius, delay, life = 0.35, power = 12) {
    if (entities.hazards.length >= 72) return;
    entities.hazards.push({ type, x, y, radius, delay, lead: delay, life, duration: life, power, next: 0 });
  }
  function volley(e, count, speed, type) {
    enemyBurst(e, enemyElement(type), e.isBoss ? 48 : 25);
    for (let i = 0; i < count; i++) {
      const angle = tau4 * i / count + state.elapsed;
      spawnEnemyProjectile({
        x: e.x,
        y: e.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 6,
        life: 3.8,
        damage: 10,
        type
      });
    }
  }
  function onMonsterDeath(e) {
    if (e.isBoss) {
      announce(bestiary[e.kind][0] + " defeated");
      state.run.shake = 5;
      playSound("roar", 0.32);
    } else if (e.kind === "golem") volley(e, 5, 110, "ice");
    else if (e.kind === "treant") danger("roots", e.x, e.y, 44, 0.6, 1.5, 4);
    else if (e.kind === "imp") danger("lava", e.x, e.y, 42, 0.55, 2, 6);
    else if (e.kind === "watcher") danger("gravity", e.x, e.y, 84, 0.55, 1.4, 4);
  }
  function beginAttack(e) {
    const list = patterns[e.kind];
    const action = list[e.turn++ % list.length];
    const angle = Math.atan2(player.y - e.y, player.x - e.x);
    const count = e.enraged ? 7 : 4;
    const lead = e.enraged ? 0.72 : 1;
    e.action = action;
    e.windup = lead;
    e.windupDuration = lead;
    e.aim = angle;
    e.range = Math.min(distance3(player, e) + 90, 490);
    if (action === "blink" || action === "portal") {
      e.tx = clamp(player.x + 165 * Math.cos(e.turn * 2), 36, WORLD_WIDTH - 36);
      e.ty = clamp(player.y + 165 * Math.sin(e.turn * 2), 36, WORLD_HEIGHT - 36);
      danger("blink", e.tx, e.ty, 52, lead, 0.3, 8);
    } else if (["death ring", "shockwave"].includes(action)) {
      danger("ring", e.x, e.y, action === "death ring" ? 540 : 350, lead, 1.55, 16);
      if (e.enraged) danger("ring", e.x, e.y, 440, lead + 0.65, 1.55, 14);
    } else if (["meteor", "rocks", "hail", "lava", "roots", "poison", "gravity", "fissure"].includes(action)) {
      for (let i = 0; i < count; i++) {
        const d = action === "fissure" ? i * 48 : i ? 85 + Math.random() * 110 : 0;
        const a = action === "fissure" ? angle : i * 2.4;
        const pool = ["lava", "roots", "poison", "gravity", "fissure"].includes(action);
        danger(
          action,
          player.x + d * Math.cos(a),
          player.y + d * Math.sin(a),
          action === "gravity" ? 84 : 48,
          lead + i * 0.12,
          pool ? 2.5 : 0.3,
          pool ? 7 : 14
        );
      }
    }
  }
  function release(e) {
    const action = e.action;
    if (summons[action]) {
      const kind = summons[action];
      const count = e.enraged ? 9 : 5;
      for (let i = 0; i < count && entities.enemies.length < MAX_ENEMIES; i++) {
        const a = i * tau4 / count;
        const summoned = spawnEnemyAt(e.x + Math.cos(a) * 62, e.y + Math.sin(a) * 62, {
          forcedArchetype: kind === "ash_bat" ? kind : "rat",
          kind: kind === "rat" ? null : kind,
          forcedElite: false,
          hpMultiplier: 0.55
        });
        enemyBurst(summoned, "spirit", 23);
      }
    } else if (action === "charge" || action === "rush") {
      e.dash = 0.6;
      e.armored = action === "rush";
      e.dashHit = false;
    } else if (action === "blood") volley(e, e.enraged ? 22 : 14, 165, "blood");
    else if (action === "blink" || action === "portal") {
      impact(e.x, e.y, 64, "singularity");
      e.x = e.tx;
      e.y = e.ty;
      if (action === "portal" || e.enraged) volley(e, 10, 140, "hex_bolt");
    }
    playSound("slam", 0.22);
    e.attackTimer = e.enraged ? 1.7 : 2.9;
  }
  function guardianMovement(e, dt, slow) {
    if (!e.enraged && e.hp <= e.maxHp / 2) {
      e.enraged = true;
      e.attackTimer = Math.min(e.attackTimer, 0.6);
      announce(bestiary[e.kind][0] + "  \xB7  Phase II");
      impact(e.x, e.y, 94, "blast", 0.6);
      playSound("roar");
    }
    if (e.dash > 0) {
      e.dash -= dt;
      if (!e.dashHit && distance3(e, player) < e.r + player.r) {
        contactSpark(e);
        hurtPlayer(18);
        e.dashHit = true;
      }
      if (e.armored && e.kind === "molten_beetle" && (e.poolTime -= dt) <= 0) {
        danger("lava", e.x, e.y, 35, 0.38, 2, 6);
        e.poolTime = 0.14;
      }
      if (e.dash <= 0) {
        e.armored = false;
        enemyBurst(e, enemyElement(e.kind), 44);
      }
      return { direct: true, vx: Math.cos(e.aim) * e.range / 0.6, vy: Math.sin(e.aim) * e.range / 0.6 };
    }
    if (e.windup > 0) {
      e.windup -= dt;
      if (e.windup <= 0) release(e);
      return { direct: true, vx: 0, vy: 0 };
    }
    if ((e.attackTimer -= dt) <= 0 && distance3(player, e) < 385) beginAttack(e);
    const speed = e.speed * slow * (e.enraged ? 1.23 : 1);
    const d = distance3(player, e) || 1;
    return { steer: 6, vx: (player.x - e.x) * speed / d, vy: (player.y - e.y) * speed / d };
  }
  function stageEvent(stage) {
    const { x, y } = player;
    switch (stage) {
      case "woods":
        danger("poison", x, y, 78, 1.1, 4, 6);
        danger("roots", x + 95, y + 36, 59, 1.2, 3, 5);
        break;
      case "ice":
        for (let i = 0; i < 9; i++) danger(
          "hail",
          x + Math.sin(i * 2) * i * 30,
          y + Math.cos(i * 2) * i * 30,
          44,
          0.95 + 0.15 * i
        );
        break;
      case "depths":
        for (let i = -4; i <= 4; i++) danger("fissure", x + i * 52, y + i * 20, 39, 1 + 0.09 * i, 3, 8);
        danger("meteor", x - 115, y + 110, 60, 1.35);
        break;
      case "abyss":
        danger("gravity", x + 80, y, 170, 1, 3.5, 8);
        danger("gate", x - 90, y + 60, 36, 0.7, 4, 0);
        break;
    }
  }
  function updateHazards(dt) {
    const run = state.run;
    if ((run.zoneTimer -= dt) <= 0) {
      stageEvent(run.stage.id);
      run.zoneTimer = 7;
    }
    for (let i = entities.hazards.length - 1; i >= 0; i--) {
      const h = entities.hazards[i];
      if ((h.delay -= dt) > 0) continue;
      if (h.life === h.duration && h.duration <= 0.35) {
        enemyBurst(h, enemyElement(h.type), h.radius * 1.15);
        run.shake = 2;
      }
      h.life -= dt;
      h.next -= dt;
      const d = distance3(h, player);
      const ring2 = h.type === "ring";
      if (ring2 ? Math.abs(d - h.radius * (1 - h.life / h.duration)) <= player.r + 6 : d <= h.radius + player.r) {
        if (h.type === "gravity") {
          player.x = clamp(player.x + (h.x - player.x) * dt * 1.1, player.r, WORLD_WIDTH - player.r);
          player.y = clamp(player.y + (h.y - player.y) * dt * 1.1, player.r, WORLD_HEIGHT - player.r);
        }
        if (h.type === "gate") {
          player.x = WORLD_WIDTH - player.x;
          player.y = WORLD_HEIGHT - player.y;
          h.life = 0;
        }
        if (h.next <= 0 && (h.type !== "gravity" || d < 36)) {
          if (h.power) enemyBurst(player, h.type === "ring" ? "blood" : enemyElement(h.type), 26);
          hurtPlayer(h.power);
          if (h.type === "roots") run.root = 0.5;
          h.next = ring2 ? 3 : 0.7;
        }
      }
      if (h.life <= 0) entities.hazards.splice(i, 1);
    }
  }

  // src/systems/world/treasure.js
  var names = { vacuum: "Vacuum", stop: "Time Stop", nuke: "Nova Bomb", frenzy: "Frenzy", gold: "Golden Cache" };
  function dropTreasure(enemy) {
    if (enemy.kind === "goblin") {
      addRelicAt(enemy.x, enemy.y, "gold", "treasure");
      state.bonusShards += 3;
      return;
    }
    if (enemy.isBoss || entities.drops.length >= 12) return;
    if (Math.random() < (enemy.isElite ? 0.14 : 0.018) * player.modifiers.luck) {
      const roll = Math.random();
      const type = roll < 0.06 ? "gold" : ["vacuum", "stop", "nuke", "frenzy"][Math.floor(Math.random() * 4)];
      entities.drops.push({ type, x: enemy.x, y: enemy.y, life: 22 });
    }
  }
  function updateTreasure(dt) {
    const run = state.run;
    if ((run.goblinTimer -= dt) <= 0 && entities.enemies.length < MAX_ENEMIES) {
      const a = Math.random() * Math.PI * 2;
      const goblin = spawnEnemyAt(player.x + Math.cos(a) * 145, player.y + Math.sin(a) * 125, {
        forcedArchetype: "rat",
        forcedTier: 1,
        forcedElite: false,
        kind: "goblin",
        hpMultiplier: 1.6
      });
      goblin.escapeTime = 16;
      run.goblinTimer = 78 + Math.random() * 32;
      announce("Treasure goblin  \xB7  Give chase!");
    }
    for (let i = entities.drops.length - 1; i >= 0; i--) {
      const drop = entities.drops[i];
      if ((drop.life -= dt) <= 0) {
        entities.drops.splice(i, 1);
        continue;
      }
      if (Math.hypot(player.x - drop.x, player.y - drop.y) > 29) continue;
      entities.drops.splice(i, 1);
      record("alchemy");
      announce(names[drop.type]);
      playSound("bell");
      impact(player.x, player.y, 95, "aegis");
      if (drop.type === "stop") run.stop = 5;
      if (drop.type === "frenzy") run.frenzy = 8;
      if (drop.type === "vacuum") {
        for (const orb of entities.orbs) {
          orb.x = player.x;
          orb.baseY = player.y;
        }
      }
      if (drop.type === "gold") addRelicAt(player.x, player.y, "gold", "treasure");
      if (drop.type === "nuke") {
        const cam = camera();
        playSound("boom", 0.4);
        run.shake = 5;
        impact(player.x, player.y, zoomState.viewWidth, "blast", 0.55);
        for (const e of entities.enemies) {
          if (e.x + e.r >= cam.x && e.y + e.r >= cam.y && e.x - e.r <= cam.x + zoomState.viewWidth && e.y - e.r <= cam.y + zoomState.viewHeight) {
            inflict(e, 150 + 12 * player.level, "Nova Bomb");
          }
        }
      }
    }
  }

  // src/systems/render/campaign.js
  var hazardColors = {
    roots: "#b6ed4e",
    poison: "#7eff78",
    gravity: "#e599ff",
    gate: "#4affe9",
    hail: "#80faff",
    blink: "#ec7eff",
    ring: "#ff4f95"
  };
  function fallingStrike(h, x, y) {
    if (h.delay > 0.48 || reducedMotion.matches) return;
    const ice = h.type === "hail";
    const t = 1 - h.delay / 0.48;
    const aim = ice ? 1.42 : 1.91;
    const height = 155 * (1 - t * t);
    const px = x - Math.cos(aim) * height;
    const py = y - Math.sin(aim) * height;
    const r = ice ? 9 : h.type === "meteor" ? 17 : 12;
    const length = r * 5;
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 5);
    drawStream(ice ? "ice" : "fire", t, px, py, aim, length, length * t, r * 3, t);
    if (ice) drawSprite(fx.glacial, px, py, r * 4, aim);
    else {
      disc(px, py, r, "#481829");
      drawSprite(fx.lava, px, py, r * 2.6, t * 2);
      ring(px, py, r, "#ff8933", 1.6);
    }
    ctx.restore();
  }
  function drawDanger(cam) {
    ctx.save();
    for (const h of entities.hazards) {
      const x = h.x - cam.x;
      const y = h.y - cam.y;
      const warning = h.delay > 0;
      const color = hazardColors[h.type] || "#ff603d";
      if (h.type === "ring" && !warning) {
        const r = h.radius * (1 - h.life / h.duration);
        ring(x, y, r, "#6b0d6966", 21);
        ring(x, y, r, "#ff2689bb", 12);
        ctx.setLineDash([9, 12]);
        ring(x, y, r + 5, "#ffc9ef", 2);
        ctx.setLineDash([]);
        ring(x, y, r, "#fff1e6", 2);
        continue;
      }
      if (warning) {
        const size = h.type === "ring" ? 55 : h.radius;
        disc(x, y, size, color + "30");
        ctx.setLineDash([6, 4]);
        ring(x, y, size, color, 2);
        ctx.setLineDash([]);
        ring(x, y, size * (1 - h.delay / h.lead), "#fff1c8", 1.5);
        if (h.type === "meteor" || h.type === "rocks" || h.type === "hail") fallingStrike(h, x, y);
        if (h.type === "blink") drawSprite(fx.singularity, x, y, size * (1 - h.delay / h.lead) * 2, h.delay * 2);
        continue;
      }
      const sprite = ["gravity", "gate", "blink"].includes(h.type) ? fx.singularity : h.type === "hail" ? fx.glacial : ["roots", "poison"].includes(h.type) ? icons.poison : fx.lava;
      disc(x, y, h.radius, color + "55");
      ctx.globalAlpha = 0.72;
      drawSprite(sprite, x, y, h.radius * (sprite === icons.poison ? 0.85 : 2), state.elapsed);
      ctx.globalAlpha = 1;
      ring(x, y, h.radius, color);
    }
    ctx.restore();
  }
  function drawArsenal(cam) {
    ctx.save();
    for (const drop of entities.drops) {
      const x = drop.x - cam.x;
      const y = drop.y - cam.y;
      drawSprite(fx.sigil, x, y, 38, state.elapsed);
      drawSprite(icons[drop.type], x, y - 3 * Math.sin(state.elapsed * 5), 25);
    }
    for (const s of entities.strikes) {
      const x = s.x - cam.x;
      const y = s.y - cam.y;
      const w = s.w;
      const sprite = icons[w.evolution || w.id];
      if (w.id === "scythe") {
        const angle = s.aim + (s.age / 0.38 - 0.5) * (w.evolution ? 6.28 : 3.5);
        drawSweep(x, y, w.size * 0.82, angle, 1.45, 13, w.evolution ? "#ff3652" : "#db81ff");
        drawSprite(sprite, x + Math.cos(angle) * w.size * 0.82, y + Math.sin(angle) * w.size * 0.82, 58, angle);
      } else if (w.id === "poison") {
        disc(x, y, s.radius, w.evolution ? "#b33dce66" : "#55ec2966");
        ring(x, y, s.radius, "#bcff92");
        for (let j = 1; j <= 7; j++) {
          disc(
            x + Math.sin(j * 5) * s.radius * 0.64,
            y + Math.cos(j * 3) * s.radius * 0.64,
            2 + Math.sin(j + s.age * 4),
            "#e3ff89"
          );
        }
        drawSprite(sprite, x, y, 27);
      } else if (w.id === "rift") {
        ring(x, y, w.size, "#78e6ff");
        ctx.globalAlpha = 0.45;
        drawSprite(fx.vortex, x, y, w.size * 2, -state.elapsed);
        ctx.globalAlpha = 1;
        drawSprite(sprite, x, y, 46);
      } else if (w.id === "hammer") {
        drawSprite(sprite, x, y - s.life * 80, 54, -s.life * 4);
      } else if (w.id === "familiar") {
        drawSprite(fx.fire, x, y, w.size * 4, s.aim);
      } else {
        drawSprite(sprite, x, y, w.size * 4, w.id === "bone" ? s.age * 16 : s.aim + Math.PI / 4);
      }
    }
    for (const w of [player.weapons.bible, player.weapons.familiar]) {
      if (!w) continue;
      for (let i = 0; i < w.amount; i++) {
        const p = satellite(w, i);
        if (w.id === "bible") {
          drawSweep(
            player.x - cam.x,
            player.y - cam.y,
            w.radius,
            Math.atan2(p.y - player.y, p.x - player.x),
            -Math.min(0.76, 4.2 / w.amount),
            5,
            "#ffe789"
          );
        }
        drawSprite(
          icons[w.evolution || w.id],
          p.x - cam.x,
          p.y - cam.y,
          w.id === "bible" ? w.size * 2.2 : 36,
          0,
          p.x < player.x
        );
      }
    }
    ctx.restore();
  }
  function drawNumbers(cam) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#0a0819";
    for (const n of entities.numbers) {
      const x = n.x - cam.x;
      const y = n.y - cam.y - 8 - (0.58 - n.life) * 48;
      const text = Math.max(1, Math.round(n.value)).toString();
      ctx.font = n.crit ? "bold 16px Georgia" : "bold 11px monospace";
      ctx.globalAlpha = Math.min(1, n.life * 4);
      ctx.fillStyle = n.crit ? "#ffda44" : "#fff5e0";
      ctx.strokeText(text, x, y);
      ctx.fillText(text, x, y);
    }
    ctx.restore();
  }

  // src/systems/ui/heroSelect.js
  function heroCard(hero) {
    const card = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "hero";
    radio.value = hero.id;
    const portrait = document.createElement("img");
    portrait.className = "hero-portrait";
    portrait.src = heroPortrait(hero);
    portrait.alt = "";
    const name = document.createElement("strong");
    name.textContent = hero.name;
    const starter = document.createElement("span");
    starter.className = "hero-weapon";
    const weapon = weaponDefs.find((def) => def.id === hero.weapon);
    starter.append(itemIcon(weapon.id), weapon.name);
    card.append(radio, portrait, name, starter);
    return card;
  }
  function stat(icon, name, value) {
    const row = document.createElement("div");
    const label = document.createElement("dt");
    label.append(itemIcon(icon), name);
    const number2 = document.createElement("dd");
    number2.textContent = value;
    row.append(label, number2);
    return row;
  }
  function showDetails(hero) {
    heroSelect.role.textContent = hero.name + " \xB7 " + hero.role;
    heroSelect.description.textContent = hero.description + " " + heroSkills[hero.id];
    updateSelection(hero);
    heroSelect.sprite.style.backgroundImage = `url("sprites/animation/${hero.sprite}.png")`;
    heroSelect.stats.replaceChildren(
      stat("hp", "Base HP", hero.health),
      stat("move_speed", "Move speed", hero.speed)
    );
    const traits = {
      speed: ["projectile_speed", "Shot & orbit speed"],
      damage: ["might", "Weapon damage"],
      cooldown: ["cooldown", "Cooldown"]
    };
    if (hero.id === "rook") heroSelect.stats.append(stat("magnet", "Pickup radius", "+40%"));
    else if (hero.id === "nyx") heroSelect.stats.append(stat("crit_chance", "Crit chance", "+12%"));
    else if (hero.multiply) {
      for (const [key, value] of Object.entries(hero.multiply)) {
        const percent2 = Math.round((value - 1) * 100);
        heroSelect.stats.append(stat(...traits[key], (percent2 > 0 ? "+" : "") + percent2 + "%"));
      }
    } else {
      heroSelect.stats.append(stat("might", "Weapon damage", "Base"));
    }
  }
  function showHeroSelect(hero) {
    const available = characters.filter((c) => unlocked(c.gate));
    if (!available.includes(hero)) hero = available[0];
    heroSelect.roster.replaceChildren(...available.map(heroCard));
    heroSelect.form.elements.hero.value = hero.id;
    showDetails(hero);
    heroSelect.form.scrollTop = 0;
    heroSelect.roster.querySelector(":checked").focus({ preventScroll: true });
  }
  function bindHeroSelect(startRun2, goBack) {
    heroSelect.roster.addEventListener("change", () => showDetails(getCharacter(heroSelect.form.elements.hero.value)));
    heroSelect.back.addEventListener("click", goBack);
    heroSelect.form.addEventListener("submit", (event) => {
      event.preventDefault();
      startRun2(heroSelect.form.elements.hero.value);
    });
  }

  // src/systems/ui/stats.js
  var number = (value) => +value.toFixed(2);
  var percent = (value) => number(value * 100) + "%";
  var change = (multiplier) => (multiplier > 1 ? "+" : "") + percent(multiplier - 1);
  function statList(list, rows) {
    list.replaceChildren();
    for (const [label, value, icon] of rows) {
      if (value === void 0) continue;
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const data = document.createElement("dd");
      term.textContent = label;
      if (icon) term.prepend(itemIcon(icon));
      data.textContent = value;
      row.append(term, data);
      list.append(row);
    }
  }
  function weaponCard(def, weapon) {
    const card = document.createElement("article");
    const title = document.createElement("h4");
    const rank = document.createElement("span");
    rank.textContent = weapon.evolution ? "\u2605 Evolved" : "Lv " + weapon.level + "/" + (def.ranks.length + 1);
    title.append(itemIcon(weapon.evolution || def.id), weapon.name, rank);
    const list = document.createElement("dl");
    const stat2 = (value, suffix = "") => value === void 0 ? void 0 : number(value) + suffix;
    statList(list, [
      [def.continuous ? "DPS" : "Damage", number(weapon.damage)],
      [def.orbital ? "Hit delay" : "Cooldown", stat2(weapon.cooldown, " s")],
      [def.orbital ? "Max hits/s" : "Casts/s", number(1 / weapon.cooldown)],
      [def.id === "chain" ? "Targets" : "Amount", weapon.amount],
      ["Hit radius", stat2(weapon.size, " px")],
      ["Orbit radius", stat2(weapon.radius, " px")],
      ["Jump range", stat2(weapon.range, " px")],
      ["Speed", stat2(weapon.speed, def.orbital ? " rad/s" : " px/s")],
      ["Duration", stat2(weapon.duration, " s")],
      ["Hits per shot", weapon.pierce],
      ["Max active", weapon.maxActive],
      ["Arm time", stat2(weapon.armTime, " s")],
      ["Slow", stat2(weapon.slow, " s")],
      ["Knockback", stat2(weapon.knockback)],
      ["Pull", stat2(weapon.pull)]
    ]);
    card.append(title, list);
    const recipe = evolutionDefs.find((entry2) => entry2.weaponId === def.id);
    if (recipe) {
      const { passive } = getEvolutionParts(recipe);
      const progress = document.createElement("footer");
      if (weapon.evolution) {
        progress.append(itemIcon(passive.id), passive.name + " bonus retained");
      } else {
        progress.append(
          itemIcon(passive.id),
          `${passive.name} ${player.upgrades[passive.id] || 0}/${passive.max}`,
          document.createElement("br"),
          itemIcon(recipe.id),
          "Evolves into " + recipe.name
        );
      }
      card.append(progress);
    }
    return card;
  }
  function renderStats() {
    const m = player.modifiers;
    statsPanel.portrait.src = heroPortrait(player.character);
    document.getElementById("skill-info").textContent = state.run.stage.name + " \xB7 " + state.run.difficulty.name + "  \u2022  Talent " + skillTier() + "/4  \xB7  " + heroSkills[player.character.id];
    statsPanel.title.textContent = player.character.name + " \xB7 " + player.character.role;
    statsPanel.context.textContent = `Paused  \xB7  Level ${player.level}  \xB7  Wave ${state.activeWave || 1}`;
    statList(statsPanel.character, [
      ["Health", Math.ceil(player.hp) + " / " + player.maxHp, "hp"],
      ["Recovery", number(player.recovery) + " HP/s", "recovery"],
      ["Move speed", player.speed + " px/s", "move_speed"],
      ["Pickup radius", player.pickupRadius + " px", "magnet"],
      ["Damage", change(m.damage), "might"],
      ["Cooldown", change(m.cooldown), "cooldown"],
      ["Amount", "+" + m.amount, "amount"],
      ["Area", change(m.area), "area"],
      ["Shot & orbit speed", change(m.speed), "projectile_speed"],
      ["Duration", change(m.duration), "duration"],
      ["Pierce", "+" + m.pierce, "pierce"],
      ["Crit chance", percent(m.critChance), "crit_chance"],
      ["Crit damage", number(m.critDamage) + "\xD7", "crit_damage"],
      ["Knockback", change(m.knockback), "knockback"],
      ["Luck", change(m.luck), "luck"],
      ["Curse", change(m.curse), "curse"],
      ["Base XP gain", change(m.xp), "xp"]
    ]);
    statsPanel.weapons.replaceChildren();
    for (const def of weaponDefs) {
      const weapon = player.weapons[def.id];
      if (weapon) statsPanel.weapons.append(weaponCard(def, weapon));
    }
  }
  function closeStats() {
    if (!statsPanel.dialog.open) return;
    statsPanel.dialog.close();
    state.paused = false;
  }
  function openStats() {
    if (!state.running || state.paused) return;
    renderStats();
    input.mouseActive = false;
    input.up = input.down = input.left = input.right = false;
    state.paused = true;
    statsPanel.dialog.showModal();
    statsPanel.dialog.scrollTop = 0;
  }
  function bindStatsPanel() {
    statsPanel.open.addEventListener("click", openStats);
    statsPanel.close.addEventListener("click", closeStats);
    statsPanel.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeStats();
    });
    window.addEventListener("keydown", (event) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key.toLowerCase() === "c") {
        if (statsPanel.dialog.open) closeStats();
        else openStats();
      }
    });
  }

  // src/core/loop.js
  var updateFn = () => {
  };
  var drawFn = () => {
  };
  var updateHudFn = () => {
  };
  function configureLoop({ update: update2, draw: draw2, updateHud: updateHud2 }) {
    updateFn = update2;
    drawFn = draw2;
    updateHudFn = updateHud2;
  }
  function loop(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - state.lastTime) / 1e3);
    state.lastTime = timestamp;
    updateFn(dt);
    drawFn();
    updateHudFn();
    requestAnimationFrame(loop);
  }

  // src/data/waves.js
  function enemyMix(entries) {
    return Object.freeze(entries.map((entry2) => Object.freeze({ ...entry2 })));
  }
  var RAT_ONLY = enemyMix([{ id: "rat", weight: 1 }]);
  var BAT_INTRO = enemyMix([
    { id: "rat", weight: 0.78 },
    { id: "ash_bat", weight: 0.22 }
  ]);
  var BEETLE_INTRO = enemyMix([
    { id: "rat", weight: 0.64 },
    { id: "ash_bat", weight: 0.22 },
    { id: "ironback_beetle", weight: 0.14 }
  ]);
  var ACOLYTE_INTRO = enemyMix([
    { id: "rat", weight: 0.58 },
    { id: "ash_bat", weight: 0.2 },
    { id: "ironback_beetle", weight: 0.14 },
    { id: "hex_acolyte", weight: 0.08 }
  ]);
  var MID_STAGE = enemyMix([
    { id: "rat", weight: 0.52 },
    { id: "ash_bat", weight: 0.2 },
    { id: "ironback_beetle", weight: 0.16 },
    { id: "hex_acolyte", weight: 0.12 }
  ]);
  var LATE_STAGE = enemyMix([
    { id: "rat", weight: 0.5 },
    { id: "ash_bat", weight: 0.19 },
    { id: "ironback_beetle", weight: 0.17 },
    { id: "hex_acolyte", weight: 0.14 }
  ]);
  var FINAL_STAGE = enemyMix([
    { id: "rat", weight: 0.5 },
    { id: "ash_bat", weight: 0.18 },
    { id: "ironback_beetle", weight: 0.16 },
    { id: "hex_acolyte", weight: 0.16 }
  ]);
  var BAT_SURGE = enemyMix([
    { id: "rat", weight: 0.4 },
    { id: "ash_bat", weight: 0.6 }
  ]);
  var BEETLE_SURGE = enemyMix([
    { id: "rat", weight: 0.45 },
    { id: "ash_bat", weight: 0.1 },
    { id: "ironback_beetle", weight: 0.45 }
  ]);
  var ACOLYTE_SURGE = enemyMix([
    { id: "rat", weight: 0.42 },
    { id: "ash_bat", weight: 0.12 },
    { id: "ironback_beetle", weight: 0.16 },
    { id: "hex_acolyte", weight: 0.3 }
  ]);
  var waveDefs = [
    { minAlive: 12, spawnInterval: 0.95, tier2Chance: 0.05, enemyMix: RAT_ONLY },
    {
      minAlive: 18,
      spawnInterval: 0.82,
      tier2Chance: 0.08,
      enemyMix: BAT_INTRO,
      event: {
        count: 6,
        speedMultiplier: 1.35,
        hpMultiplier: 0.8,
        enemyMix: BAT_SURGE
      }
    },
    { minAlive: 24, spawnInterval: 0.72, tier2Chance: 0.12, enemyMix: BAT_INTRO },
    {
      minAlive: 30,
      spawnInterval: 0.62,
      tier2Chance: 0.15,
      enemyMix: BAT_INTRO,
      event: { count: 10, speedMultiplier: 1.2, enemyMix: BAT_SURGE }
    },
    { minAlive: 34, spawnInterval: 0.58, tier2Chance: 0.18, enemyMix: BEETLE_INTRO },
    { minAlive: 38, spawnInterval: 0.52, tier2Chance: 0.2, enemyMix: BEETLE_INTRO },
    {
      minAlive: 44,
      spawnInterval: 0.48,
      tier2Chance: 0.22,
      enemyMix: BEETLE_INTRO,
      event: {
        count: 12,
        speedMultiplier: 1.4,
        hpMultiplier: 0.82,
        enemyMix: BAT_SURGE
      }
    },
    { minAlive: 50, spawnInterval: 0.44, tier2Chance: 0.24, enemyMix: ACOLYTE_INTRO },
    { minAlive: 56, spawnInterval: 0.4, tier2Chance: 0.26, enemyMix: ACOLYTE_INTRO },
    {
      minAlive: 62,
      spawnInterval: 0.36,
      tier2Chance: 0.28,
      enemyMix: ACOLYTE_INTRO,
      event: {
        count: 14,
        hpMultiplier: 1.15,
        speedMultiplier: 0.9,
        enemyMix: BEETLE_SURGE
      }
    },
    {
      minAlive: 85,
      spawnInterval: 0.24,
      tier2Chance: 0.05,
      hpMultiplier: 0.65,
      speedMultiplier: 1.12,
      enemyMix: MID_STAGE,
      event: {
        count: 26,
        hpMultiplier: 0.55,
        speedMultiplier: 1.25,
        enemyMix: BAT_SURGE
      }
    },
    { minAlive: 70, spawnInterval: 0.32, tier2Chance: 0.3, enemyMix: MID_STAGE },
    { minAlive: 76, spawnInterval: 0.3, tier2Chance: 0.32, enemyMix: MID_STAGE },
    {
      minAlive: 82,
      spawnInterval: 0.28,
      tier2Chance: 0.34,
      enemyMix: MID_STAGE,
      event: { count: 16, speedMultiplier: 1.35, enemyMix: ACOLYTE_SURGE }
    },
    { minAlive: 90, spawnInterval: 0.26, tier2Chance: 0.36, enemyMix: MID_STAGE },
    { minAlive: 96, spawnInterval: 0.24, tier2Chance: 0.38, enemyMix: LATE_STAGE },
    {
      minAlive: 105,
      spawnInterval: 0.22,
      tier2Chance: 0.4,
      enemyMix: LATE_STAGE,
      event: {
        count: 20,
        hpMultiplier: 1.2,
        speedMultiplier: 0.92,
        enemyMix: BEETLE_SURGE
      }
    },
    { minAlive: 115, spawnInterval: 0.21, tier2Chance: 0.42, enemyMix: LATE_STAGE },
    { minAlive: 125, spawnInterval: 0.2, tier2Chance: 0.44, enemyMix: FINAL_STAGE },
    {
      minAlive: 140,
      spawnInterval: 0.18,
      tier2Chance: 0.46,
      enemyMix: FINAL_STAGE,
      event: {
        count: 24,
        speedMultiplier: 1.3,
        hpMultiplier: 1.1,
        enemyMix: ACOLYTE_SURGE
      }
    }
  ];
  function getWaveNumber(elapsed, waveDuration) {
    const wave = Math.floor(Math.max(0, elapsed) / waveDuration) + 1;
    return Math.min(STAGE_WAVE_COUNT, Math.max(1, wave));
  }
  function getWaveConfig(wave) {
    return waveDefs[Math.min(waveDefs.length, Math.max(1, wave)) - 1];
  }

  // src/systems/progression/xp.js
  var showLevelUpHandler = () => {
  };
  function setShowLevelUpHandler(fn) {
    showLevelUpHandler = fn;
  }
  function resetComboState() {
    state.comboKills = 0;
    state.comboExpiresAt = 0;
    state.comboXpMultiplier = 1;
  }
  function syncComboState() {
    if (state.comboKills === 0) {
      state.comboXpMultiplier = 1;
      return;
    }
    if (state.elapsed >= state.comboExpiresAt) {
      resetComboState();
    }
  }
  function updateComboMultiplier() {
    const bonusSteps = Math.floor(state.comboKills / COMBO_KILLS_PER_STEP);
    const bonus = Math.min(COMBO_XP_MAX_BONUS, bonusSteps * COMBO_XP_BONUS_PER_STEP);
    state.comboXpMultiplier = +(1 + bonus).toFixed(2);
  }
  function registerComboKill() {
    syncComboState();
    state.comboKills += 1;
    state.comboExpiresAt = state.elapsed + COMBO_TIMEOUT;
    updateComboMultiplier();
  }
  function getComboSnapshot() {
    syncComboState();
    const remaining = Math.max(0, state.comboExpiresAt - state.elapsed);
    return {
      active: remaining > 0 && state.comboKills > 0,
      kills: state.comboKills,
      multiplier: state.comboXpMultiplier,
      remaining
    };
  }
  function getXpMultiplier() {
    syncComboState();
    return (player.xpGainMultiplier || 1) * state.comboXpMultiplier;
  }
  function gainXp(baseAmount) {
    const effectiveXp = Math.max(1, Math.round(baseAmount * getXpMultiplier()));
    player.xp += effectiveXp;
    while (player.xp >= player.nextXp) {
      player.xp -= player.nextXp;
      player.level += 1;
      if (talentRank(player.level) > talentRank(player.level - 1)) {
        refreshStats(player);
        state.run.banner = player.character.name + "  \u2605  Talent " + talentRank(player.level) + " / 4";
        state.run.bannerTime = 1.6;
      }
      player.nextXp = Math.round(20 + player.level * 10);
      state.pendingLevels += 1;
    }
    if (state.pendingLevels > 0 && !state.paused) {
      showLevelUpHandler();
    }
    return effectiveXp;
  }
  function getUpgradeLevel(id) {
    return player.upgrades[id] || 0;
  }
  function canApplyUpgrade(option2) {
    return option2.repeatable || getUpgradeLevel(option2.id) < option2.max;
  }
  function applyUpgrade(option2) {
    const current = getUpgradeLevel(option2.id);
    if (!canApplyUpgrade(option2)) return;
    const next = current + 1;
    player.upgrades[option2.id] = next;
    refreshStats(player);
  }

  // src/core/testApi.js
  var ENEMY_TYPE_KEYS = [
    "rat_small",
    "rat_big",
    "ash_bat",
    "ironback_beetle",
    "hex_acolyte"
  ];
  function getEnemyType(enemy) {
    return enemy.spriteKey || (enemy.tier === 2 ? "rat_big" : "rat_small");
  }
  function getEnemyTypeCounts() {
    const counts = Object.fromEntries(ENEMY_TYPE_KEYS.map((key) => [key, 0]));
    for (const enemy of entities.enemies) {
      const type = getEnemyType(enemy);
      counts[type] = (counts[type] || 0) + 1;
    }
    return counts;
  }
  function getEnemyBehaviorSample() {
    return entities.enemies.filter((enemy) => !getEnemyType(enemy).startsWith("rat_")).slice(0, 3).map((enemy) => ({
      type: getEnemyType(enemy),
      phase: enemy.behaviorPhase || "seek",
      timer: +(enemy.phaseTimer || 0).toFixed(2),
      cooldown: +(enemy.abilityCooldown || 0).toFixed(2),
      charge: [
        +(enemy.chargeX || 0).toFixed(2),
        +(enemy.chargeY || 0).toFixed(2)
      ]
    }));
  }
  function snapshot() {
    return {
      stage: state.run.stage.id,
      difficulty: state.run.difficulty.name,
      damage: { ...state.run.damage },
      screen: state.screen,
      running: state.running,
      paused: state.paused,
      elapsed: +state.elapsed.toFixed(2),
      wave: getWaveNumber(state.elapsed, state.waveDuration),
      result: state.runResult,
      kills: state.kills,
      bossesDefeated: state.bossesDefeated,
      bonusShards: state.bonusShards,
      evolutions: { ...player.evolutions },
      evolutionCount: state.evolutionCount,
      player: {
        character: player.character.id,
        speed: player.speed,
        x: +player.x.toFixed(1),
        y: +player.y.toFixed(1),
        hp: +player.hp.toFixed(1),
        maxHp: player.maxHp,
        level: player.level,
        upgrades: { ...player.upgrades }
      },
      entities: {
        enemies: entities.enemies.length,
        enemyTypes: getEnemyTypeCounts(),
        enemyProjectiles: (entities.enemyProjectiles || []).length,
        enemyBehaviorSample: getEnemyBehaviorSample(),
        bosses: entities.enemies.filter((enemy) => enemy.isBoss).length,
        orbs: entities.orbs.length,
        relics: entities.relics.length,
        bossCaches: entities.relics.filter((relic2) => relic2.source === "boss").length,
        evolutionCaches: entities.relics.filter(
          (relic2) => relic2.source === "boss" && relic2.canEvolve
        ).length,
        stageItems: entities.stageItems.length,
        bullets: entities.bullets.length
      }
    };
  }
  function grantUpgrade(id, levels = 1) {
    const option2 = upgradeDefs.find((entry2) => entry2.id === id);
    if (!option2) throw new Error(`Unknown upgrade: ${id}`);
    const count = Math.max(0, Math.floor(levels));
    for (let i = 0; i < count; i += 1) applyUpgrade(option2);
    return getUpgradeLevel(id);
  }
  function readyEvolution(recipeId = "inferno_salvo") {
    const recipe = evolutionDefs.find((entry2) => entry2.id === recipeId);
    if (!recipe) throw new Error(`Unknown evolution: ${recipeId}`);
    for (const id of [recipe.weaponId, recipe.passiveId]) {
      const option2 = upgradeDefs.find((entry2) => entry2.id === id);
      grantUpgrade(id, option2.max - getUpgradeLevel(id));
    }
    return recipe.id;
  }
  function installTestApi({ startRun: startRun2 }) {
    const params = new URLSearchParams(window.location.search);
    if (params.get("test") !== "1") return;
    const api = Object.freeze({
      start: startRun2,
      snapshot,
      grantUpgrade,
      stats: () => structuredClone({ weapons: player.weapons, modifiers: player.modifiers }),
      readyEvolution,
      dropBossChest({ rarity = "silver", canEvolve: canEvolve2 = true } = {}) {
        addRelicAt(player.x, player.y, rarity, "boss", canEvolve2);
      },
      spawnBoss(wave = 10) {
        spawnMiniBoss(Math.max(1, Math.floor(wave)));
      },
      spawnEnemyType(type, { x = player.x + 180, y = player.y, elite = false, affix = null } = {}) {
        return spawnEnemyAt(Number(x), Number(y), {
          forcedArchetype: type,
          forcedElite: Boolean(elite),
          forcedAffix: affix
        });
      },
      defeatBosses() {
        for (const enemy of entities.enemies) {
          if (enemy.isBoss) enemy.hp = 0;
        }
      },
      clearEnemies() {
        entities.enemies.length = 0;
        entities.enemyProjectiles.length = 0;
      },
      teleport(x, y) {
        player.x = Number(x);
        player.y = Number(y);
      },
      teleportToStageItem(upgradeId) {
        const item = entities.stageItems.find((entry2) => entry2.upgradeId === upgradeId);
        if (!item) return false;
        player.x = item.x;
        player.y = item.y;
        return true;
      },
      setElapsed(seconds) {
        state.elapsed = Math.max(0, Math.min(STAGE_DURATION, Number(seconds) || 0));
      },
      setHp(hp) {
        player.hp = Math.min(player.maxHp, Number(hp) || 0);
      }
    });
    window.__arcaneTest = api;
    window.render_game_to_text = () => JSON.stringify(snapshot());
    document.documentElement.dataset.testApi = "ready";
    const panel = document.createElement("aside");
    panel.id = "test-tools";
    panel.setAttribute("aria-label", "Test controls");
    const actions = [
      ["test-start", "Start", () => startRun2()],
      ["test-level-up", "Grant Level", () => gainXp(player.nextXp)],
      ["test-ready-inferno", "Ready Inferno", () => readyEvolution("inferno_salvo")],
      ["test-drop-chest", "Drop Evo Cache", () => api.dropBossChest()],
      ["test-stage-might", "Collect Ember", () => api.teleportToStageItem("might")],
      ["test-spawn-boss", "Spawn Evo Boss", () => api.spawnBoss(10)],
      [
        "test-enemy-roster",
        "Spawn Enemy Roster",
        () => {
          entities.enemies.length = 0;
          entities.enemyProjectiles.length = 0;
          entities.bullets.length = 0;
          player.maxHp = Math.max(player.maxHp, 1e4);
          player.hp = player.maxHp;
          for (const weapon of Object.values(player.weapons)) weapon.damage = 0;
          state.elapsed = 0;
          state.waveDuration = STAGE_DURATION;
          state.activeWave = getWaveNumber(state.elapsed, state.waveDuration);
          timers.spawn = 9999;
          api.spawnEnemyType("ash_bat", {
            x: player.x + 150,
            y: player.y - 90
          });
          api.spawnEnemyType("ironback_beetle", {
            x: player.x + 190,
            y: player.y
          });
          api.spawnEnemyType("hex_acolyte", {
            x: player.x + 150,
            y: player.y + 90
          });
        }
      ],
      [
        "test-kill-evo-boss",
        "Kill Evo Boss",
        () => {
          api.spawnBoss(10);
          api.defeatBosses();
        }
      ],
      ["test-defeat-bosses", "Defeat Bosses", () => api.defeatBosses()],
      [
        "test-horde",
        "Jump to Horde",
        () => {
          player.maxHp = 1e4;
          player.hp = player.maxHp;
          api.setElapsed(10 * state.waveDuration);
        }
      ],
      ["test-victory", "Jump to Victory", () => api.setElapsed(STAGE_DURATION - 0.02)]
    ];
    for (const [testId, label, action] of actions) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.testid = testId;
      button.textContent = label;
      button.addEventListener("click", action);
      panel.appendChild(button);
    }
    const output = document.createElement("pre");
    output.dataset.testid = "test-snapshot";
    panel.appendChild(output);
    const renderSnapshot = () => {
      output.textContent = JSON.stringify(snapshot());
    };
    renderSnapshot();
    window.setInterval(renderSnapshot, 100);
    document.body.appendChild(panel);
  }

  // src/state/reset.js
  function resetGame(characterId, stage, difficulty, skin) {
    state.run = newRun(stage, difficulty, skin);
    entities.strikes.length = entities.hazards.length = 0;
    entities.drops.length = entities.numbers.length = 0;
    input.up = input.down = input.left = input.right = input.mouseActive = false;
    zoomState.index = 1;
    applyZoom();
    player.x = WORLD_WIDTH / 2;
    player.y = WORLD_HEIGHT / 2;
    player.xp = 0;
    player.level = 1;
    player.nextXp = 20;
    player.isMoving = false;
    player.facingLeft = false;
    player.runDistance = 0;
    Object.assign(player, initialBuild(characterId));
    refreshStats(player);
    player.hp = player.maxHp;
    entities.bullets.length = 0;
    entities.enemies.length = 0;
    entities.enemyProjectiles.length = 0;
    entities.defeats.length = entities.hostileEffects.length = 0;
    entities.orbs.length = 0;
    entities.mines.length = 0;
    entities.trails.length = 0;
    entities.vortexes.length = 0;
    entities.relics.length = 0;
    entities.healthPacks.length = 0;
    entities.stageItems.length = 0;
    entities.pulses.length = 0;
    entities.particles.length = 0;
    entities.streams.length = entities.impacts.length = 0;
    entities.chainArcs.length = 0;
    orbitCache.blades.length = 0;
    orbitCache.solars.length = 0;
    state.elapsed = 0;
    state.waveDuration = 30;
    state.activeWave = 0;
    state.paused = false;
    state.nextBossWave = BOSS_WAVE_INTERVAL;
    state.pendingLevels = 0;
    state.pendingStatUps = 0;
    state.pendingRelicRarities.length = 0;
    state.comboKills = 0;
    state.comboExpiresAt = 0;
    state.comboXpMultiplier = 1;
    state.kills = 0;
    state.bossesDefeated = 0;
    state.evolutionCount = 0;
    state.stageItemsCollected = 0;
    state.bonusShards = 0;
    state.runResult = null;
    state.noticeText = "";
    state.noticeExpiresAt = 0;
    timers.shoot = 0;
    timers.starfall = 0;
    timers.spawn = 0;
    timers.mines = 0;
    timers.trail = 0;
    timers.vortex = 0;
    timers.pulse = 0;
    timers.nova = 0;
    timers.frost = 0;
    timers.chain = 0;
    timers.relic = Math.min(45, RELIC_SPAWN_INTERVAL);
  }

  // src/systems/ui/hud.js
  var lastLoadoutSignature = "";
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }
  function formatComboText(combo) {
    if (!combo.active) return "-";
    return `K${combo.kills} x${combo.multiplier.toFixed(2)} ${combo.remaining.toFixed(1)}s`;
  }
  function getUpgradeLevel2(option2) {
    const level = Number(player.upgrades?.[option2.id]);
    return Number.isFinite(level) ? Math.max(0, Math.floor(level)) : 0;
  }
  function buildLoadoutItems() {
    const weapons = [];
    const passives = [];
    for (const option2 of upgradeDefs) {
      const level = getUpgradeLevel2(option2);
      if (level <= 0) continue;
      if (option2.kind === "passive") {
        if (isFusedPassive(option2.id)) continue;
        passives.push({ id: option2.id, name: option2.name || option2.id, level, evolved: false });
        continue;
      }
      const evolution = evolutionDefs.find((recipe) => recipe.weaponId === option2.id);
      if (evolution && player.evolutions[evolution.id]) {
        weapons.push({
          id: evolution.id,
          name: `\u2605 ${evolution.name}`,
          level: "EVO",
          evolved: true
        });
      } else {
        weapons.push({ id: option2.id, name: option2.name, level, ready: canEvolve(evolution) });
      }
    }
    return { weapons, passives };
  }
  function replaceLoadoutList(element, items) {
    if (!element) return;
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "loadout-empty";
      empty.textContent = "Empty";
      element.replaceChildren(empty);
      return;
    }
    const rows = items.map((item) => {
      const row = document.createElement("div");
      row.className = `loadout-item${item.evolved ? " evolved" : ""}`;
      if (item.ready) row.classList.add("evolution-ready");
      const name = document.createElement("span");
      name.className = "loadout-name";
      name.textContent = item.name;
      name.title = item.name;
      const level = document.createElement("span");
      level.className = "loadout-level";
      level.textContent = item.ready ? "\u2605 Ready" : item.evolved ? item.level : `Lv ${item.level}`;
      row.appendChild(itemIcon(item.id));
      row.appendChild(name);
      row.appendChild(level);
      return row;
    });
    element.replaceChildren(...rows);
  }
  function updateLoadout() {
    if (!loadout.panel) return;
    loadout.panel.classList.toggle("hidden", !state.running);
    const items = buildLoadoutItems();
    const signature = JSON.stringify(items);
    if (signature === lastLoadoutSignature) return;
    lastLoadoutSignature = signature;
    replaceLoadoutList(loadout.weapons, items.weapons);
    replaceLoadoutList(loadout.passives, items.passives);
    if (loadout.weaponCount) {
      loadout.weaponCount.textContent = `${items.weapons.length} / ${MAX_WEAPON_SLOTS}`;
    }
    if (loadout.passiveCount) {
      loadout.passiveCount.textContent = `${items.passives.length} / ${MAX_PASSIVE_SLOTS}`;
    }
  }
  function updateRunNotice() {
    if (!runNotice) return;
    const text = typeof state.noticeText === "string" ? state.noticeText.trim() : "";
    const expiresAt = Number(state.noticeExpiresAt) || 0;
    const active = Boolean(state.running && text && expiresAt > state.elapsed);
    if (runNotice.textContent !== (active ? text : "")) {
      runNotice.textContent = active ? text : "";
    }
    runNotice.classList.toggle("notice-active", active);
  }
  function updateHud() {
    const wave = getWaveNumber(state.elapsed, state.waveDuration);
    const combo = getComboSnapshot();
    hud.wave.textContent = wave;
    hud.time.textContent = formatTime(state.elapsed);
    hud.hp.textContent = `${Math.max(0, Math.round(player.hp))} / ${player.maxHp}`;
    hud.level.textContent = player.level;
    hud.xp.textContent = `${player.xp} / ${player.nextXp}`;
    if (hud.kills) hud.kills.textContent = Math.max(0, Math.floor(Number(state.kills) || 0));
    if (hud.combo) {
      hud.combo.textContent = formatComboText(combo);
      hud.combo.classList.toggle("combo-active", combo.active);
      hud.combo.classList.toggle("combo-boost", combo.multiplier > 1);
    }
    if (hud.metaBonus) hud.metaBonus.textContent = state.metaBonusText;
    updateLoadout();
    updateRunNotice();
  }

  // src/systems/progression/relicMenu.js
  var showLevelUpHandler2 = () => {
  };
  var rarityLabel = {
    bronze: "Bronze Relic",
    silver: "Silver Relic",
    gold: "Golden Relic"
  };
  function setShowLevelUpHandler2(fn) {
    showLevelUpHandler2 = fn;
  }
  function openStatUpgradeFromQueue() {
    if (state.pendingStatUps <= 0) return;
    state.pendingStatUps -= 1;
    const rarity = state.pendingRelicRarities.shift() || "bronze";
    showStatUpgrades(rarity);
  }
  function buildOptionsByRarity(rarity) {
    return shuffledCopy(statUpgrades).slice(0, 3);
  }
  function showStatUpgrades(rarity = "bronze") {
    state.paused = true;
    levelup.classList.remove("hidden");
    levelup.querySelector(".title").textContent = rarityLabel[rarity] || "Relic Found";
    choicesEl.innerHTML = "";
    const options = buildOptionsByRarity(rarity);
    for (const option2 of options) {
      const description = typeof option2.desc === "function" ? option2.desc(rarity) : option2.desc;
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.innerHTML = `<strong>${option2.name}</strong><span>${description}</span>`;
      btn.prepend(itemIcon(option2.name));
      btn.addEventListener("click", () => {
        const ranks = player.relics[option2.name] || {};
        ranks[rarity] = (ranks[rarity] || 0) + 1;
        player.relics[option2.name] = ranks;
        refreshStats(player);
        if (state.pendingStatUps > 0) {
          openStatUpgradeFromQueue();
        } else if (state.pendingLevels > 0) {
          showLevelUpHandler2();
        } else {
          levelup.classList.add("hidden");
          state.paused = false;
        }
      });
      choicesEl.appendChild(btn);
    }
  }

  // src/systems/progression/upgradesMenu.js
  var openStatUpgradeFromQueueHandler = () => {
  };
  function setOpenStatUpgradeFromQueueHandler(fn) {
    openStatUpgradeFromQueueHandler = fn;
  }
  function finishLevel() {
    state.pendingLevels -= 1;
    if (state.pendingLevels > 0) {
      showLevelUp();
    } else if (state.pendingStatUps > 0) {
      openStatUpgradeFromQueueHandler();
    } else {
      levelup.classList.add("hidden");
      state.paused = false;
    }
  }
  function evolutionChoice(recipe) {
    const { weapon, passive } = getEvolutionParts(recipe);
    const btn = document.createElement("button");
    btn.className = "choice-btn evolution-choice";
    const name = document.createElement("strong");
    name.textContent = `\u2605 Evolve into ${recipe.name}`;
    const description = document.createElement("span");
    description.textContent = recipe.desc;
    const meta = document.createElement("span");
    meta.className = "choice-meta";
    meta.textContent = "Keeps all passive bonuses";
    btn.append(itemIcon(recipe.id), name, pairIcons(weapon, passive), description, meta);
    btn.addEventListener("click", () => {
      if (activateEvolution(recipe)) finishLevel();
    }, { once: true });
    return btn;
  }
  function showLevelUp() {
    playSound("bell", 0.32);
    state.paused = true;
    levelup.classList.remove("hidden");
    levelup.querySelector(".title").textContent = "Level Up";
    choicesEl.innerHTML = "";
    const available = upgradeDefs.filter(
      (option2) => (unlocked(option2.gate) || getUpgradeLevel(option2.id)) && canApplyUpgrade(option2) && canOfferUpgradeBySlots(option2) && !(option2.kind === "weapon" && isWeaponEvolved(option2.id))
    );
    const evolutions = getEligibleEvolutions().slice(0, 3);
    if (available.length === 0 && evolutions.length === 0) {
      const excessLevels = Math.max(1, state.pendingLevels);
      state.pendingLevels = 0;
      state.noticeText = `Build maxed \u2014 ${excessLevels} excess level${excessLevels === 1 ? "" : "s"} restored health`;
      state.noticeExpiresAt = state.elapsed + 2.5;
      player.hp = Math.min(player.maxHp, player.hp + 10 * excessLevels);
      if (state.pendingStatUps > 0) {
        openStatUpgradeFromQueueHandler();
      } else {
        levelup.classList.add("hidden");
        state.paused = false;
      }
      return;
    }
    for (const recipe of evolutions) choicesEl.appendChild(evolutionChoice(recipe));
    const options = shuffledCopy(available).slice(0, 3 - evolutions.length);
    for (const option2 of options) {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      const level = getUpgradeLevel(option2.id);
      const name = document.createElement("strong");
      name.textContent = option2.name;
      const description = document.createElement("span");
      description.textContent = option2.desc(level);
      const meta = document.createElement("span");
      meta.className = "choice-meta";
      meta.textContent = `${option2.kind === "passive" ? "Passive" : "Weapon"} \u2022 ${level}/${option2.max}`;
      const recipes = evolutionDefs.filter(
        (entry2) => option2.kind === "passive" ? entry2.passiveId === option2.id && (player.upgrades[entry2.weaponId] || unlocked(getEvolutionParts(entry2).weapon.gate)) : entry2.weaponId === option2.id
      );
      for (const recipe of recipes) {
        const { weapon, passive } = getEvolutionParts(recipe);
        const partner = option2.kind === "passive" ? weapon : passive;
        meta.textContent += ` \u2022 Pairs with ${partner.name} ${getUpgradeLevel(partner.id)}/${partner.max}`;
        if (level + 1 === option2.max && getUpgradeLevel(partner.id) >= partner.max) {
          meta.textContent += ` \u2022 Unlocks ${recipe.name} next level`;
        }
      }
      btn.append(itemIcon(option2.id), name, description, meta);
      btn.addEventListener("click", () => {
        applyUpgrade(option2);
        finishLevel();
      }, { once: true });
      choicesEl.appendChild(btn);
    }
  }

  // src/systems/progression/metaProgression.js
  var SAVE_VERSION = 3;
  var SAVE_KEY = "waveSurvivors.save.v1";
  var META_RANK_CAP = 5;
  var META_COST_GROWTH = 1.6;
  var metaNodes = [
    {
      id: "max_hp",
      label: "Vitality",
      baseCost: 3,
      perRank: 0.06,
      shortLabel: "HP",
      key: "maxHp"
    },
    {
      id: "move_speed",
      label: "Mobility",
      baseCost: 3,
      perRank: 0.03,
      shortLabel: "SPD",
      key: "moveSpeed"
    },
    {
      id: "damage",
      label: "Power",
      baseCost: 4,
      perRank: 0.05,
      shortLabel: "DMG",
      key: "damage"
    },
    {
      id: "fire_rate",
      label: "Tempo",
      baseCost: 4,
      perRank: 0.04,
      shortLabel: "ROF",
      key: "fireRate"
    },
    {
      id: "xp_gain",
      label: "Wisdom",
      baseCost: 3,
      perRank: 0.06,
      shortLabel: "XP",
      key: "xpGain"
    }
  ];
  function createDefaultMetaRanks() {
    return {
      max_hp: 0,
      move_speed: 0,
      damage: 0,
      fire_rate: 0,
      xp_gain: 0
    };
  }
  function createDefaultLifetime() {
    return {
      runs: 0,
      totalTime: 0,
      bestWave: 0,
      victories: 0,
      totalShardsEarned: 0
    };
  }
  function createDefaultSave() {
    return {
      version: SAVE_VERSION,
      shards: 0,
      book: [],
      metaRanks: createDefaultMetaRanks(),
      lifetime: createDefaultLifetime()
    };
  }
  function toInt(value, fallback = 0) {
    return Number.isFinite(value) ? Math.floor(value) : fallback;
  }
  function clampInt(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }
  function sanitizeMetaRanks(raw) {
    const next = createDefaultMetaRanks();
    if (!raw || typeof raw !== "object") return next;
    for (const node of metaNodes) {
      const rank = toInt(raw[node.id], 0);
      next[node.id] = clampInt(rank, 0, META_RANK_CAP);
    }
    return next;
  }
  function sanitizeLifetime(raw) {
    const next = createDefaultLifetime();
    if (!raw || typeof raw !== "object") return next;
    next.runs = Math.max(0, toInt(raw.runs, 0));
    next.totalTime = Math.max(0, toInt(raw.totalTime, 0));
    next.bestWave = Math.max(0, toInt(raw.bestWave, 0));
    next.victories = Math.max(0, toInt(raw.victories, 0));
    next.totalShardsEarned = Math.max(0, toInt(raw.totalShardsEarned, 0));
    return next;
  }
  function toCanonicalSave(raw) {
    const defaults = createDefaultSave();
    if (!raw || typeof raw !== "object") return defaults;
    const shards = Math.max(0, toInt(raw.shards, defaults.shards));
    const metaRanks = sanitizeMetaRanks(raw.metaRanks);
    const lifetime = sanitizeLifetime(raw.lifetime);
    const book = new Set(Array.isArray(raw.book) ? raw.book.filter((key) => typeof key === "string" && /^[a-z0-9_-]{1,48}$/.test(key)).slice(0, 300) : []);
    if (lifetime.victories) book.add("clear");
    return {
      version: SAVE_VERSION,
      shards,
      book: [...book],
      metaRanks,
      lifetime
    };
  }
  function readStorage() {
    try {
      return localStorage.getItem(SAVE_KEY);
    } catch {
      return null;
    }
  }
  function saveProgress(saveData2) {
    const canonical = toCanonicalSave(saveData2);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(canonical));
    } catch {
    }
    return canonical;
  }
  function loadSave() {
    const raw = readStorage();
    if (!raw) return createDefaultSave();
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const defaults = createDefaultSave();
      saveProgress(defaults);
      return defaults;
    }
    const canonical = toCanonicalSave(parsed);
    const parsedVersion = toInt(parsed?.version, -1);
    const needsRewrite = parsedVersion !== SAVE_VERSION || raw !== JSON.stringify(canonical);
    if (needsRewrite) {
      saveProgress(canonical);
    }
    return canonical;
  }
  function resetSaveProgress() {
    return saveProgress(createDefaultSave());
  }
  function getMetaRank(saveData2, nodeId) {
    const rank = toInt(saveData2?.metaRanks?.[nodeId], 0);
    return clampInt(rank, 0, META_RANK_CAP);
  }
  function getNextMetaCost(node, currentRank) {
    if (currentRank >= META_RANK_CAP) return 0;
    return Math.ceil(node.baseCost * Math.pow(META_COST_GROWTH, currentRank));
  }
  function canPurchaseMetaRank(saveData2, nodeId) {
    const node = metaNodes.find((entry2) => entry2.id === nodeId);
    if (!node) return false;
    const rank = getMetaRank(saveData2, nodeId);
    if (rank >= META_RANK_CAP) return false;
    const cost = getNextMetaCost(node, rank);
    return (saveData2?.shards || 0) >= cost;
  }
  function purchaseMetaRank(saveData2, nodeId) {
    const node = metaNodes.find((entry2) => entry2.id === nodeId);
    if (!node) return false;
    const currentRank = getMetaRank(saveData2, nodeId);
    if (currentRank >= META_RANK_CAP) return false;
    const cost = getNextMetaCost(node, currentRank);
    if ((saveData2?.shards || 0) < cost) return false;
    saveData2.shards -= cost;
    saveData2.metaRanks[nodeId] = currentRank + 1;
    return true;
  }
  function calcNodeMultiplier(node, rank) {
    return Math.pow(1 + node.perRank, rank);
  }
  function getMetaMultipliers(metaRanks) {
    const ranks = sanitizeMetaRanks(metaRanks);
    return {
      maxHp: calcNodeMultiplier(metaNodes[0], ranks.max_hp),
      moveSpeed: calcNodeMultiplier(metaNodes[1], ranks.move_speed),
      damage: calcNodeMultiplier(metaNodes[2], ranks.damage),
      fireRate: calcNodeMultiplier(metaNodes[3], ranks.fire_rate),
      xpGain: calcNodeMultiplier(metaNodes[4], ranks.xp_gain)
    };
  }
  function formatPercent(multiplier) {
    const pct = (multiplier - 1) * 100;
    const rounded = Math.round(pct * 10) / 10;
    return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
  }
  function buildMetaBonusText(metaRanks) {
    const mult = getMetaMultipliers(metaRanks);
    return `Perm: HP +${formatPercent(mult.maxHp)}% SPD +${formatPercent(mult.moveSpeed)}% DMG +${formatPercent(mult.damage)}% ROF +${formatPercent(mult.fireRate)}% XP +${formatPercent(mult.xpGain)}%`;
  }
  function describeMetaNode(node, rank) {
    const nextRank = Math.min(META_RANK_CAP, rank + 1);
    const bonus = (Math.pow(1 + node.perRank, nextRank) - 1) * 100;
    const rounded = Math.round(bonus * 10) / 10;
    const value = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
    return `Rank ${nextRank}/${META_RANK_CAP}: ${node.shortLabel} +${value}%`;
  }
  function applyMetaBonuses(metaRanks) {
    const mult = getMetaMultipliers(metaRanks);
    player.meta = mult;
    refreshStats(player);
    player.hp = player.maxHp;
    return mult;
  }
  function computeShardReward(elapsedSeconds, wave, victory = false, bonusShards = 0) {
    const safeElapsed = Math.max(0, elapsedSeconds);
    const safeWave = Math.max(1, wave);
    const earned = Math.floor(safeElapsed / 25) + Math.max(0, safeWave - 1) * 2;
    return Math.max(3, earned + (victory ? 20 : 0) + Math.max(0, bonusShards));
  }
  function awardRunShards(saveData2, elapsedSeconds, wave, victory = false, bonusShards = 0, reward = 1) {
    const earned = Math.round(computeShardReward(elapsedSeconds, wave, victory, bonusShards) * reward);
    saveData2.shards += earned;
    saveData2.lifetime.runs += 1;
    saveData2.lifetime.totalTime += Math.max(0, Math.floor(elapsedSeconds));
    saveData2.lifetime.bestWave = Math.max(saveData2.lifetime.bestWave, Math.max(1, wave));
    if (victory) saveData2.lifetime.victories += 1;
    saveData2.lifetime.totalShardsEarned += earned;
    return earned;
  }

  // src/systems/world/quadtree.js
  function circleIntersectsBounds(x, y, radius, bounds) {
    const closestX = Math.max(bounds.x, Math.min(x, bounds.x + bounds.width));
    const closestY = Math.max(bounds.y, Math.min(y, bounds.y + bounds.height));
    const dx = x - closestX;
    const dy = y - closestY;
    return dx * dx + dy * dy <= radius * radius;
  }
  function containsPoint(bounds, point) {
    return point.x >= bounds.x && point.x <= bounds.x + bounds.width && point.y >= bounds.y && point.y <= bounds.y + bounds.height;
  }
  function createNode(bounds, depth, capacity, maxDepth) {
    return {
      bounds,
      depth,
      capacity,
      maxDepth,
      points: [],
      children: null
    };
  }
  function subdivide(node) {
    const { x, y, width, height } = node.bounds;
    const halfW = width / 2;
    const halfH = height / 2;
    const depth = node.depth + 1;
    node.children = [
      createNode({ x, y, width: halfW, height: halfH }, depth, node.capacity, node.maxDepth),
      createNode(
        { x: x + halfW, y, width: halfW, height: halfH },
        depth,
        node.capacity,
        node.maxDepth
      ),
      createNode(
        { x, y: y + halfH, width: halfW, height: halfH },
        depth,
        node.capacity,
        node.maxDepth
      ),
      createNode(
        { x: x + halfW, y: y + halfH, width: halfW, height: halfH },
        depth,
        node.capacity,
        node.maxDepth
      )
    ];
  }
  function childForPoint(node, point) {
    if (!node.children) return null;
    const midX = node.bounds.x + node.bounds.width / 2;
    const midY = node.bounds.y + node.bounds.height / 2;
    const right = point.x >= midX;
    const bottom = point.y >= midY;
    const index = (bottom ? 2 : 0) + (right ? 1 : 0);
    return node.children[index];
  }
  function insertIntoNode(node, point) {
    if (!containsPoint(node.bounds, point)) return false;
    if (node.children) {
      return insertIntoNode(childForPoint(node, point), point);
    }
    if (node.points.length < node.capacity || node.depth >= node.maxDepth) {
      node.points.push(point);
      return true;
    }
    subdivide(node);
    const existingPoints = node.points;
    node.points = [];
    for (const existing of existingPoints) {
      insertIntoNode(childForPoint(node, existing), existing);
    }
    return insertIntoNode(childForPoint(node, point), point);
  }
  function queryNode(node, x, y, radius, results) {
    if (!circleIntersectsBounds(x, y, radius, node.bounds)) return;
    if (node.children) {
      for (const child of node.children) {
        queryNode(child, x, y, radius, results);
      }
      return;
    }
    const radiusSq = radius * radius;
    for (const point of node.points) {
      const dx = point.x - x;
      const dy = point.y - y;
      if (dx * dx + dy * dy <= radiusSq) {
        results.push(point);
      }
    }
  }
  function createQuadtree(bounds, capacity = 8, maxDepth = 8) {
    let root = createNode(bounds, 0, capacity, maxDepth);
    return {
      clear() {
        root = createNode(bounds, 0, capacity, maxDepth);
      },
      insert(point) {
        return insertIntoNode(root, point);
      },
      queryCircle(x, y, radius, results) {
        queryNode(root, x, y, radius, results);
        return results;
      }
    };
  }

  // src/systems/combat/projectiles.js
  var enemyHitQuadtree = createQuadtree({
    x: 0,
    y: 0,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT
  });
  var bulletHitCandidates = [];
  function fireProjectiles(dt, weapon, timer, type, radial = false) {
    timers[timer] -= dt;
    if (timers[timer] > 0) return;
    const target = radial ? null : nearestEnemy();
    if (!radial && !target) return;
    const angle = radial ? Math.random() * Math.PI * 2 : Math.atan2(target.y - player.y, target.x - player.x);
    const spread = radial ? Math.PI * 2 / weapon.amount : weapon.spread;
    const start = radial ? angle : angle - (weapon.amount - 1) * spread / 2;
    for (let i = 0; i < weapon.amount; i += 1) {
      const direction = start + i * spread;
      entities.bullets.push({
        explosive: player.character.id === "pip" && ++state.run.shots % 5 === 0,
        x: player.x,
        y: player.y,
        aim: direction,
        distance: 0,
        vx: Math.cos(direction) * weapon.speed,
        vy: Math.sin(direction) * weapon.speed,
        r: weapon.size,
        life: weapon.duration,
        type,
        weapon,
        pierce: weapon.pierce,
        hitTargets: []
      });
    }
    playSound(weapon.id);
    timers[timer] = weapon.cooldown;
  }
  function updateBullets(dt) {
    enemyHitQuadtree.clear();
    let maxEnemyRadius = 0;
    for (const enemy of entities.enemies) {
      if (enemy.hp <= 0) continue;
      enemyHitQuadtree.insert(enemy);
      maxEnemyRadius = Math.max(maxEnemyRadius, enemy.r);
    }
    for (let i = entities.bullets.length - 1; i >= 0; i -= 1) {
      const bullet = entities.bullets[i];
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      bullet.distance += bullet.weapon.speed * dt;
      let spent = false;
      bulletHitCandidates.length = 0;
      enemyHitQuadtree.queryCircle(
        bullet.x,
        bullet.y,
        bullet.r + maxEnemyRadius,
        bulletHitCandidates
      );
      for (const enemy of bulletHitCandidates) {
        if (enemy.hp <= 0) continue;
        if (bullet.hitTargets?.includes(enemy)) continue;
        const dx = enemy.x - bullet.x;
        const dy = enemy.y - bullet.y;
        if (Math.hypot(dx, dy) < enemy.r + bullet.r) {
          hit(bullet.weapon, enemy, bullet);
          if (bullet.explosive) {
            burst(enemy, 50 + skillTier() * 10, bullet.weapon.damage * (0.5 + skillTier() * 0.25), "Pip \u2022 Kindling", "inferno");
            bullet.explosive = false;
          }
          if (bullet.type === "starfall" && bullet.weapon.evolution) {
            burst(enemy, 48, bullet.weapon.damage * 0.6, bullet.weapon.name, "star");
          }
          if (bullet.weapon.slow) {
            enemy.shockTimer = Math.max(enemy.shockTimer, bullet.weapon.slow);
          }
          if (bullet.hitTargets) bullet.hitTargets.push(enemy);
          bullet.pierce = Math.max(0, (bullet.pierce || 1) - 1);
          spent = bullet.pierce <= 0;
          break;
        }
      }
      if (spent || bullet.life <= 0 || bullet.x < -30 || bullet.x > WORLD_WIDTH + 30 || bullet.y < -30 || bullet.y > WORLD_HEIGHT + 30) {
        shedStream(bullet);
        entities.bullets.splice(i, 1);
      }
    }
  }

  // src/systems/combat/orbitals.js
  function updateOrbit(weapon, angle, cache, dt) {
    cache.length = 0;
    if (!weapon) return angle;
    angle += weapon.speed * dt;
    const step = Math.PI * 2 / weapon.amount;
    for (let i = 0; i < weapon.amount; i++) {
      cache.push({
        x: player.x + Math.cos(angle + step * i) * weapon.radius,
        y: player.y + Math.sin(angle + step * i) * weapon.radius
      });
    }
    return angle;
  }
  function updateOrbitCaches(dt) {
    player.bladeAngle = updateOrbit(player.weapons.blades, player.bladeAngle, orbitCache.blades, dt);
    player.orbAngle = updateOrbit(player.weapons.solar, player.orbAngle, orbitCache.solars, dt);
  }

  // src/systems/world/enemies.js
  var enemyQuadtree = createQuadtree({
    x: 0,
    y: 0,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT
  });
  var nearbyEnemies = [];
  var HEX_MIN_RANGE = 170;
  var HEX_MAX_RANGE = 250;
  function finiteOr(value, fallback = 0) {
    return Number.isFinite(value) ? value : fallback;
  }
  function setLockedDirection(enemy, dx, dy, dist) {
    if (dist > 1e-3) {
      enemy.chargeX = dx / dist;
      enemy.chargeY = dy / dist;
      return;
    }
    const velocityLength = Math.hypot(enemy.vx, enemy.vy);
    enemy.chargeX = velocityLength > 1e-3 ? enemy.vx / velocityLength : 1;
    enemy.chargeY = velocityLength > 1e-3 ? enemy.vy / velocityLength : 0;
  }
  function sanitizeEnemyState(enemy) {
    enemy.vx = finiteOr(enemy.vx);
    enemy.vy = finiteOr(enemy.vy);
    enemy.knockX = finiteOr(enemy.knockX);
    enemy.knockY = finiteOr(enemy.knockY);
    enemy.shockTimer = Math.max(0, finiteOr(enemy.shockTimer));
    enemy.bladeHitTimer = finiteOr(enemy.bladeHitTimer);
    enemy.orbHitTimer = finiteOr(enemy.orbHitTimer);
    enemy.elitePulse = finiteOr(enemy.elitePulse);
    enemy.bossPulse = finiteOr(enemy.bossPulse);
    enemy.behaviorAge = Math.max(0, finiteOr(enemy.behaviorAge));
    enemy.behaviorPhase = typeof enemy.behaviorPhase === "string" ? enemy.behaviorPhase : "seek";
    enemy.phaseTimer = Math.max(0, finiteOr(enemy.phaseTimer));
    enemy.abilityCooldown = Math.max(0, finiteOr(enemy.abilityCooldown));
    enemy.chargeX = finiteOr(enemy.chargeX);
    enemy.chargeY = finiteOr(enemy.chargeY);
    enemy.chargeHit = Boolean(enemy.chargeHit);
    enemy.strafeDirection = enemy.strafeDirection === -1 ? -1 : 1;
  }
  function beginLockedAttack(enemy, phase, duration, dx, dy, dist) {
    setLockedDirection(enemy, dx, dy, dist);
    enemy.behaviorPhase = phase;
    enemy.phaseTimer = duration;
    enemy.chargeHit = false;
  }
  function ashBatMovement(enemy, dx, dy, dist, speed, slow, sepVX, sepVY, dt) {
    enemy.behaviorAge += dt;
    if (!["seek", "windup", "swoop"].includes(enemy.behaviorPhase)) {
      enemy.behaviorPhase = "seek";
    }
    if (enemy.behaviorPhase === "seek") {
      enemy.abilityCooldown -= dt;
      if (enemy.abilityCooldown <= 0) {
        beginLockedAttack(enemy, "windup", BAT_WINDUP_TIME, dx, dy, dist);
      }
    } else {
      enemy.phaseTimer -= dt;
      if (enemy.phaseTimer <= 0) {
        if (enemy.behaviorPhase === "windup") {
          enemy.behaviorPhase = "swoop";
          enemy.phaseTimer = BAT_SWOOP_TIME;
        } else {
          enemy.behaviorPhase = "seek";
          enemy.phaseTimer = 0;
          enemy.abilityCooldown = 1.35 + Math.random() * 0.65;
        }
      }
    }
    if (enemy.behaviorPhase === "swoop") {
      return {
        direct: true,
        vx: enemy.chargeX * speed * 2.5 * slow,
        vy: enemy.chargeY * speed * 2.5 * slow
      };
    }
    if (enemy.behaviorPhase === "windup") {
      return {
        steer: 10,
        vx: -enemy.chargeX * speed * 0.18 * slow + sepVX * 0.3,
        vy: -enemy.chargeY * speed * 0.18 * slow + sepVY * 0.3
      };
    }
    const towardX = dx / dist;
    const towardY = dy / dist;
    const weave = Math.sin(enemy.behaviorAge * 7.5) * speed * 0.55 * slow;
    return {
      steer: 7,
      vx: towardX * speed * slow - towardY * weave + sepVX,
      vy: towardY * speed * slow + towardX * weave + sepVY
    };
  }
  function emitBeetleWindup(enemy) {
    if (entities.particles.length >= 600) return;
    for (let p = 0; p < 2; p += 1) {
      const angle = Math.random() * Math.PI * 2;
      entities.particles.push({
        x: enemy.x + Math.cos(angle) * enemy.r,
        y: enemy.y + Math.sin(angle) * enemy.r,
        vx: Math.cos(angle) * 28,
        vy: Math.sin(angle) * 28,
        r: 2 + Math.random() * 1.5,
        life: 0.35,
        color: "spark"
      });
    }
  }
  function ironbackMovement(enemy, dx, dy, dist, speed, slow, sepVX, sepVY, dt) {
    enemy.behaviorAge += dt;
    enemy.telegraphTimer = finiteOr(enemy.telegraphTimer);
    if (!["seek", "windup", "charge"].includes(enemy.behaviorPhase)) {
      enemy.behaviorPhase = "seek";
    }
    if (enemy.behaviorPhase === "seek") {
      enemy.abilityCooldown -= dt;
      if (enemy.abilityCooldown <= 0) {
        beginLockedAttack(enemy, "windup", BEETLE_WINDUP_TIME, dx, dy, dist);
        enemy.telegraphTimer = 0;
      }
    } else {
      enemy.phaseTimer -= dt;
      if (enemy.behaviorPhase === "windup") {
        enemy.telegraphTimer -= dt;
        if (enemy.telegraphTimer <= 0) {
          emitBeetleWindup(enemy);
          enemy.telegraphTimer = 0.12;
        }
      }
      if (enemy.phaseTimer <= 0) {
        if (enemy.behaviorPhase === "windup") {
          enemy.behaviorPhase = "charge";
          enemy.phaseTimer = BEETLE_CHARGE_TIME;
          enemy.chargeHit = false;
        } else {
          enemy.behaviorPhase = "seek";
          enemy.phaseTimer = 0;
          enemy.abilityCooldown = 2.15 + Math.random() * 0.7;
        }
      }
    }
    if (enemy.behaviorPhase === "charge") {
      return {
        direct: true,
        vx: enemy.chargeX * speed * 3.6 * slow,
        vy: enemy.chargeY * speed * 3.6 * slow
      };
    }
    if (enemy.behaviorPhase === "windup") {
      return {
        steer: 12,
        vx: sepVX * 0.2,
        vy: sepVY * 0.2
      };
    }
    return {
      steer: 5,
      vx: dx / dist * speed * 0.58 * slow + sepVX,
      vy: dy / dist * speed * 0.58 * slow + sepVY
    };
  }
  function fireHexBolt(enemy, dx, dy, dist) {
    const projectileSpeed = 210;
    const spawned = spawnEnemyProjectile({
      x: enemy.x,
      y: enemy.y,
      vx: dx / dist * projectileSpeed,
      vy: dy / dist * projectileSpeed,
      r: 5,
      damage: Math.max(5, finiteOr(enemy.projectileDamage, enemy.damage * 0.55)),
      life: 3.2,
      type: "hex_bolt",
      color: "#b86cff"
    });
    enemy.abilityCooldown = spawned ? 1.85 + Math.random() * 0.3 : 0.25;
    if (spawned) {
      enemy.phaseTimer = 0.16;
      enemyBurst(enemy, "violet", 26);
    }
  }
  function hexAcolyteMovement(enemy, dx, dy, dist, speed, slow, sepVX, sepVY, dt) {
    enemy.behaviorAge += dt;
    enemy.behaviorPhase = "kite";
    enemy.strafeTimer = finiteOr(enemy.strafeTimer, 1.4) - dt;
    if (enemy.strafeTimer <= 0) {
      enemy.strafeDirection *= -1;
      enemy.strafeTimer = 1.35 + Math.random() * 1.1;
    }
    enemy.abilityCooldown -= dt;
    enemy.phaseTimer = Math.max(0, enemy.phaseTimer - dt);
    if (enemy.abilityCooldown <= 0 && dist <= HEX_CAST_RANGE) {
      fireHexBolt(enemy, dx, dy, dist);
    }
    const towardX = dx / dist;
    const towardY = dy / dist;
    let radial = (dist - 210) / 40 * speed * 0.38;
    if (dist < HEX_MIN_RANGE) radial = -speed * 0.92;
    else if (dist > HEX_MAX_RANGE) radial = speed * 0.82;
    const strafe = speed * 0.62 * enemy.strafeDirection;
    return {
      steer: 6,
      vx: (towardX * radial - towardY * strafe) * slow + sepVX,
      vy: (towardY * radial + towardX * strafe) * slow + sepVY
    };
  }
  function movementForEnemy(enemy, dx, dy, dist, sepX, sepY, slow, dt) {
    const speed = Math.max(0, finiteOr(enemy.speed));
    const sepVX = sepX * ENEMY_SEP_FORCE;
    const sepVY = sepY * ENEMY_SEP_FORCE;
    if (enemy.archetype === "ash_bat") {
      return ashBatMovement(enemy, dx, dy, dist, speed, slow, sepVX, sepVY, dt);
    }
    if (enemy.archetype === "ironback_beetle") {
      return ironbackMovement(enemy, dx, dy, dist, speed, slow, sepVX, sepVY, dt);
    }
    if (enemy.archetype === "hex_acolyte") {
      return hexAcolyteMovement(enemy, dx, dy, dist, speed, slow, sepVX, sepVY, dt);
    }
    return {
      steer: 6,
      vx: dx / dist * speed * slow + sepVX,
      vy: dy / dist * speed * slow + sepVY
    };
  }
  function applyContactDamage(enemy, dist, dt) {
    if (dist >= enemy.r + player.r) return;
    const isChargingBeetle = enemy.archetype === "ironback_beetle" && enemy.behaviorPhase === "charge";
    if (isChargingBeetle) {
      if (enemy.chargeHit) return;
      const burstDamage = Math.max(
        0,
        finiteOr(enemy.chargeDamage, finiteOr(enemy.damage) * 1.6)
      );
      contactSpark(enemy);
      hurtPlayer(burstDamage);
      enemy.chargeHit = true;
      if (enemy.affix === "leech") {
        const maxHp = finiteOr(enemy.maxHp, finiteOr(enemy.hp));
        enemy.hp = Math.min(
          maxHp,
          enemy.hp + burstDamage * ELITE_LEECH_HEAL_FACTOR
        );
      }
      return;
    }
    const contactDamage = Math.max(0, finiteOr(enemy.damage)) * dt;
    if (contactDamage > 0) contactSpark(enemy);
    hurtPlayer(contactDamage);
    if (enemy.affix === "leech") {
      const maxHp = finiteOr(enemy.maxHp, finiteOr(enemy.hp));
      enemy.hp = Math.min(
        maxHp,
        enemy.hp + contactDamage * ELITE_LEECH_HEAL_FACTOR
      );
    }
  }
  function updateEnemies(dt) {
    const { blades, solar } = player.weapons;
    const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    enemyQuadtree.clear();
    for (const enemy of entities.enemies) {
      enemyQuadtree.insert(enemy);
    }
    for (let i = entities.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = entities.enemies[i];
      sanitizeEnemyState(enemy);
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const dist = Math.hypot(dx, dy) || 1;
      let sepX = 0;
      let sepY = 0;
      nearbyEnemies.length = 0;
      enemyQuadtree.queryCircle(enemy.x, enemy.y, ENEMY_SEP_RADIUS, nearbyEnemies);
      for (const other of nearbyEnemies) {
        if (other === enemy) continue;
        if (other.hp <= 0) continue;
        const ox = enemy.x - other.x;
        const oy = enemy.y - other.y;
        const od = Math.hypot(ox, oy);
        if (od > 0 && od < ENEMY_SEP_RADIUS) {
          const push = (ENEMY_SEP_RADIUS - od) / ENEMY_SEP_RADIUS;
          sepX += ox / od * push;
          sepY += oy / od * push;
        }
      }
      if (enemy.shockTimer > 0) enemy.shockTimer = Math.max(0, enemy.shockTimer - step);
      if (enemy.bladeHitTimer > 0) enemy.bladeHitTimer -= step * (state.run.frenzy ? 2 : 1);
      if (enemy.orbHitTimer > 0) enemy.orbHitTimer -= step * (state.run.frenzy ? 2 : 1);
      if (enemy.isElite) enemy.elitePulse += step * 6;
      if (enemy.isBoss) enemy.bossPulse += step * 4;
      const slow = enemy.shockTimer > 0 ? 0.55 : 1;
      const frozen = state.run.stop > 0 || enemy.freeze > 0;
      if (enemy.freeze > 0 && !state.run.stop) enemy.freeze -= step;
      if (enemy.shatter && (enemy.freeze <= 0 || enemy.hp <= 0)) {
        enemy.shatter = false;
        burst(enemy, 70, 12 * skillTier(), "Eira \u2022 Shatter", "glacial");
      }
      let movement;
      if (frozen || enemy.hp <= 0) movement = { direct: true, vx: 0, vy: 0 };
      else if (enemy.isBoss) movement = guardianMovement(enemy, step, slow);
      else if (enemy.kind === "goblin") {
        if ((enemy.escapeTime -= step) <= 0) {
          entities.enemies.splice(i, 1);
          continue;
        }
        movement = { steer: 7, vx: -dx / dist * 115 + Math.sin(state.elapsed * 4) * 52, vy: -dy / dist * 115 };
      } else movement = movementForEnemy(enemy, dx, dy, dist, sepX, sepY, slow, step);
      if (movement.direct) {
        enemy.vx = movement.vx;
        enemy.vy = movement.vy;
      } else {
        const steer = finiteOr(movement.steer, 6);
        enemy.vx += (movement.vx - enemy.vx) * steer * step;
        enemy.vy += (movement.vy - enemy.vy) * steer * step;
      }
      const kx = enemy.knockX;
      const ky = enemy.knockY;
      enemy.knockX *= 0.85;
      enemy.knockY *= 0.85;
      if (!frozen) {
        enemy.x = Math.max(0, Math.min(WORLD_WIDTH, enemy.x + (enemy.vx + kx) * step));
        enemy.y = Math.max(0, Math.min(WORLD_HEIGHT, enemy.y + (enemy.vy + ky) * step));
      }
      enemy.flash = Math.max(0, (enemy.flash || 0) - step);
      if (enemy.archetype === "rat" || enemy.archetype === "ironback_beetle") {
        const distance4 = Math.hypot(enemy.vx, enemy.vy) * step;
        const stride = enemy.r * (enemy.isBoss || enemy.archetype === "ironback_beetle" ? 0.38 : 0.72);
        enemy.stridePhase = (enemy.stridePhase + distance4 / stride) % (enemy.isBoss ? 8 : 4);
      }
      if (enemy.bladeHitTimer <= 0) {
        for (const blade of orbitCache.blades) {
          const bx = blade.x - enemy.x;
          const by = blade.y - enemy.y;
          if (Math.hypot(bx, by) < enemy.r + blades.size) {
            hit(blades, enemy);
            enemy.bladeHitTimer = blades.cooldown;
            break;
          }
        }
      }
      if (enemy.orbHitTimer <= 0) {
        for (const orb of orbitCache.solars) {
          const ox = orb.x - enemy.x;
          const oy = orb.y - enemy.y;
          if (Math.hypot(ox, oy) < enemy.r + solar.size) {
            hit(solar, enemy);
            enemy.orbHitTimer = solar.cooldown;
            break;
          }
        }
      }
      if (!frozen && enemy.hp > 0 && enemy.kind !== "goblin" && !(enemy.dash > 0)) {
        applyContactDamage(enemy, Math.hypot(player.x - enemy.x, player.y - enemy.y), step);
      }
      if (enemy.hp <= 0) {
        entities.enemies.splice(i, 1);
        registerComboKill();
        defeatEnemy(enemy);
        onMonsterDeath(enemy);
        dropTreasure(enemy);
        state.kills += 1;
        const orbValue = enemy.isBoss ? BOSS_XP_REWARD : finiteOr(enemy.xpValue, enemy.tier === 2 ? 12 : 8) + (enemy.isElite ? ELITE_XP_BONUS : 0);
        addOrb(enemy.x, enemy.y, orbValue);
        if (enemy.isBoss) {
          state.bossesDefeated += 1;
          record(enemy.kind);
          const rarity = enemy.bossWave >= 20 ? "gold" : enemy.bossWave >= 10 ? "silver" : null;
          addRelicAt(
            enemy.x,
            enemy.y,
            rarity,
            "boss",
            Boolean(enemy.chestCanEvolve)
          );
        }
        if (enemy.affix === "volatile") {
          entities.pulses.push({
            x: enemy.x,
            y: enemy.y,
            r: 0,
            max: ELITE_VOLATILE_RADIUS,
            life: 0.28,
            maxLife: 0.28,
            type: "volatile"
          });
          const pdx = player.x - enemy.x;
          const pdy = player.y - enemy.y;
          const playerDist = Math.hypot(pdx, pdy);
          if (playerDist < ELITE_VOLATILE_RADIUS + player.r) {
            hurtPlayer(ELITE_VOLATILE_DAMAGE);
          }
          for (let p = 0; p < 10 && entities.particles.length < 700; p += 1) {
            entities.particles.push({
              x: enemy.x,
              y: enemy.y,
              vx: (Math.random() - 0.5) * 180,
              vy: (Math.random() - 0.5) * 180,
              r: 2 + Math.random() * 3,
              life: 0.35,
              color: "fire"
            });
          }
        }
        if (Math.random() < 0.1 * player.modifiers.luck) {
          entities.healthPacks.push({
            x: enemy.x,
            y: enemy.y,
            r: 10,
            wobble: Math.random() * Math.PI * 2
          });
        }
      }
    }
  }

  // src/systems/progression/chestRewards.js
  var chestRewardCounts = {
    bronze: 1,
    silver: 3,
    gold: 5
  };
  function takeRandom(items) {
    return shuffledCopy(items)[0] || null;
  }
  function getChestUpgradeCandidates() {
    return upgradeDefs.filter((option2) => {
      if ((player.upgrades[option2.id] || 0) <= 0) return false;
      if (option2.kind === "weapon" && isWeaponEvolved(option2.id)) return false;
      return canApplyUpgrade(option2);
    });
  }
  function finishRewardFlow() {
    if (state.pendingLevels > 0) {
      showLevelUp();
    } else if (state.pendingStatUps > 0) {
      openStatUpgradeFromQueue();
    } else {
      levelup.classList.add("hidden");
      state.paused = false;
    }
  }
  function showChestRewards(chest, rewards) {
    state.paused = true;
    levelup.classList.remove("hidden");
    levelup.querySelector(".title").textContent = `${chest.rarity || "bronze"} Boss Cache`;
    choicesEl.innerHTML = "";
    const button = document.createElement("button");
    button.className = "choice-btn chest-reward-btn";
    if (chest.source === "treasure") {
      levelup.querySelector(".title").textContent = "Golden Treasure";
      button.classList.add("golden-cache");
    }
    const heading = document.createElement("strong");
    heading.textContent = rewards.some((reward) => reward.type === "evolution") ? "Evolution Unleashed" : "Cache Opened";
    heading.prepend(itemIcon(chest.rarity));
    button.appendChild(heading);
    for (const reward of rewards) {
      const line = document.createElement("span");
      line.className = reward.type === "evolution" ? "evolution-reward" : "";
      line.textContent = `${reward.type === "evolution" ? "\u2605 " : ""}${reward.name} \u2014 ${reward.desc}`;
      line.prepend(itemIcon(reward.id));
      button.appendChild(line);
    }
    const prompt = document.createElement("span");
    prompt.className = "claim-prompt";
    prompt.textContent = "Continue";
    button.appendChild(prompt);
    button.addEventListener("click", finishRewardFlow, { once: true });
    choicesEl.appendChild(button);
  }
  function openBossChest(chest) {
    const rarity = chest.rarity || "bronze";
    let remainingRewards = chestRewardCounts[rarity] || chestRewardCounts.bronze;
    const rewards = [];
    if (chest.canEvolve) {
      const recipe = takeRandom(getEligibleEvolutions());
      if (recipe && activateEvolution(recipe)) {
        rewards.push({
          type: "evolution",
          id: recipe.id,
          name: recipe.name,
          desc: recipe.desc
        });
        remainingRewards -= 1;
      }
    }
    while (remainingRewards > 0) {
      const option2 = takeRandom(getChestUpgradeCandidates());
      if (!option2) break;
      const before = player.upgrades[option2.id] || 0;
      applyUpgrade(option2);
      const after = player.upgrades[option2.id] || before;
      rewards.push({
        type: option2.kind || "weapon",
        id: option2.id,
        name: option2.name,
        desc: `Level ${before} \u2192 ${after}`
      });
      remainingRewards -= 1;
    }
    if (remainingRewards > 0) {
      state.bonusShards += remainingRewards;
      rewards.push({
        type: "currency",
        id: "shards",
        name: "Arcane Dust",
        desc: `+${remainingRewards} end-run shard${remainingRewards === 1 ? "" : "s"}`
      });
      remainingRewards = 0;
    }
    if (rewards.length === 0) return false;
    showChestRewards({ ...chest, rarity }, rewards);
    return true;
  }

  // src/systems/world/pickups.js
  function updateRelicSpawner(dt) {
    timers.relic -= dt;
    if (timers.relic <= 0 && entities.relics.length < 2) {
      addRelic();
      timers.relic = RELIC_SPAWN_INTERVAL;
    }
  }
  function updateRelicCollisions(dt) {
    for (let i = entities.relics.length - 1; i >= 0; i -= 1) {
      const relic2 = entities.relics[i];
      relic2.wobble += dt * 4;
      const dist = distance(player.x, player.y, relic2.x, relic2.y);
      if (dist < player.r + relic2.r) {
        entities.relics.splice(i, 1);
        if (relic2.source === "treasure") {
          record("alchemy");
          state.bonusShards += 2;
          playSound("bell", 0.45);
          if (openBossChest(relic2)) return;
        }
        if (relic2.source === "boss" && openBossChest(relic2)) return;
        state.pendingStatUps += 1;
        state.pendingRelicRarities.push(relic2.rarity || "bronze");
        if (!state.paused) {
          openStatUpgradeFromQueue();
          return;
        }
      }
    }
  }
  function updateStageItemCollisions(dt) {
    for (let i = entities.stageItems.length - 1; i >= 0; i -= 1) {
      const item = entities.stageItems[i];
      item.wobble += dt * 3;
      const dist = distance(player.x, player.y, item.x, item.y);
      if (dist >= player.r + item.r) continue;
      entities.stageItems.splice(i, 1);
      const option2 = upgradeDefs.find((entry2) => entry2.id === item.upgradeId);
      const currentLevel = option2 ? getUpgradeLevel(option2.id) : 0;
      if (option2 && currentLevel < option2.max) {
        applyUpgrade(option2);
        const nextLevel = getUpgradeLevel(option2.id);
        state.noticeText = `Stage relic: ${item.name} level ${nextLevel}`;
      } else {
        gainXp(25);
        state.noticeText = `${item.name} converted to 25 XP`;
      }
      state.stageItemsCollected += 1;
      state.noticeExpiresAt = state.elapsed + 3;
    }
  }
  function updateHealthPackCollisions(dt) {
    for (let i = entities.healthPacks.length - 1; i >= 0; i -= 1) {
      const pack = entities.healthPacks[i];
      pack.wobble += dt * 5;
      const dist = distance(player.x, player.y, pack.x, pack.y);
      if (dist < player.r + pack.r) {
        entities.healthPacks.splice(i, 1);
        player.hp = Math.min(player.maxHp, player.hp + 25);
      }
    }
  }
  function updateXpOrbs(dt) {
    for (let i = entities.orbs.length - 1; i >= 0; i -= 1) {
      const orb = entities.orbs[i];
      orb.drift += dt * 2;
      orb.bob = Math.sin(orb.drift) * 10;
      orb.y = orb.baseY + orb.bob;
      const dx = player.x - orb.x;
      const dy = player.y - orb.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < player.pickupRadius + orb.r) {
        playSound("xp", 0.16);
        gainXp(orb.value);
        entities.orbs.splice(i, 1);
      } else if (getUpgradeLevel("magnet") > 0 && dist < player.pickupRadius * 3) {
        const pull = (1 - dist / (player.pickupRadius * 3)) * 160;
        orb.x += dx / dist * pull * dt;
        orb.baseY += dy / dist * pull * dt;
        orb.y = orb.baseY + orb.bob;
      }
    }
  }

  // src/systems/world/effects.js
  function updateParticles(dt) {
    for (let i = entities.particles.length - 1; i >= 0; i -= 1) {
      const p = entities.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r *= 0.96;
      if (p.life <= 0 || p.r < 0.4) entities.particles.splice(i, 1);
    }
  }
  function updatePulseEffects(dt) {
    for (let i = entities.pulses.length - 1; i >= 0; i -= 1) {
      const pulse = entities.pulses[i];
      pulse.life -= dt;
      const t = 1 - pulse.life / pulse.maxLife;
      pulse.r = pulse.max * Math.min(1, t);
      if (pulse.life <= 0) entities.pulses.splice(i, 1);
    }
  }
  function updateChainArcs(dt) {
    for (let i = entities.chainArcs.length - 1; i >= 0; i -= 1) {
      const arc = entities.chainArcs[i];
      arc.life -= dt;
      if (arc.life <= 0) entities.chainArcs.splice(i, 1);
    }
  }
  function detonateMine(mine) {
    detonation(mine.weapon, mine);
    playSound("boom");
    if (mine.weapon.evolution) entities.trails.push({
      x: mine.x,
      y: mine.y,
      r: mine.radius,
      dps: mine.weapon.damage * 0.45,
      source: mine.weapon,
      name: mine.weapon.name,
      life: 2,
      maxLife: 2
    });
    entities.pulses.push({
      x: mine.x,
      y: mine.y,
      r: 0,
      max: mine.radius,
      life: 0.28,
      maxLife: 0.28,
      type: "mine"
    });
    for (const enemy of entities.enemies) {
      const dx = enemy.x - mine.x;
      const dy = enemy.y - mine.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > mine.radius + enemy.r) continue;
      hit(mine.weapon, enemy);
      const falloff = 1 - Math.min(1, dist / mine.radius);
      const knock = mine.weapon.knockback * (0.3 + falloff * 0.7);
      enemy.knockX += dx / dist * knock;
      enemy.knockY += dy / dist * knock;
      enemy.shockTimer = Math.max(enemy.shockTimer, 0.35);
    }
    for (let p = 0; p < 10; p += 1) {
      entities.particles.push({
        x: mine.x,
        y: mine.y,
        vx: (Math.random() - 0.5) * 170,
        vy: (Math.random() - 0.5) * 170,
        r: 2 + Math.random() * 2.6,
        life: 0.35,
        color: "fire"
      });
    }
  }
  function updateMines(dt) {
    for (let i = entities.mines.length - 1; i >= 0; i -= 1) {
      const mine = entities.mines[i];
      mine.life -= dt;
      if (mine.armTimer > 0) mine.armTimer -= dt;
      let triggered = false;
      if (mine.armTimer <= 0) {
        for (const enemy of entities.enemies) {
          const dx = enemy.x - mine.x;
          const dy = enemy.y - mine.y;
          if (Math.hypot(dx, dy) <= mine.triggerRadius + enemy.r) {
            triggered = true;
            break;
          }
        }
      }
      if (triggered) {
        detonateMine(mine);
        entities.mines.splice(i, 1);
        continue;
      }
      if (mine.life <= 0) entities.mines.splice(i, 1);
    }
  }
  function updateTrails(dt) {
    const trail = player.weapons.trail;
    if (trail && player.isMoving) {
      timers.trail -= dt * (state.run.frenzy ? 2 : 1);
      while (timers.trail <= 0) {
        while (entities.trails.length >= trail.maxActive) {
          entities.trails.splice(0, 1);
        }
        playSound("trail", 0.07);
        entities.trails.push({
          x: player.x,
          y: player.y,
          r: trail.size,
          dps: rollDamage(trail),
          source: trail,
          name: trail.name,
          life: trail.duration,
          maxLife: trail.duration
        });
        timers.trail += trail.cooldown;
      }
    }
    for (let i = entities.trails.length - 1; i >= 0; i -= 1) {
      const patch = entities.trails[i];
      patch.life -= dt;
      for (const enemy of entities.enemies) {
        const dx = enemy.x - patch.x;
        const dy = enemy.y - patch.y;
        if (Math.hypot(dx, dy) <= patch.r + enemy.r) {
          inflict(enemy, patch.dps * dt, patch.name, false, true, patch.source);
        }
      }
      if (patch.life <= 0) entities.trails.splice(i, 1);
    }
  }
  function updateVortexes(dt) {
    for (let i = entities.vortexes.length - 1; i >= 0; i -= 1) {
      const vortex = entities.vortexes[i];
      vortex.life -= dt;
      for (const enemy of entities.enemies) {
        const dx = vortex.x - enemy.x;
        const dy = vortex.y - enemy.y;
        const dist = Math.hypot(dx, dy);
        if (dist > vortex.r + enemy.r) continue;
        inflict(enemy, vortex.dps * dt, vortex.name, false, true, vortex.source);
        enemy.shockTimer = Math.max(enemy.shockTimer, 0.22);
        const safeDist = Math.max(8, dist);
        const pullFactor = 0.35 + (1 - Math.min(1, safeDist / vortex.r)) * 0.65;
        const pull = vortex.pull * pullFactor;
        enemy.knockX += dx / safeDist * pull;
        enemy.knockY += dy / safeDist * pull;
      }
      if (vortex.life <= 0) entities.vortexes.splice(i, 1);
    }
  }

  // src/systems/input/controls.js
  function setKeyState(key, isDown) {
    if (key === "ArrowUp" || key === "w") input.up = isDown;
    if (key === "ArrowDown" || key === "s") input.down = isDown;
    if (key === "ArrowLeft" || key === "a") input.left = isDown;
    if (key === "ArrowRight" || key === "d") input.right = isDown;
  }
  function updateMouseTarget(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cam = camera();
    input.mouseX = cam.x + (event.clientX - rect.left) * scaleX / zoomState.zoom;
    input.mouseY = cam.y + (event.clientY - rect.top) * scaleY / zoomState.zoom;
  }
  function bindInputHandlers() {
    window.addEventListener("keydown", (event) => {
      if (!state.paused) setKeyState(event.key, true);
    });
    window.addEventListener("keyup", (event) => {
      setKeyState(event.key, false);
    });
    canvas.addEventListener("mousedown", (event) => {
      if (!state.running || state.paused) return;
      input.mouseActive = true;
      updateMouseTarget(event);
    });
    window.addEventListener("mouseup", () => {
      input.mouseActive = false;
    });
    window.addEventListener("mousemove", (event) => {
      if (!input.mouseActive) return;
      updateMouseTarget(event);
    });
    canvas.addEventListener("pointerdown", (event) => {
      if (!state.running || state.paused) return;
      input.mouseActive = true;
      updateMouseTarget(event);
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!input.mouseActive) return;
      updateMouseTarget(event);
    });
    canvas.addEventListener("pointerup", (event) => {
      input.mouseActive = false;
      canvas.releasePointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointercancel", (event) => {
      input.mouseActive = false;
      canvas.releasePointerCapture(event.pointerId);
    });
  }

  // src/systems/render/world.js
  var landmarks = [
    ["brazier", 264, 62, 44],
    ["ivy", 280, 78, 36],
    ["arch", 65, 565, 58],
    ["ivy", 95, 583, 42],
    ["candles", 168, 171, 26],
    ["ivy", 459, 363, 56],
    ["candles", 486, 367, 30],
    ["arch", 1148, 425, 72],
    ["brazier", 804, 752, 48],
    ["ivy", 827, 768, 46]
  ];
  function drawLandmark(name, x, y, size, flip, phase) {
    const lit = name === "brazier" || name === "candles";
    ctx.globalAlpha = lit ? 0.85 : 0.7;
    const sheet = name === "brazier" ? sheets.brazier : null;
    const frame = Math.floor(phase) % 8;
    drawSprite(scenery[name], x, y, size, 0, flip, sheet, frame);
    if (!lit) return;
    const radius = size * 1.3;
    const flameY = y - size * 0.24;
    const glow2 = ctx.createRadialGradient(x, flameY, 0, x, flameY, radius);
    glow2.addColorStop(0, "#ffb739ac");
    glow2.addColorStop(0.4, "#ff7b2633");
    glow2.addColorStop(1, "#ff571000");
    ctx.globalAlpha = 0.8 + 0.12 * Math.sin(phase);
    ctx.fillStyle = glow2;
    ctx.fillRect(x - radius, flameY - radius, radius * 2, radius * 2);
  }
  function drawWorldBackground(cam) {
    const { viewWidth, viewHeight } = zoomState;
    ctx.fillStyle = "#11162a";
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    const map = maps[state.run.stage.id] || courtyard;
    if (map.naturalWidth) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(map, -cam.x, -cam.y, WORLD_WIDTH, WORLD_HEIGHT);
      ctx.imageSmoothingEnabled = true;
    }
    ctx.save();
    if (map !== courtyard) {
      ctx.fillStyle = "#070c2442";
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }
    for (const [name, dx, dy, size] of map === courtyard ? landmarks : []) {
      for (const signX of [-1, 1]) {
        const x = WORLD_WIDTH / 2 + signX * dx - cam.x;
        if (x < -size * 2 || x > viewWidth + size * 2) continue;
        for (const signY of [-1, 1]) {
          const y = WORLD_HEIGHT / 2 + signY * dy - cam.y;
          if (y < -size * 2 || y > viewHeight + size * 2) continue;
          const phase = state.elapsed * 11 + dx + dy + signX + 2 * signY;
          drawLandmark(name, x, y, size, signX > 0, phase);
        }
      }
    }
    for (let i = 0; i < 120; i++) {
      const phase = state.elapsed * 0.7 + i * 17;
      const x = i * 367 % WORLD_WIDTH + Math.sin(phase) * 9 - cam.x;
      const y = i * 613 % WORLD_HEIGHT + Math.cos(phase * 0.6) * 12 - cam.y;
      if (x < -4 || x > viewWidth + 4 || y < -4 || y > viewHeight + 4) continue;
      ctx.globalAlpha = 0.18 + 0.15 * Math.sin(phase * 2);
      drawSprite(state.run.stage.id === "ice" ? fx.gem : fx.star, x, y, 5);
    }
    ctx.restore();
  }

  // src/systems/render/effects.js
  function drawXpOrbs(cam) {
    for (const orb of entities.orbs) {
      const x = orb.x - cam.x;
      const y = orb.y - cam.y;
      const sprite = orb.isOverflow ? fx.overflow : fx.gem;
      if (!drawSprite(sprite, x, y, orb.r * 2.2)) disc(x, y, orb.r, "#58fbe1");
    }
  }
  function starRing(x, y, radius, count, rotation, size) {
    for (let i = 0; i < count; i++) {
      const angle = rotation + i * Math.PI * 2 / count;
      drawSprite(fx.star, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, size);
    }
  }
  function drawImpact(pulse, x, y, progress) {
    const ice = pulse.type === "glacial";
    const radius = pulse.r;
    if (!ice) drawSprite(fx.blast, x, y, radius * 1.7, progress);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3 + (ice ? 0.4 : progress);
      drawSprite(
        ice ? fx.glacial : fx.star,
        x + Math.cos(angle) * radius,
        y + Math.sin(angle) * radius,
        (ice ? 19 : 11) * (1 - progress),
        angle
      );
    }
  }
  function drawPulseRings(cam) {
    ctx.save();
    for (const pulse of entities.pulses) {
      const x = pulse.x - cam.x;
      const y = pulse.y - cam.y;
      const progress = pulse.r / pulse.max;
      const sprite = fx[pulse.type] || fx.blast;
      ctx.globalAlpha = Math.min(0.8, (1 - progress) * 2);
      if (pulse.type === "inferno" || pulse.type === "glacial") {
        drawImpact(pulse, x, y, progress);
        continue;
      }
      if (pulse.type === "evolution") {
        drawSprite(fx.sigil, x, y, 2 * pulse.r, -progress);
        starRing(x, y, 1.15 * pulse.r, 12, progress, 22 * (1 - progress));
        continue;
      }
      if (pulse.type === "aegis") {
        starRing(x, y, pulse.r * 0.74, 8, -progress, 13);
        ring(x, y, pulse.r * 0.8, "#6affe488", 2);
      }
      if (!drawSprite(sprite, x, y, pulse.r * 2.2, progress * 0.65)) {
        ring(x, y, pulse.r, "#d7ecff", 3);
      }
    }
    ctx.restore();
  }
  function drawTrailPatches(cam) {
    ctx.save();
    for (const patch of entities.trails) {
      const x = patch.x - cam.x;
      const y = patch.y - cam.y;
      ctx.globalAlpha = 0.78 * patch.life / patch.maxLife;
      if (!drawSprite(fx.lava, x, y, patch.r * 2, patch.x + patch.y)) {
        disc(x, y, patch.r, "#ff6827");
      }
    }
    ctx.restore();
  }
  function drawVortexRings(cam) {
    ctx.save();
    for (const vortex of entities.vortexes) {
      const life = vortex.life / vortex.maxLife;
      const x = vortex.x - cam.x;
      const y = vortex.y - cam.y;
      ctx.globalAlpha = Math.min(0.55, life * 3);
      drawSprite(fx[vortex.type], x, y, vortex.r * 2, (1 - life) * Math.PI * 2);
      if (vortex.type === "singularity") {
        const age = vortex.maxLife - vortex.life;
        for (let i = 0; i < 4; i++) {
          const inward = (age * 0.75 + i / 4) % 1;
          const radius = vortex.r * (1 - inward * 0.9);
          ctx.globalAlpha = Math.min(1, life * 4) * Math.sin(inward * Math.PI);
          starRing(x, y, radius, 5, age * 1.4 + inward * 3, 5 + 7 * inward);
        }
        ctx.globalAlpha = Math.min(0.65, life * 3);
        drawSprite(fx.sigil, x, y, vortex.r * 0.52, -age * 2);
      }
      ring(x, y, vortex.r, vortex.type === "singularity" ? "#f89bff" : "#73c5ff", 1.5);
    }
    ctx.restore();
  }
  function lightning(x, y, endX, endY, color, width) {
    const dx = endX - x;
    const dy = endY - y;
    const steps = Math.max(3, Math.ceil(Math.hypot(dx, dy) / 11));
    const phase = Math.floor(state.elapsed * 18);
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 1; i < steps; i++) {
      const offset = Math.sin(phase + i * 17) * 0.42 / steps;
      ctx.lineTo(x + dx * i / steps - dy * offset, y + dy * i / steps + dx * offset);
    }
    ctx.lineTo(endX, endY);
    if (width >= 3) {
      ctx.strokeStyle = color + "30";
      ctx.lineWidth = width * 3;
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.strokeStyle = "#f5ffff";
    ctx.lineWidth = width * 0.35;
    ctx.stroke();
  }
  function drawChainArcLines(cam) {
    ctx.save();
    for (const arc of entities.chainArcs) {
      ctx.globalAlpha = Math.min(1, arc.life / 0.2);
      const evolved = arc.type === "tempest";
      if (evolved) {
        const dx = arc.x2 - arc.x1;
        const dy = arc.y2 - arc.y1;
        const x = arc.x1 - cam.x + dx * 0.5;
        const y = arc.y1 - cam.y + dy * 0.5;
        for (const side of [-1, 1]) {
          lightning(
            x,
            y,
            x + dx * 0.21 - side * dy * 0.14,
            y + dy * 0.21 + side * dx * 0.14,
            "#ff8c25",
            1.6
          );
        }
      }
      lightning(
        arc.x1 - cam.x,
        arc.y1 - cam.y,
        arc.x2 - cam.x,
        arc.y2 - cam.y,
        evolved ? "#ffb22c" : "#37afff",
        evolved ? 4 : 3
      );
      const flare = evolved ? 42 + 12 * Math.sin(arc.life * 10) : 14;
      drawSprite(evolved ? fx.tempest : fx.star, arc.x2 - cam.x, arc.y2 - cam.y, flare);
    }
    ctx.restore();
  }
  var particleSprites = { blood: fx.blood, spark: fx.star, ice: fx.gem, fire: fx.star };
  function drawParticles(cam) {
    ctx.save();
    for (const p of entities.particles) {
      const blood = p.color === "blood";
      ctx.globalAlpha = Math.min(1, p.life / (blood ? 0.55 : 0.35));
      drawSprite(particleSprites[p.color], p.x - cam.x, p.y - cam.y, p.r * (blood ? 3 : 2));
    }
    ctx.restore();
  }
  function drawShockLinks(cam) {
    const shocked = entities.enemies.filter((enemy) => enemy.shockTimer > 0).slice(0, 64);
    if (shocked.length <= 1) return;
    const pulse = 0.35 + 0.35 * Math.sin(state.elapsed * 8);
    ctx.save();
    ctx.globalAlpha = pulse;
    const linkCount = Math.min(48, shocked.length - 1);
    for (let i = 0; i < linkCount; i += 1) {
      const source = shocked[i];
      let nearest = null;
      let nearestDistance = 180;
      for (let j = i + 1; j < shocked.length; j += 1) {
        const target = shocked[j];
        const distance4 = Math.hypot(target.x - source.x, target.y - source.y);
        if (distance4 < nearestDistance) {
          nearest = target;
          nearestDistance = distance4;
        }
      }
      if (!nearest) continue;
      lightning(
        source.x - cam.x,
        source.y - cam.y,
        nearest.x - cam.x,
        nearest.y - cam.y,
        "#409cff",
        1.8
      );
    }
    ctx.restore();
  }

  // src/systems/render/minimap.js
  function drawMinimap() {
    const compact = ctx.canvas.width < 740 || ctx.canvas.height < 480;
    const width = compact ? 96 : 162;
    const height = width * WORLD_HEIGHT / WORLD_WIDTH;
    const scale = width / WORLD_WIDTH;
    const size = compact ? 12 : 17;
    ctx.save();
    ctx.translate(ctx.canvas.width - width - (compact ? 10 : 16), compact ? 10 : 16);
    ctx.fillStyle = "#0a1022";
    ctx.fillRect(-3, -3, width + 6, height + 6);
    const map = maps[state.run.stage.id] || courtyard;
    if (map.naturalWidth) ctx.drawImage(map, 0, 0, width, height);
    ctx.strokeStyle = "#b48b52";
    ctx.lineWidth = 1;
    ctx.strokeRect(-0.5, -0.5, width + 1, height + 1);
    for (const e of entities.enemies) {
      if (e.isBoss || e.kind === "goblin") disc(e.x * scale, e.y * scale, 3, e.isBoss ? "#ff586f" : "#f6cf43");
    }
    for (const relic2 of entities.relics) {
      const sprite = relic2.source === "boss" ? icons.crown : relicSprite;
      const x = relic2.x * scale;
      const y = relic2.y * scale;
      if (!drawSprite(sprite, x, y, size * 0.8)) disc(x, y, 3, "#ffd587");
    }
    for (const item of entities.stageItems) {
      const x = item.x * scale;
      const y = item.y * scale;
      if (!drawSprite(icons[item.upgradeId], x, y, size)) disc(x, y, 3, item.color);
    }
    disc(player.x * scale, player.y * scale, 5, "#090c18");
    disc(player.x * scale, player.y * scale, 3.5, "#50ffde");
    disc(player.x * scale, player.y * scale, 1.7, "#fff");
    ctx.restore();
  }

  // src/main.js
  setShowLevelUpHandler(showLevelUp);
  setShowLevelUpHandler2(showLevelUp);
  setOpenStatUpgradeFromQueueHandler(openStatUpgradeFromQueue);
  var saveData = loadSave();
  state.book = saveData.book;
  function persistCollection() {
    if (!state.bookDirty) return;
    saveData.book = state.book;
    saveData = saveProgress(saveData);
    state.bookDirty = false;
  }
  function refreshMetaBonusText() {
    state.metaBonusText = buildMetaBonusText(saveData.metaRanks);
  }
  function setMenuPanel(panel) {
    if (!menuPanels.title || !menuPanels.meta || !menuPanels.controls) return;
    heroSelect.form.classList.toggle("hidden", panel !== SCREEN_STATES.CHARACTERS);
    menuPanels.title.classList.toggle("hidden", panel !== SCREEN_STATES.TITLE);
    menuPanels.meta.classList.toggle("hidden", panel !== SCREEN_STATES.META);
    menuPanels.controls.classList.toggle("hidden", panel !== SCREEN_STATES.CONTROLS);
  }
  function setScreen(screen) {
    const prevScreen = state.screen;
    if (prevScreen === SCREEN_STATES.RUNNING && screen !== SCREEN_STATES.RUNNING) {
      state.menuCamX = player.x;
      state.menuCamY = player.y;
    }
    state.screen = screen;
    state.running = screen === SCREEN_STATES.RUNNING;
    document.getElementById("combat-strip").classList.toggle("hidden", !state.running);
    if (!state.running) {
      state.paused = false;
      input.mouseActive = false;
      levelup.classList.add("hidden");
    }
    const showMenuOverlay = screen === SCREEN_STATES.TITLE || screen === SCREEN_STATES.CHARACTERS || screen === SCREEN_STATES.META || screen === SCREEN_STATES.CONTROLS;
    if (menuOverlay) {
      menuOverlay.classList.toggle("hidden", !showMenuOverlay);
    }
    if (runSummary.overlay) {
      runSummary.overlay.classList.toggle("hidden", screen !== SCREEN_STATES.RUN_SUMMARY);
    }
    setMenuPanel(showMenuOverlay ? screen : null);
  }
  function renderMetaPanel() {
    if (!metaPanel.list || !metaPanel.shards) return;
    metaPanel.shards.textContent = `${saveData.shards}`;
    if (metaPanel.lifetime) {
      const lifetime = saveData.lifetime;
      metaPanel.lifetime.textContent = `Runs ${lifetime.runs} \u2022 Clears ${lifetime.victories} \u2022 Best Wave ${lifetime.bestWave}`;
    }
    metaPanel.list.innerHTML = "";
    for (const node of metaNodes) {
      const rank = getMetaRank(saveData, node.id);
      const nextCost = getNextMetaCost(node, rank);
      const row = document.createElement("div");
      row.className = "meta-row";
      if (rank >= META_RANK_CAP) row.classList.add("maxed");
      const body = document.createElement("div");
      body.className = "meta-row-main";
      const name = document.createElement("div");
      name.className = "meta-name";
      name.textContent = node.label;
      name.prepend(itemIcon(node.id));
      const rankEl = document.createElement("div");
      rankEl.className = "meta-rank";
      rankEl.textContent = `Rank ${rank}/${META_RANK_CAP}`;
      const desc = document.createElement("div");
      desc.className = "meta-desc";
      desc.textContent = rank >= META_RANK_CAP ? "Max rank reached" : describeMetaNode(node, rank);
      const cost = document.createElement("div");
      cost.className = "meta-cost";
      cost.textContent = rank >= META_RANK_CAP ? "Cost: MAX" : `Cost: ${nextCost} shards`;
      const buyBtn = document.createElement("button");
      buyBtn.className = "meta-buy";
      buyBtn.textContent = rank >= META_RANK_CAP ? "MAX" : `Buy (${nextCost})`;
      buyBtn.disabled = rank >= META_RANK_CAP || !canPurchaseMetaRank(saveData, node.id);
      buyBtn.addEventListener("click", () => {
        if (!purchaseMetaRank(saveData, node.id)) return;
        saveData = saveProgress(saveData);
        refreshMetaBonusText();
        renderMetaPanel();
      });
      body.appendChild(name);
      body.appendChild(rankEl);
      body.appendChild(desc);
      body.appendChild(cost);
      row.appendChild(body);
      row.appendChild(buyBtn);
      metaPanel.list.appendChild(row);
    }
  }
  function openTitleScreen() {
    setScreen(SCREEN_STATES.TITLE);
  }
  function openMetaScreen() {
    renderMetaPanel();
    setScreen(SCREEN_STATES.META);
  }
  function openControlsScreen() {
    recipeList.replaceChildren();
    for (const recipe of evolutionDefs) {
      const { weapon, passive } = getEvolutionParts(recipe);
      const row = document.createElement("div");
      const name = document.createElement("strong");
      const known = unlocked("recipe-" + recipe.id);
      name.textContent = known ? recipe.name : "Undiscovered";
      row.append(itemIcon(known ? recipe.id : weapon.id), name, pairIcons(weapon, passive));
      recipeList.appendChild(row);
    }
    setScreen(SCREEN_STATES.CONTROLS);
  }
  function updateTime(dt) {
    state.elapsed += dt;
  }
  function updatePlayerMovement(dt) {
    const startX = player.x;
    const startY = player.y;
    let moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (input.mouseActive) {
      const mx = input.mouseX - player.x;
      const my = input.mouseY - player.y;
      const dist = Math.hypot(mx, my);
      if (dist > 6) {
        moveX = mx / dist;
        moveY = my / dist;
      } else {
        moveX = 0;
        moveY = 0;
      }
    }
    const mag = Math.hypot(moveX, moveY) || 1;
    const run = state.run;
    const speed = player.speed * (run.root > 0 ? 0.22 : 1);
    const steering = run.stage.id === "ice" ? 1 - Math.exp(-dt * 5.5) : 1;
    run.iceX += (speed * moveX / mag - run.iceX) * steering;
    run.iceY += (speed * moveY / mag - run.iceY) * steering;
    player.x += run.iceX * dt;
    player.y += run.iceY * dt;
    player.x = clamp(player.x, player.r, WORLD_WIDTH - player.r);
    player.y = clamp(player.y, player.r, WORLD_HEIGHT - player.r);
    const distanceMoved = Math.hypot(player.x - startX, player.y - startY);
    player.isMoving = distanceMoved > 0.5;
    if (Math.abs(moveX) > 0.01) player.facingLeft = moveX < 0;
    updateTalent(distanceMoved);
    player.runDistance = distanceMoved > 0 ? player.runDistance + distanceMoved : 0;
  }
  function updatePlayerRecovery(dt) {
    if (player.recovery <= 0 || player.hp <= 0 || player.hp >= player.maxHp) return;
    player.hp = Math.min(player.maxHp, player.hp + player.recovery * dt);
  }
  function updateWeaponFiring(dt) {
    const { bullets, frost, starfall, mines, vortex, pulse, nova, chain } = player.weapons;
    if (bullets) fireProjectiles(dt, bullets, "shoot", bullets.evolution ? "inferno" : "fire");
    if (frost) fireProjectiles(dt, frost, "frost", frost.evolution ? "glacial" : "frost");
    if (starfall) fireProjectiles(dt, starfall, "starfall", "starfall", true);
    if (mines) deployArcMines(dt, mines);
    if (vortex) castGravityWell(dt, vortex);
    if (pulse && (timers.pulse -= dt) <= 0) {
      playSound("pulse");
      pulseShockwave(pulse);
      timers.pulse = pulse.cooldown;
    }
    if (nova && (timers.nova -= dt) <= 0) {
      playSound("nova");
      novaShockwave(nova);
      timers.nova = nova.cooldown;
    }
    if (chain && (timers.chain -= dt) <= 0) {
      playSound("chain");
      chainLightning(chain);
      timers.chain = chain.cooldown;
    }
  }
  function updateEnemySpawner(dt) {
    timers.spawn -= dt;
    const wave = getWaveNumber(state.elapsed, state.waveDuration);
    const waveConfig = getWaveConfig(wave);
    if (state.activeWave !== wave) {
      state.activeWave = wave;
      timers.spawn = 0;
      state.noticeText = `Wave ${wave} / ${STAGE_WAVE_COUNT}${waveConfig.event ? " \u2014 surge incoming" : ""}`;
      state.noticeExpiresAt = state.elapsed + 2.8;
      if (waveConfig.event) {
        const availableSlots = Math.max(0, MAX_ENEMIES - entities.enemies.length);
        const count = Math.min(availableSlots, waveConfig.event.count);
        spawnEnemyPack(count, {
          tier2Chance: waveConfig.tier2Chance,
          enemyMix: waveConfig.event.enemyMix || waveConfig.enemyMix,
          hpMultiplier: waveConfig.event.hpMultiplier || waveConfig.hpMultiplier || 1,
          speedMultiplier: waveConfig.event.speedMultiplier || waveConfig.speedMultiplier || 1,
          eventSpawn: true
        });
      }
    }
    while (wave >= state.nextBossWave) {
      const boss = spawnMiniBoss(state.nextBossWave);
      announce(bestiary[boss.kind][0] + " approaches", 2.4);
      playSound("roar", 0.32);
      state.noticeText = `Wave ${state.nextBossWave} guardian inbound \u2014 defeat it for a cache`;
      state.noticeExpiresAt = state.elapsed + 3.4;
      state.nextBossWave += BOSS_WAVE_INTERVAL;
    }
    if (timers.spawn <= 0 && entities.enemies.length < MAX_ENEMIES) {
      const deficit = Math.max(0, waveConfig.minAlive - entities.enemies.length);
      const spawnCount = deficit > 0 ? Math.min(3, 1 + Math.floor(deficit / 18)) : 1;
      const availableSlots = MAX_ENEMIES - entities.enemies.length;
      for (let i = 0; i < Math.min(spawnCount, availableSlots); i += 1) {
        spawnEnemy({
          tier2Chance: waveConfig.tier2Chance,
          enemyMix: waveConfig.enemyMix,
          hpMultiplier: waveConfig.hpMultiplier || 1,
          speedMultiplier: waveConfig.speedMultiplier || 1
        });
      }
      timers.spawn = waveConfig.spawnInterval / player.modifiers.curse;
    }
  }
  function showRunSummary(result = "defeat") {
    const wave = getWaveNumber(state.elapsed, state.waveDuration);
    const elapsedSeconds = Math.max(0, state.elapsed);
    const victory = result === "victory";
    if (victory) {
      record("clear");
      if (state.run.difficulty.name === "Veteran") record("veteran");
      record("ember-" + player.character.id);
      record("cleared-" + state.run.stage.id);
    }
    saveData.book = state.book;
    renderReport();
    const earnedShards = awardRunShards(
      saveData,
      elapsedSeconds,
      wave,
      victory,
      state.bonusShards,
      state.run.difficulty.reward
    );
    saveData = saveProgress(saveData);
    state.runResult = result;
    runSummary.hero.textContent = player.character.name;
    if (runSummary.result) {
      runSummary.result.textContent = victory ? "Stage Cleared" : "Defeated";
      runSummary.result.classList.toggle("summary-victory", victory);
    }
    if (runSummary.wave) runSummary.wave.textContent = `${wave}`;
    if (runSummary.time) runSummary.time.textContent = formatTime(elapsedSeconds);
    if (runSummary.level) runSummary.level.textContent = `${player.level}`;
    if (runSummary.kills) runSummary.kills.textContent = `${state.kills}`;
    if (runSummary.evolutions) {
      runSummary.evolutions.textContent = `${state.evolutionCount}`;
    }
    if (runSummary.shards) runSummary.shards.textContent = `${earnedShards}`;
    if (runSummary.total) runSummary.total.textContent = `${saveData.shards}`;
    state.paused = false;
    input.mouseActive = false;
    levelup.classList.add("hidden");
    setScreen(SCREEN_STATES.RUN_SUMMARY);
    music.pause();
    music.currentTime = 0;
  }
  function checkGameOver() {
    if (player.hp > 0) return;
    showRunSummary("defeat");
  }
  function checkStageComplete() {
    if (state.elapsed < STAGE_DURATION) return false;
    state.elapsed = STAGE_DURATION;
    entities.enemies.length = 0;
    entities.enemyProjectiles.length = 0;
    showRunSummary("victory");
    return true;
  }
  function updateMenuCameraDrift(dt) {
    const halfW = zoomState.viewWidth / 2;
    const halfH = zoomState.viewHeight / 2;
    const minX = halfW;
    const maxX = Math.max(minX, WORLD_WIDTH - halfW);
    const minY = halfH;
    const maxY = Math.max(minY, WORLD_HEIGHT - halfH);
    state.menuCamX += state.menuCamVX * dt;
    state.menuCamY += state.menuCamVY * dt;
    if (state.menuCamX <= minX || state.menuCamX >= maxX) {
      state.menuCamX = clamp(state.menuCamX, minX, maxX);
      state.menuCamVX *= -1;
    }
    if (state.menuCamY <= minY || state.menuCamY >= maxY) {
      state.menuCamY = clamp(state.menuCamY, minY, maxY);
      state.menuCamVY *= -1;
    }
  }
  function update(dt) {
    if (state.screen !== SCREEN_STATES.RUNNING) {
      updateMenuCameraDrift(dt);
      return;
    }
    if (state.paused) return;
    const run = state.run;
    for (const key of ["frenzy", "root", "stop", "bannerTime"]) run[key] = Math.max(0, run[key] - dt);
    run.shake = Math.max(0, run.shake - dt * 17);
    for (let i = entities.numbers.length - 1; i >= 0; i--) {
      if ((entities.numbers[i].life -= dt) <= 0) entities.numbers.splice(i, 1);
    }
    updateTime(dt);
    updateWeaponEffects();
    updateEnemyEffects();
    if (checkStageComplete()) return;
    updatePlayerMovement(dt);
    updatePlayerRecovery(dt);
    updateRelicSpawner(dt);
    const attackTime = dt * (run.frenzy ? 2 : 1);
    updateOrbitCaches(attackTime);
    updateWeaponFiring(attackTime);
    updateArsenal(dt, attackTime);
    if (!run.stop) {
      updateEnemySpawner(dt);
      updateHazards(dt);
    }
    updateEnemies(dt);
    if (!run.stop) updateEnemyProjectiles(dt);
    updateBullets(dt);
    updateMines(dt);
    updateTrails(dt);
    updateVortexes(dt);
    updateParticles(dt);
    updateTreasure(dt);
    updateRelicCollisions(dt);
    updateStageItemCollisions(dt);
    updateHealthPackCollisions(dt);
    updateXpOrbs(dt);
    updatePulseEffects(dt);
    updateChainArcs(dt);
    checkMilestones(player);
    persistCollection();
    renderCampaignHud();
    checkGameOver();
  }
  function draw() {
    if (!menuOverlay.classList.contains("hidden")) return;
    beginFrame();
    const cam = camera();
    drawWorldBackground(cam);
    drawDefeats(cam);
    drawXpOrbs(cam);
    drawDanger(cam);
    drawTrailPatches(cam);
    drawVortexRings(cam);
    drawPulseRings(cam);
    drawChainArcLines(cam);
    drawBladeOrbits(cam);
    drawSolarOrbits(cam);
    drawMines(cam);
    drawStreams(cam);
    drawArsenal(cam);
    drawBullets(cam);
    drawParticles(cam);
    drawStageItems(cam);
    drawRelics(cam);
    drawHealthPacks(cam);
    drawShockLinks(cam);
    drawEnemies(cam);
    drawImpacts(cam);
    drawEnemyBursts(cam);
    drawEnemyProjectiles(cam);
    drawPlayer(cam);
    drawPlayerHpRing(cam);
    drawNumbers(cam);
    endWorldTransform();
    drawMinimap();
    if (state.screen !== SCREEN_STATES.RUNNING) {
      ctx.fillStyle = "rgba(11, 12, 15, 0.45)";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }
  function openHeroSelect() {
    setScreen(SCREEN_STATES.CHARACTERS);
    showHeroSelect(player.character);
  }
  function startRun(characterId) {
    closeStats();
    const { stage, mode, skin } = state.selection;
    resetGame(characterId, stages[stage], difficulties[mode], skin);
    renderCampaignHud();
    applyMetaBonuses(saveData.metaRanks);
    spawnStageItems();
    state.paused = false;
    setScreen(SCREEN_STATES.RUNNING);
    startMusic(state.run.stage);
  }
  function onEscapePressed() {
    if (state.screen === SCREEN_STATES.CHARACTERS || state.screen === SCREEN_STATES.META || state.screen === SCREEN_STATES.CONTROLS || state.screen === SCREEN_STATES.RUN_SUMMARY) {
      openTitleScreen();
    }
  }
  function resetMetaSave() {
    const confirmed = window.confirm(
      "Reset all shards, permanent upgrades, unlocks, collection entries and run records? This cannot be undone."
    );
    if (!confirmed) return;
    saveData = resetSaveProgress();
    state.book = saveData.book;
    Object.assign(state.selection, { stage: 0, mode: 0, skin: 0 });
    refreshMetaBonusText();
    renderMetaPanel();
  }
  bindInputHandlers();
  bindStatsPanel();
  bindCampaign();
  bindHeroSelect(startRun, openTitleScreen);
  if (menuButtons.play) menuButtons.play.addEventListener("click", openHeroSelect);
  if (menuButtons.meta) menuButtons.meta.addEventListener("click", openMetaScreen);
  if (menuButtons.controls)
    menuButtons.controls.addEventListener("click", openControlsScreen);
  if (metaPanel.back) metaPanel.back.addEventListener("click", openTitleScreen);
  if (metaPanel.reset) metaPanel.reset.addEventListener("click", resetMetaSave);
  if (controlsBack) controlsBack.addEventListener("click", openTitleScreen);
  runSummary.play.addEventListener("click", () => startRun(player.character.id));
  runSummary.change.addEventListener("click", openHeroSelect);
  if (runSummary.meta) runSummary.meta.addEventListener("click", openMetaScreen);
  if (zoomControls.out) {
    zoomControls.out.addEventListener("click", () => setZoomIndex(zoomState.index - 1));
  }
  if (zoomControls.in) {
    zoomControls.in.addEventListener("click", () => setZoomIndex(zoomState.index + 1));
  }
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
    onEscapePressed();
  });
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  refreshMetaBonusText();
  renderMetaPanel();
  openTitleScreen();
  installTestApi({ startRun });
  configureLoop({ update, draw, updateHud });
  requestAnimationFrame(loop);
})();
