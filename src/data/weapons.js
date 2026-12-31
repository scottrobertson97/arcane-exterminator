// Cooldowns and durations are seconds. Size is hit radius, speed is px/s
// (rad/s for orbitals). Only declare stats that the weapon can use.
function spell(id, name, gate, stats, finalRank, continuous = false) {
  return {
    id, name, gate, stats, continuous, expansion: true,
    ranks: [
      { desc: '+40% damage', multiply: { damage: 1.4 } },
      { desc: '-20% cooldown', multiply: { cooldown: 0.8 } },
      finalRank,
    ],
  }
}

export const weaponDefs = [
  {
    id: 'pulse', name: 'Lightning Pulse',
    stats: { cooldown: 4.5, size: 120, damage: 28, knockback: 320 },
    ranks: [
      { desc: '-15% cooldown', multiply: { cooldown: 0.85 } },
      { desc: '+30 radius, +8 damage', add: { size: 30, damage: 8 } },
    ],
  },
  {
    id: 'blades', name: 'Orbiting Blades', orbital: true,
    stats: { amount: 2, radius: 34, speed: 2.4, damage: 14, cooldown: 0.35, size: 11 },
    ranks: [
      { desc: '+1 blade', add: { amount: 1 } },
      { desc: '+1 blade, +6 damage', add: { amount: 1, damage: 6 } },
      { desc: '+0.4 orbit speed', add: { speed: 0.4 } },
    ],
  },
  {
    id: 'frost', name: 'Frost Shards',
    stats: { cooldown: 1 / 0.9, damage: 10, speed: 360, pierce: 2, amount: 2,
      size: 4, duration: 1.4, spread: 0.18, slow: 1.1 },
    ranks: [
      { desc: '+1 shard per burst', add: { amount: 1 } },
      { desc: '+2 damage', add: { damage: 2 } },
      { desc: '+1 pierce', add: { pierce: 1 } },
      { desc: '+0.3 fire rate', multiply: { cooldown: 0.9 / 1.2 } },
    ],
  },
  {
    id: 'nova', name: 'Arcane Nova',
    stats: { cooldown: 2.6, size: 70, damage: 14, knockback: 220 },
    ranks: [
      { desc: '-15% cooldown', multiply: { cooldown: 0.85 } },
      { desc: '+15 radius', add: { size: 15 } },
      { desc: '+6 damage', add: { damage: 6 } },
    ],
  },
  {
    id: 'chain', name: 'Chain Lightning',
    stats: { cooldown: 1.6, damage: 12, range: 120, amount: 3 },
    ranks: [
      { desc: '+1 target', add: { amount: 1 } },
      { desc: '+4 damage', add: { damage: 4 } },
      { desc: '+25 jump range', add: { range: 25 } },
    ],
  },
  {
    id: 'starfall', name: 'Starfall Barrage',
    stats: { cooldown: 3.4, amount: 8, damage: 10, speed: 280, duration: 0.9, size: 4, pierce: 1 },
    ranks: [
      { desc: '+2 projectiles per burst', add: { amount: 2 } },
      { desc: '+4 damage', add: { damage: 4 } },
      { desc: '-20% cooldown', multiply: { cooldown: 0.8 } },
    ],
  },
  {
    id: 'mines', name: 'Arc Mines',
    stats: { cooldown: 5.5, damage: 22, size: 54, armTime: 0.35, amount: 1,
      maxActive: 2, duration: 8, knockback: 180 },
    ranks: [
      { desc: '-20% cooldown', multiply: { cooldown: 0.8 } },
      { desc: '+14 explosion damage', add: { damage: 14 } },
      { desc: '+18 blast radius', add: { size: 18 } },
      { desc: '+1 max active mine', add: { maxActive: 1 } },
    ],
  },
  {
    id: 'trail', name: 'Molten Trail', continuous: true, minCooldown: 0.06,
    stats: { cooldown: 0.3, duration: 1.2, size: 20, damage: 14, maxActive: 24 },
    ranks: [
      { desc: '-25% patch spawn interval', multiply: { cooldown: 0.75 } },
      { desc: '+6 DPS', add: { damage: 6 } },
      { desc: '+0.6s patch life', add: { duration: 0.6 } },
      { desc: '+8 patch radius', add: { size: 8 } },
    ],
  },
  {
    id: 'vortex', name: 'Gravity Well', continuous: true,
    stats: { cooldown: 7, duration: 2.2, size: 120, pull: 260, damage: 9, amount: 1 },
    ranks: [
      { desc: '+0.8s duration', add: { duration: 0.8 } },
      { desc: '-18% cooldown', multiply: { cooldown: 0.82 } },
      { desc: '+35 radius', add: { size: 35 } },
      { desc: '+6 DPS', add: { damage: 6 } },
    ],
  },
  {
    id: 'solar', name: 'Solar Orbs', orbital: true,
    stats: { amount: 1, radius: 60, speed: 1.2, damage: 8, cooldown: 0.6, size: 8 },
    ranks: [
      { desc: '+1 orb', add: { amount: 1 } },
      { desc: '+2 damage', add: { damage: 2 } },
      { desc: '+0.4 orbit speed', add: { speed: 0.4 } },
    ],
  },
  {
    id: 'bullets', name: 'Firebolts',
    stats: { damage: 18, cooldown: 1 / 1.2, speed: 420, size: 4, amount: 1,
      spread: 0.13, duration: 1.5, pierce: 1 },
    ranks: [
      { desc: '+6 damage', add: { damage: 6 } },
      { desc: '+0.4 fire rate', multiply: { cooldown: 1.2 / 1.6 } },
      { desc: '+8 damage', add: { damage: 8 } },
      { desc: '+80 projectile speed', add: { speed: 80 } },
    ],
  },
  spell('scythe', 'Death Scythe', 'first',
    { damage: 34, cooldown: 1.7, size: 105, knockback: 120 },
    { desc: '+35 reach', add: { size: 35 } }),
  spell('familiar', 'Arcane Familiar', 'rat_king',
    { damage: 20, cooldown: 0.95, amount: 1, speed: 480, size: 6, duration: 1.3, pierce: 1 },
    { desc: '+1 familiar', add: { amount: 1 } }),
  spell('lance', 'Blood Lance', 'hunter',
    { damage: 24, cooldown: 1, amount: 1, speed: 560, size: 7, duration: 1.2, pierce: 4, spread: 0.14 },
    { desc: '+2 pierce', add: { pierce: 2 } }),
  spell('hammer', 'Thunder Hammer', 'storm',
    { damage: 52, cooldown: 2.9, size: 66, knockback: 230 },
    { desc: '+22 blast radius', add: { size: 22 } }),
  spell('poison', 'Poison Flask', 'alchemy',
    { damage: 20, cooldown: 3, size: 62, duration: 3.6 },
    { desc: '+1.5s poison', add: { duration: 1.5 } }, true),
  spell('bone', 'Bone Boomerang', 'bones',
    { damage: 23, cooldown: 1.8, amount: 1, speed: 330, size: 10, duration: 1.8, pierce: 3, spread: 0.38 },
    { desc: '+1 boomerang', add: { amount: 1 } }),
  spell('bible', 'Holy Bible', 'scholar',
    { damage: 19, cooldown: 0.65, size: 13, amount: 3, radius: 80, speed: 1.6 },
    { desc: '+2 orbiting tomes', add: { amount: 2 } }),
  spell('rift', 'Time Rift', 'bat_queen',
    { damage: 24, cooldown: 6, size: 136, duration: 1.5 },
    { desc: '+1s stasis', add: { duration: 1 } }),
]
