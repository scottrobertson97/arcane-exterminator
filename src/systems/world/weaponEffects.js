import { entities, player, state } from '../../state/gameState.js'

// Visual events never roll damage or consume the combat random sequence.
const elements = {
  bullets: 'fire', frost: 'ice', starfall: 'gold', familiar: 'fire',
  bone: 'spirit', lance: 'blood', blades: 'steel', scythe: 'violet',
  chain: 'bolt', pulse: 'bolt', hammer: 'bolt', solar: 'fire', bible: 'gold',
  nova: 'violet', rift: 'ice', mines: 'fire', trail: 'fire', poison: 'venom', vortex: 'void',
}

export function elementOf(w) {
  if (w.evolution) {
    if (w.id === 'chain' || w.id === 'nova') return 'gold'
    if (w.id === 'blades' || w.id === 'poison') return 'violet'
    if (w.id === 'scythe') return 'blood'
  }
  return elements[w.id]
}

// Keep only the last straight segment when a projectile vanishes or ricochets.
export function shedStream(shot) {
  if (!(shot.distance > 2)) return
  const w = shot.weapon || shot.w
  const tails = entities.streams
  if (tails.length >= 32) tails.shift()
  tails.push({ x: shot.x, y: shot.y, aim: shot.aim, distance: shot.distance,
    w, born: state.elapsed, duration: 0.14 })
  shot.distance = 0
}

export function contactEffect(w, target, shot, critical) {
  const effect = elementOf(w)
  if (!effect) return
  const aim = shot?.aim ?? Math.atan2(target.y - player.y, target.x - player.x)
  const strong = critical || shot?.explosive || w.evolution
  const radius = shot ? Math.min(51, 22 + w.size * 1.7) : w.continuous ? 12 : 19
  const x = shot ? shot.x : target.x - Math.cos(aim) * target.r * 0.42
  const y = shot ? shot.y : target.y - Math.sin(aim) * target.r * 0.42
  emit(effect, x, y, aim, radius * (strong ? 1.26 : 1), !!shot)
}

export function detonation(w, center) {
  emit(elementOf(w), center.x, center.y, 0, Math.min(95, w.size * 0.95), true)
}

function emit(effect, x, y, aim, radius, major) {
  const hits = entities.impacts
  // One flash per nearby group for simultaneous area hits and damage ticks.
  if (!major && hits.length >= 32) return
  const gap = major ? 12 : 26
  for (let i = hits.length - 1; i >= 0; i--) {
    const old = hits[i]
    if (state.elapsed - old.born > (major ? 0.055 : 0.11)) break
    if (major && (effect !== old.effect || old.radius < radius)) continue
    if (Math.abs(old.x - x) < gap && Math.abs(old.y - y) < gap) return
  }
  if (hits.length >= 56) hits.shift()
  hits.push({ effect, x, y, aim, radius, born: state.elapsed,
    duration: major ? 0.42 : 0.26 })
}

export function updateWeaponEffects() {
  for (const events of [entities.impacts, entities.streams]) {
    for (let i = events.length - 1; i >= 0; i--) {
      const age = state.elapsed - events[i].born
      if (age < 0 || age >= events[i].duration) events.splice(i, 1)
    }
  }
}
