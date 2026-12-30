import { player, orbitCache } from '../../state/gameState.js'

function updateOrbit(weapon, angle, cache, dt) {
  cache.length = 0
  if (!weapon) return angle
  angle += weapon.speed * dt
  const step = (Math.PI * 2) / weapon.amount
  for (let i = 0; i < weapon.amount; i++) {
    cache.push({
      x: player.x + Math.cos(angle + step * i) * weapon.radius,
      y: player.y + Math.sin(angle + step * i) * weapon.radius,
    })
  }
  return angle
}

export function updateOrbitCaches(dt) {
  player.bladeAngle = updateOrbit(player.weapons.blades, player.bladeAngle, orbitCache.blades, dt)
  player.orbAngle = updateOrbit(player.weapons.solar, player.orbAngle, orbitCache.solars, dt)
}
