import { heroSelect as ui } from '../../core/dom.js'
import { characters, getCharacter } from '../../data/characters.js'
import { weaponDefs } from '../../data/weapons.js'
import { itemIcon } from './icons.js'

function heroCard(hero) {
  const card = document.createElement('label')
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'hero'
  radio.value = hero.id
  const portrait = document.createElement('img')
  portrait.className = 'hero-portrait'
  portrait.src = `sprites/portraits/${hero.id}.webp`
  portrait.alt = ''
  const name = document.createElement('strong')
  name.textContent = hero.name
  const starter = document.createElement('span')
  starter.className = 'hero-weapon'
  const weapon = weaponDefs.find(def => def.id === hero.weapon)
  starter.append(itemIcon(weapon.id), weapon.name)
  card.append(radio, portrait, name, starter)
  return card
}

function stat(icon, name, value) {
  const row = document.createElement('div')
  const label = document.createElement('dt')
  label.append(itemIcon(icon), name)
  const number = document.createElement('dd')
  number.textContent = value
  row.append(label, number)
  return row
}

function showDetails(hero) {
  ui.role.textContent = hero.name + ' · ' + hero.role
  ui.description.textContent = hero.description
  ui.sprite.style.backgroundImage = `url("sprites/animation/${hero.sprite}.png")`
  ui.stats.replaceChildren(
    stat('hp', 'Base HP', hero.health),
    stat('move_speed', 'Move speed', hero.speed),
  )
  const traits = {
    speed: ['projectile_speed', 'Shot & orbit speed'],
    damage: ['might', 'Weapon damage'],
    cooldown: ['cooldown', 'Cooldown'],
  }
  if (hero.multiply) {
    for (const [key, value] of Object.entries(hero.multiply)) {
      const percent = Math.round((value - 1) * 100)
      ui.stats.append(stat(...traits[key], (percent > 0 ? '+' : '') + percent + '%'))
    }
  } else {
    ui.stats.append(stat('might', 'Weapon damage', 'Base'))
  }
}

export function showHeroSelect(hero) {
  if (!ui.roster.childElementCount) ui.roster.append(...characters.map(heroCard))
  ui.form.elements.hero.value = hero.id
  showDetails(hero)
  ui.form.scrollTop = 0
  ui.roster.querySelector(':checked').focus({ preventScroll: true })
}

export function bindHeroSelect(startRun, goBack) {
  ui.roster.addEventListener('change', () => showDetails(getCharacter(ui.form.elements.hero.value)))
  ui.back.addEventListener('click', goBack)
  ui.form.addEventListener('submit', event => {
    event.preventDefault()
    startRun(ui.form.elements.hero.value)
  })
}
