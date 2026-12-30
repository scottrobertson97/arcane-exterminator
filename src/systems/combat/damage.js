import { entities } from '../../state/gameState.js'
import { rollDamage } from './scaling.js'

// Direct attacks roll per target. Persistent effects roll once per patch or well,
// so their critical chance is independent of the frame rate.
export function attackDamage(weapon, target) {
  const damage = rollDamage(weapon)
  if (damage > weapon.damage && entities.particles.length < 600) {
    entities.particles.push({
      x: target.x, y: target.y - (target.r || 0),
      vx: 0, vy: -54, r: 13, life: 0.36, color: 'spark',
    })
  }
  return damage
}
