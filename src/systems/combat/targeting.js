import { entities, player } from '../../state/gameState.js'

export function nearestEnemy(origin = player) {
  let best = null
  let bestDist = Infinity
  for (const enemy of entities.enemies) {
    if (enemy.hp <= 0) continue
    const dx = enemy.x - origin.x
    const dy = enemy.y - origin.y
    const dist = Math.hypot(dx, dy)
    if (dist < bestDist) {
      bestDist = dist
      best = enemy
    }
  }
  return best
}
