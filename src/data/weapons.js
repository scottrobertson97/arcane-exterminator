// Cooldowns and durations are seconds. Size is hit radius, speed is px/s
// (rad/s for orbitals). Only declare stats that the weapon can use.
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
]
