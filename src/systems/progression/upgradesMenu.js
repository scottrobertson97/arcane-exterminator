import { playSound } from '../../core/sound.js'
import { unlocked } from './collection.js'
import { itemIcon, pairIcons } from '../ui/icons.js'
import { levelup, choicesEl } from '../../core/dom.js'
import { shuffledCopy } from '../../core/utils.js'
import { evolutionDefs } from '../../data/evolutions.js'
import { player, state } from '../../state/gameState.js'
import { upgradeDefs } from '../../data/upgrades.js'
import {
  activateEvolution,
  canOfferUpgradeBySlots,
  getEligibleEvolutions,
  getEvolutionParts,
  isWeaponEvolved,
} from './build.js'
import { getUpgradeLevel, applyUpgrade, canApplyUpgrade } from './xp.js'

let openStatUpgradeFromQueueHandler = () => {}

export function setOpenStatUpgradeFromQueueHandler(fn) {
  openStatUpgradeFromQueueHandler = fn
}

function finishLevel() {
  state.pendingLevels -= 1
  if (state.pendingLevels > 0) {
    showLevelUp()
  } else if (state.pendingStatUps > 0) {
    openStatUpgradeFromQueueHandler()
  } else {
    levelup.classList.add('hidden')
    state.paused = false
  }
}

function evolutionChoice(recipe) {
  const { weapon, passive } = getEvolutionParts(recipe)
  const btn = document.createElement('button')
  btn.className = 'choice-btn evolution-choice'
  const name = document.createElement('strong')
  name.textContent = `★ Evolve into ${recipe.name}`
  const description = document.createElement('span')
  description.textContent = recipe.desc
  const meta = document.createElement('span')
  meta.className = 'choice-meta'
  meta.textContent = 'Keeps all passive bonuses'
  btn.append(itemIcon(recipe.id), name, pairIcons(weapon, passive), description, meta)
  btn.addEventListener('click', () => {
    if (activateEvolution(recipe)) finishLevel()
  }, { once: true })
  return btn
}

export function showLevelUp() {
  playSound('bell', 0.32)
  state.paused = true
  levelup.classList.remove('hidden')
  levelup.querySelector('.title').textContent = 'Level Up'
  choicesEl.innerHTML = ''

  const available = upgradeDefs.filter(
    option =>
      (unlocked(option.gate) || getUpgradeLevel(option.id)) &&
      canApplyUpgrade(option) &&
      canOfferUpgradeBySlots(option) &&
      !(option.kind === 'weapon' && isWeaponEvolved(option.id)),
  )

  // Reserve the first choices for ready pairs, even when all normal ranks are full.
  const evolutions = getEligibleEvolutions().slice(0, 3)
  if (available.length === 0 && evolutions.length === 0) {
    const excessLevels = Math.max(1, state.pendingLevels)
    state.pendingLevels = 0
    state.noticeText = `Build maxed — ${excessLevels} excess level${excessLevels === 1 ? '' : 's'} restored health`
    state.noticeExpiresAt = state.elapsed + 2.5
    player.hp = Math.min(player.maxHp, player.hp + 10 * excessLevels)
    if (state.pendingStatUps > 0) {
      openStatUpgradeFromQueueHandler()
    } else {
      levelup.classList.add('hidden')
      state.paused = false
    }
    return
  }

  for (const recipe of evolutions) choicesEl.appendChild(evolutionChoice(recipe))
  const options = shuffledCopy(available).slice(0, 3 - evolutions.length)

  for (const option of options) {
    const btn = document.createElement('button')
    btn.className = 'choice-btn'
    const level = getUpgradeLevel(option.id)
    const name = document.createElement('strong')
    name.textContent = option.name
    const description = document.createElement('span')
    description.textContent = option.desc(level)
    const meta = document.createElement('span')
    meta.className = 'choice-meta'
    meta.textContent = `${option.kind === 'passive' ? 'Passive' : 'Weapon'} • ${level}/${option.max}`
    const recipes = evolutionDefs.filter(entry =>
      option.kind === 'passive'
        ? entry.passiveId === option.id && (player.upgrades[entry.weaponId] || unlocked(getEvolutionParts(entry).weapon.gate))
        : entry.weaponId === option.id,
    )
    for (const recipe of recipes) {
      const { weapon, passive } = getEvolutionParts(recipe)
      const partner = option.kind === 'passive' ? weapon : passive
      meta.textContent += ` • Pairs with ${partner.name} ${getUpgradeLevel(partner.id)}/${partner.max}`
      if (level + 1 === option.max && getUpgradeLevel(partner.id) >= partner.max) {
        meta.textContent += ` • Unlocks ${recipe.name} next level`
      }
    }
    btn.append(itemIcon(option.id), name, description, meta)
    btn.addEventListener('click', () => {
      applyUpgrade(option)
      finishLevel()
    }, { once: true })
    choicesEl.appendChild(btn)
  }
}
