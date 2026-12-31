import { record } from './collection.js'
import { playSound } from '../../core/sound.js'
import { refreshStats } from '../combat/scaling.js'
import {
  MAX_PASSIVE_SLOTS,
  MAX_WEAPON_SLOTS,
} from '../../config/constants.js'
import { evolutionDefs } from '../../data/evolutions.js'
import { upgradeDefs } from '../../data/upgrades.js'
import { entities, player, state, timers } from '../../state/gameState.js'

const upgradesById = new Map(upgradeDefs.map(option => [option.id, option]))

export function getEvolutionParts(recipe) {
  return {
    weapon: upgradesById.get(recipe.weaponId),
    passive: upgradesById.get(recipe.passiveId),
  }
}

// Keep the component ranks for combat bonuses, duplicate protection and relic XP.
export function isFusedPassive(id) {
  return evolutionDefs.some(recipe => recipe.passiveId === id && player.evolutions[recipe.id])
}

export function getOwnedUpgradeCount(kind) {
  return upgradeDefs.filter(
    option => option.kind === kind && player.upgrades[option.id] > 0 &&
      !(kind === 'passive' && isFusedPassive(option.id)),
  ).length
}

export function canOfferUpgradeBySlots(option) {
  if ((player.upgrades[option.id] || 0) > 0) return true

  if (option.kind === 'passive') {
    return getOwnedUpgradeCount('passive') < MAX_PASSIVE_SLOTS
  }

  return getOwnedUpgradeCount('weapon') < MAX_WEAPON_SLOTS
}

export function isWeaponEvolved(weaponId) {
  return evolutionDefs.some(
    recipe => recipe.weaponId === weaponId && player.evolutions[recipe.id],
  )
}

export function canEvolve(recipe) {
  if (!recipe || player.evolutions[recipe.id]) return false
  const { weapon, passive } = getEvolutionParts(recipe)
  if (!weapon || !passive) return false
  return player.upgrades[weapon.id] >= weapon.max && player.upgrades[passive.id] >= passive.max
}

export function getEligibleEvolutions() {
  return evolutionDefs.filter(canEvolve)
}

function resetEvolvedWeaponTimer(weaponId) {
  const timerKey = {
    bullets: 'shoot',
    frost: 'frost',
    nova: 'nova',
    chain: 'chain',
    vortex: 'vortex',
  }[weaponId] || weaponId
  if (timerKey in timers) timers[timerKey] = 0
}

export function activateEvolution(recipe) {
  if (!canEvolve(recipe)) return false
  const freed = !isFusedPassive(recipe.passiveId)
  player.evolutions[recipe.id] = true
  record('recipe-' + recipe.id)
  state.run.cooldowns[recipe.weaponId] = 0
  state.run.banner = recipe.name + '  ★  Evolved'
  state.run.bannerTime = 2
  playSound('bell', 0.5)
  playSound('magic')
  refreshStats(player)
  resetEvolvedWeaponTimer(recipe.weaponId)
  state.evolutionCount += 1
  entities.pulses.push({
    type: 'evolution', x: player.x, y: player.y,
    r: 0, max: 96, life: 0.8, maxLife: 0.8,
  })
  state.noticeText = `★ ${recipe.name} evolved${freed ? " • Passive slot freed" : ""}`
  state.noticeExpiresAt = state.elapsed + 3
  return true
}
