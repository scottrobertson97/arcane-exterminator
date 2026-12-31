export const stages = [
  { id: 'world', name: 'The Courtyard', hint: 'Hunt the four guardians in the old castle grounds.' },
  { id: 'woods', name: 'Whispering Woods', gate: 'rat_king', foe: 'treant', lord: 'stag',
    hint: 'Escape creeping roots and clouds of poison.' },
  { id: 'ice', name: 'Frozen Citadel', gate: 'bat_queen', foe: 'golem', lord: 'bear',
    hint: 'Slide across ice and dodge falling hail.' },
  { id: 'depths', name: 'Infernal Depths', gate: 'molten_beetle', foe: 'imp', lord: 'titan',
    hint: 'Watch for fissures and erupting lava.' },
  { id: 'abyss', name: 'Astral Abyss', gate: 'lich_king', foe: 'watcher', lord: 'voidlord',
    hint: 'Resist gravity wells and blink between star gates.' },
]

export const difficulties = [
  { name: 'Normal', power: 1, speed: 1, reward: 1 },
  { name: 'Veteran', gate: 'clear', power: 1.35, speed: 1.15, reward: 1.5 },
  { name: 'Nightmare', gate: 'veteran', power: 1.85, speed: 1.3, reward: 2 },
]

export const bestiary = {
  rat_small: ['Grey Rat', 'Runs straight for you.'],
  rat_big: ['Brown Rat', 'A heavier pack hunter.'],
  ash_bat: ['Ash Bat', 'Weaves, then swoops in a straight line.'],
  ironback_beetle: ['Ironback Beetle', 'Sidestep its charge.'],
  hex_acolyte: ['Hex Acolyte', 'Fires bolts while retreating.'],
  goblin: ['Treasure Goblin', 'Chase it down for a golden chest.'],
  skeleton: ['Bone Guard', 'Raised by the Lich King.'],
  treant: ['Rootwalker', 'Leaves a snare when felled.'],
  golem: ['Ice Golem', 'Breaks into a burst of shards.'],
  imp: ['Magma Imp', 'Leaves a burning pool.'],
  watcher: ['Void Eye', 'Collapses into a gravity well.'],
  rat_king: ['Rat King', 'Charges, summons rats and stamps out shockwaves.'],
  bat_queen: ['Bat Queen', 'Blinks, calls bats and fires blood volleys.'],
  molten_beetle: ['Molten Beetle', 'Armored rushes, magma and falling rocks.'],
  lich_king: ['Lich King', 'Raises the dead and casts meteors and death rings.'],
  stag: ['Briar Monarch', 'Snaring antlers and waves of poisonous roots.'],
  bear: ['Queen of Rime', 'A glacial charge that calls down hail.'],
  titan: ['Cinder Titan', 'Splits the earth into burning fault lines.'],
  voidlord: ['The All-Seeing', 'Warps space and summons void eyes.'],
}

export const achievements = [
  ['first', 'First blood', 'Defeat an enemy', 'Death Scythe'],
  ['hunter', 'Pack hunter', 'Defeat 50 foes in one run', 'Blood Lance'],
  ['storm', 'Storm chaser', 'Reach wave 3', 'Thunder Hammer'],
  ['scholar', 'Scholar', 'Reach level 10', 'Holy Bible'],
  ['alchemy', 'Alchemist', 'Collect a rare drop', 'Poison Flask'],
  ['bones', 'Bone collector', 'Defeat 150 foes in one run', 'Bone Boomerang'],
  ['rat_king', 'Dethroned', 'Defeat the Rat King', 'Woods, Rook and Arcane Familiar'],
  ['bat_queen', 'Night flight', 'Defeat the Bat Queen', 'Citadel, Nyx and Time Rift'],
  ['molten_beetle', 'Cold forge', 'Defeat the Molten Beetle', 'Infernal Depths'],
  ['lich_king', 'King’s end', 'Defeat the Lich King', 'Astral Abyss'],
  ['clear', 'Last light', 'Clear a stage', 'Veteran difficulty'],
  ['veteran', 'Unbroken', 'Clear Veteran', 'Nightmare difficulty'],
]

export const skins = ['Classic', 'Moonlit', 'Ember']
export const heroSkills = {
  pip: 'Every fifth projectile explodes on impact.',
  eira: 'Chilled foes can freeze and shatter.',
  brann: 'Nearby foes increase your damage and armor.',
  zeph: 'Moving charges a chain lightning burst.',
  rook: 'Collect XP from farther away and recover health.',
  nyx: 'Leech health with each critical strike.',
}

export function newRun(stage = stages[0], difficulty = difficulties[0], skin = 0) {
  return {
    stage, difficulty, skin, damage: {}, cooldowns: {}, sounds: {}, shake: 0,
    nextContactSpark: 0, zoneTimer: 6, goblinTimer: 45, iceX: 0, iceY: 0, root: 0, stop: 0, frenzy: 0,
    xpTone: 0, lastXp: -1, shots: 0, charge: 0, crowd: 0, unlocks: [],
    banner: '', bannerTime: 0, flash: '', flashTime: 0,
  }
}
