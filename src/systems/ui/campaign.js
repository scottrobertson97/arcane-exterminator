import { achievements, bestiary, stages, difficulties, skins } from '../../data/campaign.js'
import { characters, getCharacter } from '../../data/characters.js'
import { evolutionDefs } from '../../data/evolutions.js'
import { getEvolutionParts } from '../progression/build.js'
import { unlocked } from '../progression/collection.js'
import { player, state, entities } from '../../state/gameState.js'
import { toggleSound } from '../../core/sound.js'
import { itemIcon } from './icons.js'

const el = id => document.getElementById(id)
const pages = ['Achievements', 'Bestiary', 'Recipes', 'Skins']
const images = { rat_small: 'rat_gray', rat_big: 'rat_brown', voidlord: 'watcher' }
const option = state.selection

export function heroPortrait(hero) {
  return 'sprites/portraits/' + hero.id + '.webp'
}

function image(src) {
  const img = document.createElement('img')
  img.alt = ''
  img.src = src
  return img
}

function tag(type, text) {
  const item = document.createElement(type)
  item.textContent = text
  return item
}

function entry(art, title, desc, active) {
  const row = document.createElement('article')
  row.classList.toggle('locked', !active)
  const copy = document.createElement('div')
  copy.append(tag('strong', title), tag('p', desc))
  row.append(art, copy, tag('b', active ? '✓' : '◇'))
  el('book-entries').append(row)
}

function showPage(page) {
  const entries = el('book-entries')
  entries.replaceChildren()
  for (const button of el('book-tabs').children) {
    button.setAttribute('aria-pressed', String(button.textContent === page))
  }
  if (page === 'Achievements') {
    for (const [id, name, goal, reward] of achievements) {
      entry(itemIcon(unlocked(id) ? 'crown' : 'shards'), name, goal + ' · ' + reward, unlocked(id))
    }
  } else if (page === 'Bestiary') {
    for (const [id, [name, desc]] of Object.entries(bestiary)) {
      const seen = unlocked('seen-' + id)
      entry(seen ? image('sprites/' + (images[id] || id) + '.png') : itemIcon('wave'),
        seen ? name : 'Unknown creature', seen ? desc : 'Encounter during a run', seen)
    }
  } else if (page === 'Recipes') {
    for (const recipe of evolutionDefs) {
      const { weapon, passive } = getEvolutionParts(recipe)
      const found = unlocked('recipe-' + recipe.id)
      entry(itemIcon(found ? recipe.id : weapon.id), found ? recipe.name : 'Undiscovered',
        weapon.name + ' + ' + passive.name, found)
    }
  } else {
    for (const c of characters) {
      for (const [i, key] of ['moon-', 'ember-'].entries()) {
        const img = image(heroPortrait(c))
        img.className = 'skin-' + (i + 1)
        entry(img, c.name + ' · ' + skins[i + 1], i ? 'Clear a stage' : 'Reach wave 5', unlocked(key + c.id))
      }
    }
  }
  el('collection').scrollTop = 0
}

function choices(select, names, value, available) {
  select.replaceChildren()
  names.forEach((name, i) => {
    const item = new Option(name + (available(i) ? '' : ' · Locked'), i)
    item.disabled = !available(i)
    select.add(item)
  })
  select.value = value
}

export function updateSelection(hero) {
  const skinOpen = i => !i || unlocked((i === 1 ? 'moon-' : 'ember-') + hero.id)
  if (!skinOpen(option.skin)) option.skin = 0
  if (!unlocked(stages[option.stage].gate)) option.stage = 0
  if (!unlocked(difficulties[option.mode].gate)) option.mode = 0
  el('hero-sprite').className = 'skin-' + option.skin
  el('stage-open').textContent = 'Stage · ' + (option.stage + 1)
  el('stage-open').title = stages[option.stage].name + ' · ' + difficulties[option.mode].name + ' · ' + skins[option.skin]
  const mode = difficulties[option.mode]
  el('stage-rules').textContent = mode.power + '× enemy HP · ' + mode.reward +
    '× shards. Clear Normal for Veteran, Veteran for Nightmare. Reach wave 5 for Moonlit and clear a stage for Ember with each hero.'
  choices(el('skin'), skins, option.skin, skinOpen)
  choices(el('difficulty'), difficulties.map(m => m.name), option.mode, i => unlocked(difficulties[i].gate))
  for (const [i, button] of [...el('stage-list').children].entries()) {
    button.setAttribute('aria-pressed', String(i === option.stage))
  }
}

function openStages() {
  el('stage-list').replaceChildren()
  stages.forEach((stage, index) => {
    const button = document.createElement('button')
    button.disabled = !unlocked(stage.gate)
    const desc = button.disabled ? 'Defeat ' + bestiary[stage.gate][0] : stage.hint
    button.append(image('sprites/scenes/' + stage.id + '.webp'), tag('strong', stage.name + (unlocked('cleared-' + stage.id) ? ' ✓' : '')), tag('p', desc))
    button.addEventListener('click', () => {
      option.stage = index
      updateSelection(getCharacter(el('hero-select').elements.hero.value))
    })
    el('stage-list').append(button)
  })
  updateSelection(getCharacter(el('hero-select').elements.hero.value))
  el('expedition').showModal()
}

export function bindCampaign() {
  for (const page of pages) {
    const button = tag('button', page)
    button.addEventListener('click', () => showPage(page))
    el('book-tabs').append(button)
  }
  el('collection-open').addEventListener('click', () => {
    showPage(pages[0])
    el('collection').showModal()
  })
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close())
  }
  el('stage-open').addEventListener('click', openStages)
  for (const [id, key] of [['difficulty', 'mode'], ['skin', 'skin']]) {
    el(id).addEventListener('change', () => {
      option[key] = Number(el(id).value)
      updateSelection(getCharacter(el('hero-select').elements.hero.value))
    })
  }
  for (const button of document.querySelectorAll('.sound-toggle')) {
    button.addEventListener('click', () => {
      toggleSound(button)
      for (const other of document.querySelectorAll('.sound-toggle')) other.textContent = button.textContent
    })
  }
}

function setLabel(node, label) {
  if (node.textContent !== label) node.textContent = label
}

export function renderCampaignHud() {
  const run = state.run
  const bars = el('guardian-bars')
  const bosses = entities.enemies.filter(e => e.isBoss)
  while (bars.childElementCount > bosses.length) bars.lastChild.remove()
  bosses.forEach((e, index) => {
    if (!bars.children[index]) bars.append(document.createElement('div'))
    const bar = bars.children[index]
    const phase = e.enraged ? 'II' : 'I'
    const action = e.windup > 0 ? ' · ' + e.action : e.armored ? ' · armored' : ''
    const pct = Math.max(0, Math.ceil(100 * e.hp / e.maxHp))
    if (bar.style.getPropertyValue('--remaining') !== pct + '%') bar.style.setProperty('--remaining', pct + '%')
    setLabel(bar, bestiary[e.kind][0] + ' ' + phase + action + ' · ' + pct + '%')
  })
  setLabel(el('battle-banner'), run.bannerTime > 0 ? run.banner : '')
  const buffs = []
  if (run.stop) buffs.push('Time stop ' + Math.ceil(run.stop) + 's')
  if (run.frenzy) buffs.push('Frenzy ' + Math.ceil(run.frenzy) + 's')
  if (run.crowd) buffs.push('Armor ' + run.crowd * 4 + '%')
  if (player.character.id === 'zeph') buffs.push('Static ' + Math.floor(run.charge / 3.6) + '%')
  setLabel(el('buffs'), buffs.join('  ·  '))
}

export function renderReport() {
  const run = state.run
  el('run-finds').textContent = [run.stage.name, run.difficulty.name,
    ...run.unlocks.map(reward => '★ ' + reward)].join(' · ')
  el('damage-report').open = false
  const rows = el('damage-rows')
  rows.replaceChildren()
  const hits = Object.entries(run.damage).sort((a, b) => b[1] - a[1])
  if (!hits.length) rows.textContent = 'No damage dealt'
  for (const [name, value] of hits) {
    const row = tag('div', name)
    row.append(tag('b', Math.round(value).toLocaleString()))
    row.style.setProperty('--remaining', (100 * value / hits[0][1]) + '%')
    rows.append(row)
  }
}
