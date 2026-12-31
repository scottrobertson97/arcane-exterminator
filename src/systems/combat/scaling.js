import { getCharacter } from '../../data/characters.js'
import { weaponDefs } from '../../data/weapons.js'
import { evolutionDefs } from '../../data/evolutions.js'
import { passiveDefs, relicStatMultipliers, statUpgrades } from '../../data/upgrades.js'

function applyBonus(stats, bonus, count = 1) {
  for (const [key, value] of Object.entries(bonus.add || {})) stats[key] += value * count
  for (const [key, value] of Object.entries(bonus.multiply || {})) stats[key] *= value ** count
}

export function talentRank(level = 1) {
  return 1 + Math.min(3, Math.floor(level / 10))
}

function globalModifiers(player) {
  const meta = player.meta
  const mods = {
    damage: meta.damage, cooldown: 1 / meta.fireRate, moveSpeed: meta.moveSpeed,
    maxHp: meta.maxHp, extraHp: 0, pickup: 1, recovery: 0, xp: 1,
    speed: 1, area: 1, duration: 1, amount: 0, pierce: 0, knockback: 1,
    critChance: 0, critDamage: 2, luck: 1, curse: 1,
  }
  applyBonus(mods, player.character)
  if (player.character.id === 'rook') mods.recovery += (talentRank(player.level) - 1) * 0.25
  for (const passive of passiveDefs) {
    const level = player.upgrades[passive.id]
    if (level) applyBonus(mods, passive, level)
  }
  // Always fold relics in the same order, including repeated rarities.
  for (const relic of statUpgrades) {
    for (const rarity of Object.keys(relicStatMultipliers)) {
      const count = player.relics[relic.name]?.[rarity]
      if (count) applyBonus(mods, relic.bonus(rarity), count)
    }
  }
  mods.xp *= meta.xpGain
  return mods
}

function weaponStats(def, level, evolution, mods) {
  const stats = { ...def.stats }
  for (const rank of def.ranks.slice(0, level - 1)) applyBonus(stats, rank)
  if (evolution) applyBonus(stats, evolution)

  // A missing property opts out. For example a nova has no projectile count.
  for (const key of ['damage', 'speed', 'duration', 'knockback']) {
    if (key in stats) stats[key] *= mods[key]
  }
  for (const key of ['size', 'radius', 'range']) {
    if (key in stats) stats[key] *= mods.area
  }
  if ('amount' in stats) stats.amount += mods.amount
  if ('pierce' in stats) stats.pierce += mods.pierce
  // Multi-deploy weapons need room for the extra placements.
  if ('maxActive' in stats && 'amount' in stats) stats.maxActive += mods.amount
  stats.cooldown = Math.max(def.minCooldown ?? 0.04,
    stats.cooldown * Math.max(0.05, mods.cooldown))
  stats.critChance = mods.critChance
  stats.critDamage = mods.critDamage
  return { ...stats, id: def.id, level, evolution: evolution?.id, name: evolution?.name || def.name }
}

// Rebuild only on loadout changes. In-flight attacks retain their original stats.
export function refreshStats(player) {
  const mods = globalModifiers(player)
  const weapons = {}
  for (const def of weaponDefs) {
    const level = player.upgrades[def.id]
    if (!level) continue
    const evolution = evolutionDefs.find(e => e.weaponId === def.id && player.evolutions[e.id])
    weapons[def.id] = weaponStats(def, level, evolution, mods)
  }
  player.weapons = weapons
  player.modifiers = mods
  const maxHp = Math.round(player.character.health * mods.maxHp + mods.extraHp)
  player.hp = Math.min(maxHp, player.hp + Math.max(0, maxHp - player.maxHp))
  player.maxHp = maxHp
  player.speed = Math.round(player.character.speed * mods.moveSpeed)
  player.pickupRadius = Math.round(30 * mods.pickup)
  player.recovery = mods.recovery
  player.xpGainMultiplier = mods.xp
}

export function initialBuild(characterId) {
  const character = getCharacter(characterId)
  return {
    character,
    upgrades: { [character.weapon]: 1 }, evolutions: {}, relics: {},
    meta: { damage: 1, fireRate: 1, moveSpeed: 1, maxHp: 1, xpGain: 1 },
    weapons: {}, modifiers: {},
    bladeAngle: 0, orbAngle: 0,
  }
}

export function rollDamage(stats) {
  const critical = stats.critChance > 0 && Math.random() < stats.critChance
  return stats.damage * (critical ? stats.critDamage : 1)
}
