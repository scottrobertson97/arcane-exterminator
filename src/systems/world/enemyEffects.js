import { entities, player, state } from '../../state/gameState.js'

const elements = {
  hex_bolt: 'violet', blood: 'blood', ice: 'ice', hail: 'ice', blink: 'void',
  roots: 'venom', poison: 'venom', gravity: 'void', gate: 'spirit', rocks: 'gold',
  ash_bat: 'violet', bat_queen: 'blood', bear: 'ice', golem: 'ice', stag: 'venom',
  watcher: 'void', voidlord: 'void', lich_king: 'spirit', hex_acolyte: 'violet',
  goblin: 'gold', skeleton: 'steel', rat_king: 'gold', treant: 'venom',
  rat_big: 'blood', rat_small: 'blood',
}

export function enemyElement(kind) {
  return elements[kind] || 'fire'
}

// These events contain only presentation data. A kill always pays out immediately.
export function enemyBurst(point, element, radius, shot = null) {
  const events = entities.hostileEffects
  // Merge overlapping bursts, never the shots or their damage.
  for (let i = events.length - 1; i >= 0; i--) {
    const previous = events[i]
    if (state.elapsed - previous.born > 0.06) break
    if (previous.element === element && previous.radius >= radius &&
        Math.abs(previous.x - point.x) < 14 && Math.abs(previous.y - point.y) < 14) return
  }
  if (events.length >= 48) events.shift()
  events.push({ x: point.x, y: point.y, element, radius, shot,
    born: state.elapsed, duration: radius >= 35 ? 0.42 : 0.27 })
}

export function contactSpark(enemy) {
  if (state.elapsed < state.run.nextContactSpark) return
  const angle = Math.atan2(enemy.y - player.y, enemy.x - player.x)
  const x = player.x + Math.cos(angle) * player.r
  const y = player.y + Math.sin(angle) * player.r
  state.run.nextContactSpark = state.elapsed + 0.16
  const heavy = enemy.dash > 0 || enemy.behaviorPhase === 'charge'
  enemyBurst({ x, y }, enemyElement(enemy.kind || enemy.spriteKey), heavy ? 31 : 18)
}

export function defeatEnemy(enemy) {
  const deaths = entities.defeats
  if (deaths.length >= 40) {
    const slot = deaths.findIndex(d => !d.enemy.isBoss)
    if (slot < 0) return
    deaths.splice(slot, 1)
  }
  const kind = enemy.kind || enemy.spriteKey
  const style = enemy.isBoss ? 'guardian'
    : ['ironback_beetle', 'golem', 'skeleton', 'treant'].includes(kind) ? 'shatter'
    : ['ash_bat', 'imp'].includes(kind) ? 'flutter'
    : ['hex_acolyte', 'watcher'].includes(kind) ? 'spirit' : 'tumble'
  const aim = Math.atan2(enemy.y - player.y, enemy.x - player.x)
  deaths.push({
    enemy, aim, style,
    facingLeft: enemy.kind === 'goblin' ? enemy.vx < 0 : player.x < enemy.x,
    element: enemy.affix === 'volatile' ? 'fire' : enemyElement(kind),
    born: state.elapsed, duration: enemy.isBoss ? 1.14 : enemy.isElite ? 0.72 : 0.54,
  })
}

export function updateEnemyEffects() {
  for (const events of [entities.defeats, entities.hostileEffects]) {
    for (let i = events.length - 1; i >= 0; i--) {
      const age = state.elapsed - events[i].born
      if (age < 0 || age >= events[i].duration) events.splice(i, 1)
    }
  }
}
