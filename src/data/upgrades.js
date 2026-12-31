import { weaponDefs } from './weapons.js'
import {
  RELIC_BRONZE_STAT_MULT,
  RELIC_GOLD_STAT_MULT,
  RELIC_SILVER_STAT_MULT,
} from '../config/constants.js'

export const passiveDefs = [
  { id: 'magnet', name: 'Magnet Field', max: 3,
    desc: 'Attract XP and increase pickup radius by 25%', multiply: { pickup: 1.25 } },
  { id: 'might', name: 'Ember Sigil', max: 5,
    desc: '+10% weapon damage', multiply: { damage: 1.1 } },
  { id: 'cooldown', name: 'Chronicle', max: 5,
    desc: '-8% weapon cooldowns', multiply: { cooldown: 0.92 } },
  { id: 'vitality', name: 'Iron Ward', max: 5,
    desc: '+20% max HP and heal the increase', multiply: { maxHp: 1.2 } },
  { id: 'projectile_speed', name: 'Kinetic Rune', max: 5,
    desc: '+12% projectile and orbit speed', multiply: { speed: 1.12 } },
  { id: 'area', name: 'Astral Lens', max: 5,
    desc: '+10% size, orbit radius and chain range', multiply: { area: 1.1 } },
  { id: 'move_speed', name: 'Windstep Boots', max: 5,
    desc: '+8% move speed', multiply: { moveSpeed: 1.08 } },
  { id: 'recovery', name: 'Mending Charm', max: 5,
    desc: '+0.35 HP per second', add: { recovery: 0.35 } },
  { id: 'amount', name: 'Echo Prism', max: 2,
    desc: '+1 projectile, orb, blade, chain target, mine or well per cast', add: { amount: 1 } },
  { id: 'duration', name: 'Dusk Hourglass', max: 4,
    desc: '+15% projectile, mine, trail and well lifetime', multiply: { duration: 1.15 } },
  { id: 'pierce', name: 'Phantom Lance', max: 3,
    desc: 'Projectiles hit 1 more enemy', add: { pierce: 1 } },
  { id: 'crit_chance', name: 'Hawkeye', max: 5,
    desc: '+6% critical hit chance', add: { critChance: 0.06 } },
  { id: 'crit_damage', name: 'Blood Fang', max: 4,
    desc: '+2% critical chance and +0.4× critical damage', add: { critChance: 0.02, critDamage: 0.4 } },
  { id: 'knockback', name: 'Siege Hammer', max: 3,
    desc: '+25% knockback from pulses, novas and mines', multiply: { knockback: 1.25 } },
  { id: 'luck', name: 'Gilded Clover', max: 4,
    desc: '+20% health drop chance and silver or gold relic odds', add: { luck: 0.2 } },
  { id: 'curse', name: 'Hollow Crown', max: 4,
    desc: '+10% enemy HP and spawn rate for +15% XP', add: { curse: 0.1, xp: 0.15 } },
]

export const upgradeDefs = [
  ...weaponDefs.map(({ id, name, gate, ranks }) => ({
    gate,
    id, name, kind: 'weapon', max: ranks.length + 1,
    desc: level => level ? ranks[level - 1]?.desc : 'Unlocks ' + name,
  })),
  ...passiveDefs.map(({ id, name, max, desc }) => ({
    id, name, kind: 'passive', max, desc: () => desc,
  })),
]

export const relicStatMultipliers = {
  bronze: RELIC_BRONZE_STAT_MULT,
  silver: RELIC_SILVER_STAT_MULT,
  gold: RELIC_GOLD_STAT_MULT,
}

function relic(name, value, label, bonus, flat = false) {
  const amount = rarity => {
    const scaled = value * (relicStatMultipliers[rarity] ?? 1)
    return flat ? Math.round(scaled) : scaled
  }
  return {
    name,
    desc: rarity => `+${+amount(rarity).toFixed(1)}${flat ? '' : '%'} ${label}`,
    bonus: rarity => bonus(flat ? amount(rarity) : 1 + amount(rarity) / 100),
  }
}

export const statUpgrades = [
  relic('Heavy Rounds', 25, 'all weapon damage', damage => ({ multiply: { damage } })),
  relic('Overclock', 20, 'attack speed', rate => ({ multiply: { cooldown: 1 / rate } })),
  relic('Sprint Boots', 15, 'move speed', moveSpeed => ({ multiply: { moveSpeed } })),
  relic('Iron Heart', 30, 'max HP', extraHp => ({ add: { extraHp } }), true),
  relic('Railcast', 20, 'projectile and orbit speed', speed => ({ multiply: { speed } })),
]
