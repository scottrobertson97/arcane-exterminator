import { heroPortrait } from './campaign.js'
import { heroSkills } from '../../data/campaign.js'
import { skillTier } from '../combat/damage.js'
import { statsPanel as panel } from '../../core/dom.js'
import { player, input, state } from '../../state/gameState.js'
import { evolutionDefs } from '../../data/evolutions.js'
import { getEvolutionParts } from '../progression/build.js'
import { weaponDefs } from '../../data/weapons.js'
import { itemIcon } from './icons.js'

const number = value => +value.toFixed(2)
const percent = value => number(value * 100) + '%'
const change = multiplier => (multiplier > 1 ? '+' : '') + percent(multiplier - 1)

function statList(list, rows) {
  list.replaceChildren()
  for (const [label, value, icon] of rows) {
    if (value === undefined) continue
    const row = document.createElement('div')
    const term = document.createElement('dt')
    const data = document.createElement('dd')
    term.textContent = label
    if (icon) term.prepend(itemIcon(icon))
    data.textContent = value
    row.append(term, data)
    list.append(row)
  }
}

function weaponCard(def, weapon) {
  const card = document.createElement('article')
  const title = document.createElement('h4')
  const rank = document.createElement('span')
  rank.textContent = weapon.evolution ? '★ Evolved' : 'Lv ' + weapon.level + '/' + (def.ranks.length + 1)
  title.append(itemIcon(weapon.evolution || def.id), weapon.name, rank)
  const list = document.createElement('dl')
  const stat = (value, suffix = '') => value === undefined ? undefined : number(value) + suffix
  statList(list, [
    [def.continuous ? 'DPS' : 'Damage', number(weapon.damage)],
    [def.orbital ? 'Hit delay' : 'Cooldown', stat(weapon.cooldown, ' s')],
    [def.orbital ? 'Max hits/s' : 'Casts/s', number(1 / weapon.cooldown)],
    [def.id === 'chain' ? 'Targets' : 'Amount', weapon.amount],
    ['Hit radius', stat(weapon.size, ' px')],
    ['Orbit radius', stat(weapon.radius, ' px')],
    ['Jump range', stat(weapon.range, ' px')],
    ['Speed', stat(weapon.speed, def.orbital ? ' rad/s' : ' px/s')],
    ['Duration', stat(weapon.duration, ' s')],
    ['Hits per shot', weapon.pierce],
    ['Max active', weapon.maxActive],
    ['Arm time', stat(weapon.armTime, ' s')],
    ['Slow', stat(weapon.slow, ' s')],
    ['Knockback', stat(weapon.knockback)],
    ['Pull', stat(weapon.pull)],
  ])
  card.append(title, list)
  const recipe = evolutionDefs.find(entry => entry.weaponId === def.id)
  if (recipe) {
    const { passive } = getEvolutionParts(recipe)
    const progress = document.createElement('footer')
    if (weapon.evolution) {
      progress.append(itemIcon(passive.id), passive.name + ' bonus retained')
    } else {
      progress.append(itemIcon(passive.id),
        `${passive.name} ${player.upgrades[passive.id] || 0}/${passive.max}`,
        document.createElement('br'), itemIcon(recipe.id), 'Evolves into ' + recipe.name)
    }
    card.append(progress)
  }
  return card
}

function renderStats() {
  const m = player.modifiers
  panel.portrait.src = heroPortrait(player.character)
  document.getElementById('skill-info').textContent = state.run.stage.name + ' · ' +
    state.run.difficulty.name + '  •  Talent ' + skillTier() + '/4  ·  ' + heroSkills[player.character.id]
  panel.title.textContent = player.character.name + ' · ' + player.character.role
  panel.context.textContent = `Paused  ·  Level ${player.level}  ·  Wave ${state.activeWave || 1}`
  statList(panel.character, [
    ['Health', Math.ceil(player.hp) + ' / ' + player.maxHp, 'hp'],
    ['Recovery', number(player.recovery) + ' HP/s', 'recovery'],
    ['Move speed', player.speed + ' px/s', 'move_speed'],
    ['Pickup radius', player.pickupRadius + ' px', 'magnet'],
    ['Damage', change(m.damage), 'might'],
    ['Cooldown', change(m.cooldown), 'cooldown'],
    ['Amount', '+' + m.amount, 'amount'],
    ['Area', change(m.area), 'area'],
    ['Shot & orbit speed', change(m.speed), 'projectile_speed'],
    ['Duration', change(m.duration), 'duration'],
    ['Pierce', '+' + m.pierce, 'pierce'],
    ['Crit chance', percent(m.critChance), 'crit_chance'],
    ['Crit damage', number(m.critDamage) + '×', 'crit_damage'],
    ['Knockback', change(m.knockback), 'knockback'],
    ['Luck', change(m.luck), 'luck'],
    ['Curse', change(m.curse), 'curse'],
    ['Base XP gain', change(m.xp), 'xp'],
  ])
  panel.weapons.replaceChildren()
  for (const def of weaponDefs) {
    const weapon = player.weapons[def.id]
    if (weapon) panel.weapons.append(weaponCard(def, weapon))
  }
}

export function closeStats() {
  if (!panel.dialog.open) return
  panel.dialog.close()
  state.paused = false
}

function openStats() {
  if (!state.running || state.paused) return
  renderStats()
  input.mouseActive = false
  input.up = input.down = input.left = input.right = false
  state.paused = true
  panel.dialog.showModal()
  panel.dialog.scrollTop = 0
}

export function bindStatsPanel() {
  panel.open.addEventListener('click', openStats)
  panel.close.addEventListener('click', closeStats)
  panel.dialog.addEventListener('cancel', event => {
    event.preventDefault()
    closeStats()
  })
  window.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
    if (event.key.toLowerCase() === 'c') {
      if (panel.dialog.open) closeStats()
      else openStats()
    }
  })
}
